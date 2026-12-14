// Official Git Data API fallback when github.com Git transport is unavailable.
// Requires an already authenticated gh CLI. Never reads or stores AI credentials.
import { execFileSync, spawn } from 'node:child_process';

const repo = process.argv[2];
const bootstrap = process.argv[3];
if (!/^[\w.-]+\/[\w.-]+$/.test(repo || '')) throw new Error('Pass owner/repository');
if (bootstrap && !/^[a-f0-9]{40}$/.test(bootstrap)) throw new Error('Invalid bootstrap SHA');
const git = (...args) => execFileSync('git', args, { maxBuffer: 100 * 1024 * 1024 });
// Resolve the existing OS-keyring credential once, only in process memory.
const githubToken = execFileSync('gh', ['auth', 'token'], { windowsHide: true }).toString().trim();
const request = (method, path, payload) =>
  new Promise((resolve, reject) => {
    const child = spawn(
      'gh',
      ['api', '--method', method, `repos/${repo}/${path}`, ...(payload ? ['--input', '-'] : [])],
      {
        windowsHide: true,
        env: { ...process.env, GH_TOKEN: githubToken },
      },
    );
    const out = [],
      err = [];
    child.stdout.on('data', (chunk) => out.push(chunk));
    child.stderr.on('data', (chunk) => err.push(chunk));
    child.on('error', reject);
    child.stdin.on('error', reject);
    child.on('close', (code) => {
      if (code) reject(new Error(Buffer.concat(err).toString().slice(0, 1000)));
      else resolve(JSON.parse(Buffer.concat(out).toString()));
    });
    child.stdin.end(payload ? JSON.stringify(payload) : undefined);
  });
const api = async (method, path, payload) => {
  for (let attempt = 0; ; attempt++) {
    try {
      return await request(method, path, payload);
    } catch (error) {
      if (
        attempt >= 3 ||
        !/timeout|timed? out|reset|EOF|wsarecv|connection.*fail|502|503|504/i.test(error.message)
      )
        throw error;
      console.log(`Retrying transient API transport failure (${attempt + 1}/3)`);
      await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
    }
  }
};
const head = git('rev-parse', 'HEAD').toString().trim();
const remote = await api('GET', 'git/ref/heads/main');
const commits = git('rev-list', '--reverse', head).toString().trim().split('\n');
const known = new Set();
// Already published ancestry can be skipped only when exact local objects match.
for (const sha of commits) {
  if (sha === remote.object.sha) {
    for (const old of commits.slice(0, commits.indexOf(sha) + 1)) known.add(old);
    break;
  }
}
const trees = new Set(),
  blobs = new Set();
let uploaded = 0;
for (const sha of commits) {
  const entries = git('ls-tree', '-r', sha)
    .toString()
    .trim()
    .split('\n')
    .map((line) => {
      const match = line.match(/^(\d+) blob ([a-f0-9]+)\t(.+)$/);
      if (!match) throw new Error('Only regular Git blobs are supported');
      return { mode: match[1], type: 'blob', sha: match[2], path: match[3] };
    });
  let alreadyPresent = known.has(sha);
  if (!alreadyPresent) {
    try {
      alreadyPresent = (await api('GET', `git/commits/${sha}`)).sha === sha;
    } catch (error) {
      if (!/404|422/.test(error.message)) throw error;
    }
  }
  if (alreadyPresent) {
    entries.forEach((entry) => blobs.add(entry.sha));
    console.log(`Verified existing original commit ${sha.slice(0, 7)}`);
    continue;
  }
  const missing = entries.filter((entry) => !blobs.has(entry.sha));
  for (let i = 0; i < missing.length; i += 4) {
    await Promise.all(
      missing.slice(i, i + 4).map(async (entry) => {
        const result = await api('POST', 'git/blobs', {
          content: git('cat-file', 'blob', entry.sha).toString('base64'),
          encoding: 'base64',
        });
        if (result.sha !== entry.sha) throw new Error('Blob hash mismatch');
        blobs.add(entry.sha);
        uploaded++;
        if (uploaded % 20 === 0) console.log(`Verified ${uploaded} uploaded blobs`);
      }),
    );
  }
  const tree = git('rev-parse', `${sha}^{tree}`).toString().trim();
  if (!trees.has(tree)) {
    const result = await api('POST', 'git/trees', { tree: entries });
    if (result.sha !== tree) throw new Error('Tree hash mismatch');
    trees.add(tree);
  }
  const raw = git('cat-file', 'commit', sha).toString();
  const [headers, ...body] = raw.split('\n\n');
  const identity = (kind) => {
    const match = headers.match(new RegExp(`^${kind} (.+) <(.+)> (\\d+) ([+-]\\d{4})$`, 'm'));
    if (!match) throw new Error('Unsupported commit identity');
    const milliseconds = Number(match[3]) * 1000;
    const offset =
      (Number(match[4].slice(1, 3)) * 60 + Number(match[4].slice(3))) * (match[4][0] === '+' ? 1 : -1);
    const date =
      new Date(milliseconds + offset * 60_000).toISOString().slice(0, 19) +
      match[4].slice(0, 3) +
      ':' +
      match[4].slice(3);
    return { name: match[1], email: match[2], date };
  };
  const parents = [...headers.matchAll(/^parent ([a-f0-9]+)$/gm)].map((m) => m[1]);
  const result = await api('POST', 'git/commits', {
    message: body.join('\n\n'),
    tree,
    parents,
    author: identity('author'),
    committer: identity('committer'),
  });
  if (result.sha !== sha) {
    throw new Error(`Commit hash changed: local ${sha}, remote ${result.sha}. Ref was not updated.`);
  }
  console.log(`Verified original commit ${sha.slice(0, 7)}`);
}
const latest = await api('GET', 'git/ref/heads/main');
if (latest.object.sha !== remote.object.sha) throw new Error('Remote changed during upload');
const replacingBootstrap = bootstrap && bootstrap === latest.object.sha;
if (bootstrap && !replacingBootstrap) throw new Error('Bootstrap SHA does not match');
await api('PATCH', 'git/refs/heads/main', { sha: head, force: Boolean(replacingBootstrap) });
git('update-ref', 'refs/remotes/origin/main', head);
console.log(`Published verified original history at ${head}`);

# 静态部署与发布说明

## 发布前

2026-12-11，所有者明确授权后已公开推送并完成 GitHub Pages 部署。仓库为 https://github.com/wushenghao666/soft-exam-ai，在线地址为 https://wushenghao666.github.io/soft-exam-ai/ 。实际验证见 [真实接口与公网验收](LIVE_VERIFICATION.md)。单位内部审批、署名与材料权利仍由所有者负责；不将发布授权等同于单位官方认证。用户 API Key 不属于部署配置，不得放入环境变量。

标准：

```sh
npm ci
npm run typecheck
npm run lint
npm run test
npm run test:e2e
npm run build
```

`dist/` 是完整静态产物；`npm run preview` 仅供本地验收，不作为生产托管方案。默认根路径；HashRouter 子页刷新不需重写。

## GitHub Pages（完整配置）

1. 当前公开仓库为 `wushenghao666/soft-exam-ai`；后续维护者可 fork 或创建自己的仓库，再推送代码。
2. 仓库 Settings → Pages → Source 选择 GitHub Actions。
3. Actions → `Publish static Pages (owner initiated)` → Run workflow。此工作流只支持人工触发，不在 push 时自动发布。
4. 构建设置 base 为仓库子路径，上传 dist，部署到 github-pages 环境。按需设置环境审批。
5. 以工作流返回的真实地址验收首页、所有 Hash 子页刷新、静态资源、手机、导出和真实模型 CORS。

普通项目仓库对应 `/<repo>/`；如果发布用户/组织根站点（`*.github.io` 仓库），将工作流 base 改为 `/`。仓库改名时重新构建。

本地子路径检查：

```powershell
$env:VITE_BASE_PATH = "/soft-exam-ai/"
npm run build
Remove-Item Env:VITE_BASE_PATH
npm run preview -- --port 4175 --base /soft-exam-ai/
# 另一终端执行实际浏览器子路径检查
node scripts/verify-build.mjs
# 访问终端对应的 /soft-exam-ai/#/case
```

此次本机普通 Git HTTPS 传输连接失败，改用已登录的 `gh` CLI 和官方 Git Data API 上传全部文件及原始历史。逐项核对 blob、tree、commit 的 SHA，包含完整 3 分 47 秒视频；没有使用公共代理或关闭 TLS。`scripts/publish-api.mjs` 是该场景的备用工具：

```sh
# 常规后续更新；须先提交、本地验证且已登录 gh，目标 main 分支必须存在
node scripts/publish-api.mjs owner/repository
```

第三参数仅用于本工具创建的临时空仓库初始化提交，必须是明确核对过的 bootstrap SHA；普通维护不要传入。脚本仅在内存读取现有 GitHub keyring 凭据，不处理用户 AI Key。该工具会核对本地/远程对象，不自动触发 Pages，仍需执行 `gh workflow run pages.yml --repo owner/repository --ref main`。通常优先使用正常 `git push`。

`public/.nojekyll` 随构建复制。GitHub Pages 不使用 `_headers`，不能宣称这些自定义响应头在该平台生效。

预览服务也必须指定相同 base，否则它会按根路径托管子路径构建的资源。本地验收脚本模拟注入配置中的 CSP 响应头，不等于远程响应头已生效。检查后可重新执行普通 `npm run build` 恢复根路径产物。

## Cloudflare Pages

所有者连接仓库，构建命令 `npm run build`，产物 `dist`，Node 设置为 24，根域 base `/`。静态 `public/_headers` 随构建复制，发布后检查实际响应头。无 Functions、数据库或 API Key 变量。

如部署到子路径，设置 `VITE_BASE_PATH`，确保路径与托管目录一致。不得在没有授权时通过 CLI 创建或发布外部项目。

## Vercel

导入授权仓库，使用 Vite 静态构建，`vercel.json` 指定 dist 与安全头，不使用 API Routes。根站点 base `/`。发布后检查每个页面、资源与响应头。无需服务器运行 Node。

## Netlify

仓库已有 `netlify.toml`，构建 `npm run build`、发布 dist、Node 24。`_headers` 配置安全响应头。HashRouter 不需要 `_redirects`。

## Nginx / 企业静态托管

在受控环境构建，将 dist 部署到管理员指定的静态目录。参考 [nginx.conf.example](nginx.conf.example) 纳入已有 TLS server，替换 root。不要盲目覆盖现有 server 或证书配置；管理员审阅后测试再重载。

可只在本机运行 Vite 或其他合规静态服务使用，仍不需要后端数据库。禁止用禁用浏览器安全策略的方式解决跨域。

## 发布验收

- 真实 URL 及 HTTP 200，资源路径正确，非登录/错误页。
- 首页、case、essay、template、settings、help 及刷新可访问。
- HTTPS、响应头（按平台能力）、无第三方统计与敏感环境变量。
- 演示不联网；真实模型调用仅到用户配置域名、无 Cookie/重定向。
- 真实 AI CORS、Key 权限、取消/超时、输出质量需使用所有者提供的低额度 Key 实测。
- 所有公开素材来源和单位审批完成；未完成项如实记录。

本地 HTTP API 仅支持 `localhost` / `127.0.0.1`。不使用浏览器会忽略的 IPv6 CSP 源写法；如本地模型监听 IPv6，请让管理员提供受控的 localhost 入口。不要放宽为允许所有明文 HTTP。

## 官方部署文档

- GitHub Pages：https://docs.github.com/en/pages
- Cloudflare Pages：https://developers.cloudflare.com/pages/
- Vercel：https://vercel.com/docs
- Netlify：https://docs.netlify.com/

托管界面可能变化；以实际账户与官方文档为准。GitHub Pages 已实际运行远程工作流并验证访问；其他列举的平台仅交付配置与说明，未逐一发布。

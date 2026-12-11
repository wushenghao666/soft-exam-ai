# 静态部署与发布说明

## 发布前

本地已具备源码、构建、测试、配置，**尚未推送或发布线上**。需要所有者确认 MIT、单位审批、试题内容权利，以及提供 GitHub/托管账号与明确发布授权。用户 API Key 不属于部署配置，不得放入环境变量。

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

1. 所有者创建仓库（建议 `soft-exam-ai`），确认并推送本地代码。当前没有远程地址，不代填占位仓库。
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

托管界面可能变化；以实际账户与官方文档为准。本项目只完成本地构建和配置验证，未宣称已运行远程工作流或平台发布。

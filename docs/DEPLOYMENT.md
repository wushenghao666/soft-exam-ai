# 运行与静态部署

## 本地开发与预览

```sh
npm ci
npm run dev
```

打开终端显示的本地地址。生产构建与本地预览：

```sh
npm run typecheck
npm run lint
npm run test
npm run test:e2e
npm run build
npm run preview
```

`dist/` 为完整静态产物。路由采用 HashRouter，支持静态页面刷新。用户在页面内配置自己的 AI 接口。

## GitHub Pages 配置

1. 推送代码至目标仓库。
2. Settings → Pages → Source 选择 GitHub Actions。
3. Actions → `Publish static Pages (owner initiated)` → Run workflow。
4. 工作流按仓库子路径构建、上传 `dist/`，部署至 github-pages 环境。
5. 打开工作流返回地址，检查各页面、资源路径、手机布局及模型接口。

普通仓库的 base 为 `/<repo>/`；用户或组织根站点的 base 为 `/`。

本地子路径构建检查：

```powershell
$env:VITE_BASE_PATH = "/soft-exam-ai/"
npm run build
Remove-Item Env:VITE_BASE_PATH
npm run preview -- --port 4175 --base /soft-exam-ai/
# 在另一终端执行
node scripts/verify-build.mjs
```

预览的 base 与构建保持一致。根路径预览可重新执行普通 `npm run build`。

仓库提供备用 Git Data API 发布工具，适用于已登录 `gh` 的维护环境：

```sh
node scripts/publish-api.mjs owner/repository
gh workflow run pages.yml --repo owner/repository --ref main
```

## 其他静态平台

| 平台             | 构建与配置                                                   |
| ---------------- | ------------------------------------------------------------ |
| Cloudflare Pages | Node.js 24，`npm run build`，目录 `dist`，`public/_headers`  |
| Vercel           | Vite 静态构建，`vercel.json` 设置 `dist` 与安全头            |
| Netlify          | `netlify.toml`，构建 `npm run build`，目录 `dist`            |
| Nginx            | 构建后将 `dist` 放入静态目录，参考 `docs/nginx.conf.example` |

子路径部署通过 `VITE_BASE_PATH` 配置。响应头按平台支持方式应用；GitHub Pages 使用平台提供的响应头策略。

## 部署检查

- 首页、案例、论文、模型配置与帮助均可访问。
- Hash 子页刷新与静态资源路径正确。
- 桌面与手机布局、明暗主题、导入导出可用。
- 演示流程和所选真实模型接口可用。
- 用户调用、取消、超时和格式校验状态清晰。
- 材料、源码和配置按项目发布流程检查。

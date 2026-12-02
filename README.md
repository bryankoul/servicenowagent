# ServiceNow Dashboard（GitHub Pages）

从 ServiceNow 拉取事件 / 变更 / 问题等指标，以静态站点形式发布到 **GitHub Pages**。  
凭据只用于 CI 或本机同步脚本，**不会**出现在浏览器里（避免 CORS 与泄密）。

## 本地预览

```bash
cd ~/Projects/servicenow-dashboard
npm install
npm run dev
```

浏览器打开终端里显示的地址。默认加载 `public/data/stats.json` 中的演示数据。

## 连接真实 ServiceNow

1. 在实例中准备具备 `incident`、`change_request`、`problem` 读权限的集成用户。
2. 复制 `.env.example` 为 `.env` 并填写：

   - `SN_INSTANCE`：子域名（不含 `https://`），例如 `mycompany`
   - `SN_USERNAME` / `SN_PASSWORD`

3. 拉取并写入 JSON：

```bash
export $(grep -v '^#' .env | xargs)   # 或手动 export 三个变量
npm run sync:sn
npm run dev
```

## 发布到 GitHub

1. 在 GitHub 新建仓库（例如 `servicenow-dashboard`），推送本目录代码。
2. 仓库 **Settings → Secrets and variables → Actions** 添加：

   - `SN_INSTANCE`
   - `SN_USERNAME`
   - `SN_PASSWORD`

3. **Settings → Pages → Build and deployment** 选择 **GitHub Actions**。
4. 推送 `main` 分支后，`Deploy GitHub Pages` 工作流会自动构建并发布。

站点地址：`https://<你的用户名>.github.io/<仓库名>/`

若使用 **用户/组织 Pages 根域**（仓库名为 `<用户名>.github.io`），构建前把 `GITHUB_PAGES_BASE` 设为 `/`（在 `deploy.yml` 的 Build 步骤中修改）。

## 工作流说明

| 工作流 | 作用 |
|--------|------|
| `deploy.yml` | 可选同步 SN → 构建 Vite → 部署 Pages |
| `sync-servicenow.yml` | 每 6 小时更新 `stats.json` 并提交（需已配置 Secrets） |

## 自定义指标

编辑 `scripts/fetch-servicenow.mjs` 中的表名、查询条件与 `sysparm_group_by` 字段，并在 `src/types.ts` / `App.tsx` 中增加对应展示即可。
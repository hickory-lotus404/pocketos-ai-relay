# PocketOS AI Relay 🤖

给「手机模拟器网页」用的 AI 中转站：浏览器 → 本 Worker → 大模型 API。
解决浏览器跨域(CORS)限制，且真实密钥只存在服务端。

## 部署方式（推荐：Cloudflare 直接连接本仓库）

1. 打开 https://dash.cloudflare.com → **Workers 和 Pages** → **Create**
2. 选 **Import a repository / Connect to Git** → 授权 GitHub → 选中本仓库
3. Cloudflare 会自动识别 `wrangler.toml` 并部署，以后**每次 push 自动更新**
4. 部署后进 Worker → **Settings → Variables and Secrets**，添加两个 Secret：
   - `API_KEY` = 真实大模型密钥（如 sk-xxx，去 https://platform.deepseek.com 创建）
   - `MY_TOKEN` = 你自己编的通行口令

## 手机模拟器里怎么填

| 设置项 | 填什么 |
|---|---|
| API 地址 | Worker 部署后的 `https://xxx.workers.dev` 地址（模拟器会自动补 `/v1/chat/completions`） |
| API 密钥 | 你设置的 `MY_TOKEN` 口令（不是真实密钥！） |
| 模型名称 | `deepseek-chat` / `moonshot-v1-8k` 等 |

## 切换大模型厂商
只改 `wrangler.toml` 里的 `UPSTREAM` 一行，push 即自动生效。

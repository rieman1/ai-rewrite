# AI 降重助手

降低 AIGC 检测 & 论文降重工具，支持 AI 智能改写 + 规则引擎。

## 本地使用

### 1. 安装依赖
```bash
npm install
```

### 2. 配置 API Key（可选）
编辑 `.env` 文件，至少填入一个 API Key：
- **DeepSeek**（推荐）：去 https://platform.deepseek.com/api_keys 申请
- **Anthropic Claude**：去 https://console.anthropic.com 申请

不填也能用规则改写引擎。

### 3. 启动
```bash
npm run dev
```
浏览器打开 http://localhost:5173

## 部署上线（发网址给别人用）

### 方式一：Railway（推荐，国内可访问）

1. 把项目上传到 GitHub
2. 注册 https://railway.app（用 GitHub 登录）
3. 点「New Project」→「Deploy from GitHub repo」→ 选这个仓库
4. 在项目设置里添加环境变量：
   - `DEEPSEEK_API_KEY` = 你的 DeepSeek Key
   - `DEFAULT_PROVIDER` = deepseek
5. Railway 自动构建部署，得到一个 `xxx.railway.app` 网址

### 方式二：Render（备选）

1. 上传到 GitHub
2. 注册 https://render.com
3. 创建「Web Service」，连接 GitHub 仓库
4. Build Command: `npm install && npm run build`
5. Start Command: `npm start`
6. 添加环境变量 `DEEPSEEK_API_KEY` 和 `DEFAULT_PROVIDER`

### 方式三：自己的服务器

```bash
npm install
npm run build
NODE_ENV=production npm start
# 访问 http://你的服务器IP:3001
```

## 功能

- **降 AIGC**：消除 AI 生成文本的机械感
- **降重**：同义词替换 + 句式重组
- **双重引擎**：AI 改写（DeepSeek/Claude）+ 规则改写（纯前端）
- **提示词自定义**：网页上直接编辑改写提示词
- **文本对比**：逐词 diff 高亮
- **导出**：复制 / TXT / Word

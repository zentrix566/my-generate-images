# my-generate-images

一个基于火山引擎 Ark 的生图工作台：输入一句简短提示词，由大模型扩写成详细提示词，确认后一键生图，结果展示在网页上并自动保存到本地，文件名按「主题 + 时间」生成且**绝不覆盖**。

主项目是 Vue 3 + Express 网页应用（仓库根目录，直接用 `npm` 运行）；`python/` 目录下保留了一套**辅助用**的 Python 命令行生图与公众号封面工具。

## 主要功能

- **网页工作台（主）**：简短提示词 →（`ark-code-latest`）扩写详细提示词 → 确认/编辑 → 一键生图 → 网页展示 + 保存到 `outputs/images/`。
- **历史画廊**：网页展示 `outputs/images/` 下最近 3 条历史图片，同时显示总数提示，完整图片仍在本地目录可随时查看。
- **不覆盖保存**：文件名为 `时间戳-主题-随机后缀.png`，并生成同名 `.json` 元数据（记录 prompt、模型、尺寸、原始 URL、生成时间等）。
- **Python 辅助工具**：命令行普通生图、微信公众号封面图（支持模板与风格），输出同样落到根 `outputs/` 下。
- 默认生图模型 `doubao-seedream-5.0-lite`，默认 Base URL `https://ark.cn-beijing.volces.com/api/plan/v3`。

## 环境配置

网页版与 Python 工具**共用**仓库根目录的 `.env`。先从示例复制：

```bash
copy .env.example .env
```

然后编辑 `.env`，填入真实的火山引擎 Ark API Key：

```env
AGENT_API_KEY=你的_Agent_Plan_API_Key
AGENT_BASE_URL=https://ark.cn-beijing.volces.com/api/plan/v3
IMAGE_MODEL=doubao-seedream-5.0-lite
CHAT_MODEL=ark-code-latest
WEB_PORT=8787
```

各配置项说明：

- `AGENT_API_KEY`：火山引擎 Ark API Key（必填）。
- `AGENT_BASE_URL`：Ark Base URL，通常不用改。
- `IMAGE_MODEL`：生图模型。
- `CHAT_MODEL`：把简短提示词扩写成详细提示词的对话模型（OpenAI 兼容）。
- `WEB_PORT`：网页版后端端口。

## 网页版（主项目）

### 使用流程

1. 在网页输入一句简短提示词（主题 / 想法）。
2. 点「生成详细提示词」，后端调用 `CHAT_MODEL` 扩写成详细的生图提示词。
3. 在确认区可继续编辑提示词、填写主题（用于文件名）、选择尺寸与格式。
4. 点「确认并生图」，后端调用生图模型并把图片保存到 `outputs/images/`，绝不覆盖。
5. 网页展示本次生成的图片，下方「历史图片」展示最近 3 条历史结果（完整图片保存在 outputs/images/ 目录）。

### 安装依赖

在仓库根目录执行：

```bash
npm install
```

### 本地启动

同时启动后端（Express）与前端（Vite）开发服务器，浏览器打开 http://localhost:5173 ：

```bash
npm run dev
```

### 构建产物

构建前端到 `dist/`：

```bash
npm run build
```

以生产模式启动（由 Express 同时托管前端与接口，默认 http://localhost:8787 ）：

```bash
npm run build
npm start
```

### 常用命令

安装依赖：

```bash
npm install
```

启动前后端开发服务器：

```bash
npm run dev
```

仅启动后端接口服务：

```bash
npm run dev:server
```

仅启动前端开发服务器：

```bash
npm run dev:web
```

构建前端产物：

```bash
npm run build
```

## Python 辅助工具（python/）

`python/` 下是命令行版的生图与公众号封面工具，复用根目录 `.env`，输出落到根 `outputs/`。可在任意工作目录运行，建议在仓库根目录下执行。

### 安装依赖

创建并启用虚拟环境：

```bash
python -m venv .venv
.venv\Scripts\activate
```

安装依赖：

```bash
pip install -r python/requirements.txt
```

### 普通生图

```bash
python python/generate_image.py "充满活力的特写编辑肖像，模特眼神犀利，色彩拼接丰富，Vogue 杂志封面美学"
```

带参数生成：

```bash
python python/generate_image.py "一只赛博朋克风格的橘猫，霓虹灯，电影感" --size 2K --format png
```

### 微信公众号封面图

编辑 `python/prompts/wechat_cover_prompt.json` 后直接运行：

```bash
python python/generate_wechat_cover.py
```

传入文章主题，按模板生成封面（输出到 `outputs/wechat_covers/`）：

```bash
python python/generate_wechat_cover.py "AI 编程助手如何改变个人开发效率"
```

指定模板风格：

```bash
python python/generate_wechat_cover.py "AI 编程助手如何改变个人开发效率" --style tech
python python/generate_wechat_cover.py "一次产品复盘" --style clean
python python/generate_wechat_cover.py "大模型时代的个人选择" --style magazine
python python/generate_wechat_cover.py "长期主义" --style minimal
```

模板文件在 `python/prompts/wechat_cover_templates.json`，模板里用 `{topic}` 表示传入的主题。

### 通过模块入口运行

```bash
set PYTHONPATH=python
python -m my_generate_images generate "提示词"
python -m my_generate_images wechat-cover "文章主题"
```

### 检查 Python 语法（不调用 API）

```bash
python -m compileall python
```

### 常用参数

- `--size`：尺寸，默认 `2K`。
- `--format`：输出格式，默认 `png`。
- `--model`：模型名，默认 `doubao-seedream-5.0-lite`。
- `--base-url`：覆盖 Ark Base URL。
- `--watermark`：请求带水印图片，默认不加。
- `--output-dir`：自定义保存目录。
- `--style`：公众号封面模板风格（仅 `wechat-cover`）。
- `--template-file`：公众号封面模板 JSON 文件（仅 `wechat-cover`）。

## 输出文件

普通生图示例：

```text
outputs/images/
  20260617-143012-一只赛博朋克风格的橘猫-a1b2c3d4.png
  20260617-143012-一只赛博朋克风格的橘猫-a1b2c3d4.json
```

公众号封面示例：

```text
outputs/wechat_covers/
  20260617-143100-ai-编程助手如何改变个人开发效率-e5f6a7b8.png
  20260617-143100-ai-编程助手如何改变个人开发效率-e5f6a7b8.json
```

## 目录结构

```text
package.json            Node 主项目配置，根目录直接 npm install / run dev
vite.config.js          Vite 配置，dev 下把 /api、/images 代理到 Express
index.html              前端入口 HTML
src/                    Vue 3 前端（App.vue、components/、main.js、style.css）
server/                 Express 后端（index.js 路由、ark.js 调用 Ark、storage.js 保存）
python/                 辅助：Python 命令行生图与公众号封面工具
  my_generate_images/   核心 Python 包（配置、命令行、提示词、生图逻辑）
  prompts/              提示词与公众号封面模板
  generate_image.py     普通生图快捷入口
  generate_wechat_cover.py  公众号封面快捷入口
  requirements.txt      Python 依赖列表
outputs/images/         生图输出目录（网页版与 Python 共用）
outputs/wechat_covers/  公众号封面输出目录
.env.example            环境变量示例文件
```

## 注意事项

- 图片 URL 会被立即下载成本地文件，避免日后 URL 失效。
- 程序不会自动清理 `outputs/`，如需清理请手动备份后再删。
- `.json` 元数据不保存 API Key；真实 `.env` 不能提交到版本库。

## 作者

zentrix566

## 许可证

本项目基于 [MIT License](LICENSE) 开源。

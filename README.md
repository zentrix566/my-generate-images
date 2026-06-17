# my-generate-images

一个基于火山引擎 Ark Agent Plan 的本地生图小工具，用于根据提示词生成图片，并把图片与元数据统一保存到本地目录。

## 主要功能

- 普通提示词生图，默认保存到 `outputs/images/`。
- 微信公众号封面图生成，默认保存到 `outputs/wechat_covers/`。
- 支持从 `prompts/wechat_cover_prompt.json` 读取完整公众号封面提示词。
- 支持从 `prompts/wechat_cover_templates.json` 读取封面模板，并用主题动态生成提示词。
- 每张图片都会生成同名 `.json` 元数据文件，记录 prompt、模型、尺寸、原始 URL、生成时间等信息。
- 默认使用 Agent Plan 专属 Base URL：`https://ark.cn-beijing.volces.com/api/plan/v3`。
- 默认模型：`doubao-seedream-5.0-lite`。

## 运行方式

### 1. 安装依赖

创建并启用 Python 虚拟环境：

```bash
python -m venv .venv
.venv\Scripts\activate
```

安装项目依赖：

```bash
pip install -r requirements.txt
```

### 2. 配置 API Key

复制示例配置文件：

```bash
copy .env.example .env
```

然后编辑 `.env`，填入真实的火山引擎 Ark Agent Plan API Key：

```env
AGENT_API_KEY=你的_Agent_Plan_API_Key
```

如果需要调整 Ark 地址或默认模型，可以修改 `.env` 中的配置：

```env
AGENT_BASE_URL=新的_base_url
IMAGE_MODEL=新的模型名
```

也可以在命令行使用 `--base-url`、`--model` 临时覆盖。

### 3. 本地启动

普通提示词生图：

```bash
python generate_image.py "充满活力的特写编辑肖像，模特眼神犀利，头戴雕塑感帽子，色彩拼接丰富，Vogue 杂志封面美学"
```

使用模块入口生图：

```bash
set PYTHONPATH=src
python -m my_generate_images generate "一只赛博朋克风格的橘猫，霓虹灯，电影感"
```

生成微信公众号封面图：

```bash
python generate_wechat_cover.py
```

传入文章主题生成微信公众号封面图：

```bash
python generate_wechat_cover.py "AI 编程助手如何改变个人开发效率"
```

### 4. 构建产物

当前项目是 Python 脚本工具，没有独立的打包构建步骤。发布或交付前建议先运行语法检查：

```bash
python -m compileall src generate_image.py generate_wechat_cover.py
```

## 使用方式

### 普通生图

直接传入提示词：

```bash
python generate_image.py "提示词"
```

带参数生成：

```bash
python generate_image.py "提示词" --size 2K --format png --model doubao-seedream-5.0-lite
```

### 微信公众号封面图

最简单的用法是先编辑：

```text
prompts/wechat_cover_prompt.json
```

然后运行：

```bash
python generate_wechat_cover.py
```

`prompts/wechat_cover_prompt.json` 示例：

```json
{
  "prompt": "为微信公众号文章生成一张横版封面图，主题：AI 编程助手如何改变个人开发效率。...",
  "output_dir": "outputs/wechat_covers",
  "model": "doubao-seedream-5.0-lite",
  "size": "2K",
  "output_format": "png",
  "watermark": false
}
```

如果需要临时传入主题，可以这样运行：

```bash
python generate_wechat_cover.py "AI 编程助手如何改变个人开发效率"
```

这种用法会从 `prompts/wechat_cover_templates.json` 读取模板，把主题包装成适合微信公众号横版封面的提示词，并保存到 `outputs/wechat_covers/`。

指定模板风格：

```bash
python generate_wechat_cover.py "AI 编程助手如何改变个人开发效率" --style tech
python generate_wechat_cover.py "一次产品复盘" --style clean
python generate_wechat_cover.py "大模型时代的个人选择" --style magazine
python generate_wechat_cover.py "长期主义" --style minimal
```

如果以后想换提示词，直接编辑：

```text
prompts/wechat_cover_templates.json
```

模板里用 `{topic}` 表示运行命令时传入的主题。

也可以临时指定另一个模板文件：

```bash
python generate_wechat_cover.py "文章主题" --template-file prompts/my_templates.json --style tech
```

## 常用命令

安装依赖：

```bash
pip install -r requirements.txt
```

复制环境变量示例文件：

```bash
copy .env.example .env
```

运行普通生图脚本：

```bash
python generate_image.py "提示词"
```

运行微信公众号封面图脚本：

```bash
python generate_wechat_cover.py
```

通过模块入口运行普通生图命令：

```bash
set PYTHONPATH=src
python -m my_generate_images generate "提示词"
```

通过模块入口运行微信公众号封面图命令：

```bash
set PYTHONPATH=src
python -m my_generate_images wechat-cover "文章主题"
```

检查 Python 语法，不调用 API：

```bash
python -m compileall src generate_image.py generate_wechat_cover.py
```

## 常用参数

- `--size`：传给 Ark 的尺寸参数，默认 `2K`。
- `--format`：输出格式，默认 `png`。
- `--model`：模型名，默认 `doubao-seedream-5.0-lite`。
- `--base-url`：覆盖 Ark Base URL。
- `--watermark`：请求带水印图片，默认不加水印。
- `--output-dir`：自定义保存目录。
- `--style`：公众号封面模板风格，仅 `wechat-cover` 命令可用。
- `--template-file`：公众号封面模板 JSON 文件，仅 `wechat-cover` 命令可用。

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
src/my_generate_images/      核心 Python 包，包含配置、命令行入口、提示词处理和生图逻辑
prompts/                     提示词与微信公众号封面模板
outputs/images/              普通生图输出目录
outputs/wechat_covers/       微信公众号封面图输出目录
generate_image.py            普通生图快捷入口
generate_wechat_cover.py     微信公众号封面图快捷入口
requirements.txt             Python 依赖列表
.env.example                 环境变量示例文件
```

## 注意事项

- 图片 URL 会被立即下载成本地文件，避免以后 URL 失效找不到图。
- 程序不会自动清理 `outputs/` 目录；如果需要清理，请手动备份后再删除。
- `.json` 元数据不会保存 API Key。
- 真实 `.env` 文件不能提交到版本库。

## 作者

zentrix566

## 许可证

本项目基于 [MIT License](LICENSE) 开源。

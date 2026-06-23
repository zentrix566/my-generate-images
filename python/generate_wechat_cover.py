from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from my_generate_images.cli import main
from my_generate_images.config import DEFAULT_FORMAT, DEFAULT_MODEL, DEFAULT_SIZE, DEFAULT_WECHAT_COVERS_DIR
from my_generate_images.generator import generate_and_save_image

PROMPT_FILE = Path(__file__).resolve().parent / "prompts" / "wechat_cover_prompt.json"


def run_from_prompt_file(prompt_file: Path = PROMPT_FILE) -> int:
    if not prompt_file.exists():
        raise FileNotFoundError(f"提示语文件不存在：{prompt_file}")

    config = json.loads(prompt_file.read_text(encoding="utf-8"))
    prompt = config.get("prompt")
    if not isinstance(prompt, str) or not prompt.strip():
        raise ValueError(f"提示语文件必须包含非空字符串字段 prompt：{prompt_file}")

    result = generate_and_save_image(
        prompt,
        Path(config.get("output_dir", DEFAULT_WECHAT_COVERS_DIR)),
        model=config.get("model", DEFAULT_MODEL),
        size=config.get("size", DEFAULT_SIZE),
        output_format=config.get("output_format", DEFAULT_FORMAT),
        watermark=bool(config.get("watermark", False)),
        base_url=config.get("base_url"),
    )

    print(f"Image saved: {result.image_path}")
    print(f"Metadata saved: {result.metadata_path}")
    print(f"Source URL: {result.image_url}")
    return 0


if __name__ == "__main__":
    if len(sys.argv) == 1:
        raise SystemExit(run_from_prompt_file())
    raise SystemExit(main(["wechat-cover", *sys.argv[1:]]))

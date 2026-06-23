from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

try:
    from dotenv import load_dotenv
except ImportError:  # pragma: no cover - only used before dependencies are installed
    load_dotenv = None


AGENT_PLAN_BASE_URL = "https://ark.cn-beijing.volces.com/api/plan/v3"
DEFAULT_MODEL = "doubao-seedream-5.0-lite"
DEFAULT_SIZE = "2K"
DEFAULT_FORMAT = "png"

# 仓库根目录：python/my_generate_images/config.py -> parents[2]。
# 输出目录用绝对路径，无论在哪个工作目录运行都落到根 outputs/ 下。
REPO_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_IMAGES_DIR = REPO_ROOT / "outputs" / "images"
DEFAULT_WECHAT_COVERS_DIR = REPO_ROOT / "outputs" / "wechat_covers"


@dataclass(frozen=True)
class ArkSettings:
    api_key: str
    base_url: str = AGENT_PLAN_BASE_URL
    model: str = DEFAULT_MODEL


def load_settings(model: str | None = None, base_url: str | None = None) -> ArkSettings:
    if load_dotenv is not None:
        load_dotenv(REPO_ROOT / ".env")

    api_key = os.getenv("AGENT_API_KEY")
    if not api_key:
        raise RuntimeError(
            "AGENT_API_KEY is not set. Create a .env file from .env.example "
            "or set AGENT_API_KEY in your shell before generating images."
        )

    return ArkSettings(
        api_key=api_key,
        base_url=base_url or os.getenv("AGENT_BASE_URL", AGENT_PLAN_BASE_URL),
        model=model or os.getenv("IMAGE_MODEL", DEFAULT_MODEL),
    )

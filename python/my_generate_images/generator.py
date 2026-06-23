from __future__ import annotations

import json
import re
import uuid
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import requests

from .config import DEFAULT_FORMAT, DEFAULT_SIZE, ArkSettings, load_settings


@dataclass(frozen=True)
class ImageGenerationResult:
    image_path: Path
    metadata_path: Path
    image_url: str
    metadata: dict[str, Any]


def generate_and_save_image(
    prompt: str,
    output_dir: Path,
    *,
    model: str | None = None,
    size: str = DEFAULT_SIZE,
    output_format: str = DEFAULT_FORMAT,
    watermark: bool = False,
    base_url: str | None = None,
) -> ImageGenerationResult:
    settings = load_settings(model=model, base_url=base_url)
    image_url, response_summary = request_image_url(
        settings=settings,
        prompt=prompt,
        size=size,
        output_format=output_format,
        watermark=watermark,
    )

    output_dir.mkdir(parents=True, exist_ok=True)
    stem = build_file_stem(prompt)
    image_path = output_dir / f"{stem}.{output_format}"
    metadata_path = output_dir / f"{stem}.json"

    download_image(image_url, image_path)

    metadata = {
        "created_at": datetime.now(timezone.utc).isoformat(),
        "prompt": prompt,
        "model": settings.model,
        "size": size,
        "output_format": output_format,
        "watermark": watermark,
        "base_url": settings.base_url,
        "image_url": image_url,
        "image_path": str(image_path),
        "response": response_summary,
    }
    metadata_path.write_text(
        json.dumps(metadata, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    return ImageGenerationResult(
        image_path=image_path,
        metadata_path=metadata_path,
        image_url=image_url,
        metadata=metadata,
    )


def request_image_url(
    *,
    settings: ArkSettings,
    prompt: str,
    size: str,
    output_format: str,
    watermark: bool,
) -> tuple[str, dict[str, Any]]:
    try:
        from volcenginesdkarkruntime import Ark
    except ImportError as error:
        raise RuntimeError(
            "volcenginesdkarkruntime is not installed. Run: pip install -r requirements.txt"
        ) from error

    client = Ark(base_url=settings.base_url, api_key=settings.api_key)
    response = client.images.generate(
        model=settings.model,
        prompt=prompt,
        size=size,
        output_format=output_format,
        response_format="url",
        watermark=watermark,
    )

    data = getattr(response, "data", None)
    if not data:
        raise RuntimeError(f"Image API did not return data: {response!r}")

    image_url = getattr(data[0], "url", None)
    if not image_url:
        raise RuntimeError(f"Image API did not return an image URL: {response!r}")

    return image_url, summarize_response(response)


def download_image(image_url: str, image_path: Path) -> None:
    temporary_path = image_path.with_suffix(image_path.suffix + ".download")

    try:
        with requests.get(image_url, stream=True, timeout=120) as response:
            response.raise_for_status()
            with temporary_path.open("wb") as file:
                for chunk in response.iter_content(chunk_size=1024 * 1024):
                    if chunk:
                        file.write(chunk)
        temporary_path.replace(image_path)
    except Exception:
        if temporary_path.exists():
            temporary_path.unlink()
        raise


def build_file_stem(prompt: str) -> str:
    timestamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    slug = slugify(prompt)[:40].strip("-") or "image"
    suffix = uuid.uuid4().hex[:8]
    return f"{timestamp}-{slug}-{suffix}"


def slugify(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r"\s+", "-", text)
    text = re.sub(r"[^\w\-\u4e00-\u9fff]+", "", text)
    text = re.sub(r"-+", "-", text)
    return text


def summarize_response(response: Any) -> dict[str, Any]:
    if hasattr(response, "model_dump"):
        return response.model_dump(mode="json")
    if hasattr(response, "dict"):
        return response.dict()
    if hasattr(response, "__dict__"):
        return _jsonable(response.__dict__)
    return {"repr": repr(response)}


def _jsonable(value: Any) -> Any:
    if isinstance(value, dict):
        return {str(key): _jsonable(item) for key, item in value.items()}
    if isinstance(value, list | tuple):
        return [_jsonable(item) for item in value]
    if hasattr(value, "__dict__"):
        return _jsonable(value.__dict__)
    try:
        json.dumps(value)
    except TypeError:
        return repr(value)
    return value

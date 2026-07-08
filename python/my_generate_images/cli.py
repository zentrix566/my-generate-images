from __future__ import annotations

import argparse
from pathlib import Path

from .config import DEFAULT_FORMAT, DEFAULT_IMAGES_DIR, DEFAULT_MODEL, DEFAULT_SIZE, DEFAULT_WECHAT_COVERS_DIR
from .generator import generate_and_save_image
from .prompts import DEFAULT_WECHAT_TEMPLATE_FILE, build_wechat_cover_prompt


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)

    if args.command == "generate":
        result = generate_and_save_image(
            args.prompt,
            args.output_dir,
            model=args.model,
            size=args.size,
            output_format=args.output_format,
            watermark=args.watermark,
            base_url=args.base_url,
        )
    elif args.command == "wechat-cover":
        prompt = build_wechat_cover_prompt(
            args.topic,
            template_file=args.template_file,
            style=args.style,
        )
        result = generate_and_save_image(
            prompt,
            args.output_dir,
            model=args.model,
            size=args.size,
            output_format=args.output_format,
            watermark=args.watermark,
            base_url=args.base_url,
            metadata_dir=args.output_dir / "metadata",
        )
    else:  # pragma: no cover - argparse prevents this
        parser.error("Unknown command")

    print(f"Image saved: {result.image_path}")
    print(f"Metadata saved: {result.metadata_path}")
    print(f"Source URL: {result.image_url}")
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="my-generate-images",
        description="Generate images with Ark Agent Plan and save all outputs locally.",
    )
    subparsers = parser.add_subparsers(dest="command", required=True)

    generate_parser = subparsers.add_parser("generate", help="Generate an image from a prompt.")
    generate_parser.add_argument("prompt", help="Image prompt.")
    add_common_options(generate_parser, default_output_dir=DEFAULT_IMAGES_DIR)

    cover_parser = subparsers.add_parser("wechat-cover", help="Generate a WeChat official account cover image.")
    cover_parser.add_argument("topic", help="Article title or cover topic.")
    cover_parser.add_argument("--style", default=None, help="Prompt style name from the template JSON file.")
    cover_parser.add_argument(
        "--template-file",
        type=Path,
        default=DEFAULT_WECHAT_TEMPLATE_FILE,
        help="JSON file containing WeChat cover prompt templates.",
    )
    add_common_options(cover_parser, default_output_dir=DEFAULT_WECHAT_COVERS_DIR)

    return parser


def add_common_options(parser: argparse.ArgumentParser, *, default_output_dir: Path) -> None:
    parser.add_argument("--output-dir", type=Path, default=default_output_dir, help="Directory for saved images and metadata.")
    parser.add_argument("--model", default=DEFAULT_MODEL, help="Ark image model name.")
    parser.add_argument("--size", default=DEFAULT_SIZE, help="Image size passed to Ark, for example 2K.")
    parser.add_argument("--format", dest="output_format", default=DEFAULT_FORMAT, help="Output format, for example png or jpeg.")
    parser.add_argument("--base-url", default=None, help="Override Ark base URL. Defaults to Agent Plan URL.")
    parser.add_argument("--watermark", action="store_true", help="Request a watermarked image.")

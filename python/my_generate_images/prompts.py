from __future__ import annotations

import json
from pathlib import Path
from string import Formatter
from typing import Any

# 模板文件位于 python/prompts/ 下，路径相对包目录计算，不依赖运行时工作目录。
DEFAULT_WECHAT_TEMPLATE_FILE = Path(__file__).resolve().parent.parent / "prompts" / "wechat_cover_templates.json"


class PromptTemplateError(ValueError):
    pass


def build_wechat_cover_prompt(
    topic: str,
    *,
    template_file: Path = DEFAULT_WECHAT_TEMPLATE_FILE,
    style: str | None = None,
) -> str:
    templates = load_prompt_templates(template_file)
    style_name = style or templates.get("default_style")
    if not style_name:
        raise PromptTemplateError(f"No style specified and no default_style found in {template_file}.")

    styles = templates.get("styles")
    if not isinstance(styles, dict):
        raise PromptTemplateError(f"Invalid prompt template file: {template_file}. Missing styles object.")

    style_config = styles.get(style_name)
    if not isinstance(style_config, dict):
        available = ", ".join(sorted(styles)) or "none"
        raise PromptTemplateError(f"Unknown style '{style_name}'. Available styles: {available}.")

    template = style_config.get("template")
    if not isinstance(template, str) or not template.strip():
        raise PromptTemplateError(f"Style '{style_name}' in {template_file} does not contain a template string.")

    return render_template(template, topic=topic)


def load_prompt_templates(template_file: Path) -> dict[str, Any]:
    if not template_file.exists():
        raise PromptTemplateError(f"Prompt template file not found: {template_file}")

    try:
        return json.loads(template_file.read_text(encoding="utf-8"))
    except json.JSONDecodeError as error:
        raise PromptTemplateError(f"Invalid JSON in prompt template file {template_file}: {error}") from error


def render_template(template: str, **values: str) -> str:
    required_fields = {
        field_name
        for _, field_name, _, _ in Formatter().parse(template)
        if field_name
    }
    missing_fields = sorted(required_fields - values.keys())
    if missing_fields:
        raise PromptTemplateError(f"Template contains unsupported fields: {', '.join(missing_fields)}")
    return template.format(**values)

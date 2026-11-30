#!/usr/bin/env python3
"""Validate this suite's deliberately small YAML subset, links and JSON examples.

Uses only the standard library. This is a package check, not a general YAML parser
or a behavioral evaluation of an agent. Run from any working directory.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parents[1]
SUITE = ROOT / "skills"


def flat_fields(text: str, path: Path, errors: list[str]) -> dict[str, str]:
    """Parse the suite's flat name/description frontmatter without dependencies."""
    fields: dict[str, str] = {}
    for line in text.splitlines():
        match = re.fullmatch(r"([a-z_]+): (.+)", line)
        if not match:
            errors.append(f"{path}: unsupported frontmatter line: {line!r}")
            continue
        key, value = match.groups()
        if key in fields:
            errors.append(f"{path}: duplicate key {key}")
        fields[key] = value
    return fields


def check_markdown(path: Path, errors: list[str]) -> int:
    """Check closed fences, JSON syntax, and relative file links outside code."""
    fence: str | None = None
    language = ""
    code: list[str] = []
    links = 0
    for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        marker = re.match(r"^\s*(`{3,}|~{3,})(.*)$", line)
        if marker:
            if fence is None:
                fence, language = marker.group(1), marker.group(2).strip()
                code = []
            elif marker.group(1)[0] == fence[0] and len(marker.group(1)) >= len(fence) and not marker.group(2).strip():
                if language == "json":
                    try:
                        json.loads("\n".join(code))
                    except json.JSONDecodeError as exc:
                        errors.append(f"{path}:{number}: invalid fenced JSON: {exc}")
                fence = None
            continue
        if fence is not None:
            code.append(line)
            continue
        for target in re.findall(r"\[[^\]]*\]\(([^)]+)\)", line):
            target = target.strip("<>")
            if urlsplit(target).scheme or target.startswith("#"):
                continue
            destination = unquote(target.split("#", 1)[0])
            if destination and not (path.parent / destination).resolve().is_file():
                errors.append(f"{path}:{number}: missing linked file {destination}")
            links += 1
    if fence is not None:
        errors.append(f"{path}: unclosed code fence")
    return links


def validate() -> int:
    errors: list[str] = []
    skills = sorted(SUITE.glob("*/SKILL.md"))
    if not skills:
        errors.append(f"{SUITE}: no skills found")
    for path in skills:
        text = path.read_text(encoding="utf-8")
        match = re.match(r"\A---\n(.*?)\n---\n", text, re.DOTALL)
        if not match:
            errors.append(f"{path}: missing frontmatter")
            continue
        fields = flat_fields(match.group(1), path, errors)
        name = fields.get("name", "")
        if name != path.parent.name or len(name) > 64 or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", name):
            errors.append(f"{path}: invalid name or directory mismatch")
        description = fields.get("description", "")
        if not description or len(description) > 1024 or any(char in description for char in "<>"):
            errors.append(f"{path}: invalid description")
        if set(fields) != {"name", "description"}:
            errors.append(f"{path}: expected name and description only")
        metadata = path.parent / "agents" / "openai.yaml"
        if not metadata.is_file():
            errors.append(f"{path}: missing UI metadata")
            continue
        ui_lines = metadata.read_text(encoding="utf-8").splitlines()
        if not ui_lines or ui_lines[0] != "interface:":
            errors.append(f"{metadata}: expected interface block")
            continue
        ui: dict[str, str] = {}
        for line in ui_lines[1:]:
            field = re.fullmatch(r"  ([a-z_]+): (\".*\")", line)
            if field is None:
                errors.append(f"{metadata}: unsupported UI line {line!r}")
                continue
            try:
                value = json.loads(field.group(2))
                if field.group(1) in ui:
                    errors.append(f"{metadata}: duplicate UI field {field.group(1)}")
                ui[field.group(1)] = value
            except json.JSONDecodeError as exc:
                errors.append(f"{metadata}: invalid quoted string: {exc}")
        if not ui.get("display_name") or not 25 <= len(ui.get("short_description", "")) <= 64:
            errors.append(f"{metadata}: invalid display name or short description length")
        if f"${name}" not in ui.get("default_prompt", ""):
            errors.append(f"{metadata}: default prompt must invoke ${name}")

    markdown = sorted(SUITE.rglob("*.md")) + sorted((ROOT / "docs" / "agent-development").rglob("*.md"))
    links = sum(check_markdown(path, errors) for path in markdown)
    examples = sorted(SUITE.rglob("*.json"))
    for path in examples:
        try:
            json.loads(path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            errors.append(f"{path}: invalid JSON: {exc}")
    if errors:
        print("\n".join(errors), file=sys.stderr)
        return 1
    print(f"Validated {len(skills)} skills, {len(markdown)} Markdown files, {links} relative links and {len(examples)} JSON assets.")
    print("Package checks only; model behavior and external URLs require separate evaluation.")
    return 0


if __name__ == "__main__":
    raise SystemExit(validate())

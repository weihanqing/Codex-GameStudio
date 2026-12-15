"""Create an isolated, offline Three.js prototype from the adapted Studio starter."""
import argparse
import html
import shutil
from datetime import date
from pathlib import Path


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--title", default="云端信使")
    parser.add_argument("--question", default="左右切换航线、穿过光环的操作是否直观？")
    parser.add_argument("--tune", action="store_true", help="include Studio local sliders")
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1] / "assets"
    target = args.output.absolute()
    if target.exists() or target.is_symlink():
        parser.error(f"Refusing to overwrite an existing path: {target}")
    title = " ".join(args.title.split())
    question = " ".join(args.question.split())
    if not title or not question:
        parser.error("Title and question must contain text.")
    shutil.copytree(root / "starter", target)
    (target / "evidence").mkdir()
    page = target / "index.html"
    tune = '<script src="tune.js"></script>' if args.tune else ""
    if args.tune:
        shutil.copyfile(root / "tune.js", target / "tune.js")
    template = page.read_text(encoding="utf-8")
    content = template.replace("@TUNE@", tune).replace("@TITLE@", html.escape(title))
    page.write_text(content, encoding="utf-8")
    (target / "brief.md").write_text(
        f"# {title}\n\n{date.today()} · Three.js 0.186.1\n\n## Question\n{question}\n\n"
        "## Pitch\n\n## Core loop\n\n## Goal & fail state\n\n## Features\n\n"
        "## Look and references\n\n## First minute\n\n## Challenge\n\n"
        "## Out of scope\n\n## Build order\n\n## Playtest notes\n", encoding="utf-8")
    print(page.resolve().as_uri())


if __name__ == "__main__":
    main()

"""Look up bundled workflows and roles without modifying the game project."""
import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "references"


def check_catalog(entries, aliases):
    for key, entry in entries.items():
        path = (ROOT / entry["path"]).resolve()
        if ROOT not in path.parents or not path.is_file():
            raise ValueError(f"Invalid catalog path for {key}")
        content = path.read_text(encoding="utf-8")
        if not content.strip() or "!" + chr(96) + "bash " in content:
            raise ValueError(f"Invalid guide for {key}")
        for role in entry.get("roles", []):
            if "role/" + role not in entries:
                raise ValueError(f"Unknown role {role} in {key}")
    for alias, target in aliases.items():
        if target not in entries:
            raise ValueError(f"Unknown target for {alias}")
    roles = sum(key.startswith("role/") for key in entries)
    print(f"OK: {len(entries) - roles} workflows, {roles} roles, {len(aliases)} aliases")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument("name", nargs="?", help="Workflow, alias or role")
    group.add_argument("--search", help="Search names and descriptions")
    group.add_argument("--check", action="store_true", help="Check the local catalog")
    options = parser.parse_args()
    data = json.loads((ROOT / "index.json").read_text(encoding="utf-8"))
    entries = data["entries"]
    if options.check:
        check_catalog(entries, data["aliases"])
    elif options.name:
        name = options.name.lstrip("/")
        key = data["aliases"].get(name, name)
        if key not in entries:
            key = "role/" + key
        if key not in entries:
            parser.error("Unknown workflow or role. Use --search or run without a name.")
        entry = entries[key]
        print(key, entry["description"], ROOT / entry["path"], sep="\n")
        for role in entry.get("roles", []):
            print("role:", ROOT / entries["role/" + role]["path"])
    else:
        query = (options.search or "").casefold()
        for key, entry in entries.items():
            if query in (key + " " + entry["description"]).casefold():
                print(key, entry["description"])


if __name__ == "__main__":
    main()

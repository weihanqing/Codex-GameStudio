# project-settings

Use the Codex Game Studio execution rules in the root SKILL.md. Read role files for sequential reviews. Treat shell fragments and [manual step] labels as descriptions only. Use bundled tools or authorized project equivalents. Skip unavailable integrations and report missing evidence.

# /project-settings — view or change project config

Manages `project.yaml` (team-wide config, committed) and `project.local.yaml`
(per-developer overrides, gitignored). Use this skill to inspect current
settings or change them without manually editing YAML.

**Automation mode**: Resolve `modes.automation` (`project.local.yaml` →
`project.yaml` → default `collaborative`). The approval gates in Phase 4 and
Phase 5 follow the pattern in `@studio/docs/automation-modes.md`. **Note**:
writing to `project.yaml` is a `schema_changes` decision (a default
`automation_always_ask` category), so `/project-settings` confirms config writes even
in `autonomous` mode unless the user has removed `schema_changes` from their
always-ask list.

## Phase 0: Parse Arguments

Determine which of the four forms the user invoked:

| Form | Mode |
|------|------|
| `/project-settings` (no args) | **View-all** (Phase 2) |
| `/project-settings <key>` (single arg, no `=`) | **View-one** (Phase 3) |
| `/project-settings <key>=<value>` (single arg with `=`) | **Set-yaml** (Phase 4) |
| `/project-settings --local <key>=<value>` (`--local` prefix) | **Set-local** (Phase 5) |

For Set-yaml and Set-local, `<key>` is a dotted YAML path (e.g.
`modes.review_mode`, `testing.strict.logic`) and `<value>` is the new value.

**Empty-operand validation:** After splitting the `key=value` operand on
`=`, if either `<key>` or `<value>` is empty, this is malformed — route to
Phase 6 (usage) rather than attempting the write. The rule applies in both
Set-yaml and Set-local routing: for `--local`, strip the `--local` token
first, then check the remaining operand the same way (so `/project-settings --local =foo`
and `/project-settings --local key=` both go to Phase 6).

Anything else that doesn't match the four forms above → Phase 6 (usage).

## Phase 1: Read project configuration

Read project.yaml and project.local.yaml if present. Use local overrides before shared values. A missing value stays unset unless the project defines a default.

## Phase 2: View all

List relevant settings and their sources. Redact secret values.

## Phase 3: View one

Return the effective value and source for the requested key. Flag unknown keys.

## Phase 4: Set shared settings

Check the project schema and confirm the requested scope. Edit only the requested keys in project.yaml. Preserve unrelated formatting and comments. Read back the result.

## Phase 5: Set local settings

Apply the same procedure to project.local.yaml. Check whether the file is ignored before putting private preferences there.

## Phase 6: Usage

Use the forms in Phase 0. Do not write a file for invalid input.

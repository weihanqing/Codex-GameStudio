---
name: codex-game-studio
description: "Codex Game Studio 用于游戏项目接入、玩法与系统设计、可玩原型、技术架构、制作排期、跨专业评审、测试计划及发布准备。支持按工作流名称或角色调用。"
license: MIT
---

# Codex Game Studio

以本文件所在目录为 ROOT。在目标项目内遵守该项目的约定和用户给定的范围。使用对话语言回复。

## 选择工作流

- 用户给出工作流时，去掉可选的前导斜杠，读取 `references/workflows/<name>/guide.md`。例如 `$codex-game-studio team-ui 评审背包界面`。help、settings、changelog 分别对应 next-step、project-settings、write-changelog。
- 按需查阅[工作流和角色目录](references/catalog.md)。角色资料位于 `references/roles/<name>.md`。也可用 `python -X utf8 "<ROOT>/scripts/studio.py" <name>` 查看路径和角色，用 `--search 关键词` 搜索英文目录。
- 新构思选 brainstorm，原型选 prototype，体验切片选 vertical-slice。已有工程按需用 adopt 或 project-stage-detect。玩法与制作可选 quick-design、design-system、create-architecture、create-stories、dev-story。跨专业评审用 team-*，测试计划用 qa-plan，发布准备选 release-checklist。
- 创建新的离线 Three.js 游戏时，先明确玩家操作和要验证的问题，再用 `python -X utf8 "<ROOT>/scripts/new_game.py" "<新目录>" --title "游戏名" --question "验证问题"` 创建工程。可加 `--tune`。按简报替换示例玩法，保留可调参数和可重复的模拟时钟。按授权实际检查操作、胜负、重试及控制台。已有项目沿用其原有工具链。

## 执行约定

1. 工作流内部的 references/ 相对于该 guide.md。@studio/ 指 ROOT/references/，@project/ 指目标工程。按需读取已有项目配置，缺少配置时用能完成任务的简化流程。不要向目标工程复制整个技能。
2. 将 /name 理解为同一技能的流程名。角色和团队默认在当前会话依次评审，说明采用的视角。只有实际进行了独立复核，才能报告独立结论。
3. 参考资料中的工具名、钩子、脚本片段、模型设置和审批示例仅表达流程意图。[manual step] 表示手动步骤，[external tooling] 表示未打包的外部集成。不要将它们当成可执行命令或真实路径。仅使用当前可用且已授权的工具。包内脚本仅有 studio.py 和 new_game.py。
4. 保留用户已有工作。仅在用户授权范围内编辑、编译、运行和测试。流程示例不授权提交、推送、发布、联网配置、自动审批或更改全局权限。区分实际完成、待验证与需用户决定的事项。

原作 Donchitos，MIT 许可。版本和条目见 [index.json](references/index.json)。

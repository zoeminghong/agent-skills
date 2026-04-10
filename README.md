# Agent Skills

Claude Code Agent Skills 集合仓库。包含一系列可复用的技能模块，用于扩展 Claude Code 的能力。

## 可用 Skills

| Skill | 描述 |
|-------|------|
| [fetch-yapi-doc](./skills/fetch-yapi-doc/SKILL.md) | 使用 chrome-devtools 获取 YAPI 文档的 API 信息，自动解析并整理成结构化的 Markdown 格式文档（只读模式） |
| [hmac-request](./skills/hmac-request/SKILL.md) | HMAC-SHA256 鉴权的 HTTP API 调用工具，支持交互式输入 URL/Method/Data 参数 |

## 使用方式

在 Claude Code 中通过斜杠命令调用 skill：

```
/fetch-yapi-doc
```

## Skill 开发规范

每个 skill 应包含以下文件：

```
skills/
└── {skill-name}/
    └── SKILL.md      # Skill 定义文件
```

### SKILL.md 格式

```markdown
---
name: {skill-name}
description: {简短描述}
---

# {Skill Title}

{详细说明}
```

## 贡献

欢迎提交新的 skill 或改进现有 skill。

## 许可证

MIT License
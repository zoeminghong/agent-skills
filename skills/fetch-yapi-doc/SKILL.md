---
name: fetch-yapi-doc
description: 使用 chrome-devtools 获取 YAPI 文档的 API 信息，自动解析并整理成结构化的 Markdown 格式文档（只读模式）
version: 1.0.0
---

# Fetch YAPI Doc Skill

用于从 YAPI 平台获取接口文档信息，自动解析并生成结构化的 API 文档。

**重要：此 Skill 为只读模式，仅用于查看 YAPI 文档数据，禁止对 YAPI 进行任何修改操作。**

## 功能

- 自动导航到 YAPI 文档页面（只读）
- 解析接口基本信息（名称、路径、方法、状态等）
- 提取请求参数（Headers、Query、Body）
- 提取返回数据结构
- 自动展开所有嵌套字段，展示完整结构
- 生成请求/响应示例
- 可选保存文档到本地文件

## 重要限制

**严格禁止以下操作**：
- 点击"编辑"、"删除"、"添加"等修改按钮
- 修改接口定义、参数、返回数据等任何内容
- 创建、删除或修改接口分类
- 修改任何 YAPI 配置项
- 提交任何表单或确认对话框

**允许的操作**：
- 导航到指定 URL
- 获取页面快照
- 点击展开按钮（+号）查看嵌套字段
- 滚动页面查看内容
- 关闭非修改性质的弹窗（如"添加接口"弹窗）

如果用户请求修改 YAPI 内容，必须拒绝并说明此 Skill 仅支持只读操作。

## 使用方式

用户输入 `/fetch-yapi-doc` 后：

1. **提供 YAPI 文档 URL**（必须）
   - 如果用户未提供，提示用户输入
   - URL 格式：`https://yapi.pro/project/{projectId}/interface/api/{apiId}`

2. **解析并展示 API 文档**
   - 基本信息
   - 请求参数（完整展开嵌套结构）
   - 返回数据（完整展开嵌套结构）
   - 请求示例
   - 响应示例

3. **保存到文件**（可选）
   - 默认不保存
   - 如需保存，询问用户文件保存路径

## 输出格式

### 基本信息部分

| 字段 | 值 |
|------|-----|
| 接口名称 | {name} |
| 接口路径 | {method} {path} |
| 创建人 | {creator} |
| 状态 | {status} |
| 更新时间 | {updateTime} |
| Tag | {tags} |
| Mock地址 | {mockUrl} |

### 请求参数部分

**Headers**：表格形式展示

**Body**：表格形式展示，包含：
- 字段名称
- 类型
- 是否必须
- 默认值
- 备注
- 其他信息（如 format、min/max 等）

嵌套对象和数组需要完整展开，使用缩进或层级标识展示。

### 返回数据部分

表格形式展示，结构与请求参数类似，嵌套字段完整展开。

### 示例部分

**请求示例**：JSON 格式

**响应示例**：JSON 格式

## 账号密码配置

如果 YAPI 需要登录，按以下顺序获取账号密码：

1. **优先从配置文件读取**：读取项目根目录下的 `.env/config.json` 文件中的 `env` 字段
   ```json
   {
     "env": {
       "YAPI_USERNAME": "your-username",
       "YAPI_PASSWORD": "your-password"
     }
   }
   ```

2. **配置不存在时提示用户**：如果配置文件不存在或 `env` 中没有 `YAPI_USERNAME`/`YAPI_PASSWORD`，则提示用户提供账号密码

## 依赖检查与自动安装

### 步骤 1: 检查 chrome-devtools MCP 工具是否可用

在执行任何操作前，先检查 chrome-devtools MCP 工具是否可用：

```
检查 mcp__chrome-devtools__navigate_page 工具是否存在于可用工具列表中。
```

**判断逻辑**：
- 如果工具可用 → 继续执行正常流程
- 如果工具不可用 → 进入步骤 2 自动安装

### 步骤 2: 自动安装 chrome-devtools-mcp 插件

当 chrome-devtools MCP 不可用时，执行以下安装流程：

1. **检查 npm 是否安装**：
   ```bash
   npm --version
   ```
   如果 npm 未安装，提示用户先安装 Node.js

2. **安装 chrome-devtools-mcp 插件**：
   提示用户执行以下命令安装插件：
   ```
   /install chrome-devtools-mcp
   ```

   或者手动安装：
   ```bash
   npm install -g chrome-devtools-mcp
   ```

3. **配置 Claude Code MCP**：
   安装完成后，需要重启 Claude Code 或重新加载配置

4. **验证安装**：
   再次检查 `mcp__chrome-devtools__navigate_page` 工具是否可用

### 安装流程伪代码

```
function checkAndInstallDependencies():
    if isToolAvailable("mcp__chrome-devtools__navigate_page"):
        return "chrome-devtools available"

    // 尝试自动安装
    print("chrome-devtools MCP 工具未安装，正在自动安装...")

    result = executeCommand("/install chrome-devtools-mcp")

    if result.success:
        print("安装成功，请重启 Claude Code 后重试")
        return "installation_complete"
    else:
        print("自动安装失败，使用备选方案（WebFetch + YAPI API）")
        return "use_fallback"
```

## 执行流程

1. **检查依赖**
   - 调用依赖检查函数
   - 根据返回结果选择执行路径

2. **路径 A: chrome-devtools 可用**
   - 导航到 YAPI 页面
   - 检查登录状态
   - 获取页面快照
   - 解析 API 信息
   - 展开嵌套字段
   - 生成文档

4. **检查用户是否提供了 YAPI URL**
   - 未提供：提示用户输入 URL
   - 已提供：继续下一步

5. 使用 chrome-devtools 导航到 YAPI 页面

6. **检查登录状态**
   - 如果页面显示登录页面，执行登录流程：
     a. 读取 `.env/config.json` 中的 `env.YAPI_USERNAME` 和 `env.YAPI_PASSWORD`
     b. 如果配置存在：使用配置的账号密码自动登录
     c. 如果配置不存在：提示用户提供账号密码，然后登录
   - 如果已登录：继续下一步

7. 获取页面快照，提取 API 信息

8. 展开所有嵌套字段
   - 点击展开按钮（+号）
   - 递归获取完整结构
   - **注意**：如果展开操作触发了非预期的弹窗（如"添加接口"），立即关闭

9. 解析并整理数据
   - 基本信息
   - 请求参数
   - 返回数据

10. 生成 Markdown 格式文档

11. 输出到对话中

12. 询问是否保存到文件
    - 是：询问保存路径，写入文件
    - 否：结束

## 依赖

- **首选**：chrome-devtools MCP 工具（通过 `/install chrome-devtools-mcp` 安装）
- YAPI 账号密码（配置在 `.env/config.json` 或由用户提供）

## 注意事项

- 确保 chrome-devtools MCP 服务可用
- 账号密码优先从 `.env/config.json` 的 `env` 中读取 `YAPI_USERNAME` 和 `YAPI_PASSWORD`
- 对于复杂嵌套结构，需要多次点击展开按钮
- 部分字段可能未定义详细结构，以实际文档为准
- **此 Skill 严格限制为只读模式，禁止对 YAPI 进行任何修改操作**
- 如果出现"添加接口"、"编辑"等弹窗，必须立即关闭，不可提交
- 登录操作仅用于获取文档数据，不进行任何其他操作

---
name: hmac-request
description: HMAC-SHA256 鉴权的 HTTP API 调用工具，支持交互式输入 URL/Method/Data 参数
version: 1.0.0
---

# HMAC Request Skill

用于调用需要 HMAC-SHA256 鉴权的内部 API 接口。

## 功能

- 支持 GET/POST/PUT/DELETE 等 HTTP 方法
- 自动生成 HMAC-SHA256 签名
- 支持自定义配置文件
- 响应结果自动 JSON 格式化展示
- 可选保存响应到文件

## 使用方式

用户输入 `/hmac-request` 后，按提示输入：
1. 请求 URL
2. HTTP 方法（GET/POST/PUT/DELETE，默认 GET）
3. 请求体（POST/PUT 时，JSON 格式）
4. Query 参数（可选）
5. 配置文件路径（可选，默认 scripts/hmac-config.json）
6. 是否保存响应到文件（可选）

## 配置文件格式

JSON 格式，包含 accessKey 和 secretKey：

```json
{
  "accessKey": "your-access-key",
  "secretKey": "your-secret-key"
}
```

## 签名算法

```
签名串 = {method}\n{urlPath}\n{sortedQueryParams}\n{accessKey}\n{date}\n
签名 = Base64(HmacSHA256(签名串, secretKey))
```

请求头：
- X-DATE: GMT 时间
- X-HMAC-SIGNATURE: 签名值
- X-HMAC-ACCESS-KEY: accessKey
- X-HMAC-ALGORITHM: hmac-sha256

## 执行流程

1. 询问用户请求参数（URL、Method、Data 等）
2. 加载配置文件获取 accessKey/secretKey
3. 生成 HMAC 签名
4. 发送 HTTP 请求
5. 展示响应结果（JSON 格式化）
6. 如需保存，写入指定文件

## 依赖

- Node.js
- scripts/hmac-request.js
- scripts/hmac-config.json（或用户指定的配置文件）
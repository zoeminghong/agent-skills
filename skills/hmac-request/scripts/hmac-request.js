#!/usr/bin/env node

/**
 * HMAC-SHA256 API 调用工具
 *
 * 使用方式:
 *   node hmac-request.js --url <url> --method <method> [--data <json_body>] [--params <query_params>]
 *
 * 示例:
 *   # GET 请求
 *   node hmac-request.js --url "https://api.example.com/users" --method GET --params "page=1&size=10"
 *
 *   # POST 请求
 *   node hmac-request.js --url "https://api.example.com/orders" --method POST --data '{"productId":123,"quantity":5}'
 *
 * 参数说明:
 *   --url      请求地址（必填）
 *   --method   HTTP 方法：GET/POST/PUT/DELETE（默认 GET）
 *   --data     请求体 JSON 字符串（POST/PUT 时使用）
 *   --params   Query 参数字符串，如 "key1=value1&key2=value2"
 *   --header   自定义请求头，JSON 格式，如 '{"X-Custom":"value"}'
 *   --config   配置文件路径（默认 scripts/hmac-.env）
 */

const https = require('https');
const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

// 解析命令行参数
function parseArgs() {
    const args = {};
    const rawArgs = process.argv.slice(2);

    for (let i = 0; i < rawArgs.length; i++) {
        if (rawArgs[i].startsWith('--')) {
            const key = rawArgs[i].substring(2);
            const value = rawArgs[i + 1];
            if (value && !value.startsWith('--')) {
                args[key] = value;
                i++;
            } else {
                args[key] = true;
            }
        }
    }

    return args;
}

// 加载配置文件
function loadConfig(configPath) {
    const defaultPath = path.join(__dirname, '.env');
    const filePath = configPath || defaultPath;

    if (!fs.existsSync(filePath)) {
        console.error(`配置文件不存在: ${filePath}`);
        console.error('请创建配置文件并填入 accessKey 和 secretKey');
        process.exit(1);
    }

    const content = fs.readFileSync(filePath, 'utf8');
    const config = {};

    // 支持两种格式：JSON 或 key=value
    if (content.trim().startsWith('{')) {
        // JSON 格式
        Object.assign(config, JSON.parse(content));
    } else {
        // key=value 格式
        content.split('\n').forEach(line => {
            const trimmed = line.trim();
            if (trimmed && !trimmed.startsWith('#')) {
                const [key, ...valueParts] = trimmed.split('=');
                if (key && valueParts.length > 0) {
                    // 移除可能的引号
                    let value = valueParts.join('=').trim();
                    if ((value.startsWith('"') && value.endsWith('"')) ||
                        (value.startsWith("'") && value.endsWith("'"))) {
                        value = value.slice(1, -1);
                    }
                    config[key.trim()] = value;
                }
            }
        });
    }

    return config;
}

// 解析 URL
function parseUrl(urlString) {
    const urlObj = new URL(urlString);
    return {
        protocol: urlObj.protocol,
        hostname: urlObj.hostname,
        port: urlObj.port || (urlObj.protocol === 'https:' ? 443 : 80),
        path: urlObj.pathname,
        existingQuery: urlObj.searchParams.toString()
    };
}

// 解析 query 参数并排序
function parseAndSortQueryParams(paramsString, existingQuery) {
    const params = {};

    // 解析已有 query 参数
    if (existingQuery) {
        existingQuery.split('&').forEach(pair => {
            const [key, value] = pair.split('=');
            if (key) params[key] = value || '';
        });
    }

    // 解析传入的 query 参数
    if (paramsString) {
        paramsString.split('&').forEach(pair => {
            const [key, value] = pair.split('=');
            if (key) params[key] = value || '';
        });
    }

    // 排序并拼接
    const keys = Object.keys(params).sort();
    const paramPairs = keys.map(key => `${key}=${encodeURIComponent(params[key])}`);

    return paramPairs.join('&');
}

// 生成 HMAC 签名
function generateHmacSignature(method, urlPath, queryParams, accessKey, date, secretKey) {
    const stringSignTemp = `${method}\n${urlPath}\n${queryParams}\n${accessKey}\n${date}\n`;
    console.log('签名原文:');
    console.log(stringSignTemp);
    console.log('---');

    const hmac = crypto.createHmac('sha256', secretKey);
    hmac.update(stringSignTemp);
    const signature = hmac.digest('base64');

    return signature;
}

// 发送 HTTP 请求
function sendRequest(urlInfo, method, headers, body) {
    const options = {
        hostname: urlInfo.hostname,
        port: urlInfo.port,
        path: urlInfo.path + (urlInfo.queryString ? '?' + urlInfo.queryString : ''),
        method: method,
        headers: headers
    };

    console.log('请求信息:');
    console.log(`${method} ${urlInfo.protocol}//${urlInfo.hostname}:${urlInfo.port}${options.path}`);
    console.log('请求头:');
    Object.entries(headers).forEach(([k, v]) => console.log(`  ${k}: ${v}`));
    if (body) {
        console.log('请求体:');
        console.log(`  ${body}`);
    }
    console.log('---');

    const requester = urlInfo.protocol === 'https:' ? https : http;

    return new Promise((resolve, reject) => {
        const req = requester.request(options, (res) => {
            let data = '';

            res.on('data', chunk => {
                data += chunk;
            });

            res.on('end', () => {
                resolve({
                    statusCode: res.statusCode,
                    headers: res.headers,
                    body: data
                });
            });
        });

        req.on('error', (e) => {
            reject(e);
        });

        if (body) {
            req.write(body);
        }

        req.end();
    });
}

// 主函数
async function main() {
    const args = parseArgs();

    if (!args.url) {
        console.error('缺少必填参数 --url');
        console.error('使用方式: node hmac-request.js --url <url> --method <method>');
        process.exit(1);
    }

    // 加载配置
    const config = loadConfig(args.config);
    const { accessKey, secretKey } = config;

    if (!accessKey || !secretKey || accessKey === 'your-access-key-here') {
        console.error('请先在配置文件中填入正确的 accessKey 和 secretKey');
        process.exit(1);
    }

    // 解析参数
    const method = (args.method || 'GET').toUpperCase();
    const urlInfo = parseUrl(args.url);
    const queryParams = parseAndSortQueryParams(args.params, urlInfo.existingQuery);
    const body = args.data || null;

    // 构建请求路径（不含 query）
    const urlPath = urlInfo.path;

    // 生成签名
    const date = new Date().toGMTString();
    const signature = generateHmacSignature(method, urlPath, queryParams, accessKey, date, secretKey);

    // 构建请求头
    const headers = {
        'X-DATE': date,
        'X-HMAC-SIGNATURE': signature,
        'X-HMAC-ACCESS-KEY': accessKey,
        'X-HMAC-ALGORITHM': 'hmac-sha256',
        'Content-Type': 'application/json'
    };

    // 添加自定义请求头
    if (args.header) {
        try {
            const customHeaders = JSON.parse(args.header);
            Object.assign(headers, customHeaders);
        } catch (e) {
            console.error('自定义请求头 JSON 解析失败:', args.header);
            process.exit(1);
        }
    }

    // 构建 URL query 字符串
    urlInfo.queryString = queryParams;

    // 发送请求
    try {
        const response = await sendRequest(urlInfo, method, headers, body);

        console.log('响应结果:');
        console.log(`状态码: ${response.statusCode}`);
        console.log('响应头:');
        Object.entries(response.headers).forEach(([k, v]) => console.log(`  ${k}: ${v}`));
        console.log('响应体:');

        // 尝试格式化 JSON
        try {
            const jsonBody = JSON.parse(response.body);
            console.log(JSON.stringify(jsonBody, null, 2));
        } catch {
            console.log(response.body);
        }
    } catch (e) {
        console.error('请求失败:', e.message);
        process.exit(1);
    }
}

main();

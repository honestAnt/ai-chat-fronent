# Chat 模块接口测试文档

## 测试环境
- 服务地址: `http://localhost:8080`
- 通用 Header: `X-Tenant-Id: 1`
- 接口文档地址：[接口地址](http://localhost:8080/v3/api-docs)
---

## 一、ChatSessionController 接口测试

**基础路径**: `/abioclaw/v1/chat/sessions`

### 1. 创建会话 (Create Session)

**接口**: `POST /abioclaw/v1/chat/sessions`

**请求头**:
- `Content-Type: application/json`
- `X-Tenant-Id: 1`

**请求体**:
```json
{
  "agentId": 1
}
```

**测试命令**:
```bash
curl -X POST "http://localhost:8080/abioclaw/v1/chat/sessions" \
  -H "Content-Type: application/json" \
  -H "X-Tenant-Id: 1" \
  -d '{"agentId": 1}'
```

**预期**: 返回创建的会话信息，包含 `id`, `agentId`, `contextStrategy` 等字段

---

### 2. 分页查询会话列表 (List Sessions)

**接口**: `GET /abioclaw/v1/chat/sessions`

**请求头**:
- `X-Tenant-Id: 1`

**Query 参数**:
- `agentId` (可选): 按 Agent 筛选
- `page` (可选, 默认 1): 页码
- `pageSize` (可选, 默认 10): 每页数量

**测试命令**:
```bash
curl -X GET "http://localhost:8080/abioclaw/v1/chat/sessions?page=1&pageSize=10" \
  -H "X-Tenant-Id: 1"
```

**预期**: 返回分页的会话列表

---

### 3. 获取单个会话 (Get Session)

**接口**: `GET /abioclaw/v1/chat/sessions/{sessionId}`

**请求头**:
- `X-Tenant-Id: 1`

**测试命令**:
```bash
curl -X GET "http://localhost:8080/abioclaw/v1/chat/sessions/1" \
  -H "X-Tenant-Id: 1"
```

**预期**: 返回指定会话详情

---

### 5. 删除会话 (Delete Session)

**接口**: `DELETE /abioclaw/v1/chat/sessions/{sessionId}`

**请求头**:
- `X-Tenant-Id: 1`

**测试命令**:
```bash
curl -X DELETE "http://localhost:8080/abioclaw/v1/chat/sessions/1" \
  -H "X-Tenant-Id: 1"
```

**预期**: 返回 `true`

---

### 6. 分页查询消息 (List Messages)

**接口**: `GET /abioclaw/v1/chat/sessions/{sessionId}/messages`

**请求头**:
- `X-Tenant-Id: 1`

**Query 参数**:
- `page` (可选, 默认 1)
- `pageSize` (可选, 默认 20)

**测试命令**:
```bash
curl -X GET "http://localhost:8080/abioclaw/v1/chat/sessions/1/messages?page=1&pageSize=20" \
  -H "X-Tenant-Id: 1"
```

**预期**: 返回分页的消息列表

---

### 7. 获取最近消息 (Recent Messages)

**接口**: `GET /abioclaw/v1/chat/sessions/{sessionId}/messages/recent`

**请求头**:
- `X-Tenant-Id: 1`

**Query 参数**:
- `limit` (可选, 默认 10)

**测试命令**:
```bash
curl -X GET "http://localhost:8080/abioclaw/v1/chat/sessions/1/messages/recent?limit=5" \
  -H "X-Tenant-Id: 1"
```

**预期**: 返回最近的消息列表


---

### 11. AI 对话 (Chat)

**接口**: `POST /abioclaw/v1/chat/sessions/{sessionId}/chat`

**请求头**:
- `Content-Type: application/json`
- `X-Tenant-Id: 1`

**请求体**:
```json
{
  "content": "你好，请介绍一下你自己",
  "stream": false
}
```

**测试命令**:
```bash
curl -X POST "http://localhost:8080/abioclaw/v1/chat/sessions/1/chat" \
  -H "Content-Type: application/json" \
  -H "X-Tenant-Id: 1" \
  -d '{"content": "你好，请介绍一下你自己", "stream": false}'
```

**预期**: 返回 AI 响应，包含 `content`, `role`, `totalTokens` 等字段

---


### 获取智能体列表
**接口**: `POST /abioclaw/v1/chat/sessions/{sessionId}/chat`

**请求头**:
- `Content-Type: application/json`
- `X-Tenant-Id: 1`

**测试命令**:
```bash
curl --location --request GET 'http://localhost:8080/abioclaw/v1/agents?page=1&pageSize=10' \
--header 'X-Tenant: 1' \
--header 'X-TENANT-USER: 1' \
--header 'x-app-version: 1.2.0' \
--header 'X-Language: en_US'
```
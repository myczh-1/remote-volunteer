
# 一、产品目标（必须明确）

## 🎯 核心目标

在**限定场景（如机场/商场）**中，实现：

> 用户扫码 → 快速发起求助 → 志愿者接入 → 语音指导 → 结束

---

## ❗ 非目标（边界）

以下明确不做：

* 用户体系（注册/登录）
* 社交关系
* 聊天记录
* AI自动回复
* 多人房间
* 复杂调度系统

---

# 二、核心流程

## 👤 用户端流程

```text
扫码进入
→ 首页
→ 选择问题类型（必须）
→ 确认页（风险提示）
→ 匹配中
→ 会话（语音）
→ 结束反馈
```

---

## 🧑‍💼 志愿者端流程

```text
进入系统
→ 查看请求列表
→ 接单
→ 会话
→ 挂断
```

---

# 三、功能模块拆解（开发视角）

---

## 🟢 模块1：用户端（H5）

---

### 1. 首页

### 功能

* 显示服务说明
* 自动检测语言（navigator.language）
* 支持手动切换语言
* 发起求助

### 关键字段

```ts
{
  lang: 'en' | 'zh' | ...
}
```

### 交互

* 点击「Get Help」→ 进入问题选择页

---

### 2. 问题类型选择（强制）

### 功能

* 用户必须选择一个问题类型

### 枚举定义（固定）

```ts
type HelpType =
  | 'food'
  | 'taxi'
  | 'direction'
  | 'shopping'
  | 'payment'
  | 'other'
```

### 输出

```ts
{
  helpType: HelpType
}
```

---

### 3. 确认页（风控核心）

### 功能

* 展示风险提示
* 必须勾选确认

### 字段

```ts
{
  confirmNoPayment: boolean
  confirmOnlyLanguage: boolean
}
```

### 校验逻辑

```ts
if (!confirmNoPayment || !confirmOnlyLanguage) {
  禁止进入下一步
}
```

---

### 4. 连接中 / 排队

### 功能

* 创建请求
* 轮询匹配状态

### 请求创建接口

```http
POST /api/request
```

### 请求体

```json
{
  "helpType": "taxi",
  "lang": "en"
}
```

### 返回

```json
{
  "requestId": "xxx"
}
```

---

### 轮询接口

```http
GET /api/request/status?id=xxx
```

### 返回

```json
{
  "status": "waiting" | "matched",
  "sessionId": "xxx"
}
```

---

### 5. 会话页（核心）

### 功能

* WebRTC语音通信
* 显示当前问题类型
* 挂断

---

### 会话初始化

```http
POST /api/session/join
```

```json
{
  "sessionId": "xxx",
  "role": "user"
}
```

---

### 技术建议

* WebRTC（P2P）
* 或使用第三方：

  * Agora
  * Twilio

---

### 6. 结束页

### 功能

* 简单反馈

### 接口

```http
POST /api/feedback
```

```json
{
  "sessionId": "xxx",
  "result": "good" | "bad"
}
```

---

## 🟡 模块2：志愿者端（Web）

---

### 1. 接单列表

### 功能

* 拉取待处理请求
* 接单

---

### 接口

```http
GET /api/request/list
```

返回：

```json
[
  {
    "id": "xxx",
    "helpType": "taxi",
    "createdAt": 1710000000
  }
]
```

---

### 接单

```http
POST /api/request/accept
```

```json
{
  "requestId": "xxx"
}
```

返回：

```json
{
  "sessionId": "xxx"
}
```

---

### 2. 会话页（志愿者）

功能与用户端一致：

* 语音
* 挂断
* 显示问题类型

---

## 🔵 模块3：匹配系统（极简）

---

### 核心逻辑

```text
用户发起请求
→ 写入 waiting 队列
→ 广播给在线志愿者
→ 第一个 accept 成功
→ 状态变为 matched
```

---

### 数据结构（建议）

#### request 表

```ts
{
  id: string
  helpType: string
  status: 'waiting' | 'matched' | 'closed'
  sessionId?: string
  createdAt: number
}
```

---

#### session 表

```ts
{
  id: string
  requestId: string
  userJoined: boolean
  volunteerJoined: boolean
  startedAt?: number
  endedAt?: number
}
```

---

## 🔴 模块4：风险控制（必须）

---

### UI层（已做）

* 确认页
* 会话中提示

---

### 后端限制（建议）

```text
不允许发送：
- 金额相关关键词（后期）
- 验证码关键词（后期）
```

👉 1.0 可先不做文本检测

---

# 四、页面结构（开发路由）

---

## 用户端

```text
/
→ /category
→ /confirm
→ /connecting
→ /session
→ /result
```

---

## 志愿者端

```text
/volunteer
→ /volunteer/session
```

---

# 五、技术选型建议（贴近你现状）

---

## 前端

* React / Next.js
* Tailwind（你已有经验）

---

## 实时通信

优先级：

1️⃣ Agora（最快落地）
2️⃣ Twilio
3️⃣ WebRTC + 自建信令（复杂）

---

## 后端

* Node.js（你当前主力）
* WebSocket（匹配推送）

---

## 部署

* Caddy（你已在用）
* Docker

---

# 六、MVP完成标准（非常关键）

---

## ✅ 成功定义（1.0）

只要满足：

* 能扫码进入
* 能创建请求
* 有志愿者能接单
* 能语音沟通
* 能结束

👉 就算成功

---

## ❌ 不要用这些判断成功

* 用户增长
* 留存
* 商业化

---


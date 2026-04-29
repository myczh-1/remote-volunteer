# 远程志愿者翻译援助平台

> 我认为这东西有场景，但好像推不出去。  
> 所以开源了。

---

## 这是什么

一个**让语言不通的旅行者，能在困境里被人听见**的工具。

用户扫一个二维码，选择遇到的麻烦（打车、找路、支付、问路……），系统匹配一位在线的双语志愿者，双方直接语音通话。没有账号注册、没有 App 下载，扫码即用。

志愿者端是一个 PC 管理面板，有账号体系、历史记录、接单队列。管理员可以手动创建志愿者账号。

---

## 它适合什么场景

理论上，任何**大量外国旅客聚集、语言障碍高发**的地方都有价值：

- 机场、火车站
- 大型旅游景区
- 国际赛事现场
- 海关出入境通道

现实是：**这种场景需要机构配合**，但机构推起来很慢，个人做不了太多。  
所以我没有继续。

---

## 技术栈

| 层 | 技术 |
|---|---|
| 框架 | Next.js 16 (App Router, 全栈) |
| 语音通话 | Agora RTC Web SDK |
| 数据库 | SQLite (better-sqlite3) |
| 样式 | Tailwind CSS |
| 运行时 | Node.js |

---

## 快速开始

**依赖**

```bash
cd app
npm install
```

**配置**

复制 `.env.local.example` 或直接创建 `app/.env.local`：

```env
# 语音通话（不填则 Demo 模式，UI 正常但无法实际通话）
NEXT_PUBLIC_AGORA_APP_ID=你的_Agora_App_ID

# 默认管理员账号（首次启动自动创建，之后改这里不生效，需手动改 DB）
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
```

> Agora App ID 免费注册：https://www.agora.io/cn/

**启动**

```bash
npm run dev -- --port 3001 --webpack
```

- 用户端：http://localhost:3001
- 志愿者端：http://localhost:3001/volunteer （默认账号 `admin` / `admin123`）

---

## 项目结构

```
app/
├── src/
│   ├── app/
│   │   ├── api/              # API 路由
│   │   │   ├── request/      # 发起/查询/接受请求
│   │   │   ├── session/      # Agora 通话 session
│   │   │   ├── feedback/     # 通话反馈
│   │   │   └── volunteer/    # 志愿者账号与登录
│   │   ├── volunteer/        # 志愿者端页面
│   │   │   ├── login/
│   │   │   ├── history/
│   │   │   ├── settings/
│   │   │   └── admin/
│   │   └── (用户端页面)       # category / confirm / connecting / session / result
│   ├── components/
│   │   └── VolunteerShell.tsx  # 侧边栏 + 认证守卫
│   └── lib/
│       ├── db.ts               # SQLite 初始化
│       ├── volunteer-auth.ts   # Cookie session 验证
│       └── help-types.ts       # 中英双语帮助类型
└── data/
    └── volunteer.db            # 运行时自动生成，已 gitignore
```

---

## 主要功能

**用户侧（扫码使用）**
- [x] 选择求助类型（打车 / 方向 / 支付 / 餐厅 / 住宿 / 其他）
- [x] 等待志愿者接单，实时状态轮询
- [x] Agora 语音通话
- [x] 通话结束后反馈评价
- [x] 全程中英双语 UI

**志愿者侧（PC 面板）**
- [x] 账号登录（httpOnly Cookie，7 天有效）
- [x] 实时请求队列，3 秒自动刷新
- [x] 接单进入语音通话
- [x] 历史记录
- [x] 管理员创建 / 管理志愿者账号

---

## 没做的东西

有意省略，保持最小可用：

- **聊天记录** —— 通话即结束即消，不留存
- **多人房间** —— 一对一场景足够
- **AI 翻译** —— 有志愿者在的时候，人比机器更让人安心
- **复杂调度** —— 先来先接，够用了

---

## 如果你想继续做这件事

这个项目的天花板大概率不在技术上，而在**如何让机场/景区愿意摆一个二维码**。  
如果你有这方面的资源，这份代码可以直接用。

欢迎 PR、Issue、或者直接 fork 去改。

---

## License

Apache License 2.0 — 可以自由使用、修改、分发，**但必须保留原始版权声明与作者署名**。  
详见 [LICENSE](./LICENSE)。

# API 接口规范说明（V1.0 前后端分离契约）

> 说明：V1.0 前端通过 `src/services/` 统一调用本契约。当前本地运行采用 **Mock + localStorage 持久化模拟层**（页面顶部显式标注「V1.0 演示数据模式」），后续对接真实后端仅需替换服务层 HTTP 实现，无需改动业务页面组件。

## 1. 认证与授权

| Method | Endpoint | 说明 | 权限 |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/login` | 邀请制账号登录（返回角色与租户作用域） | Public |
| `POST` | `/api/v1/auth/invite/verify` | 校验机构/平台签发的邀请码 | Public |
| `GET` | `/api/v1/auth/me` | 获取当前登录态、角色及授权范围 | Authenticated |

## 2. 学生档案与测评证据

| Method | Endpoint | 说明 | 权限 |
| --- | --- | --- | --- |
| `GET` | `/api/v1/students` | 分页查询学生列表（按 `org_id` 自动隔离） | `org_admin`, `diagnostician`, `super_admin` |
| `POST` | `/api/v1/students` | 新增/导入学生并初始化画像档案 | `org_admin`, `super_admin` |
| `GET` | `/api/v1/students/:id/profile` | 获取学生完整画像、优势与认知特征 | 授权角色 |
| `POST` | `/api/v1/students/:id/evidences` | 上传测评报告、试卷、错题、观察记录 | `org_admin`, `diagnostician`, `parent`, `super_admin` |
| `GET` | `/api/v1/students/:id/evidences` | 获取学生全部授权证据资料 | 授权角色 |

## 3. 诊断工作台与 AI 辅助分析

| Method | Endpoint | 说明 | 权限 |
| --- | --- | --- | --- |
| `GET` | `/api/v1/diagnosis/cases` | 按状态筛选诊断任务列表（待诊断/诊断中/待复核/已完成/待复评） | `diagnostician`, `super_admin` |
| `POST` | `/api/v1/diagnosis/cases/:id/ai-draft` | 调用统一 AI 网关生成**内部辅助分析初稿**（强制标注 `is_internal_only=true`） | `diagnostician`, `super_admin` |
| `PUT` | `/api/v1/diagnosis/cases/:id/report` | 诊断师人工编辑、修改正式诊断报告内容 | `diagnostician`, `super_admin` |
| `POST` | `/api/v1/diagnosis/cases/:id/publish` | 人工审核确认并签发正式诊断报告（推送至学生端与家长端） | `diagnostician`, `super_admin` |
| `POST` | `/api/v1/diagnosis/cases/:id/reassess` | 提交阶段复评指标与成长趋势，进入下一轮干预周期 | `diagnostician`, `super_admin` |

## 4. 干预任务匹配与学生执行闭环

| Method | Endpoint | 说明 | 权限 |
| --- | --- | --- | --- |
| `GET` | `/api/v1/interventions/templates` | 查询干预动作与任务模板库 | `diagnostician`, `super_admin` |
| `POST` | `/api/v1/students/:id/tasks` | 匹配并推送个性化学习任务到学生个人主页 | `diagnostician`, `super_admin` |
| `PATCH` | `/api/v1/tasks/:taskId/status` | 学生更新任务状态（`待开始 -> 进行中 -> 待提交`） | `student` |
| `POST` | `/api/v1/tasks/:taskId/submit` | 学生提交答题结果、思考过程、反馈、困难与自评（状态转为`待审核`） | `student` |
| `POST` | `/api/v1/tasks/:taskId/review` | 诊断师审核提交（标记`已完成`或打回修改并附点评） | `diagnostician`, `super_admin` |

## 5. 受控 AI 学习教练与安全风控

| Method | Endpoint | 说明 | 权限 |
| --- | --- | --- | --- |
| `POST` | `/api/v1/ai-coach/chat` | 学生受控 AI 伴学对话（校验每日调用额度、仅做引导不直接给答案、高风险心理词拦截并生成人工支持预警单） | `student` |
| `GET` | `/api/v1/admin/ai-safety-alerts` | 查看并处置心理危机/高风险人工支持工单 | `diagnostician`, `super_admin` |

## 6. 家长端、机构端与后台管理

| Method | Endpoint | 说明 | 权限 |
| --- | --- | --- | --- |
| `GET` | `/api/v1/parent/children/:studentId/overview` | 家长查看孩子优势、诊断报告、今日进展、家庭行动建议 | `parent`（仅本人绑定孩子） |
| `GET` | `/api/v1/org/dashboard` | 机构独立数据空间总览（严格按 `org_id` 隔离） | `org_admin` |
| `GET` | `/api/v1/admin/audit-logs` | 查询平台关键操作审计日志 | `super_admin` |

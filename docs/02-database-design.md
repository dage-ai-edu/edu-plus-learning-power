# 底层数据库设计文档（六大核心数据库）

> 设计原则：统一实体建模，明确主键/外键关联，杜绝将全部业务信息塞入单一非结构化 JSON 文本。支持多机构（`org_id`）行级数据隔离与操作审计。

## 1. 实体关系总览（ER 概览）

- `organizations` (1) ──< (N) `users` / `students`
- `students` (1) ──< (N) `student_guardians` >── (1) `users` (家长)
- `students` (1) ──< (N) `evidence_records` (测评与证据库)
- `students` (1) ──< (N) `diagnosis_cases` (诊断任务) ──< (N) `diagnosis_reports` (正式诊断报告)
- `diagnosis_reports` (1) ──< (N) `diagnosis_issues` (结构化问题诊断库)
- `knowledge_nodes` (知识与能力库) ──< `diagnosis_issues` / `intervention_templates`
- `intervention_templates` (干预动作与任务库) ──< (N) `assigned_tasks` (推送给学生的个性化任务)
- `assigned_tasks` (1) ──< (N) `task_submissions` & `review_records` (学习结果数据库)
- `audit_logs` 记录所有关键变更（导入、审核、签发、推送、越权拦截、危机预警）。

---

## 2. 六大核心数据库表结构

### 库 1：学生画像数据库（Student Profile DB）

| 表名 | 核心字段 | 说明 |
| --- | --- | --- |
| `organizations` | `id`, `name`, `code`, `region`, `status`, `license_quota`, `created_at` | 合作机构主表（数据隔离根键） |
| `students` | `id`, `org_id (FK)`, `student_no`, `name`, `grade`, `school_type`, `status`, `assigned_diagnostician_id (FK)` | 学生基础档案 |
| `student_profiles` | `student_id (PK/FK)`, `family_context`, `learning_behaviors[]`, `cognitive_traits[]`, `emotional_state`, `strengths[]`, `updated_at` | 学生多维画像（行为/认知/情绪/优势） |
| `student_guardians` | `id`, `student_id (FK)`, `parent_user_id (FK)`, `relation`, `is_primary` | 学生与家长授权绑定关系 |

### 库 2：测评与证据数据库（Assessment & Evidence DB）

| 表名 | 核心字段 | 说明 |
| --- | --- | --- |
| `evidence_records` | `id`, `student_id (FK)`, `org_id (FK)`, `category` (`assessment` \| `exam_paper` \| `mistake` \| `class_note` \| `study_log` \| `parent_diary`), `title`, `subject`, `collected_at`, `summary`, `attachment_name`, `uploaded_by (FK)`, `metrics` | 统一证据资料表 |
| `mistake_items` | `id`, `student_id (FK)`, `subject`, `knowledge_node_id (FK)`, `question_summary`, `error_type`, `root_cause`, `status` (`open` \| `practicing` \| `mastered`), `created_at` | 结构化错题记录 |

### 库 3：问题诊断数据库（Diagnosis DB）

| 表名 | 核心字段 | 说明 |
| --- | --- | --- |
| `diagnosis_cases` | `id`, `student_id (FK)`, `org_id (FK)`, `diagnostician_id (FK)`, `stage` (`pending` \| `in_progress` \| `pending_review` \| `completed` \| `reassessment_due`), `ai_draft_id (FK)`, `formal_report_id (FK)`, `updated_at` | 诊断工作台流转单 |
| `ai_analysis_drafts` | `id`, `case_id (FK)`, `student_id (FK)`, `generated_at`, `model_version`, `is_internal_only (true)`, `extracted_facts[]`, `correlations[]`, `hypotheses_to_verify[]`, `draft_summary`, `suggested_directions[]` | AI 辅助分析初稿（强制内部属性） |
| `diagnosis_reports` | `id`, `case_id (FK)`, `student_id (FK)`, `version`, `status` (`draft` \| `published`), `author_id (FK)`, `published_at`, `strengths[]`, `core_summary`, `intervention_directions[]`, `stage_goals[]`, `reassessment_metrics[]`, `family_advice[]` | 人工审核确认的正式诊断报告 |
| `diagnosis_issues` | `id`, `report_id (FK)`, `student_id (FK)`, `issue_type`, `title`, `priority` (`P0` \| `P1` \| `P2`), `evidence_ids[] (FK)`, `related_indicators[]`, `hypothesis_status`, `knowledge_node_ids[] (FK)` | 结构化问题诊断明细 |

### 库 4：知识与能力数据库（Knowledge & Capability DB）

| 表名 | 核心字段 | 说明 |
| --- | --- | --- |
| `knowledge_nodes` | `id`, `subject`, `domain`, `name`, `capability_type` (`cognitive` \| `strategy` \| `subject_knowledge` \| `metacognition`), `prerequisite_ids[] (FK)`, `difficulty_level` | 学科知识点与学习力能力图谱 |
| `student_knowledge_gaps` | `id`, `student_id (FK)`, `knowledge_node_id (FK)`, `mastery_score`, `gap_level`, `updated_at` | 学生知识与能力缺口追踪 |

### 库 5：干预动作与任务库（Intervention & Task Library DB）

| 表名 | 核心字段 | 说明 |
| --- | --- | --- |
| `intervention_templates` | `id`, `code`, `title`, `target_issue_types[]`, `knowledge_node_ids[] (FK)`, `goal`, `rationale`, `sop_steps[]`, `materials[]`, `estimated_minutes`, `submission_requirements[]`, `completion_criteria[]`, `applicable_conditions` | 标准化干预动作与任务模板库 |
| `assigned_tasks` | `id`, `student_id (FK)`, `org_id (FK)`, `report_id (FK)`, `template_id (FK)`, `assigned_by (FK)`, `scheduled_date`, `title`, `goal`, `why_do_this`, `steps[]`, `materials[]`, `estimated_minutes`, `submission_requirements[]`, `completion_criteria[]`, `status` (`not_started` \| `in_progress` \| `pending_submit` \| `pending_review` \| `completed`) | 推送到学生主页的个性化任务实例 |

### 库 6：学习结果数据库（Learning Outcomes DB）

| 表名 | 核心字段 | 说明 |
| --- | --- | --- |
| `task_submissions` | `id`, `task_id (FK)`, `student_id (FK)`, `answer_content`, `thinking_process`, `learning_feedback`, `difficulties`, `self_rating (1-5)`, `submitted_at`, `reviewer_id (FK)`, `review_comment`, `review_result` (`approved` \| `needs_revision`), `reviewed_at` | 学生任务提交与诊断师审核记录 |
| `daily_reflections` | `id`, `student_id (FK)`, `date`, `mood_score`, `focus_score`, `key_takeaway`, `tomorrow_plan` | 学生每日复盘记录 |
| `reassessment_records` | `id`, `student_id (FK)`, `report_id (FK)`, `diagnostician_id (FK)`, `evaluated_at`, `dimension_scores`, `error_rate_change`, `independent_test_score`, `stage_conclusion`, `next_cycle_focus` | 阶段复评与成长趋势数据 |

### 平台安全与审计表

| 表名 | 核心字段 | 说明 |
| --- | --- | --- |
| `users` | `id`, `username`, `display_name`, `role`, `org_id (FK, nullable)`, `invite_code`, `status` | 邀请制用户账户 |
| `ai_safety_alerts` | `id`, `student_id (FK)`, `triggered_at`, `risk_level`, `excerpt`, `status` (`open` \| `handled`), `assigned_handler` | 心理危机与高风险 AI 对话人工接管工单 |
| `audit_logs` | `id`, `actor_id`, `actor_name`, `actor_role`, `org_id`, `action`, `target_type`, `target_id`, `detail`, `created_at` | 全平台关键操作审计日志 |

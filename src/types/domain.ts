export type UserRole =
  | 'guest'
  | 'student'
  | 'parent'
  | 'org_admin'
  | 'diagnostician'
  | 'super_admin';

export interface Organization {
  id: string;
  name: string;
  code: string;
  region: string;
  contactName: string;
  status: 'active' | 'pending' | 'suspended';
  licenseQuota: number;
  staffCount: number;
  createdAt: string;
}

export interface UserAccount {
  id: string;
  username: string;
  displayName: string;
  role: UserRole;
  orgId: string | null;
  linkedStudentId?: string;
  title?: string;
  inviteCode: string;
  status: 'active' | 'invited';
}

/* ==================== 1. 学生画像数据库 ==================== */
export interface Student {
  id: string;
  orgId: string;
  studentNo: string;
  name: string;
  grade: string;
  age: number;
  schoolType: string;
  assignedDiagnosticianId: string;
  guardianUserId: string;
  guardianName: string;
  guardianRelation: string;
  enrollmentDate: string;
  status: 'active' | 'onboarding' | 'reassessing';
  profile: {
    familyContext: string;
    learningBehaviors: string[];
    cognitiveTraits: string[];
    emotionalState: string;
    strengths: string[];
    learningStyleTag: string;
  };
}

/* ==================== 2. 测评与证据数据库 ==================== */
export type EvidenceCategory =
  | 'assessment'
  | 'exam_paper'
  | 'mistake'
  | 'class_note'
  | 'study_log'
  | 'parent_diary';

export interface EvidenceRecord {
  id: string;
  studentId: string;
  orgId: string;
  category: EvidenceCategory;
  title: string;
  subject: string;
  collectedAt: string;
  summary: string;
  attachmentName: string;
  uploadedBy: string;
  metrics?: Record<string, string | number>;
}

export interface MistakeItem {
  id: string;
  studentId: string;
  subject: string;
  knowledgeNodeId: string;
  questionSummary: string;
  errorType: '审题偏差' | '概念混淆' | '步骤跳跃' | '迁移不足' | '计算粗心';
  rootCause: string;
  status: 'open' | 'practicing' | 'mastered';
  createdAt: string;
}

/* ==================== 3. 问题诊断数据库 ==================== */
export type DiagnosisStage =
  | 'pending'
  | 'in_progress'
  | 'pending_review'
  | 'completed'
  | 'reassessment_due';

export interface AiAnalysisDraft {
  id: string;
  caseId: string;
  studentId: string;
  generatedAt: string;
  modelVersion: string;
  isInternalOnly: true;
  extractedFacts: string[];
  correlations: string[];
  hypothesesToVerify: string[];
  draftSummary: string;
  suggestedDirections: string[];
}

export interface DiagnosisIssue {
  id: string;
  issueType: string;
  title: string;
  priority: 'P0' | 'P1' | 'P2';
  evidenceBasis: string;
  relatedIndicators: string[];
  knowledgeNodeIds: string[];
  hypothesisStatus: '已验证' | '待进一步验证';
}

export interface DiagnosisReport {
  id: string;
  caseId: string;
  studentId: string;
  version: string;
  status: 'draft' | 'published';
  authorId: string;
  authorName: string;
  publishedAt?: string;
  updatedAt: string;
  strengths: string[];
  coreSummary: string;
  issues: DiagnosisIssue[];
  interventionDirections: string[];
  stageGoals: string[];
  suggestedTaskTemplateIds: string[];
  reassessmentMetrics: string[];
  familyAdvice: string[];
}

export interface DiagnosisCase {
  id: string;
  studentId: string;
  orgId: string;
  diagnosticianId: string;
  stage: DiagnosisStage;
  aiDraft?: AiAnalysisDraft;
  report?: DiagnosisReport;
  updatedAt: string;
}

/* ==================== 4. 知识与能力数据库 ==================== */
export interface KnowledgeNode {
  id: string;
  subject: string;
  domain: string;
  name: string;
  capabilityType: '认知加工' | '学习策略' | '学科知识' | '元认知监控';
  prerequisiteIds: string[];
  difficultyLevel: 1 | 2 | 3;
}

export interface StudentKnowledgeGap {
  studentId: string;
  knowledgeNodeId: string;
  masteryScore: number; // 0-100
  gapLevel: '优势' | '稳固' | '待加强' | '关键缺口';
}

/* ==================== 5. 干预动作与任务库 ==================== */
export interface InterventionTemplate {
  id: string;
  code: string;
  title: string;
  subject: string;
  targetIssueTypes: string[];
  knowledgeNodeIds: string[];
  goal: string;
  whyDoThis: string;
  steps: string[];
  materials: string[];
  estimatedMinutes: number;
  submissionRequirements: string[];
  completionCriteria: string[];
  applicableConditions: string;
}

export type TaskStatus =
  | 'not_started'
  | 'in_progress'
  | 'pending_submit'
  | 'pending_review'
  | 'completed';

export interface TaskSubmission {
  answerContent: string;
  thinkingProcess: string;
  learningFeedback: string;
  difficulties: string;
  selfRating: number; // 1-5
  submittedAt: string;
  reviewerName?: string;
  reviewComment?: string;
  reviewResult?: 'approved' | 'needs_revision';
  reviewedAt?: string;
}

export interface AssignedTask {
  id: string;
  studentId: string;
  orgId: string;
  reportId?: string;
  templateId?: string;
  assignedBy: string;
  scheduledDate: string;
  subject: string;
  title: string;
  goal: string;
  whyDoThis: string;
  steps: string[];
  materials: string[];
  estimatedMinutes: number;
  submissionRequirements: string[];
  completionCriteria: string[];
  status: TaskStatus;
  submission?: TaskSubmission;
}

/* ==================== 6. 学习结果数据库 ==================== */
export interface DailyReflection {
  id: string;
  studentId: string;
  date: string;
  moodScore: number;
  focusScore: number;
  keyTakeaway: string;
  tomorrowPlan: string;
}

export interface ReassessmentRecord {
  id: string;
  studentId: string;
  evaluatedAt: string;
  evaluatorName: string;
  focusDimension: number; // 专注力
  strategyDimension: number; // 策略运用
  executionDimension: number; // 任务执行
  metacognitionDimension: number; // 元认知反思
  errorRateChange: string;
  independentTestScore: number;
  stageConclusion: string;
  nextCycleFocus: string;
}

/* ==================== 安全、AI与审计 ==================== */
export interface AiCoachMessage {
  id: string;
  studentId: string;
  sender: 'student' | 'coach' | 'safety_system';
  content: string;
  createdAt: string;
  isSafetyEscalation?: boolean;
}

export interface AiSafetyAlert {
  id: string;
  studentId: string;
  studentName: string;
  orgId: string;
  triggeredAt: string;
  riskLevel: 'high' | 'medium';
  excerpt: string;
  status: 'open' | 'handled';
  handlerNote?: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  orgId: string | null;
  action: string;
  targetType: string;
  targetId: string;
  detail: string;
  createdAt: string;
}

export interface AiGatewayConfig {
  provider: string;
  modelName: string;
  dailyStudentQuota: number;
  crisisGuardEnabled: boolean;
  internalDraftOnlyPolicy: boolean;
  temperature: number;
}

export interface ParentCourse {
  id: string;
  title: string;
  category: string;
  duration: string;
  targetScenario: string;
  keyTakeaways: string[];
}

export interface PartnerInquiry {
  id: string;
  name: string;
  organization: string;
  roleType: '家长咨询' | '学校/机构合作' | '诊断师加入';
  phone: string;
  note: string;
  createdAt: string;
}

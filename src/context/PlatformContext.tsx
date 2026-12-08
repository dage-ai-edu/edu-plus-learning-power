import React, { createContext, useContext, useEffect, useState } from 'react';
import { INITIAL_SEED_DATA, PlatformState } from '../data/mockSeed';
import {
  AiGatewayConfig,
  AssignedTask,
  DailyReflection,
  DiagnosisReport,
  DiagnosisStage,
  EvidenceCategory,
  InterventionTemplate,
  PartnerInquiry,
  ReassessmentRecord,
  Student,
  TaskStatus,
  TaskSubmission,
  UserAccount,
} from '../types/domain';
import {
  detectCrisisRisk,
  generateControlledCoachReply,
  generateInternalAiDiagnosisDraft,
} from '../services/aiService';

const STORAGE_KEY = 'lp_platform_v1_state';
const AUTH_KEY = 'lp_platform_v1_user';

interface PlatformContextValue {
  state: PlatformState;
  currentUser: UserAccount | null;
  loginAsUser: (userId: string) => void;
  loginByCredentials: (username: string, inviteCode?: string) => { ok: boolean; message: string; user?: UserAccount };
  logout: () => void;
  resetDemoData: () => void;

  // 权限与数据隔离查询
  getVisibleStudents: () => Student[];
  canAccessStudent: (studentId: string) => boolean;

  // 核心 12 步业务闭环操作
  addStudent: (payload: {
    name: string;
    grade: string;
    age: number;
    schoolType: string;
    orgId: string;
    guardianName: string;
    guardianRelation: string;
    familyContext: string;
    strengths: string[];
    learningBehaviors: string[];
  }) => Student;

  uploadEvidence: (payload: {
    studentId: string;
    category: EvidenceCategory;
    title: string;
    subject: string;
    summary: string;
    attachmentName: string;
  }) => void;

  triggerAiDraft: (caseId: string) => void;

  saveDiagnosisReport: (caseId: string, report: DiagnosisReport, publish: boolean) => void;

  updateDiagnosisStage: (caseId: string, stage: DiagnosisStage) => void;

  assignTaskFromTemplate: (studentId: string, template: InterventionTemplate, customNote?: string) => void;

  updateTaskStatus: (taskId: string, status: TaskStatus) => void;

  submitStudentTask: (
    taskId: string,
    submission: Omit<TaskSubmission, 'submittedAt' | 'reviewerName' | 'reviewComment' | 'reviewResult' | 'reviewedAt'>
  ) => void;

  reviewStudentTask: (taskId: string, result: 'approved' | 'needs_revision', comment: string) => void;

  addDailyReflection: (studentId: string, payload: Omit<DailyReflection, 'id' | 'studentId' | 'date'>) => void;

  addReassessment: (studentId: string, payload: Omit<ReassessmentRecord, 'id' | 'studentId' | 'evaluatedAt' | 'evaluatorName'>) => void;

  sendAiCoachMessage: (studentId: string, content: string, activeTaskTitle?: string) => { ok: boolean; reason?: string };

  handleSafetyAlert: (alertId: string, note: string) => void;

  updateAiGatewayConfig: (config: Partial<AiGatewayConfig>) => void;

  submitPartnerInquiry: (payload: Omit<PartnerInquiry, 'id' | 'createdAt'>) => void;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

function nowStr() {
  return new Date().toISOString().slice(0, 16).replace('T', ' ');
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PlatformState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as PlatformState;
    } catch {
      // ignore corrupted storage
    }
    return INITIAL_SEED_DATA;
  });

  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    try {
      const saved = localStorage.getItem(AUTH_KEY);
      if (saved) return JSON.parse(saved) as UserAccount;
    } catch {
      // ignore
    }
    return null;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(AUTH_KEY, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(AUTH_KEY);
      }
    } catch {
      // ignore
    }
  }, [currentUser]);

  const appendAudit = (
    prev: PlatformState,
    action: string,
    targetType: string,
    targetId: string,
    detail: string,
    actorOverride?: UserAccount | null
  ): PlatformState => {
    const actor = actorOverride ?? currentUser;
    const newLog = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      actorId: actor?.id ?? 'guest',
      actorName: actor?.displayName ?? '访客',
      actorRole: actor?.role ?? 'guest',
      orgId: actor?.orgId ?? null,
      action,
      targetType,
      targetId,
      detail,
      createdAt: nowStr(),
    };
    return {
      ...prev,
      auditLogs: [newLog, ...prev.auditLogs].slice(0, 100),
    };
  };

  const loginAsUser = (userId: string) => {
    const found = state.users.find((u) => u.id === userId) || null;
    setCurrentUser(found);
    if (found) {
      setState((prev) =>
        appendAudit(prev, 'USER_LOGIN', 'User', found.id, `角色 ${found.role} 授权登录平台`, found)
      );
    }
  };

  const loginByCredentials = (username: string, inviteCode?: string) => {
    const found = state.users.find(
      (u) =>
        u.username.toLowerCase() === username.trim().toLowerCase() ||
        (inviteCode && u.inviteCode.toLowerCase() === inviteCode.trim().toLowerCase())
    );
    if (!found) {
      return { ok: false, message: '未找到匹配的授权账号或邀请码。平台初期为邀请制，请核对后重试或使用下方演示角色快速体验。' };
    }
    setCurrentUser(found);
    setState((prev) =>
      appendAudit(prev, 'USER_LOGIN', 'User', found.id, `通过邀请授权登录（${found.role}）`, found)
    );
    return { ok: true, message: '登录成功', user: found };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_SEED_DATA);
  };

  const getVisibleStudents = (): Student[] => {
    if (!currentUser) return [];
    if (currentUser.role === 'super_admin' || currentUser.role === 'diagnostician') {
      return state.students;
    }
    if (currentUser.role === 'org_admin') {
      return state.students.filter((s) => s.orgId === currentUser.orgId);
    }
    if (currentUser.role === 'student' || currentUser.role === 'parent') {
      return state.students.filter((s) => s.id === currentUser.linkedStudentId);
    }
    return [];
  };

  const canAccessStudent = (studentId: string): boolean => {
    return getVisibleStudents().some((s) => s.id === studentId);
  };

  const addStudent: PlatformContextValue['addStudent'] = (payload) => {
    const newId = `stu-${Date.now().toString().slice(-4)}`;
    const newStudent: Student = {
      id: newId,
      orgId: payload.orgId,
      studentNo: `LP-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      name: payload.name,
      grade: payload.grade,
      age: payload.age,
      schoolType: payload.schoolType,
      assignedDiagnosticianId: 'user-diag-01',
      guardianUserId: `user-par-${newId}`,
      guardianName: payload.guardianName,
      guardianRelation: payload.guardianRelation,
      enrollmentDate: todayStr(),
      status: 'onboarding',
      profile: {
        familyContext: payload.familyContext || '待补充家庭观察记录',
        learningBehaviors: payload.learningBehaviors.length > 0 ? payload.learningBehaviors : ['待初测观察'],
        cognitiveTraits: ['待完成学习力双螺旋初评'],
        emotionalState: '平稳，待进一步评估',
        strengths: payload.strengths.length > 0 ? payload.strengths : ['待发掘核心优势'],
        learningStyleTag: '建档初期 · 待专业诊断',
      },
    };

    const newCase = {
      id: `case-${newId}`,
      studentId: newId,
      orgId: payload.orgId,
      diagnosticianId: 'user-diag-01',
      stage: 'pending' as DiagnosisStage,
      updatedAt: todayStr(),
    };

    setState((prev) =>
      appendAudit(
        {
          ...prev,
          students: [newStudent, ...prev.students],
          diagnosisCases: [newCase, ...prev.diagnosisCases],
        },
        'CREATE_STUDENT_PROFILE',
        'Student',
        newId,
        `新增学生档案 ${newStudent.name}（${newStudent.studentNo}），自动创建待诊断任务`
      )
    );
    return newStudent;
  };

  const uploadEvidence: PlatformContextValue['uploadEvidence'] = (payload) => {
    const student = state.students.find((s) => s.id === payload.studentId);
    if (!student) return;
    const newEv = {
      id: `ev-${Date.now()}`,
      studentId: payload.studentId,
      orgId: student.orgId,
      category: payload.category,
      title: payload.title,
      subject: payload.subject,
      collectedAt: todayStr(),
      summary: payload.summary,
      attachmentName: payload.attachmentName || '已上传资料附件.pdf',
      uploadedBy: currentUser?.displayName || '授权人员',
    };
    setState((prev) =>
      appendAudit(
        {
          ...prev,
          evidences: [newEv, ...prev.evidences],
        },
        'UPLOAD_EVIDENCE',
        'EvidenceRecord',
        newEv.id,
        `为学生 ${student.name} 上传资料《${payload.title}》`
      )
    );
  };

  const triggerAiDraft = (caseId: string) => {
    const targetCase = state.diagnosisCases.find((c) => c.id === caseId);
    if (!targetCase) return;
    const student = state.students.find((s) => s.id === targetCase.studentId);
    if (!student) return;
    const studentEvs = state.evidences.filter((e) => e.studentId === student.id);
    const draft = generateInternalAiDiagnosisDraft(caseId, student, studentEvs);

    setState((prev) =>
      appendAudit(
        {
          ...prev,
          diagnosisCases: prev.diagnosisCases.map((c) =>
            c.id === caseId
              ? {
                  ...c,
                  stage: c.stage === 'pending' ? 'in_progress' : c.stage,
                  aiDraft: draft,
                  updatedAt: todayStr(),
                }
              : c
          ),
        },
        'GENERATE_AI_INTERNAL_DRAFT',
        'DiagnosisCase',
        caseId,
        `为学生 ${student.name} 生成 AI 内部辅助分析初稿（仅供诊断师参考）`
      )
    );
  };

  const saveDiagnosisReport = (caseId: string, report: DiagnosisReport, publish: boolean) => {
    const updatedReport: DiagnosisReport = {
      ...report,
      status: publish ? 'published' : 'draft',
      publishedAt: publish ? nowStr() : report.publishedAt,
      updatedAt: nowStr(),
    };
    setState((prev) =>
      appendAudit(
        {
          ...prev,
          diagnosisCases: prev.diagnosisCases.map((c) =>
            c.id === caseId
              ? {
                  ...c,
                  stage: publish ? 'completed' : 'pending_review',
                  report: updatedReport,
                  updatedAt: todayStr(),
                }
              : c
          ),
          students: prev.students.map((s) =>
            s.id === report.studentId && publish ? { ...s, status: 'active' } : s
          ),
        },
        publish ? 'PUBLISH_DIAGNOSIS_REPORT' : 'SAVE_DIAGNOSIS_DRAFT',
        'DiagnosisReport',
        updatedReport.id,
        publish
          ? `人工审核确认并正式签发诊断报告（学生ID: ${report.studentId}），已同步至学生端与家长端`
          : `保存诊断报告审核草稿（学生ID: ${report.studentId}）`
      )
    );
  };

  const updateDiagnosisStage = (caseId: string, stage: DiagnosisStage) => {
    setState((prev) =>
      appendAudit(
        {
          ...prev,
          diagnosisCases: prev.diagnosisCases.map((c) =>
            c.id === caseId ? { ...c, stage, updatedAt: todayStr() } : c
          ),
        },
        'UPDATE_DIAGNOSIS_STAGE',
        'DiagnosisCase',
        caseId,
        `更新诊断任务状态为 ${stage}`
      )
    );
  };

  const assignTaskFromTemplate = (studentId: string, template: InterventionTemplate, customNote?: string) => {
    const student = state.students.find((s) => s.id === studentId);
    if (!student) return;
    const latestCase = state.diagnosisCases.find((c) => c.studentId === studentId);
    const newTask: AssignedTask = {
      id: `task-${Date.now()}`,
      studentId,
      orgId: student.orgId,
      reportId: latestCase?.report?.id,
      templateId: template.id,
      assignedBy: currentUser?.displayName || '专业诊断师',
      scheduledDate: todayStr(),
      subject: template.subject,
      title: template.title,
      goal: template.goal,
      whyDoThis: customNote ? `${template.whyDoThis}（诊断师寄语：${customNote}）` : template.whyDoThis,
      steps: template.steps,
      materials: template.materials,
      estimatedMinutes: template.estimatedMinutes,
      submissionRequirements: template.submissionRequirements,
      completionCriteria: template.completionCriteria,
      status: 'not_started',
    };
    setState((prev) =>
      appendAudit(
        {
          ...prev,
          assignedTasks: [newTask, ...prev.assignedTasks],
        },
        'ASSIGN_INTERVENTION_TASK',
        'AssignedTask',
        newTask.id,
        `向学生 ${student.name} 推送干预任务《${template.title}》`
      )
    );
  };

  const updateTaskStatus = (taskId: string, status: TaskStatus) => {
    setState((prev) =>
      appendAudit(
        {
          ...prev,
          assignedTasks: prev.assignedTasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
        },
        'UPDATE_TASK_STATUS',
        'AssignedTask',
        taskId,
        `学习任务状态流转至 ${status}`
      )
    );
  };

  const submitStudentTask: PlatformContextValue['submitStudentTask'] = (taskId, submission) => {
    setState((prev) =>
      appendAudit(
        {
          ...prev,
          assignedTasks: prev.assignedTasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  status: 'pending_review',
                  submission: {
                    ...submission,
                    submittedAt: nowStr(),
                  },
                }
              : t
          ),
        },
        'SUBMIT_STUDENT_TASK',
        'AssignedTask',
        taskId,
        `学生提交任务成果与反思反馈，进入诊断师待审核队列`
      )
    );
  };

  const reviewStudentTask = (taskId: string, result: 'approved' | 'needs_revision', comment: string) => {
    setState((prev) =>
      appendAudit(
        {
          ...prev,
          assignedTasks: prev.assignedTasks.map((t) =>
            t.id === taskId && t.submission
              ? {
                  ...t,
                  status: result === 'approved' ? 'completed' : 'in_progress',
                  submission: {
                    ...t.submission,
                    reviewerName: currentUser?.displayName || '专业诊断师',
                    reviewComment: comment,
                    reviewResult: result,
                    reviewedAt: nowStr(),
                  },
                }
              : t
          ),
        },
        'REVIEW_STUDENT_TASK',
        'AssignedTask',
        taskId,
        `诊断师审核任务结果：${result === 'approved' ? '通过并完成' : '建议补充完善'}`
      )
    );
  };

  const addDailyReflection: PlatformContextValue['addDailyReflection'] = (studentId, payload) => {
    const item: DailyReflection = {
      id: `ref-${Date.now()}`,
      studentId,
      date: todayStr(),
      ...payload,
    };
    setState((prev) =>
      appendAudit(
        {
          ...prev,
          dailyReflections: [item, ...prev.dailyReflections],
        },
        'SUBMIT_DAILY_REFLECTION',
        'DailyReflection',
        item.id,
        `提交今日学习复盘（专注度 ${payload.focusScore}/5）`
      )
    );
  };

  const addReassessment: PlatformContextValue['addReassessment'] = (studentId, payload) => {
    const rec: ReassessmentRecord = {
      id: `re-${Date.now()}`,
      studentId,
      evaluatedAt: todayStr(),
      evaluatorName: currentUser?.displayName || '专业诊断师',
      ...payload,
    };
    setState((prev) =>
      appendAudit(
        {
          ...prev,
          reassessments: [...prev.reassessments, rec],
          diagnosisCases: prev.diagnosisCases.map((c) =>
            c.studentId === studentId ? { ...c, stage: 'completed', updatedAt: todayStr() } : c
          ),
        },
        'SUBMIT_REASSESSMENT',
        'ReassessmentRecord',
        rec.id,
        `录入阶段复评结论（独立检测 ${payload.independentTestScore} 分），开启新一轮精准干预`
      )
    );
  };

  const sendAiCoachMessage = (studentId: string, content: string, activeTaskTitle?: string) => {
    const used = state.aiDailyUsage[studentId] || 0;
    const quota = state.aiGatewayConfig.dailyStudentQuota;
    if (used >= quota) {
      return { ok: false, reason: `今日 AI 学习教练对话额度已用完（${quota}/${quota} 次）。请先完成手头任务或联系诊断师。` };
    }

    const student = state.students.find((s) => s.id === studentId);
    const userMsg = {
      id: `msg-u-${Date.now()}`,
      studentId,
      sender: 'student' as const,
      content,
      createdAt: nowStr(),
    };

    const crisis = state.aiGatewayConfig.crisisGuardEnabled
      ? detectCrisisRisk(content)
      : { isCrisis: false };

    if (crisis.isCrisis) {
      const safetyMsg = {
        id: `msg-s-${Date.now() + 1}`,
        studentId,
        sender: 'safety_system' as const,
        isSafetyEscalation: true,
        content:
          '我注意到你现在可能非常难受或承受了很大的压力。普通学科 AI 教练无法替你处理情绪危机，但你并不孤单。平台已立即为你启动【人工温暖支持通道】，并优先通知你的专属学习力诊断师与支持团队。请立刻和身边的父母、信任的老师说一声，也可以拨打全国 24 小时心理援助热线：12356 / 400-161-9995。',
        createdAt: nowStr(),
      };
      const alert = {
        id: `alert-${Date.now()}`,
        studentId,
        studentName: student?.name || '未知学生',
        orgId: student?.orgId || 'org-01',
        triggeredAt: nowStr(),
        riskLevel: 'high' as const,
        excerpt: `触发高风险情绪拦截（已阻断普通AI回复并转人工支持）`,
        status: 'open' as const,
      };
      setState((prev) =>
        appendAudit(
          {
            ...prev,
            aiCoachMessages: [...prev.aiCoachMessages, userMsg, safetyMsg],
            aiSafetyAlerts: [alert, ...prev.aiSafetyAlerts],
          },
          'AI_CRISIS_ESCALATION',
          'AiSafetyAlert',
          alert.id,
          `学生 ${student?.name || studentId} 触发心理安全保护机制，已阻断 AI 回复并生成人工接管预警`
        )
      );
      return { ok: true };
    }

    const replyText = generateControlledCoachReply(content, activeTaskTitle);
    const coachMsg = {
      id: `msg-c-${Date.now() + 1}`,
      studentId,
      sender: 'coach' as const,
      content: replyText,
      createdAt: nowStr(),
    };

    setState((prev) => ({
      ...prev,
      aiCoachMessages: [...prev.aiCoachMessages, userMsg, coachMsg],
      aiDailyUsage: {
        ...prev.aiDailyUsage,
        [studentId]: used + 1,
      },
    }));
    return { ok: true };
  };

  const handleSafetyAlert = (alertId: string, note: string) => {
    setState((prev) =>
      appendAudit(
        {
          ...prev,
          aiSafetyAlerts: prev.aiSafetyAlerts.map((a) =>
            a.id === alertId ? { ...a, status: 'handled', handlerNote: note } : a
          ),
        },
        'HANDLE_SAFETY_ALERT',
        'AiSafetyAlert',
        alertId,
        `人工支持团队已介入处置安全预警：${note}`
      )
    );
  };

  const updateAiGatewayConfig = (config: Partial<AiGatewayConfig>) => {
    setState((prev) =>
      appendAudit(
        {
          ...prev,
          aiGatewayConfig: { ...prev.aiGatewayConfig, ...config },
        },
        'UPDATE_AI_CONFIG',
        'AiGatewayConfig',
        'global',
        `更新 AI 网关风控与调用配置`
      )
    );
  };

  const submitPartnerInquiry: PlatformContextValue['submitPartnerInquiry'] = (payload) => {
    const inquiry: PartnerInquiry = {
      id: `inq-${Date.now()}`,
      ...payload,
      createdAt: nowStr(),
    };
    setState((prev) =>
      appendAudit(
        {
          ...prev,
          partnerInquiries: [inquiry, ...prev.partnerInquiries],
        },
        'SUBMIT_PARTNER_INQUIRY',
        'PartnerInquiry',
        inquiry.id,
        `收到新的官网咨询/合作申请（${payload.roleType} - ${payload.name}）`
      )
    );
  };

  return (
    <PlatformContext.Provider
      value={{
        state,
        currentUser,
        loginAsUser,
        loginByCredentials,
        logout,
        resetDemoData,
        getVisibleStudents,
        canAccessStudent,
        addStudent,
        uploadEvidence,
        triggerAiDraft,
        saveDiagnosisReport,
        updateDiagnosisStage,
        assignTaskFromTemplate,
        updateTaskStatus,
        submitStudentTask,
        reviewStudentTask,
        addDailyReflection,
        addReassessment,
        sendAiCoachMessage,
        handleSafetyAlert,
        updateAiGatewayConfig,
        submitPartnerInquiry,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used within PlatformProvider');
  return ctx;
}

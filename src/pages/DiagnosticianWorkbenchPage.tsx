import React, { useEffect, useMemo, useState } from 'react';
import { usePlatform } from '../context/PlatformContext';
import { WorkspaceShell } from '../components/layout/AppShell';
import {
  Badge,
  DiagnosisStagePill,
  SectionHeader,
  SecurityNotice,
  TaskStatusPill,
} from '../components/ui/Primitives';
import { DiagnosisReport, DiagnosisStage, EvidenceCategory } from '../types/domain';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  FilePlus2,
  Send,
  Sparkles,
  Stethoscope,
  TrendingUp,
} from 'lucide-react';

export function DiagnosticianWorkbenchPage() {
  const {
    state,
    currentUser,
    triggerAiDraft,
    saveDiagnosisReport,
    assignTaskFromTemplate,
    reviewStudentTask,
    addReassessment,
    uploadEvidence,
    handleSafetyAlert,
  } = usePlatform();

  const [activeTab, setActiveTab] = useState('cases');
  const [stageFilter, setStageFilter] = useState<'all' | DiagnosisStage>('all');
  const [selectedCaseId, setSelectedCaseId] = useState<string>(state.diagnosisCases[0]?.id || '');

  // 正式诊断报告人工编辑态
  const [coreSummary, setCoreSummary] = useState('');
  const [strengthsText, setStrengthsText] = useState('');
  const [directionsText, setDirectionsText] = useState('');
  const [goalsText, setGoalsText] = useState('');
  const [metricsText, setMetricsText] = useState('');
  const [familyAdviceText, setFamilyAdviceText] = useState('');
  const [primaryIssueTitle, setPrimaryIssueTitle] = useState('');
  const [primaryIssueEvidence, setPrimaryIssueEvidence] = useState('');
  const [saveToast, setSaveToast] = useState('');

  // 推送任务表单
  const [assignStudentId, setAssignStudentId] = useState(state.students[0]?.id || '');
  const [assignNote, setAssignNote] = useState('');
  const [assignToast, setAssignToast] = useState('');

  // 审核评论
  const [reviewComments, setReviewComments] = useState<Record<string, string>>({});

  // 阶段复评表单
  const [reassessStudentId, setReassessStudentId] = useState(state.students[0]?.id || '');
  const [reFocus, setReFocus] = useState(85);
  const [reStrategy, setReStrategy] = useState(84);
  const [reExecution, setReExecution] = useState(86);
  const [reMeta, setReMeta] = useState(82);
  const [reScore, setReScore] = useState(93);
  const [reErrorChange, setReErrorChange] = useState('审题与跳步失分继续下降 15%');
  const [reConclusion, setReConclusion] = useState('');
  const [reNextFocus, setReNextFocus] = useState('');

  // 快捷补录资料
  const [evTitle, setEvTitle] = useState('');
  const [evCategory, setEvCategory] = useState<EvidenceCategory>('exam_paper');
  const [evSummary, setEvSummary] = useState('');

  const filteredCases = useMemo(() => {
    if (stageFilter === 'all') return state.diagnosisCases;
    return state.diagnosisCases.filter((c) => c.stage === stageFilter);
  }, [state.diagnosisCases, stageFilter]);

  const currentCase =
    state.diagnosisCases.find((c) => c.id === selectedCaseId) || filteredCases[0];

  const currentStudent = useMemo(
    () => state.students.find((s) => s.id === currentCase?.studentId),
    [state.students, currentCase]
  );

  const studentEvidences = useMemo(
    () => state.evidences.filter((e) => e.studentId === currentStudent?.id),
    [state.evidences, currentStudent]
  );

  const studentMistakes = useMemo(
    () => state.mistakes.filter((m) => m.studentId === currentStudent?.id),
    [state.mistakes, currentStudent]
  );

  const pendingReviewTasks = useMemo(
    () => state.assignedTasks.filter((t) => t.status === 'pending_review'),
    [state.assignedTasks]
  );

  const openAlerts = useMemo(
    () => state.aiSafetyAlerts.filter((a) => a.status === 'open'),
    [state.aiSafetyAlerts]
  );

  // 切换案例时同步表单内容
  useEffect(() => {
    if (!currentCase || !currentStudent) return;
    const rep = currentCase.report;
    const draft = currentCase.aiDraft;
    setCoreSummary(
      rep?.coreSummary ||
        draft?.draftSummary ||
        `${currentStudent.name}具备良好发展潜力，建议结合近期证据先聚焦 1-2 个核心策略习惯进行精准干预。`
    );
    setStrengthsText((rep?.strengths || currentStudent.profile.strengths).join('\n'));
    setDirectionsText(
      (rep?.interventionDirections || draft?.suggestedDirections || ['建立结构化步骤支架']).join('\n')
    );
    setGoalsText(
      (rep?.stageGoals || ['2 周内核心微任务执行率达到 85% 以上']).join('\n')
    );
    setMetricsText(
      (rep?.reassessmentMetrics || ['独立检测准确率提升', '同类错题复发率下降']).join('\n')
    );
    setFamilyAdviceText(
      (rep?.familyAdvice || ['优先肯定孩子的具体进步动作，减少作业过程催促。']).join('\n')
    );
    setPrimaryIssueTitle(rep?.issues[0]?.title || currentStudent.profile.learningBehaviors[0] || '');
    setPrimaryIssueEvidence(
      rep?.issues[0]?.evidenceBasis ||
        studentEvidences[0]?.summary ||
        '基于初评与近期作业样本综合判断'
    );
  }, [currentCase?.id, currentCase?.aiDraft?.id, currentCase?.report?.updatedAt]);

  const handleSaveReport = (publish: boolean) => {
    if (!currentCase || !currentStudent) return;
    const lines = (txt: string) =>
      txt
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

    const existingIssues = currentCase.report?.issues || [];
    const primaryIssue = {
      id: existingIssues[0]?.id || `iss-${Date.now()}`,
      issueType: existingIssues[0]?.issueType || '核心学习策略',
      title: primaryIssueTitle || '核心待突破行为习惯',
      priority: 'P0' as const,
      evidenceBasis: primaryIssueEvidence || '基于授权证据链综合评估',
      relatedIndicators: existingIssues[0]?.relatedIndicators || ['执行达标率'],
      knowledgeNodeIds: existingIssues[0]?.knowledgeNodeIds || ['kn-01'],
      hypothesisStatus: '已验证' as const,
    };

    const report: DiagnosisReport = {
      id: currentCase.report?.id || `rep-${Date.now()}`,
      caseId: currentCase.id,
      studentId: currentStudent.id,
      version: publish ? 'V1.0 正式版' : 'V1.0 复核草稿',
      status: publish ? 'published' : 'draft',
      authorId: currentUser?.id || 'user-diag-01',
      authorName: currentUser?.displayName || '专业诊断师',
      updatedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      strengths: lines(strengthsText),
      coreSummary,
      issues: [primaryIssue, ...existingIssues.slice(1)],
      interventionDirections: lines(directionsText),
      stageGoals: lines(goalsText),
      suggestedTaskTemplateIds: currentCase.report?.suggestedTaskTemplateIds || ['tpl-01', 'tpl-03'],
      reassessmentMetrics: lines(metricsText),
      familyAdvice: lines(familyAdviceText),
    };

    saveDiagnosisReport(currentCase.id, report, publish);
    setSaveToast(
      publish
        ? `已正式签发《${currentStudent.name} 学习力诊断报告》，学生端与家长端已实时同步！`
        : '已保存诊断复核草稿。'
    );
    setTimeout(() => setSaveToast(''), 4000);
  };

  const handleQuickEvidence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentStudent || !evTitle.trim() || !evSummary.trim()) return;
    uploadEvidence({
      studentId: currentStudent.id,
      category: evCategory,
      title: evTitle,
      subject: '综合',
      summary: evSummary,
      attachmentName: `${evTitle}.pdf`,
    });
    setEvTitle('');
    setEvSummary('');
  };

  const handleReassessSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reConclusion.trim()) return;
    addReassessment(reassessStudentId, {
      focusDimension: reFocus,
      strategyDimension: reStrategy,
      executionDimension: reExecution,
      metacognitionDimension: reMeta,
      errorRateChange: reErrorChange,
      independentTestScore: reScore,
      stageConclusion: reConclusion,
      nextCycleFocus: reNextFocus || '进入下一周期巩固迁移',
    });
    setReConclusion('');
    setReNextFocus('');
    alert('阶段复评已录入并同步至学生端与家长端成长曲线！');
  };

  return (
    <WorkspaceShell
      title="专业诊断师工作台"
      subtitle="多源证据整合 · AI 内部辅助 · 人工审核签发 · 精准任务匹配"
      accentColor="blue"
      activeTab={activeTab}
      onTabChange={setActiveTab}
      navItems={[
        { id: 'cases', label: '诊断任务与报告', icon: <Stethoscope className="h-4 w-4" />, badge: state.diagnosisCases.length },
        { id: 'assign', label: '匹配推送任务', icon: <Send className="h-4 w-4" /> },
        { id: 'reviews', label: '审核学生反馈', icon: <ClipboardCheck className="h-4 w-4" />, badge: pendingReviewTasks.length },
        { id: 'reassess', label: '阶段复评与预警', icon: <TrendingUp className="h-4 w-4" />, badge: openAlerts.length || undefined },
      ]}
    >
      {/* TAB 1: 诊断任务列表 + 学生证据全景 + AI 初稿 + 人工审核签发 */}
      {activeTab === 'cases' && (
        <div className="space-y-5">
          {/* 顶部状态筛选栏 */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: '全部任务' },
                  { id: 'pending', label: '待诊断' },
                  { id: 'in_progress', label: '诊断中' },
                  { id: 'pending_review', label: '待复核' },
                  { id: 'completed', label: '已完成' },
                  { id: 'reassessment_due', label: '待复评' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  onClick={() => setStageFilter(f.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                    stageFilter === f.id
                      ? 'bg-blue-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            {/* 左侧诊断队列 */}
            <div className="space-y-2.5 lg:col-span-3">
              {filteredCases.map((c) => {
                const stu = state.students.find((s) => s.id === c.studentId);
                const org = state.organizations.find((o) => o.id === c.orgId);
                const selected = currentCase?.id === c.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCaseId(c.id)}
                    className={`w-full rounded-2xl border p-3.5 text-left transition ${
                      selected
                        ? 'border-blue-500 bg-blue-50/40 shadow-sm'
                        : 'border-slate-200 bg-white hover:border-blue-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900">{stu?.name}</span>
                      <DiagnosisStagePill stage={c.stage} />
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      {stu?.grade} · {stu?.studentNo}
                    </div>
                    <div className="mt-2 truncate text-[11px] text-slate-400">
                      机构：{org?.name}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 右侧高密度诊断工作区 */}
            <div className="space-y-5 lg:col-span-9">
              {currentCase && currentStudent ? (
                <>
                  {/* 1. 学生画像与全部授权证据资料 */}
                  <div className="card-base p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-base font-bold text-slate-900">
                            {currentStudent.name}（{currentStudent.grade}）
                          </h2>
                          <DiagnosisStagePill stage={currentCase.stage} />
                          <Badge tone="blue">{currentStudent.profile.learningStyleTag}</Badge>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          家庭背景：{currentStudent.profile.familyContext}
                        </p>
                      </div>
                      <button
                        onClick={() => triggerAiDraft(currentCase.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        <Bot className="h-4 w-4" />
                        {currentCase.aiDraft ? '重新生成 AI 辅助分析初稿' : '生成 AI 辅助分析初稿'}
                      </button>
                    </div>

                    <div className="grid gap-3 md:grid-cols-3 text-xs">
                      <div className="rounded-xl bg-emerald-50/60 p-3">
                        <div className="font-semibold text-emerald-800">学生优势</div>
                        <ul className="mt-1 space-y-1 text-slate-700">
                          {currentStudent.profile.strengths.map((s) => <li key={s}>• {s}</li>)}
                        </ul>
                      </div>
                      <div className="rounded-xl bg-slate-50 p-3">
                        <div className="font-semibold text-slate-800">认知与情绪特征</div>
                        <ul className="mt-1 space-y-1 text-slate-600">
                          {currentStudent.profile.cognitiveTraits.map((t) => <li key={t}>• {t}</li>)}
                          <li>• 情绪：{currentStudent.profile.emotionalState}</li>
                        </ul>
                      </div>
                      <div className="rounded-xl bg-orange-50/60 p-3">
                        <div className="font-semibold text-orange-800">行为与错题线索（{studentMistakes.length} 条）</div>
                        <ul className="mt-1 space-y-1 text-slate-700">
                          {currentStudent.profile.learningBehaviors.map((b) => <li key={b}>• {b}</li>)}
                        </ul>
                      </div>
                    </div>

                    {/* 证据链列表 + 补录 */}
                    <div>
                      <div className="mb-2 text-xs font-semibold text-slate-700">
                        全部授权证据资料（{studentEvidences.length} 份）
                      </div>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {studentEvidences.map((ev) => (
                          <div key={ev.id} className="rounded-xl border border-slate-200 p-3 text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-slate-900">{ev.title}</span>
                              <Badge tone="slate">{ev.subject}</Badge>
                            </div>
                            <p className="mt-1 text-slate-600 leading-relaxed">{ev.summary}</p>
                            <div className="mt-1.5 text-[11px] text-slate-400">
                              {ev.collectedAt} · 附件：{ev.attachmentName}
                            </div>
                          </div>
                        ))}
                      </div>

                      <form onSubmit={handleQuickEvidence} className="mt-3 flex flex-wrap gap-2 rounded-xl bg-slate-50 p-3 text-xs">
                        <FilePlus2 className="h-4 w-4 text-slate-400 self-center" />
                        <select
                          value={evCategory}
                          onChange={(e) => setEvCategory(e.target.value as EvidenceCategory)}
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1.5"
                        >
                          <option value="exam_paper">学科试卷</option>
                          <option value="assessment">学习力测评</option>
                          <option value="mistake">错题记录</option>
                          <option value="parent_diary">家长观察</option>
                          <option value="study_log">学习日志</option>
                        </select>
                        <input
                          value={evTitle}
                          onChange={(e) => setEvTitle(e.target.value)}
                          placeholder="补录资料标题"
                          className="flex-1 min-w-[140px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                        />
                        <input
                          value={evSummary}
                          onChange={(e) => setEvSummary(e.target.value)}
                          placeholder="关键观察或数据摘要"
                          className="flex-[2] min-w-[200px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                        />
                        <button
                          type="submit"
                          className="rounded-lg bg-slate-800 px-3 py-1.5 font-medium text-white hover:bg-slate-900"
                        >
                          录入证据
                        </button>
                      </form>
                    </div>
                  </div>

                  {/* 2. AI 内部辅助分析初稿区 */}
                  {currentCase.aiDraft && (
                    <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Sparkles className="h-4 w-4 text-indigo-600" />
                          <h3 className="text-sm font-bold text-indigo-950">AI 辅助分析初稿</h3>
                          <Badge tone="orange">仅限内部参考 · 非正式报告</Badge>
                        </div>
                        <span className="text-[11px] text-indigo-700">
                          {currentCase.aiDraft.modelVersion} · {currentCase.aiDraft.generatedAt}
                        </span>
                      </div>

                      <SecurityNotice text="平台强约束：AI 输出仅作为诊断师内部辅助材料，学生端与家长端完全不可见。必须经专业诊断师人工判断、修改并点击「正式签发」后方可对外生效。" />

                      <div className="grid gap-3 md:grid-cols-3 text-xs">
                        <div className="rounded-xl bg-white p-3 border border-indigo-100">
                          <div className="font-semibold text-indigo-900">提取关键事实</div>
                          <ul className="mt-1.5 space-y-1 text-slate-600">
                            {currentCase.aiDraft.extractedFacts.map((f, i) => <li key={i}>• {f}</li>)}
                          </ul>
                        </div>
                        <div className="rounded-xl bg-white p-3 border border-indigo-100">
                          <div className="font-semibold text-indigo-900">识别跨源关联</div>
                          <ul className="mt-1.5 space-y-1 text-slate-600">
                            {currentCase.aiDraft.correlations.map((c, i) => <li key={i}>• {c}</li>)}
                          </ul>
                        </div>
                        <div className="rounded-xl bg-white p-3 border border-indigo-100">
                          <div className="font-semibold text-orange-800">待人工验证假设</div>
                          <ul className="mt-1.5 space-y-1 text-slate-600">
                            {currentCase.aiDraft.hypothesesToVerify.map((h, i) => <li key={i}>• {h}</li>)}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 3. 人工专业审核与正式诊断报告编辑器 */}
                  <div className="card-base p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-2">
                        <FileCheck2 className="h-4 w-4 text-blue-600" />
                        <h3 className="text-sm font-bold text-slate-900">正式诊断报告（人工审核与签发）</h3>
                        {currentCase.report?.status === 'published' && (
                          <Badge tone="green">已正式签发</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleSaveReport(false)}
                          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          保存待复核草稿
                        </button>
                        <button
                          onClick={() => handleSaveReport(true)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          人工确认并正式签发报告
                        </button>
                      </div>
                    </div>

                    {saveToast && (
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
                        {saveToast}
                      </div>
                    )}

                    <div className="grid gap-4 md:grid-cols-2 text-xs">
                      <div className="md:col-span-2">
                        <label className="mb-1 block font-semibold text-slate-700">综合专业诊断结论</label>
                        <textarea
                          rows={3}
                          value={coreSummary}
                          onChange={(e) => setCoreSummary(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 p-3 focus:border-blue-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block font-semibold text-slate-700">P0 核心问题标题</label>
                        <input
                          value={primaryIssueTitle}
                          onChange={(e) => setPrimaryIssueTitle(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block font-semibold text-slate-700">P0 问题证据依据</label>
                        <input
                          value={primaryIssueEvidence}
                          onChange={(e) => setPrimaryIssueEvidence(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 px-3 py-2"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block font-semibold text-slate-700">学生当前优势（每行一条）</label>
                        <textarea
                          rows={3}
                          value={strengthsText}
                          onChange={(e) => setStrengthsText(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 p-2.5"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block font-semibold text-slate-700">关键干预方向（每行一条）</label>
                        <textarea
                          rows={3}
                          value={directionsText}
                          onChange={(e) => setDirectionsText(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 p-2.5"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block font-semibold text-slate-700">阶段目标（每行一条）</label>
                        <textarea
                          rows={2}
                          value={goalsText}
                          onChange={(e) => setGoalsText(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 p-2.5"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block font-semibold text-slate-700">后续复评指标（每行一条）</label>
                        <textarea
                          rows={2}
                          value={metricsText}
                          onChange={(e) => setMetricsText(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 p-2.5"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="mb-1 block font-semibold text-slate-700">给家长的家庭行动建议（每行一条，同步展示于家长端）</label>
                        <textarea
                          rows={2}
                          value={familyAdviceText}
                          onChange={(e) => setFamilyAdviceText(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 p-2.5"
                        />
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="card-base p-8 text-center text-sm text-slate-500">请从左侧选择一名学生开始诊断</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 人工匹配干预任务并推送到学生个人主页 */}
      {activeTab === 'assign' && (
        <div className="space-y-5">
          <SectionHeader
            title="匹配干预任务并推送到学生主页"
            subtitle="从标准化干预任务库中选择匹配动作，直接推送至目标学生的「今日学习任务」"
          />

          <div className="card-base p-5 flex flex-wrap items-end gap-4">
            <div className="min-w-[200px]">
              <label className="mb-1 block text-xs font-semibold text-slate-700">目标学生</label>
              <select
                value={assignStudentId}
                onChange={(e) => setAssignStudentId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                {state.students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}（{s.grade} · {s.studentNo}）
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-1 min-w-[240px]">
              <label className="mb-1 block text-xs font-semibold text-slate-700">诊断师个性化寄语（选填，将随任务展示给学生）</label>
              <input
                value={assignNote}
                onChange={(e) => setAssignNote(e.target.value)}
                placeholder="例如：今天先重点练习第 1 步圈画边界词，不用追求速度。"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          {assignToast && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
              {assignToast}
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {state.interventionTemplates.map((tpl) => (
              <div key={tpl.id} className="card-base flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge tone="blue">{tpl.subject}</Badge>
                      <span className="font-mono text-[11px] text-slate-400">{tpl.code}</span>
                    </div>
                    <span className="text-xs text-slate-500">预计 {tpl.estimatedMinutes} 分钟</span>
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-slate-900">{tpl.title}</h3>
                  <p className="mt-1 text-xs text-slate-600">{tpl.goal}</p>
                  <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                    <div className="font-semibold text-slate-800">适用条件：</div>
                    <p className="mt-0.5">{tpl.applicableConditions}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    const stu = state.students.find((s) => s.id === assignStudentId);
                    assignTaskFromTemplate(assignStudentId, tpl, assignNote);
                    setAssignNote('');
                    setAssignToast(`已将《${tpl.title}》精准推送至 ${stu?.name} 的个人主页！切换至学生端即可立即执行。`);
                    setTimeout(() => setAssignToast(''), 4500);
                  }}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Send className="h-3.5 w-3.5" />
                  推送此任务到学生今日主页
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: 审核学生提交的任务与反馈 */}
      {activeTab === 'reviews' && (
        <div className="space-y-4">
          <SectionHeader
            title="学生任务提交审核队列"
            subtitle="查看学生提交的答题结果、思考过程与困难反馈，给予针对性正向点评"
          />
          {pendingReviewTasks.length === 0 ? (
            <div className="card-base p-8 text-center text-sm text-slate-500">
              当前暂无待审核的学生提交记录。可在学生端提交今日任务后切回此处实时审核！
            </div>
          ) : (
            pendingReviewTasks.map((task) => {
              const stu = state.students.find((s) => s.id === task.studentId);
              const comment = reviewComments[task.id] || '';
              return (
                <div key={task.id} className="card-base p-5 space-y-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{stu?.name}</span>
                      <span className="text-slate-400">·</span>
                      <span className="font-semibold text-blue-700">{task.title}</span>
                    </div>
                    <TaskStatusPill status={task.status} />
                  </div>
                  {task.submission && (
                    <div className="grid gap-2 rounded-xl bg-slate-50 p-3.5 text-slate-700">
                      <div><strong>答题结果：</strong>{task.submission.answerContent}</div>
                      <div><strong>思考过程：</strong>{task.submission.thinkingProcess}</div>
                      <div><strong>学生反馈：</strong>{task.submission.learningFeedback}</div>
                      <div><strong>遇到的困难：</strong>{task.submission.difficulties}</div>
                      <div><strong>学生自评：</strong>{task.submission.selfRating} / 5 星 · 提交于 {task.submission.submittedAt}</div>
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      value={comment}
                      onChange={(e) => setReviewComments({ ...reviewComments, [task.id]: e.target.value })}
                      placeholder="输入专业正向点评与下一步微调建议..."
                      className="flex-1 min-w-[240px] rounded-xl border border-slate-200 px-3 py-2"
                    />
                    <button
                      onClick={() =>
                        reviewStudentTask(
                          task.id,
                          'approved',
                          comment || '步骤清晰，审题边界把握准确，继续保持！'
                        )
                      }
                      className="rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700"
                    >
                      审核通过（标记已完成）
                    </button>
                    <button
                      onClick={() =>
                        reviewStudentTask(
                          task.id,
                          'needs_revision',
                          comment || '思路不错，请补充一下边界条件的反代检验步骤后再提交。'
                        )
                      }
                      className="rounded-xl border border-orange-300 bg-orange-50 px-3.5 py-2 font-semibold text-orange-700 hover:bg-orange-100"
                    >
                      建议补充修改
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 4: 阶段复评录入 + AI 心理安全预警人工接管 */}
      {activeTab === 'reassess' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="card-base p-5 lg:col-span-7">
            <SectionHeader
              title="录入阶段复评结论"
              subtitle="完成 诊断 → 干预 → 反馈 → 复评 → 再干预 的完整成长闭环"
            />
            <form onSubmit={handleReassessSubmit} className="space-y-3 text-xs">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">复评学生</label>
                  <select
                    value={reassessStudentId}
                    onChange={(e) => setReassessStudentId(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2"
                  >
                    {state.students.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}（{s.grade}）</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">独立检测得分（0-100）</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={reScore}
                    onChange={(e) => setReScore(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-slate-600">专注力</label>
                  <input type="number" min={0} max={100} value={reFocus} onChange={(e) => setReFocus(Number(e.target.value))} className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5" />
                </div>
                <div>
                  <label className="mb-1 block text-slate-600">策略运用</label>
                  <input type="number" min={0} max={100} value={reStrategy} onChange={(e) => setReStrategy(Number(e.target.value))} className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5" />
                </div>
                <div>
                  <label className="mb-1 block text-slate-600">任务执行</label>
                  <input type="number" min={0} max={100} value={reExecution} onChange={(e) => setReExecution(Number(e.target.value))} className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5" />
                </div>
                <div>
                  <label className="mb-1 block text-slate-600">元认知</label>
                  <input type="number" min={0} max={100} value={reMeta} onChange={(e) => setReMeta(Number(e.target.value))} className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5" />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">错误变化指标说明</label>
                <input
                  value={reErrorChange}
                  onChange={(e) => setReErrorChange(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">本阶段复评结论 *</label>
                <textarea
                  required
                  rows={2}
                  value={reConclusion}
                  onChange={(e) => setReConclusion(e.target.value)}
                  placeholder="总结孩子在本周期的显著进步与稳定度变化..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">下一周期再干预重点</label>
                <input
                  value={reNextFocus}
                  onChange={(e) => setReNextFocus(e.target.value)}
                  placeholder="例如：将三步审题法迁移至物理综合实验题"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                提交复评记录并更新成长趋势
              </button>
            </form>
          </div>

          {/* 右侧：心理危机/高风险人工支持工单 */}
          <div className="card-base p-5 lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-rose-600" />
                <h3 className="text-sm font-bold text-slate-900">AI 安全拦截与人工支持预警</h3>
              </div>
              <Badge tone={openAlerts.length > 0 ? 'red' : 'green'}>
                {openAlerts.length} 条待处理
              </Badge>
            </div>

            {state.aiSafetyAlerts.length === 0 ? (
              <div className="rounded-xl bg-slate-50 p-4 text-xs text-slate-500">
                当前无高风险情绪拦截预警。当学生在 AI 教练中输入心理危机高风险表达时，将第一时间在此触发人工支持工单。
              </div>
            ) : (
              <div className="space-y-3">
                {state.aiSafetyAlerts.map((al) => (
                  <div key={al.id} className="rounded-xl border border-rose-200 bg-rose-50/50 p-3.5 text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-rose-900">{al.studentName}</span>
                      <Badge tone={al.status === 'open' ? 'red' : 'green'}>
                        {al.status === 'open' ? '需立即人工跟进' : '已处置'}
                      </Badge>
                    </div>
                    <p className="text-rose-800">{al.excerpt}</p>
                    <div className="text-[11px] text-slate-500">触发时间：{al.triggeredAt}</div>
                    {al.status === 'open' ? (
                      <button
                        onClick={() => handleSafetyAlert(al.id, '已联系学生家长与心理支持顾问启动人工关怀面谈')}
                        className="w-full rounded-lg bg-rose-600 py-1.5 font-semibold text-white hover:bg-rose-700"
                      >
                        标记已启动人工关怀支持
                      </button>
                    ) : (
                      <div className="rounded bg-white p-2 text-emerald-700">处置记录：{al.handlerNote}</div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </WorkspaceShell>
  );
}

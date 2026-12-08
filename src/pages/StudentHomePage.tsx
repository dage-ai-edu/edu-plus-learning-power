import React, { useMemo, useState } from 'react';
import { usePlatform } from '../context/PlatformContext';
import { WorkspaceShell } from '../components/layout/AppShell';
import {
  Badge,
  ProgressBar,
  SectionHeader,
  SecurityNotice,
  TaskStatusPill,
} from '../components/ui/Primitives';
import { AssignedTask } from '../types/domain';
import {
  AlertTriangle,
  BookMarked,
  Bot,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  PenTool,
  Send,
  Sparkles,
  Star,
  TrendingUp,
  User,
} from 'lucide-react';

export function StudentHomePage() {
  const {
    state,
    currentUser,
    updateTaskStatus,
    submitStudentTask,
    addDailyReflection,
    sendAiCoachMessage,
  } = usePlatform();

  const [activeTab, setActiveTab] = useState('today');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  // 任务提交表单状态
  const [answerContent, setAnswerContent] = useState('');
  const [thinkingProcess, setThinkingProcess] = useState('');
  const [learningFeedback, setLearningFeedback] = useState('');
  const [difficulties, setDifficulties] = useState('');
  const [selfRating, setSelfRating] = useState(4);

  // 每日复盘表单
  const [moodScore, setMoodScore] = useState(4);
  const [focusScore, setFocusScore] = useState(4);
  const [keyTakeaway, setKeyTakeaway] = useState('');
  const [tomorrowPlan, setTomorrowPlan] = useState('');
  const [reflectionSaved, setReflectionSaved] = useState(false);

  // 受控 AI 教练输入
  const [coachInput, setCoachInput] = useState('');
  const [coachError, setCoachError] = useState('');

  const student = useMemo(() => {
    return (
      state.students.find((s) => s.id === currentUser?.linkedStudentId) ||
      state.students[0]
    );
  }, [state.students, currentUser]);

  const myTasks = useMemo(
    () => state.assignedTasks.filter((t) => t.studentId === student.id),
    [state.assignedTasks, student.id]
  );

  const todayTasks = useMemo(
    () => myTasks.filter((t) => t.status !== 'completed'),
    [myTasks]
  );

  const completedTasks = useMemo(
    () => myTasks.filter((t) => t.status === 'completed'),
    [myTasks]
  );

  const activeTask: AssignedTask | undefined =
    myTasks.find((t) => t.id === selectedTaskId) || todayTasks[0] || myTasks[0];

  const publishedReport = useMemo(() => {
    const c = state.diagnosisCases.find((item) => item.studentId === student.id);
    return c?.report?.status === 'published' ? c.report : undefined;
  }, [state.diagnosisCases, student.id]);

  const myMistakes = useMemo(
    () => state.mistakes.filter((m) => m.studentId === student.id),
    [state.mistakes, student.id]
  );

  const myReflections = useMemo(
    () => state.dailyReflections.filter((r) => r.studentId === student.id),
    [state.dailyReflections, student.id]
  );

  const myReassessments = useMemo(
    () => state.reassessments.filter((r) => r.studentId === student.id),
    [state.reassessments, student.id]
  );

  const myCoachMessages = useMemo(
    () => state.aiCoachMessages.filter((m) => m.studentId === student.id),
    [state.aiCoachMessages, student.id]
  );

  const aiUsed = state.aiDailyUsage[student.id] || 0;
  const aiQuota = state.aiGatewayConfig.dailyStudentQuota;
  const completionRate =
    myTasks.length > 0 ? Math.round((completedTasks.length / myTasks.length) * 100) : 0;

  const handleTaskSubmit = (e: React.FormEvent, taskId: string) => {
    e.preventDefault();
    if (!answerContent.trim() || !thinkingProcess.trim()) return;
    submitStudentTask(taskId, {
      answerContent,
      thinkingProcess,
      learningFeedback: learningFeedback || '按步骤完成本次训练',
      difficulties: difficulties || '暂无明显困难',
      selfRating,
    });
    setAnswerContent('');
    setThinkingProcess('');
    setLearningFeedback('');
    setDifficulties('');
    setSelfRating(4);
  };

  const handleReflectionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyTakeaway.trim()) return;
    addDailyReflection(student.id, {
      moodScore,
      focusScore,
      keyTakeaway,
      tomorrowPlan: tomorrowPlan || '按计划先完成核心学习任务',
    });
    setKeyTakeaway('');
    setTomorrowPlan('');
    setReflectionSaved(true);
    setTimeout(() => setReflectionSaved(false), 3000);
  };

  const handleSendCoach = (e: React.FormEvent) => {
    e.preventDefault();
    setCoachError('');
    if (!coachInput.trim()) return;
    const res = sendAiCoachMessage(student.id, coachInput, activeTask?.title);
    if (!res.ok) {
      setCoachError(res.reason || '发送失败');
      return;
    }
    setCoachInput('');
  };

  return (
    <WorkspaceShell
      title="学生个人主页"
      subtitle={`${student.name} · ${student.grade} · 先看今日任务，再一步步完成`}
      accentColor="blue"
      activeTab={activeTab}
      onTabChange={setActiveTab}
      navItems={[
        { id: 'today', label: '今日学习任务', icon: <ClipboardList className="h-4 w-4" />, badge: todayTasks.length },
        { id: 'report', label: '我的诊断报告', icon: <FileText className="h-4 w-4" /> },
        { id: 'archive', label: '学习档案与错题', icon: <BookMarked className="h-4 w-4" />, badge: myMistakes.length },
        { id: 'coach', label: 'AI 学习教练', icon: <Bot className="h-4 w-4" /> },
        { id: 'growth', label: '每日复盘与成长', icon: <TrendingUp className="h-4 w-4" /> },
      ]}
    >
      {/* 顶部个人概览条 */}
      <div className="mb-6 grid gap-4 md:grid-cols-12">
        <div className="card-base flex items-center justify-between gap-4 p-5 md:col-span-8">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-lg font-bold text-white">
              {student.name.slice(0, 1)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-bold text-slate-900">你好，{student.name}</h1>
                <Badge tone="blue">{student.profile.learningStyleTag}</Badge>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                学号 {student.studentNo} · {student.grade} · 你的优势：{student.profile.strengths[0]}
              </p>
            </div>
          </div>
          <div className="hidden text-right sm:block">
            <div className="text-xs text-slate-500">今日待完成</div>
            <div className="text-2xl font-bold text-blue-600">{todayTasks.length} 项</div>
          </div>
        </div>

        <div className="card-base flex flex-col justify-center p-5 md:col-span-4">
          <ProgressBar value={completionRate} color="green" label="本阶段任务完成进度" />
          <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
            <span>已完成 {completedTasks.length} / {myTasks.length} 项</span>
            <span className="text-emerald-600 font-medium">持续进步中</span>
          </div>
        </div>
      </div>

      {/* TAB 1: 今日学习任务（最重要区域） */}
      {activeTab === 'today' && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* 左侧任务清单 */}
          <div className="space-y-3 lg:col-span-5">
            <SectionHeader
              title="今日学习任务"
              subtitle="由专业诊断师根据你的最新诊断结论定制推送"
            />
            {myTasks.map((task) => {
              const selected = activeTask?.id === task.id;
              return (
                <button
                  key={task.id}
                  onClick={() => setSelectedTaskId(task.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    selected
                      ? 'border-blue-500 bg-blue-50/40 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="slate">{task.subject}</Badge>
                    <TaskStatusPill status={task.status} />
                  </div>
                  <div className="mt-2 text-sm font-semibold text-slate-900">{task.title}</div>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">{task.goal}</p>
                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> 预计 {task.estimatedMinutes} 分钟
                    </span>
                    <span>{task.scheduledDate}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* 右侧任务执行详情与提交表单 */}
          <div className="lg:col-span-7">
            {activeTask ? (
              <div className="card-base p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge tone="blue">{activeTask.subject}</Badge>
                      <TaskStatusPill status={activeTask.status} />
                      <span className="text-xs text-slate-500">预计 {activeTask.estimatedMinutes} 分钟</span>
                    </div>
                    <h2 className="mt-2 text-lg font-bold text-slate-900">{activeTask.title}</h2>
                  </div>

                  {/* 状态流转按钮 */}
                  <div className="flex items-center gap-2">
                    {activeTask.status === 'not_started' && (
                      <button
                        onClick={() => updateTaskStatus(activeTask.id, 'in_progress')}
                        className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        开始执行任务
                      </button>
                    )}
                    {activeTask.status === 'in_progress' && (
                      <button
                        onClick={() => updateTaskStatus(activeTask.id, 'pending_submit')}
                        className="rounded-xl bg-orange-600 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-700"
                      >
                        已完成步骤，去填写提交单
                      </button>
                    )}
                  </div>
                </div>

                {/* 状态流转进度指示器 */}
                <div className="grid grid-cols-5 gap-1.5 text-center text-[11px]">
                  {[
                    { key: 'not_started', label: '待开始' },
                    { key: 'in_progress', label: '进行中' },
                    { key: 'pending_submit', label: '待提交' },
                    { key: 'pending_review', label: '待审核' },
                    { key: 'completed', label: '已完成' },
                  ].map((s, idx) => {
                    const order = ['not_started', 'in_progress', 'pending_submit', 'pending_review', 'completed'];
                    const activeIdx = order.indexOf(activeTask.status);
                    const reached = idx <= activeIdx;
                    return (
                      <div
                        key={s.key}
                        className={`rounded-lg py-1.5 font-medium ${
                          reached
                            ? idx === activeIdx
                              ? 'bg-blue-600 text-white'
                              : 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        {s.label}
                      </div>
                    );
                  })}
                </div>

                {/* 任务 8 要素结构化呈现 */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-blue-50/60 p-3.5">
                    <div className="text-xs font-semibold text-blue-800">学习目标</div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">{activeTask.goal}</p>
                  </div>
                  <div className="rounded-xl bg-emerald-50/60 p-3.5">
                    <div className="text-xs font-semibold text-emerald-800">为什么要做这个任务</div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">{activeTask.whyDoThis}</p>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">具体操作步骤</h3>
                  <ol className="mt-2 space-y-2">
                    {activeTask.steps.map((step, i) => (
                      <li key={i} className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs text-slate-700">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[11px] font-bold text-white">
                          {i + 1}
                        </span>
                        <span className="leading-relaxed">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="grid gap-4 sm:grid-cols-3 text-xs">
                  <div className="rounded-xl border border-slate-200 p-3">
                    <div className="font-semibold text-slate-800">学习材料</div>
                    <ul className="mt-1.5 space-y-1 text-slate-600">
                      {activeTask.materials.map((m) => (
                        <li key={m}>• {m}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-3">
                    <div className="font-semibold text-slate-800">提交要求</div>
                    <ul className="mt-1.5 space-y-1 text-slate-600">
                      {activeTask.submissionRequirements.map((r) => (
                        <li key={r}>• {r}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-3">
                    <div className="font-semibold text-slate-800">完成标准</div>
                    <ul className="mt-1.5 space-y-1 text-slate-600">
                      {activeTask.completionCriteria.map((c) => (
                        <li key={c}>• {c}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* 提交反馈区 / 已提交结果展示 */}
                {activeTask.submission && (activeTask.status === 'pending_review' || activeTask.status === 'completed') ? (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-emerald-900">我的提交记录（{activeTask.submission.submittedAt}）</span>
                      <Badge tone={activeTask.status === 'completed' ? 'green' : 'purple'}>
                        {activeTask.status === 'completed' ? '诊断师已审核通过' : '等待诊断师审核'}
                      </Badge>
                    </div>
                    <div><strong>答题结果：</strong>{activeTask.submission.answerContent}</div>
                    <div><strong>思考过程：</strong>{activeTask.submission.thinkingProcess}</div>
                    <div><strong>学习反馈：</strong>{activeTask.submission.learningFeedback}</div>
                    <div><strong>遇到的困难：</strong>{activeTask.submission.difficulties}</div>
                    <div><strong>自我评价：</strong>{'★'.repeat(activeTask.submission.selfRating)}（{activeTask.submission.selfRating}/5）</div>
                    {activeTask.submission.reviewComment && (
                      <div className="mt-2 rounded-xl border border-emerald-200 bg-white p-3 text-slate-800">
                        <div className="font-semibold text-emerald-700">
                          诊断师点评（{activeTask.submission.reviewerName}）：
                        </div>
                        <p className="mt-1 leading-relaxed">{activeTask.submission.reviewComment}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => handleTaskSubmit(e, activeTask.id)}
                    className="rounded-2xl border border-blue-200 bg-slate-50/70 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-slate-900">提交任务成果与学习反馈</h3>
                      <span className="text-[11px] text-slate-500">提交后状态自动流转为「待审核」</span>
                    </div>

                    {activeTask.submission?.reviewResult === 'needs_revision' && (
                      <div className="rounded-lg border border-orange-200 bg-orange-50 p-2.5 text-xs text-orange-800">
                        <strong>诊断师退回修改建议：</strong>{activeTask.submission.reviewComment}
                      </div>
                    )}

                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700">1. 答题结果 / 训练产出 *</label>
                      <textarea
                        required
                        rows={2}
                        value={answerContent}
                        onChange={(e) => setAnswerContent(e.target.value)}
                        placeholder="写下你的最终答案或提炼出的核心内容..."
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700">2. 必要的思考过程（你圈出了哪些条件 / 用了什么步骤）*</label>
                      <textarea
                        required
                        rows={2}
                        value={thinkingProcess}
                        onChange={(e) => setThinkingProcess(e.target.value)}
                        placeholder="例如：先圈出分段边界词“超过20立方米”，画数轴草图后再列式..."
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-700">3. 学习反馈（这个方法的感受）</label>
                        <input
                          value={learningFeedback}
                          onChange={(e) => setLearningFeedback(e.target.value)}
                          placeholder="例如：画图后不容易漏条件了"
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-700">4. 遇到的困难</label>
                        <input
                          value={difficulties}
                          onChange={(e) => setDifficulties(e.target.value)}
                          placeholder="例如：第2题单位换算差点忽略"
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-medium text-slate-700">5. 自我评价：</span>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setSelfRating(star)}
                            className={`p-0.5 ${star <= selfRating ? 'text-orange-500' : 'text-slate-300'}`}
                          >
                            <Star className="h-4 w-4 fill-current" />
                          </button>
                        ))}
                      </div>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        <Send className="h-3.5 w-3.5" />
                        提交给诊断师审核
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ) : (
              <div className="card-base p-8 text-center text-sm text-slate-500">当前暂无已推送的任务</div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: 我的诊断报告（仅正式签发版） */}
      {activeTab === 'report' && (
        <div className="space-y-5">
          <SectionHeader
            title="我的正式学习力诊断报告"
            subtitle="由专业诊断师人工审核并签发，帮助你清晰看见优势与下一步方向"
          />
          {publishedReport ? (
            <div className="card-base p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge tone="green">正式签发 · {publishedReport.version}</Badge>
                    <span className="text-xs text-slate-500">签发时间：{publishedReport.publishedAt}</span>
                  </div>
                  <h3 className="mt-2 text-lg font-bold text-slate-900">诊断师综合解读</h3>
                  <p className="mt-1 text-xs text-slate-500">签发专家：{publishedReport.authorName}</p>
                </div>
              </div>

              <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4">
                <div className="text-sm font-semibold text-emerald-900">首先看见你的核心优势</div>
                <ul className="mt-2 space-y-1.5 text-sm text-emerald-800">
                  {publishedReport.strengths.map((s) => (
                    <li key={s} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-slate-900">综合诊断说明</h4>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{publishedReport.coreSummary}</p>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-slate-900">本阶段重点突破项</h4>
                <div className="mt-3 grid gap-3 md:grid-cols-3">
                  {publishedReport.issues.map((iss) => (
                    <div key={iss.id} className="rounded-xl border border-slate-200 p-4">
                      <div className="flex items-center justify-between">
                        <Badge tone={iss.priority === 'P0' ? 'orange' : 'blue'}>{iss.priority} 优先</Badge>
                        <span className="text-xs text-slate-500">{iss.issueType}</span>
                      </div>
                      <div className="mt-2 text-sm font-semibold text-slate-900">{iss.title}</div>
                      <p className="mt-1.5 text-xs text-slate-600">依据：{iss.evidenceBasis}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl bg-blue-50/60 p-4">
                  <h4 className="text-sm font-semibold text-blue-900">本阶段目标</h4>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                    {publishedReport.stageGoals.map((g) => (
                      <li key={g}>• {g}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <h4 className="text-sm font-semibold text-slate-900">后续复评指标</h4>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                    {publishedReport.reassessmentMetrics.map((m) => (
                      <li key={m}>• {m}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <div className="card-base p-8 text-center text-sm text-slate-500">
              你的诊断报告正在由专业诊断师审核中，签发后将第一时间显示在这里。
            </div>
          )}
        </div>
      )}

      {/* TAB 3: 学习档案与错题 */}
      {activeTab === 'archive' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="card-base p-5 lg:col-span-5 space-y-4">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-blue-600" />
              <h3 className="text-base font-semibold text-slate-900">我的学习画像档案</h3>
            </div>
            <div className="space-y-3 text-xs">
              <div className="rounded-xl bg-emerald-50/70 p-3">
                <div className="font-semibold text-emerald-800">优势标签</div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {student.profile.strengths.map((s) => (
                    <Badge key={s} tone="green">{s}</Badge>
                  ))}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="font-semibold text-slate-800">认知加工特点</div>
                <ul className="mt-1 space-y-1 text-slate-600">
                  {student.profile.cognitiveTraits.map((c) => <li key={c}>• {c}</li>)}
                </ul>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="font-semibold text-slate-800">日常学习习惯观察</div>
                <ul className="mt-1 space-y-1 text-slate-600">
                  {student.profile.learningBehaviors.map((b) => <li key={b}>• {b}</li>)}
                </ul>
              </div>
            </div>
          </div>

          <div className="card-base p-5 lg:col-span-7">
            <SectionHeader title="我的错题与错因追踪" subtitle="重点不是抄题，而是识别每次出错的触发信号" />
            <div className="space-y-3">
              {myMistakes.map((m) => (
                <div key={m.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge tone="blue">{m.subject}</Badge>
                      <Badge tone="orange">{m.errorType}</Badge>
                    </div>
                    <Badge tone={m.status === 'mastered' ? 'green' : 'slate'}>
                      {m.status === 'mastered' ? '已攻克' : m.status === 'practicing' ? '针对训练中' : '待复盘'}
                    </Badge>
                  </div>
                  <div className="mt-2 text-sm font-medium text-slate-900">{m.questionSummary}</div>
                  <p className="mt-1 text-xs text-slate-600">根因剖析：{m.rootCause}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: 受控 AI 学习教练 */}
      {activeTab === 'coach' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="card-base flex flex-col p-5 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-blue-600" />
                <h3 className="text-base font-semibold text-slate-900">受控 AI 学习教练</h3>
              </div>
              <Badge tone={aiUsed >= aiQuota ? 'red' : 'blue'}>
                今日额度：{aiUsed} / {aiQuota} 次
              </Badge>
            </div>

            <div className="mt-4 flex-1 space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {myCoachMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === 'student' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed whitespace-pre-line ${
                      msg.sender === 'student'
                        ? 'bg-blue-600 text-white'
                        : msg.isSafetyEscalation
                        ? 'border-2 border-rose-300 bg-rose-50 text-rose-900'
                        : 'bg-slate-100 text-slate-800'
                    }`}
                  >
                    {msg.isSafetyEscalation && (
                      <div className="mb-1.5 flex items-center gap-1 font-bold text-rose-700">
                        <AlertTriangle className="h-4 w-4" />
                        安全保护机制已启动 · 转入人工支持流程
                      </div>
                    )}
                    {msg.content}
                    <div
                      className={`mt-1.5 text-[10px] ${
                        msg.sender === 'student' ? 'text-blue-100' : 'text-slate-400'
                      }`}
                    >
                      {msg.createdAt}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {coachError && (
              <div className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{coachError}</div>
            )}

            <form onSubmit={handleSendCoach} className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
              <input
                value={coachInput}
                onChange={(e) => setCoachInput(e.target.value)}
                placeholder="输入你在今日任务中卡壳的步骤（不直接给答案，采用启发式引导）..."
                className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs focus:border-blue-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={aiUsed >= aiQuota}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                发送
              </button>
            </form>
          </div>

          <div className="space-y-4 lg:col-span-4">
            <div className="card-base p-5 space-y-3">
              <h4 className="text-sm font-semibold text-slate-900">AI 学习教练使用边界</h4>
              <ul className="space-y-2 text-xs text-slate-600">
                <li>• <strong>聚焦今日任务</strong>：优先围绕诊断师推送的步骤提供启发式提问。</li>
                <li>• <strong>不替代思考</strong>：不会直接替你写出作业答案。</li>
                <li>• <strong>每日额度控制</strong>：每天限 {aiQuota} 次对话，防止沉迷闲聊。</li>
              </ul>
              <SecurityNotice text="安全护栏已开启：若输入涉及严重情绪痛苦或心理危机表达，系统将立即停止普通学科 AI 回复，并自动通知专业人工支持团队介入（可输入“活着没意思”测试安全熔断与后台预警）。" />
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: 每日复盘与成长趋势 */}
      {activeTab === 'growth' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="card-base p-5 lg:col-span-5">
            <div className="flex items-center gap-2 mb-4">
              <PenTool className="h-4 w-4 text-blue-600" />
              <h3 className="text-base font-semibold text-slate-900">每日 3 分钟复盘</h3>
            </div>
            <form onSubmit={handleReflectionSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-medium text-slate-700">今日心情（1-5）</label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={moodScore}
                    onChange={(e) => setMoodScore(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-700">专注度（1-5）</label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={focusScore}
                    onChange={(e) => setFocusScore(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">今天最有用的一点收获 *</label>
                <textarea
                  required
                  rows={2}
                  value={keyTakeaway}
                  onChange={(e) => setKeyTakeaway(e.target.value)}
                  placeholder="例如：画数轴草图帮我避免了一次边界条件失误"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">明天一个小计划</label>
                <input
                  value={tomorrowPlan}
                  onChange={(e) => setTomorrowPlan(e.target.value)}
                  placeholder="例如：先把审题三步卡摆在书桌左上角"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-emerald-600 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                保存今日复盘
              </button>
              {reflectionSaved && (
                <div className="text-center text-emerald-600 font-medium">已保存至你的成长档案！</div>
              )}
            </form>

            <div className="mt-5 border-t border-slate-100 pt-4 space-y-2.5">
              <div className="text-xs font-semibold text-slate-700">历史复盘记录</div>
              {myReflections.map((r) => (
                <div key={r.id} className="rounded-xl bg-slate-50 p-3 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>{r.date}</span>
                    <span>心情 {r.moodScore}/5 · 专注 {r.focusScore}/5</span>
                  </div>
                  <p className="mt-1 text-slate-800">{r.keyTakeaway}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="card-base p-5 lg:col-span-7 space-y-5">
            <SectionHeader title="阶段成长趋势（复评曲线）" subtitle="记录每一次复评后的学习力四维跃升" />
            <div className="space-y-4">
              {myReassessments.map((rec) => (
                <div key={rec.id} className="rounded-2xl border border-slate-200 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge tone="green">{rec.evaluatedAt}</Badge>
                      <span className="text-xs font-semibold text-slate-800">{rec.errorRateChange}</span>
                    </div>
                    <Badge tone="blue">独立检测 {rec.independentTestScore} 分</Badge>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <ProgressBar value={rec.focusDimension} color="blue" label="专注力稳态" />
                    <ProgressBar value={rec.strategyDimension} color="green" label="审题与策略运用" />
                    <ProgressBar value={rec.executionDimension} color="blue" label="任务执行力" />
                    <ProgressBar value={rec.metacognitionDimension} color="orange" label="元认知复盘" />
                  </div>
                  <p className="text-xs text-slate-600">阶段结论：{rec.stageConclusion}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </WorkspaceShell>
  );
}

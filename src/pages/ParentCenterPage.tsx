import React, { useMemo, useState } from 'react';
import { usePlatform } from '../context/PlatformContext';
import { WorkspaceShell } from '../components/layout/AppShell';
import {
  Badge,
  ProgressBar,
  SectionHeader,
  TaskStatusPill,
} from '../components/ui/Primitives';
import {
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  HeartHandshake,
  PlusCircle,
  Sparkles,
  TrendingUp,
} from 'lucide-react';

export function ParentCenterPage() {
  const { state, currentUser, uploadEvidence } = usePlatform();
  const [activeTab, setActiveTab] = useState('overview');
  const [diaryTitle, setDiaryTitle] = useState('');
  const [diarySummary, setDiarySummary] = useState('');
  const [diarySaved, setDiarySaved] = useState(false);

  const child = useMemo(() => {
    return (
      state.students.find((s) => s.id === currentUser?.linkedStudentId) ||
      state.students[0]
    );
  }, [state.students, currentUser]);

  const childTasks = useMemo(
    () => state.assignedTasks.filter((t) => t.studentId === child.id),
    [state.assignedTasks, child.id]
  );

  const childReport = useMemo(() => {
    const c = state.diagnosisCases.find((item) => item.studentId === child.id);
    return c?.report?.status === 'published' ? c.report : undefined;
  }, [state.diagnosisCases, child.id]);

  const childReassessments = useMemo(
    () => state.reassessments.filter((r) => r.studentId === child.id),
    [state.reassessments, child.id]
  );

  const childEvidences = useMemo(
    () => state.evidences.filter((e) => e.studentId === child.id),
    [state.evidences, child.id]
  );

  const latestReassessment = childReassessments[childReassessments.length - 1];
  const firstReassessment = childReassessments[0];
  const completedCount = childTasks.filter((t) => t.status === 'completed').length;

  const handleDiaryUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!diaryTitle.trim() || !diarySummary.trim()) return;
    uploadEvidence({
      studentId: child.id,
      category: 'parent_diary',
      title: diaryTitle,
      subject: '家庭观察',
      summary: diarySummary,
      attachmentName: `家长观察日记_${new Date().toISOString().slice(0, 10)}.txt`,
    });
    setDiaryTitle('');
    setDiarySummary('');
    setDiarySaved(true);
    setTimeout(() => setDiarySaved(false), 3000);
  };

  return (
    <WorkspaceShell
      title="家长管理中心"
      subtitle={`看见 ${child.name} 的优势、进步与每一步成长`}
      accentColor="green"
      activeTab={activeTab}
      onTabChange={setActiveTab}
      navItems={[
        { id: 'overview', label: '孩子状态与成长', icon: <Sparkles className="h-4 w-4" /> },
        { id: 'report', label: '诊断与干预方案', icon: <FileText className="h-4 w-4" /> },
        { id: 'daily', label: '每日学习与观察', icon: <ClipboardCheck className="h-4 w-4" /> },
        { id: 'advice', label: '家庭行动建议', icon: <HeartHandshake className="h-4 w-4" /> },
        { id: 'courses', label: '家长课堂', icon: <BookOpen className="h-4 w-4" /> },
      ]}
    >
      {/* TAB 1: 孩子状态与成长亮点（突出优势与进步） */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* 顶部温暖高亮卡：先看见优势与进步 */}
          <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-blue-50/50 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Badge tone="green">持续进步中</Badge>
                  <span className="text-xs text-slate-500">
                    {child.name} · {child.grade} · {child.schoolType}
                  </span>
                </div>
                <h1 className="mt-2 text-xl font-bold text-slate-900">
                  {child.name} 最近的突出亮点与成长变化
                </h1>
                <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
                  {latestReassessment
                    ? latestReassessment.stageConclusion
                    : '孩子正在稳步建立新的学习方法支架。'}
                </p>
              </div>
              {latestReassessment && firstReassessment && (
                <div className="rounded-xl bg-white p-4 shadow-sm border border-emerald-100 text-right">
                  <div className="text-xs text-slate-500">独立检测较初评提升</div>
                  <div className="mt-1 text-2xl font-bold text-emerald-600">
                    +{latestReassessment.independentTestScore - firstReassessment.independentTestScore} 分
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {firstReassessment.independentTestScore} → {latestReassessment.independentTestScore} 分
                  </div>
                </div>
              )}
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {child.profile.strengths.map((s) => (
                <div key={s} className="flex items-center gap-2 rounded-xl bg-white/90 px-3.5 py-2.5 text-xs font-medium text-emerald-900 border border-emerald-100">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>优势：{s}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 成长关键指标与阶段复评对比 */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="card-base p-5 lg:col-span-7 space-y-4">
              <SectionHeader
                title="阶段成长反馈"
                subtitle="通过多期复评客观呈现孩子能力维度的真实提升"
              />
              {latestReassessment && (
                <div className="space-y-3">
                  <ProgressBar value={latestReassessment.focusDimension} color="blue" label="专注力稳态" />
                  <ProgressBar value={latestReassessment.strategyDimension} color="green" label="审题与策略运用" />
                  <ProgressBar value={latestReassessment.executionDimension} color="blue" label="任务执行力" />
                  <ProgressBar value={latestReassessment.metacognitionDimension} color="orange" label="元认知自我复盘" />
                </div>
              )}
              <div className="rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600">
                <strong className="text-slate-800">下一周期重点：</strong>
                {latestReassessment?.nextCycleFocus}
              </div>
            </div>

            <div className="card-base p-5 lg:col-span-5 space-y-4">
              <SectionHeader title="近期学习任务进展" subtitle={`已完成 ${completedCount} / ${childTasks.length} 项精准任务`} />
              <div className="space-y-2.5">
                {childTasks.map((t) => (
                  <div key={t.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-800">{t.title}</span>
                      <TaskStatusPill status={t.status} />
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500">
                      {t.subject} · 预计 {t.estimatedMinutes} 分钟 · {t.scheduledDate}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 评估报告、正式诊断报告与个性化干预方案 */}
      {activeTab === 'report' && (
        <div className="space-y-6">
          <SectionHeader
            title="专业诊断报告与个性化干预方案"
            subtitle="仅展示经专业诊断师审核签发的正式结论，帮助家长看懂原因与配合方向"
          />
          {childReport ? (
            <div className="card-base p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <Badge tone="green">{childReport.version} · 已签发</Badge>
                  <p className="mt-1 text-xs text-slate-500">
                    诊断师：{childReport.authorName} · 签发于 {childReport.publishedAt}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-900">专家综合解读</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{childReport.coreSummary}</p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-orange-200 bg-orange-50/50 p-4">
                  <h4 className="text-sm font-semibold text-orange-900">当前重点关注（按优先级）</h4>
                  <ul className="mt-2.5 space-y-2 text-xs text-slate-700">
                    {childReport.issues.map((iss) => (
                      <li key={iss.id} className="rounded-lg bg-white p-2.5 border border-orange-100">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-900">{iss.title}</span>
                          <Badge tone="orange">{iss.priority}</Badge>
                        </div>
                        <p className="mt-1 text-slate-500">证据：{iss.evidenceBasis}</p>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4">
                  <h4 className="text-sm font-semibold text-blue-900">个性化干预路径与阶段目标</h4>
                  <ul className="mt-2.5 space-y-2 text-xs text-slate-700">
                    {childReport.interventionDirections.map((d) => (
                      <li key={d} className="flex items-start gap-2">
                        <TrendingUp className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 border-t border-blue-100 pt-3">
                    <div className="text-xs font-semibold text-blue-900">阶段目标</div>
                    <ul className="mt-1 space-y-1 text-xs text-slate-700">
                      {childReport.stageGoals.map((g) => <li key={g}>• {g}</li>)}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="card-base p-8 text-center text-sm text-slate-500">
              专业诊断报告正在审核中，签发后将第一时间通知您查看。
            </div>
          )}
        </div>
      )}

      {/* TAB 3: 每日学习情况 + 上传家长观察日记 */}
      {activeTab === 'daily' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="card-base p-5 lg:col-span-7 space-y-4">
            <SectionHeader title="孩子近期提交与诊断师点评" subtitle="了解孩子每天怎么思考，而不只看对错" />
            {childTasks.map((t) => (
              <div key={t.id} className="rounded-xl border border-slate-200 p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">{t.title}</span>
                  <TaskStatusPill status={t.status} />
                </div>
                {t.submission ? (
                  <div className="space-y-1.5 text-slate-600">
                    <div><strong>孩子反馈：</strong>{t.submission.learningFeedback}</div>
                    <div><strong>遇到的困难：</strong>{t.submission.difficulties}</div>
                    {t.submission.reviewComment && (
                      <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-800">
                        <strong>诊断师点评：</strong>{t.submission.reviewComment}
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-slate-500">孩子正在按步骤推进该任务。</p>
                )}
              </div>
            ))}
          </div>

          <div className="card-base p-5 lg:col-span-5 space-y-4">
            <div className="flex items-center gap-2">
              <PlusCircle className="h-4 w-4 text-emerald-600" />
              <h3 className="text-base font-semibold text-slate-900">提交家长观察日记</h3>
            </div>
            <p className="text-xs text-slate-500">
              记录孩子在家的专注时段、情绪状态或小进步，提交后将自动同步到诊断师工作台的证据库中。
            </p>
            <form onSubmit={handleDiaryUpload} className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-medium text-slate-700">观察主题 *</label>
                <input
                  required
                  value={diaryTitle}
                  onChange={(e) => setDiaryTitle(e.target.value)}
                  placeholder="例如：本周三晚间自主启动作业观察"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">具体观察记录 *</label>
                <textarea
                  required
                  rows={4}
                  value={diarySummary}
                  onChange={(e) => setDiarySummary(e.target.value)}
                  placeholder="写下您看到的积极变化或需要诊断师关注的细节..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-emerald-600 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                同步给专业诊断师
              </button>
              {diarySaved && (
                <div className="text-center font-medium text-emerald-600">
                  已成功录入证据库，诊断师可即时查看！
                </div>
              )}
            </form>

            <div className="border-t border-slate-100 pt-3">
              <div className="mb-2 text-xs font-semibold text-slate-700">已收录档案资料（{childEvidences.length} 份）</div>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {childEvidences.map((ev) => (
                  <div key={ev.id} className="rounded-lg bg-slate-50 p-2.5 text-xs">
                    <div className="font-medium text-slate-800">{ev.title}</div>
                    <div className="text-[11px] text-slate-500">{ev.collectedAt} · {ev.uploadedBy}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: 家庭行动建议 */}
      {activeTab === 'advice' && (
        <div className="card-base p-6 space-y-5">
          <SectionHeader
            title="本周家庭行动建议"
            subtitle="具体可执行、低冲突的陪伴话术，让家庭成为孩子的正向能量站"
          />
          <div className="grid gap-4 md:grid-cols-3">
            {(childReport?.familyAdvice || ['每天优先肯定孩子独立完成的一个具体动作。']).map((adv, idx) => (
              <div key={idx} className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4">
                <Badge tone="green">行动建议 0{idx + 1}</Badge>
                <p className="mt-3 text-sm leading-relaxed text-slate-800">{adv}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: 家长课堂 */}
      {activeTab === 'courses' && (
        <div className="space-y-4">
          <SectionHeader title="家长课堂中心" subtitle="结合孩子当前干预阶段为您精选的实用微课" />
          <div className="grid gap-4 md:grid-cols-3">
            {state.parentCourses.map((c) => (
              <div key={c.id} className="card-base flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between">
                    <Badge tone="blue">{c.category}</Badge>
                    <span className="text-xs text-slate-500">{c.duration}</span>
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-slate-900">{c.title}</h3>
                  <p className="mt-1.5 text-xs text-slate-500">适用场景：{c.targetScenario}</p>
                  <ul className="mt-3 space-y-1.5 text-xs text-slate-700">
                    {c.keyTakeaways.map((k) => (
                      <li key={k}>• {k}</li>
                    ))}
                  </ul>
                </div>
                <button
                  onClick={() => alert(`演示提示：已打开微课《${c.title}》学习大纲（V1.0 课程视频流将在 P1 接入）。`)}
                  className="mt-5 w-full rounded-xl border border-blue-200 bg-blue-50 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                >
                  查看微课要点
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </WorkspaceShell>
  );
}

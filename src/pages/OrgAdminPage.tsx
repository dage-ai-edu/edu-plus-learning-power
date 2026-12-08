import React, { useMemo, useState } from 'react';
import { usePlatform } from '../context/PlatformContext';
import { WorkspaceShell } from '../components/layout/AppShell';
import {
  Badge,
  DiagnosisStagePill,
  SectionHeader,
  SecurityNotice,
} from '../components/ui/Primitives';
import { EvidenceCategory } from '../types/domain';
import {
  Building2,
  FileUp,
  Lock,
  UserPlus,
  Users,
} from 'lucide-react';

export function OrgAdminPage() {
  const { state, currentUser, getVisibleStudents, addStudent, uploadEvidence } = usePlatform();
  const [activeTab, setActiveTab] = useState('students');

  // 新增学生表单
  const [name, setName] = useState('');
  const [grade, setGrade] = useState('七年级（初一）');
  const [age, setAge] = useState(13);
  const [schoolType, setSchoolType] = useState('公办中学');
  const [guardianName, setGuardianName] = useState('');
  const [guardianRelation, setGuardianRelation] = useState('母亲');
  const [familyContext, setFamilyContext] = useState('');
  const [strengths, setStrengths] = useState('');
  const [behaviors, setBehaviors] = useState('');
  const [createdMsg, setCreatedMsg] = useState('');

  // 上传测评资料表单
  const myStudents = getVisibleStudents();
  const [uploadStudentId, setUploadStudentId] = useState(myStudents[0]?.id || '');
  const [uploadCategory, setUploadCategory] = useState<EvidenceCategory>('assessment');
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadSubject, setUploadSubject] = useState('综合学习力');
  const [uploadSummary, setUploadSummary] = useState('');
  const [uploadMsg, setUploadMsg] = useState('');

  const myOrg = useMemo(
    () => state.organizations.find((o) => o.id === currentUser?.orgId),
    [state.organizations, currentUser]
  );

  const myCases = useMemo(
    () => state.diagnosisCases.filter((c) => c.orgId === currentUser?.orgId),
    [state.diagnosisCases, currentUser]
  );

  const myTasks = useMemo(
    () => state.assignedTasks.filter((t) => t.orgId === currentUser?.orgId),
    [state.assignedTasks, currentUser]
  );

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !currentUser?.orgId) return;
    const created = addStudent({
      name,
      grade,
      age,
      schoolType,
      orgId: currentUser.orgId,
      guardianName: guardianName || `${name}家长`,
      guardianRelation,
      familyContext,
      strengths: strengths.split(/[，,、]/).map((s) => s.trim()).filter(Boolean),
      learningBehaviors: behaviors.split(/[，,、]/).map((s) => s.trim()).filter(Boolean),
    });
    setCreatedMsg(`已成功建档：${created.name}（学号 ${created.studentNo}），并自动推送至诊断师「待诊断」队列！`);
    setUploadStudentId(created.id);
    setName('');
    setGuardianName('');
    setFamilyContext('');
    setStrengths('');
    setBehaviors('');
    setTimeout(() => setCreatedMsg(''), 5000);
  };

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = uploadStudentId || myStudents[0]?.id;
    if (!targetId || !uploadTitle.trim() || !uploadSummary.trim()) return;
    uploadEvidence({
      studentId: targetId,
      category: uploadCategory,
      title: uploadTitle,
      subject: uploadSubject,
      summary: uploadSummary,
      attachmentName: `${uploadTitle}.pdf`,
    });
    setUploadMsg(`资料《${uploadTitle}》已成功上传并同步至诊断师工作台！`);
    setUploadTitle('');
    setUploadSummary('');
    setTimeout(() => setUploadMsg(''), 4000);
  };

  return (
    <WorkspaceShell
      title="合作机构管理中心"
      subtitle={`${myOrg?.name || '独立数据空间'} · 机构编号 ${myOrg?.code || ''}`}
      accentColor="orange"
      activeTab={activeTab}
      onTabChange={setActiveTab}
      navItems={[
        { id: 'students', label: '本机构学生与进度', icon: <Users className="h-4 w-4" />, badge: myStudents.length },
        { id: 'create', label: '新增/导入学生', icon: <UserPlus className="h-4 w-4" /> },
        { id: 'upload', label: '测评资料上传', icon: <FileUp className="h-4 w-4" /> },
        { id: 'org_info', label: '机构与权限隔离', icon: <Building2 className="h-4 w-4" /> },
      ]}
    >
      {/* 顶部机构指标 */}
      <div className="mb-6 grid gap-4 sm:grid-cols-4">
        <div className="card-base p-4">
          <div className="text-xs text-slate-500">本机构在册学生</div>
          <div className="mt-1 text-2xl font-bold text-slate-900">{myStudents.length} 人</div>
          <div className="text-[11px] text-slate-400">授权额度 {myOrg?.licenseQuota || 0} 人</div>
        </div>
        <div className="card-base p-4">
          <div className="text-xs text-slate-500">已完成专业诊断</div>
          <div className="mt-1 text-2xl font-bold text-emerald-600">
            {myCases.filter((c) => c.stage === 'completed').length} 份
          </div>
          <div className="text-[11px] text-slate-400">共 {myCases.length} 个诊断任务</div>
        </div>
        <div className="card-base p-4">
          <div className="text-xs text-slate-500">干预任务执行率</div>
          <div className="mt-1 text-2xl font-bold text-blue-600">
            {myTasks.length > 0
              ? Math.round((myTasks.filter((t) => t.status === 'completed').length / myTasks.length) * 100)
              : 0}%
          </div>
          <div className="text-[11px] text-slate-400">已推送 {myTasks.length} 项任务</div>
        </div>
        <div className="card-base p-4">
          <div className="text-xs text-slate-500">租户数据隔离状态</div>
          <div className="mt-1 flex items-center gap-1.5 text-sm font-bold text-emerald-700">
            <Lock className="h-4 w-4" /> 独立隔离生效
          </div>
          <div className="text-[11px] text-slate-400">仅可见 {myOrg?.code} 数据</div>
        </div>
      </div>

      {/* TAB 1: 本机构学生总览 */}
      {activeTab === 'students' && (
        <div className="space-y-4">
          <SectionHeader
            title="本机构学生档案与服务进度"
            subtitle="系统已自动按机构 ID 过滤，其他合作机构的学生档案完全不可见"
          />

          <SecurityNotice text={`数据隔离验证提示：当前账号归属「${myOrg?.name}」，列表仅返回本机构 ${myStudents.length} 名学生（全平台共 ${state.students.length} 名学生）。机构管理员不可查看其他机构学生，亦不可查看平台核心诊断算法与完整知识库。`} />

          <div className="card-base overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">学生姓名 / 学号</th>
                    <th className="px-4 py-3 font-semibold">年级与学校</th>
                    <th className="px-4 py-3 font-semibold">监护人</th>
                    <th className="px-4 py-3 font-semibold">诊断进度</th>
                    <th className="px-4 py-3 font-semibold">干预任务完成</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {myStudents.map((stu) => {
                    const c = myCases.find((item) => item.studentId === stu.id);
                    const tasks = myTasks.filter((t) => t.studentId === stu.id);
                    const done = tasks.filter((t) => t.status === 'completed').length;
                    return (
                      <tr key={stu.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3.5">
                          <div className="font-semibold text-slate-900">{stu.name}</div>
                          <div className="font-mono text-[11px] text-slate-400">{stu.studentNo}</div>
                        </td>
                        <td className="px-4 py-3.5 text-slate-700">
                          {stu.grade} · {stu.schoolType}
                        </td>
                        <td className="px-4 py-3.5 text-slate-700">
                          {stu.guardianName}（{stu.guardianRelation}）
                        </td>
                        <td className="px-4 py-3.5">
                          {c ? <DiagnosisStagePill stage={c.stage} /> : <Badge tone="slate">未发起</Badge>}
                        </td>
                        <td className="px-4 py-3.5 text-slate-700">
                          已完成 <strong>{done}</strong> / {tasks.length} 项
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 新增/导入学生 */}
      {activeTab === 'create' && (
        <div className="card-base max-w-3xl p-6 space-y-4">
          <SectionHeader
            title="新增学生并建立学习力档案"
            subtitle="提交后自动归属本机构独立数据空间，并触发诊断师工作台「待诊断」任务"
          />
          {createdMsg && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
              {createdMsg}
            </div>
          )}
          <form onSubmit={handleAddStudent} className="space-y-4 text-xs">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">学生姓名（请使用虚构测试名）*</label>
                <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="例如：许清安" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">年级 *</label>
                <input required value={grade} onChange={(e) => setGrade(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">年龄</label>
                <input type="number" min={6} max={19} value={age} onChange={(e) => setAge(Number(e.target.value))} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">学校类型</label>
                <input value={schoolType} onChange={(e) => setSchoolType(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">家长称呼</label>
                <input value={guardianName} onChange={(e) => setGuardianName(e.target.value)} placeholder="例如：许女士" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">关系</label>
                <input value={guardianRelation} onChange={(e) => setGuardianRelation(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              </div>
            </div>

            <div>
              <label className="mb-1 block font-semibold text-slate-700">已观察到的孩子优势（用逗号分隔）</label>
              <input value={strengths} onChange={(e) => setStrengths(e.target.value)} placeholder="例如：逻辑清晰，表达主动，对动手实验有兴趣" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-700">待关注的学习行为（用逗号分隔）</label>
              <input value={behaviors} onChange={(e) => setBehaviors(e.target.value)} placeholder="例如：长阅读易走神，考前复习无计划" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-700">家庭沟通与背景简述（遵循最小化采集原则）</label>
              <textarea rows={2} value={familyContext} onChange={(e) => setFamilyContext(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
            </div>
            <button type="submit" className="rounded-xl bg-blue-600 px-6 py-2.5 font-semibold text-white hover:bg-blue-700">
              创建学生档案并提交诊断申请
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: 上传测评与证据资料 */}
      {activeTab === 'upload' && (
        <div className="card-base max-w-3xl p-6 space-y-4">
          <SectionHeader
            title="提交测评报告与学习证据资料"
            subtitle="上传后实时进入该学生的证据库，供专业诊断师开展分析"
          />
          {uploadMsg && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
              {uploadMsg}
            </div>
          )}
          <form onSubmit={handleUpload} className="space-y-4 text-xs">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">选择本机构学生</label>
                <select
                  value={uploadStudentId || myStudents[0]?.id || ''}
                  onChange={(e) => setUploadStudentId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                >
                  {myStudents.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}（{s.studentNo}）</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">资料类别</label>
                <select
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value as EvidenceCategory)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                >
                  <option value="assessment">学习力测评报告</option>
                  <option value="exam_paper">学科试卷</option>
                  <option value="mistake">错题记录</option>
                  <option value="class_note">课堂笔记</option>
                  <option value="parent_diary">家长观察记录</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">关联学科</label>
                <input value={uploadSubject} onChange={(e) => setUploadSubject(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              </div>
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-700">资料标题 *</label>
              <input required value={uploadTitle} onChange={(e) => setUploadTitle(e.target.value)} placeholder="例如：12月英语阅读理解专项试卷与错因说明" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-700">关键信息摘要 *</label>
              <textarea required rows={3} value={uploadSummary} onChange={(e) => setUploadSummary(e.target.value)} placeholder="简述测评得分、主要失分点或行为观察..." className="w-full rounded-xl border border-slate-200 px-3 py-2" />
            </div>
            <button type="submit" className="rounded-xl bg-orange-600 px-6 py-2.5 font-semibold text-white hover:bg-orange-700">
              提交资料至证据数据库
            </button>
          </form>
        </div>
      )}

      {/* TAB 4: 机构权限与边界说明 */}
      {activeTab === 'org_info' && (
        <div className="card-base p-6 space-y-4 text-xs">
          <SectionHeader title="机构独立空间与授权边界" subtitle={`当前机构：${myOrg?.name}`} />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-1.5">
              <div className="font-semibold text-emerald-900">已授权能力</div>
              <p className="text-emerald-800">• 管理本机构学生档案与家长邀请注册</p>
              <p className="text-emerald-800">• 提交本机构学生测评资料与跟踪诊断进度</p>
              <p className="text-emerald-800">• 查看本机构干预服务进度与统计数据</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
              <div className="font-semibold text-slate-900">受控隔离边界（不可访问）</div>
              <p className="text-slate-600">• 禁止访问其他合作机构的学生信息与档案</p>
              <p className="text-slate-600">• 禁止访问平台核心诊断算法与 AI 内部提示词</p>
              <p className="text-slate-600">• 禁止导出平台完整底层知识库与全量任务库</p>
            </div>
          </div>
        </div>
      )}
    </WorkspaceShell>
  );
}

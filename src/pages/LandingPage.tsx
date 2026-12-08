import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePlatform } from '../context/PlatformContext';
import { getRoleHomePath, getRoleLabel } from '../components/layout/AppShell';
import { Badge, MockEnvironmentBanner } from '../components/ui/Primitives';
import { BrandLogo } from '../components/ui/BrandLogo';
import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Compass,
  FileSearch,
  GitBranch,
  HeartHandshake,
  Layers,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react';

export function LandingPage() {
  const { currentUser, state, submitPartnerInquiry } = usePlatform();
  const [form, setForm] = useState({
    name: '',
    organization: '',
    roleType: '家长咨询' as '家长咨询' | '学校/机构合作' | '诊断师加入',
    phone: '',
    note: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return;
    submitPartnerInquiry(form);
    setSubmitted(true);
    setForm({ name: '', organization: '', roleType: '家长咨询', phone: '', note: '' });
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <MockEnvironmentBanner />

      {/* 顶部导航 */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <a href="#top" className="hover:opacity-90">
            <BrandLogo showSubtitle subtitle="先看见孩子 · 再理解问题 · 最后精准干预" />
          </a>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 lg:flex">
            <a href="#top" className="hover:text-blue-600">首页</a>
            <a href="#system" className="hover:text-blue-600">学习力体系</a>
            <a href="#diagnosis" className="hover:text-blue-600">学习力诊断</a>
            <a href="#intervention" className="hover:text-blue-600">精准干预</a>
            <a href="#parents" className="hover:text-blue-600">家长课堂</a>
            <a href="#partners" className="hover:text-blue-600">合作机构</a>
          </nav>

          <div className="flex items-center gap-2.5">
            {currentUser ? (
              <Link
                to={getRoleHomePath(currentUser.role)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                进入{getRoleLabel(currentUser.role)}
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
              >
                登录入口
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero 核心品牌介绍 */}
      <section id="top" className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-blue-50/40 to-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Badge tone="blue" className="mb-4">
                <Sparkles className="h-3.5 w-3.5" />
                专业诊断驱动 · 邀请制授权服务平台
              </Badge>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.18]">
                先看见孩子，再理解问题，
                <span className="text-blue-600">最后精准干预。</span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                我们不是题库与课程售卖平台，也不是让学生无限聊天的普通 AI 工具。我们通过<strong>多维证据采集 + 专业诊断师人工审核 + 个性化干预任务闭环</strong>，让每一次学习投入都精准回应孩子的真实成长需求。
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
                >
                  授权账号登录 / 体验闭环
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#partners"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  申请评估咨询 / 机构合作
                </a>
              </div>

              <div className="mt-10 grid grid-cols-3 gap-4 border-t border-slate-200 pt-6">
                <div>
                  <div className="text-2xl font-bold text-slate-900">12 步</div>
                  <div className="text-xs text-slate-500">诊断到复评完整服务闭环</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-emerald-600">100%</div>
                  <div className="text-xs text-slate-500">正式报告均经人工专业审核</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-blue-600">多机构</div>
                  <div className="text-xs text-slate-500">独立数据空间与隐私隔离</div>
                </div>
              </div>
            </div>

            {/* 右侧业务闭环可视化卡片 */}
            <div className="lg:col-span-5">
              <div className="card-base p-6 shadow-md">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-900">学习力精准服务闭环</span>
                  <Badge tone="green">持续成长循环</Badge>
                </div>
                <div className="space-y-3">
                  {[
                    { step: '01', title: '看见孩子 · 多维建档', desc: '整合学习力测评、试卷错题、课堂与家庭观察', tone: 'bg-blue-50 text-blue-700' },
                    { step: '02', title: '理解问题 · 专业诊断', desc: 'AI 内部辅助梳理线索 + 专业诊断师人工判断签发', tone: 'bg-indigo-50 text-indigo-700' },
                    { step: '03', title: '精准干预 · 今日任务', desc: '将抽象建议转化为可执行、有标准的个性化微任务', tone: 'bg-emerald-50 text-emerald-700' },
                    { step: '04', title: '真实反馈 · 阶段复评', desc: '学生提交思考过程与反馈，家长同步进展，定期复评', tone: 'bg-orange-50 text-orange-700' },
                  ].map((item) => (
                    <div key={item.step} className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${item.tone}`}>
                        {item.step}
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-slate-900">{item.title}</div>
                        <div className="mt-0.5 text-xs text-slate-600">{item.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 学习力双螺旋体系 */}
      <section id="system" className="border-t border-slate-100 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <Badge tone="blue">核心理论框架</Badge>
            <h2 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">学习力双螺旋体系</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              成绩波动往往只是表象。我们从“内在动力与情绪稳态”与“认知加工与方法策略”两条相互缠绕的螺旋出发，定位真正影响孩子发挥的底层卡点。
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="card-base p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <HeartHandshake className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">A 螺旋：学习动力与心理支持系统</h3>
                  <p className="text-xs text-slate-500">解决“愿不愿学、敢不敢面对难题”</p>
                </div>
              </div>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-600">
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-blue-600" /> 内在目标感、胜任感与自主掌控感</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-blue-600" /> 考场焦虑调节与抗挫恢复能力</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-blue-600" /> 家庭沟通模式与去催促化正向反馈</li>
              </ul>
            </div>

            <div className="card-base p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <Layers className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">B 螺旋：认知策略与元认知监控系统</h3>
                  <p className="text-xs text-slate-500">解决“会不会学、能不能稳定拿分”</p>
                </div>
              </div>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-600">
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> 信息编码、长题干审题与关键条件提取</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> 学科知识结构化建模与跨题型迁移</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> 过程自检、错因归类与每日微复盘闭环</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 学习力评估与诊断介绍 */}
      <section id="diagnosis" className="bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Badge tone="purple">专业诊断体系</Badge>
              <h2 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
                拒绝贴标签，用证据链还原真实学习状态
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                传统测评往往止步于一份冰冷的分数单。本平台要求整合测评、试卷、错题、课堂笔记与家长观察日记，通过 AI 辅助交叉比对线索，再由资深诊断师人工判断并签发正式报告。
              </p>
              <div className="mt-6 rounded-xl border border-blue-200 bg-white p-4 text-xs leading-relaxed text-slate-700">
                <strong className="text-blue-700">严格人机分工原则：</strong>
                AI 仅用于内部资料整理与假设提示，所有正式诊断结论、优先级判定与干预方案必须经过专业诊断师人工审核确认。
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {[
                { icon: <FileSearch className="h-5 w-5 text-blue-600" />, title: '多源证据整合', desc: '覆盖学习力测评、学科试卷、错题本、家长日记与学生日志。' },
                { icon: <Target className="h-5 w-5 text-orange-600" />, title: '问题优先级排序', desc: '区分 P0 根因与表层症状，避免眉毛胡子一把抓。' },
                { icon: <GitBranch className="h-5 w-5 text-emerald-600" />, title: '优势迁移视角', desc: '先识别孩子的认知与表达优势，用优势带动薄弱环节突破。' },
                { icon: <TrendingUp className="h-5 w-5 text-indigo-600" />, title: '可观测复评指标', desc: '每份报告都明确 2-4 周后的量化与行为复评标准。' },
              ].map((card) => (
                <div key={card.title} className="card-base p-5">
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-slate-50">
                    {card.icon}
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{card.title}</h3>
                  <p className="mt-1.5 text-sm text-slate-600">{card.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 精准干预流程与真实案例 */}
      <section id="intervention" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <Badge tone="green">真实脱敏案例（V1.0 示范样本）</Badge>
            <h2 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">从诊断到每日落地的真实变化</h2>
            <p className="mt-2 text-sm text-slate-600">以下案例均已做隐私脱敏处理，展示平台精准干预的核心路径。</p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                tag: '初二 · 数学审题与过程监控',
                name: '林同学（虚构示范样本）',
                before: '理解快但复杂应用题频频漏条件、动点分类漏解，期中失分 17 分来自非知识性跳步。',
                action: '发挥视觉空间优势，推送「三步圈画审题」+「临界双图法」每日 20 分钟微任务，家长改用正向复盘提问。',
                result: '4 周复评：审题漏条件率下降 62%，独立检测从 81 分提升至 92 分，作业亲子冲突明显减少。',
              },
              {
                tag: '六年级 · 任务启动与写作支架',
                name: '周同学（虚构示范样本）',
                before: '口头表达丰富，但一面对空白作文纸就发呆 30 分钟，晚间作业拖延严重。',
                action: '拆解启动门槛，推送「口述转四格」15 分钟微启动任务，配合可视化步骤清单建立胜任感。',
                result: '3 周复评：任务自主启动时间缩短至 5 分钟内，能独立完成作文骨架搭建。',
              },
              {
                tag: '高一 · 限时策略与元认知提效',
                name: '陈同学（虚构示范样本）',
                before: '极度自律但习惯顺序死磕难题，导致物理月考后两道拿手题来不及作答。',
                action: '定制「两轮扫描 + 3 分钟熔断跳过」限时策略训练与考后避坑卡片复盘。',
                result: '阶段复评：中档题完整作答率达 100%，晚间无效熬夜减少 40 分钟/天。',
              },
            ].map((c) => (
              <div key={c.name} className="card-base card-hover flex flex-col p-6">
                <Badge tone="blue" className="w-fit">{c.tag}</Badge>
                <h3 className="mt-3 text-base font-semibold text-slate-900">{c.name}</h3>
                <div className="mt-4 space-y-3 text-xs leading-relaxed text-slate-600 flex-1">
                  <div><strong className="text-slate-800">诊断发现：</strong>{c.before}</div>
                  <div><strong className="text-blue-700">干预路径：</strong>{c.action}</div>
                  <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-800">
                    <strong>阶段结果：</strong>{c.result}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 专业团队与家长课堂 */}
      <section id="parents" className="border-t border-slate-100 bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* 专业团队 */}
            <div className="lg:col-span-5">
              <Badge tone="slate">专业团队</Badge>
              <h2 className="mt-3 text-2xl font-bold text-slate-900">教育心理学 × 学科教研 × 工程团队联合共建</h2>
              <div className="mt-6 space-y-4">
                {[
                  { name: '陈明哲', role: '首席学习力诊断师', bio: '12 年青少年学习行为评估与认知策略干预经验，主导双螺旋诊断标准制定。' },
                  { name: '林致远', role: '家庭教育与情绪支持顾问', bio: '国家二级心理咨询师，专注青春期学业压力疏导与非冲突家庭陪伴体系。' },
                  { name: '平台教研与安全团队', role: '干预任务库与 AI 安全治理', bio: '构建标准化 SOP 任务库、多机构数据隔离与青少年 AI 心理安全防线。' },
                ].map((m) => (
                  <div key={m.name} className="card-base flex items-start gap-3.5 p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700 font-bold text-sm">
                      {m.name.slice(0, 1)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900">{m.name}</span>
                        <span className="text-xs text-blue-600">{m.role}</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{m.bio}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 家长课堂预览 */}
            <div className="lg:col-span-7">
              <div className="flex items-center justify-between">
                <div>
                  <Badge tone="orange">家长课堂</Badge>
                  <h2 className="mt-2 text-2xl font-bold text-slate-900">家庭是最重要的支持场域</h2>
                </div>
                <Link to="/login" className="text-sm font-medium text-blue-600 hover:underline">
                  登录家长中心观看全部 →
                </Link>
              </div>
              <div className="mt-6 space-y-4">
                {state.parentCourses.map((course) => (
                  <div key={course.id} className="card-base p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <BookOpen className="h-4 w-4 text-blue-600" />
                        <h3 className="text-base font-semibold text-slate-900">{course.title}</h3>
                      </div>
                      <Badge tone="slate">{course.duration}</Badge>
                    </div>
                    <p className="mt-2 text-xs text-slate-500">适用场景：{course.targetScenario}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {course.keyTakeaways.map((k) => (
                        <span key={k} className="rounded-md bg-slate-100 px-2.5 py-1 text-xs text-slate-700">
                          {k}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 合作机构与咨询申请 */}
      <section id="partners" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <Badge tone="blue">合作机构与评估咨询</Badge>
              <h2 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
                邀请制授权开放，支持合作机构独立数据空间
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                平台面向中小学学习支持中心、专业学习力工作室及家庭教育服务机构提供授权合作。每个合作机构拥有独立的学生数据空间与专属服务流程，保护儿童隐私与机构资产。
              </p>

              <div className="mt-6 space-y-3">
                {[
                  { icon: <Building2 className="h-4 w-4 text-blue-600" />, text: '独立机构管理中心：学生建档、资料上传、诊断与干预进度一站追踪' },
                  { icon: <ShieldCheck className="h-4 w-4 text-emerald-600" />, text: '严格租户隔离：机构之间数据物理/逻辑隔离，操作全程可审计' },
                  { icon: <Users className="h-4 w-4 text-orange-600" />, text: '专家协同支持：平台资深诊断师团队协助完成高质量报告审核' },
                ].map((item) => (
                  <div key={item.text} className="flex items-center gap-2.5 text-sm text-slate-700">
                    {item.icon}
                    <span>{item.text}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="card-base p-6">
                <h3 className="text-lg font-semibold text-slate-900">预约评估咨询 / 申请机构合作</h3>
                <p className="mt-1 text-xs text-slate-500">提交后将由平台顾问在 1 个工作日内联系并核发邀请码。</p>

                {submitted ? (
                  <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-800">
                    <div className="font-semibold">申请已收到！</div>
                    <p className="mt-1 text-xs">我们已记录您的咨询意向（可在超级管理员后台查看记录）。如需立即体验完整角色闭环，请点击右上角「登录入口」。</p>
                    <button
                      onClick={() => setSubmitted(false)}
                      className="mt-3 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                    >
                      继续提交其他咨询
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleInquiry} className="mt-5 space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-700">联系人姓名 *</label>
                        <input
                          required
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          placeholder="请输入姓名"
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-700">联系电话 *</label>
                        <input
                          required
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          placeholder="请输入手机号"
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-700">咨询类型</label>
                        <select
                          value={form.roleType}
                          onChange={(e) =>
                            setForm({ ...form, roleType: e.target.value as typeof form.roleType })
                          }
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                        >
                          <option value="家长咨询">家长咨询</option>
                          <option value="学校/机构合作">学校/机构合作</option>
                          <option value="诊断师加入">诊断师加入</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-700">所属机构 / 孩子年级</label>
                        <input
                          value={form.organization}
                          onChange={(e) => setForm({ ...form, organization: e.target.value })}
                          placeholder="例如：明理中心 / 初二"
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700">需求简述</label>
                      <textarea
                        rows={3}
                        value={form.note}
                        onChange={(e) => setForm({ ...form, note: e.target.value })}
                        placeholder="请简述您希望了解的学习力评估或合作需求..."
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      提交合作与咨询申请
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-slate-50 py-8 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-4">
          EDU+ 学习力评估与精准干预平台 V1.0 · 看见孩子 → 理解问题 → 精准干预 → 真实反馈 → 持续成长
        </div>
      </footer>
    </div>
  );
}

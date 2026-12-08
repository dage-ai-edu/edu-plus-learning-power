import React, { useState } from 'react';
import { usePlatform } from '../context/PlatformContext';
import { WorkspaceShell } from '../components/layout/AppShell';
import { Badge, DiagnosisStagePill, SectionHeader } from '../components/ui/Primitives';
import {
  Activity,
  Building2,
  Cpu,
  Database,
  ShieldAlert,
  Users,
} from 'lucide-react';

export function SuperAdminPage() {
  const { state, updateAiGatewayConfig } = usePlatform();
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <WorkspaceShell
      title="平台管理后台"
      subtitle="全局治理 · 六大底层数据库 · AI 安全网关 · 操作审计"
      accentColor="blue"
      activeTab={activeTab}
      onTabChange={setActiveTab}
      navItems={[
        { id: 'overview', label: '运营与数据总览', icon: <Activity className="h-4 w-4" /> },
        { id: 'orgs', label: '机构与用户授权', icon: <Building2 className="h-4 w-4" />, badge: state.organizations.length },
        { id: 'databases', label: '知识库与任务库', icon: <Database className="h-4 w-4" /> },
        { id: 'ai_config', label: 'AI 接口与安全风控', icon: <Cpu className="h-4 w-4" />, badge: state.aiSafetyAlerts.filter((a) => a.status === 'open').length || undefined },
        { id: 'audit', label: '系统操作审计日志', icon: <ShieldAlert className="h-4 w-4" />, badge: state.auditLogs.length },
      ]}
    >
      {/* TAB 1: 运营与全局数据总览 */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="card-base p-4">
              <div className="text-xs text-slate-500">合作机构数</div>
              <div className="mt-1 text-2xl font-bold text-slate-900">{state.organizations.length} 家</div>
            </div>
            <div className="card-base p-4">
              <div className="text-xs text-slate-500">学生数据库总档案</div>
              <div className="mt-1 text-2xl font-bold text-blue-600">{state.students.length} 人</div>
            </div>
            <div className="card-base p-4">
              <div className="text-xs text-slate-500">已签发正式诊断报告</div>
              <div className="mt-1 text-2xl font-bold text-emerald-600">
                {state.diagnosisCases.filter((c) => c.report?.status === 'published').length} 份
              </div>
            </div>
            <div className="card-base p-4">
              <div className="text-xs text-slate-500">AI 心理安全预警</div>
              <div className="mt-1 text-2xl font-bold text-orange-600">
                {state.aiSafetyAlerts.filter((a) => a.status === 'open').length} 条待处理
              </div>
            </div>
          </div>

          <div className="card-base p-5">
            <SectionHeader title="全平台学生数据库与诊断流转监控" subtitle="六大数据库统一关联视图（超级管理员全局视野）" />
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">学生</th>
                    <th className="px-4 py-2.5">所属机构</th>
                    <th className="px-4 py-2.5">证据数</th>
                    <th className="px-4 py-2.5">诊断状态</th>
                    <th className="px-4 py-2.5">推送任务数</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {state.students.map((s) => {
                    const org = state.organizations.find((o) => o.id === s.orgId);
                    const c = state.diagnosisCases.find((item) => item.studentId === s.id);
                    const evCount = state.evidences.filter((e) => e.studentId === s.id).length;
                    const taskCount = state.assignedTasks.filter((t) => t.studentId === s.id).length;
                    return (
                      <tr key={s.id}>
                        <td className="px-4 py-3 font-semibold text-slate-900">{s.name}（{s.grade}）</td>
                        <td className="px-4 py-3 text-slate-600">{org?.name}</td>
                        <td className="px-4 py-3 text-slate-600">{evCount} 份</td>
                        <td className="px-4 py-3">{c && <DiagnosisStagePill stage={c.stage} />}</td>
                        <td className="px-4 py-3 text-slate-600">{taskCount} 项</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {state.partnerInquiries.length > 0 && (
            <div className="card-base p-5">
              <SectionHeader title="官网收到的最新咨询与合作申请" />
              <div className="space-y-2 text-xs">
                {state.partnerInquiries.map((inq) => (
                  <div key={inq.id} className="rounded-xl bg-slate-50 p-3 flex flex-wrap justify-between gap-2">
                    <div>
                      <Badge tone="blue">{inq.roleType}</Badge>
                      <span className="ml-2 font-semibold text-slate-900">{inq.name}</span>
                      <span className="ml-2 text-slate-500">{inq.phone} · {inq.organization}</span>
                      <p className="mt-1 text-slate-600">{inq.note}</p>
                    </div>
                    <span className="text-slate-400">{inq.createdAt}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: 机构与用户授权 */}
      {activeTab === 'orgs' && (
        <div className="space-y-6">
          <div className="card-base p-5">
            <SectionHeader title="合作机构授权管理" subtitle="多机构数据隔离根实体配置" />
            <div className="grid gap-4 md:grid-cols-2">
              {state.organizations.map((o) => (
                <div key={o.id} className="rounded-xl border border-slate-200 p-4 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900">{o.name}</span>
                    <Badge tone="green">已授权</Badge>
                  </div>
                  <div className="text-slate-500">编码：{o.code} · 区域：{o.region} · 负责人：{o.contactName}</div>
                  <div className="text-slate-600">学生额度：{o.licenseQuota} 人 · 工作人员：{o.staffCount} 人</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card-base p-5">
            <SectionHeader title="邀请制用户权限表" subtitle="全平台角色与邀请码管理" />
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">姓名</th>
                    <th className="px-4 py-2.5">账号</th>
                    <th className="px-4 py-2.5">角色</th>
                    <th className="px-4 py-2.5">邀请码</th>
                    <th className="px-4 py-2.5">状态</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {state.users.map((u) => (
                    <tr key={u.id}>
                      <td className="px-4 py-2.5 font-medium text-slate-900">{u.displayName}</td>
                      <td className="px-4 py-2.5 font-mono text-slate-600">{u.username}</td>
                      <td className="px-4 py-2.5"><Badge tone="blue">{u.role}</Badge></td>
                      <td className="px-4 py-2.5 font-mono text-slate-500">{u.inviteCode}</td>
                      <td className="px-4 py-2.5"><Badge tone="green">{u.status}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: 知识库与干预任务库 */}
      {activeTab === 'databases' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card-base p-5 space-y-3">
            <SectionHeader title="知识与能力数据库" subtitle={`共 ${state.knowledgeNodes.length} 个核心能力节点`} />
            {state.knowledgeNodes.map((n) => (
              <div key={n.id} className="rounded-xl border border-slate-200 p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">{n.name}</span>
                  <Badge tone="blue">{n.capabilityType}</Badge>
                </div>
                <div className="mt-1 text-slate-500">{n.subject} · {n.domain} · 难度 L{n.difficultyLevel}</div>
              </div>
            ))}
          </div>

          <div className="card-base p-5 space-y-3">
            <SectionHeader title="干预动作与任务模板库" subtitle={`共 ${state.interventionTemplates.length} 套标准化 SOP 任务`} />
            {state.interventionTemplates.map((t) => (
              <div key={t.id} className="rounded-xl border border-slate-200 p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">{t.title}</span>
                  <span className="font-mono text-[11px] text-slate-400">{t.code}</span>
                </div>
                <p className="mt-1 text-slate-600">{t.goal}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: AI 接口统一管理与安全风控 */}
      {activeTab === 'ai_config' && (
        <div className="card-base max-w-2xl p-6 space-y-5 text-xs">
          <SectionHeader title="统一 AI 接口网关与青少年安全风控配置" subtitle="集中管理模型调用额度、内容安全熔断与人机分工策略" />
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3.5">
              <div>
                <div className="font-semibold text-slate-900">当前模型网关</div>
                <div className="text-slate-500">{state.aiGatewayConfig.provider} · {state.aiGatewayConfig.modelName}</div>
              </div>
              <Badge tone="blue">统一托管</Badge>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5">
              <div>
                <div className="font-semibold text-slate-900">学生 AI 教练每日调用额度上限</div>
                <div className="text-slate-500">避免学生无限闲聊，保持以精准任务执行为核心</div>
              </div>
              <input
                type="number"
                min={1}
                max={30}
                value={state.aiGatewayConfig.dailyStudentQuota}
                onChange={(e) => updateAiGatewayConfig({ dailyStudentQuota: Number(e.target.value) })}
                className="w-20 rounded-lg border border-slate-200 px-2.5 py-1.5 text-center font-semibold"
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5">
              <div>
                <div className="font-semibold text-slate-900">心理危机高风险表达自动拦截转人工流程</div>
                <div className="text-slate-500">开启后命中危机表达立即阻断学科 AI 回复并通知诊断师</div>
              </div>
              <input
                type="checkbox"
                checked={state.aiGatewayConfig.crisisGuardEnabled}
                onChange={(e) => updateAiGatewayConfig({ crisisGuardEnabled: e.target.checked })}
                className="h-4 w-4 accent-blue-600"
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
              <div>
                <div className="font-semibold text-emerald-900">AI 诊断输出仅限内部辅助初稿（强制合规策略）</div>
                <div className="text-emerald-700">强制要求人工审核签发后方可对学生与家长展示</div>
              </div>
              <Badge tone="green">强制锁定开启</Badge>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: 系统操作审计日志 */}
      {activeTab === 'audit' && (
        <div className="card-base p-5">
          <SectionHeader title="全平台关键操作审计日志" subtitle="记录登录、建档、上传证据、签发报告、推送任务与安全预警全链路" />
          <div className="space-y-2 text-xs">
            {state.auditLogs.map((log) => (
              <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={log.action.includes('CRISIS') ? 'red' : 'slate'}>{log.action}</Badge>
                  <span className="font-semibold text-slate-800">{log.actorName}</span>
                  <span className="text-slate-600">{log.detail}</span>
                </div>
                <span className="font-mono text-[11px] text-slate-400">{log.createdAt}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </WorkspaceShell>
  );
}

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usePlatform } from '../context/PlatformContext';
import { getRoleHomePath, getRoleLabel } from '../components/layout/AppShell';
import { Badge, MockEnvironmentBanner } from '../components/ui/Primitives';
import { BrandLogo } from '../components/ui/BrandLogo';
import { KeyRound, Lock, ShieldCheck, ArrowRight } from 'lucide-react';

export function LoginPage() {
  const { state, loginByCredentials, loginAsUser } = usePlatform();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = loginByCredentials(username, inviteCode);
    if (!res.ok || !res.user) {
      setError(res.message);
      return;
    }
    navigate(getRoleHomePath(res.user.role));
  };

  const handleQuickLogin = (userId: string) => {
    const user = state.users.find((u) => u.id === userId);
    if (!user) return;
    loginAsUser(userId);
    navigate(getRoleHomePath(user.role));
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <MockEnvironmentBanner />

      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-10 sm:px-6">
        <div className="mb-6 flex items-center justify-between">
          <Link to="/" className="hover:opacity-90">
            <BrandLogo showSubtitle subtitle="邀请制授权访问入口" />
          </Link>
          <Link to="/" className="text-xs font-medium text-slate-600 hover:text-blue-600">
            ← 返回品牌官网
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* 左侧：正式邀请制登录表单 */}
          <div className="card-base p-6 sm:p-8 lg:col-span-5">
            <Badge tone="blue" className="mb-3">
              <Lock className="h-3 w-3" /> 邀请制授权登录
            </Badge>
            <h1 className="text-xl font-bold text-slate-900">登录专属工作台</h1>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
              为保护未成年人学习档案与测评隐私，平台不开放公共自由注册。请输入由机构或平台核发的账号或邀请码。
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">授权账号（用户名）</label>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="例如：linzhixing / diag_chen"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">授权邀请码（选填或替代账号）</label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value)}
                    placeholder="例如：INV-STU-8801"
                    className="w-full rounded-xl border border-slate-200 pl-9 pr-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                验证并进入工作台
              </button>
            </form>

            <div className="mt-6 flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-[11px] text-slate-500">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>不同角色登录后将自动路由至对应工作台，并严格执行机构租户与学生授权数据隔离。</span>
            </div>
          </div>

          {/* 右侧：V1.0 演示角色快捷入口（方便验证权限与12步闭环） */}
          <div className="card-base p-6 sm:p-8 lg:col-span-7">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">V1.0 演示角色一键体验</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  点击任意角色即刻进入对应工作台，可跨角色实时验证「建档 → 诊断 → 推任务 → 提交 → 家长查看 → 复评」闭环及多机构隔离。
                </p>
              </div>
              <Badge tone="orange">虚构测试账号</Badge>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {state.users.map((u) => {
                const org = u.orgId ? state.organizations.find((o) => o.id === u.orgId) : null;
                return (
                  <button
                    key={u.id}
                    onClick={() => handleQuickLogin(u.id)}
                    className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-blue-400 hover:bg-blue-50/30"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <Badge
                          tone={
                            u.role === 'student'
                              ? 'blue'
                              : u.role === 'parent'
                              ? 'green'
                              : u.role === 'diagnostician'
                              ? 'purple'
                              : u.role === 'org_admin'
                              ? 'orange'
                              : 'slate'
                          }
                        >
                          {getRoleLabel(u.role)}
                        </Badge>
                        <span className="font-mono text-[11px] text-slate-400">{u.inviteCode}</span>
                      </div>
                      <div className="mt-2 text-sm font-semibold text-slate-900">{u.displayName}</div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {org ? `所属机构：${org.name}` : '跨机构平台级授权角色'}
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs font-medium text-blue-600">
                      <span>账号：{u.username}</span>
                      <span className="inline-flex items-center gap-0.5 group-hover:translate-x-0.5 transition">
                        进入 <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { usePlatform } from '../../context/PlatformContext';
import { UserRole } from '../../types/domain';
import { MockEnvironmentBanner, Badge } from '../ui/Primitives';
import {
  LogOut,
  ShieldCheck,
  UserCheck,
  ArrowLeftRight,
  Home,
} from 'lucide-react';

export function getRoleHomePath(role: UserRole): string {
  switch (role) {
    case 'student':
      return '/student';
    case 'parent':
      return '/parent';
    case 'org_admin':
      return '/org';
    case 'diagnostician':
      return '/diagnostician';
    case 'super_admin':
      return '/admin';
    default:
      return '/';
  }
}

export function getRoleLabel(role: UserRole): string {
  const map: Record<UserRole, string> = {
    guest: '访客',
    student: '学生端',
    parent: '家长端',
    org_admin: '合作机构端',
    diagnostician: '专业诊断师端',
    super_admin: '平台管理后台',
  };
  return map[role];
}

export function ProtectedRoute({
  allowedRoles,
  children,
}: {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}) {
  const { currentUser } = usePlatform();
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (!allowedRoles.includes(currentUser.role)) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <MockEnvironmentBanner />
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="card-base max-w-md w-full p-8 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-orange-50 text-orange-600">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h1 className="text-lg font-semibold text-slate-900">无权限访问该工作台</h1>
            <p className="mt-2 text-sm text-slate-600">
              当前登录身份为 <strong>{currentUser.displayName}</strong>（{getRoleLabel(currentUser.role)}），根据平台权限与数据隔离规范，无法访问当前页面。
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                to={getRoleHomePath(currentUser.role)}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                返回我的工作台
              </Link>
              <Link
                to="/login"
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                切换授权身份
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export function WorkspaceShell({
  title,
  subtitle,
  accentColor = 'blue',
  navItems,
  activeTab,
  onTabChange,
  children,
}: {
  title: string;
  subtitle: string;
  accentColor?: 'blue' | 'green' | 'orange';
  navItems: { id: string; label: string; icon: React.ReactNode; badge?: number | string }[];
  activeTab: string;
  onTabChange: (id: string) => void;
  children: React.ReactNode;
}) {
  const { currentUser, state, loginAsUser, logout, resetDemoData } = usePlatform();
  const navigate = useNavigate();

  const currentOrg = currentUser?.orgId
    ? state.organizations.find((o) => o.id === currentUser.orgId)
    : null;

  const handleQuickSwitch = (userId: string) => {
    const target = state.users.find((u) => u.id === userId);
    if (!target) return;
    loginAsUser(userId);
    navigate(getRoleHomePath(target.role));
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <MockEnvironmentBanner onReset={resetDemoData} />

      {/* 顶部工作台导航栏 */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2.5 text-slate-900 hover:opacity-85">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-blue-100 bg-white p-1 shadow-xs">
                <img
                  src="./edu-plus-logo.png"
                  alt="EDU+ Logo"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-extrabold tracking-tight text-blue-900">
                    EDU<span className="text-blue-500">+</span>
                  </span>
                  <span className="text-sm font-bold tracking-tight text-slate-900">{title}</span>
                  {currentUser && <Badge tone="blue">{getRoleLabel(currentUser.role)}</Badge>}
                </div>
                <p className="text-xs text-slate-500">{subtitle}</p>
              </div>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {currentOrg && (
              <span className="hidden rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-600 md:inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                数据空间：{currentOrg.name}
              </span>
            )}

            {/* 演示模式快速角色切换器 */}
            <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1">
              <ArrowLeftRight className="h-3.5 w-3.5 text-slate-400" />
              <select
                aria-label="切换演示角色"
                className="bg-transparent text-xs font-medium text-slate-700 focus:outline-none"
                value={currentUser?.id || ''}
                onChange={(e) => handleQuickSwitch(e.target.value)}
              >
                {state.users.map((u) => (
                  <option key={u.id} value={u.id}>
                    切换：{u.displayName}（{getRoleLabel(u.role)}）
                  </option>
                ))}
              </select>
            </div>

            <Link
              to="/"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              <Home className="h-3.5 w-3.5" />
              官网
            </Link>

            <button
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200"
            >
              <LogOut className="h-3.5 w-3.5" />
              退出
            </button>
          </div>
        </div>
      </header>

      {/* 主体布局：左侧导航 + 右侧工作区 */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row">
        <aside className="w-full shrink-0 lg:w-60">
          <div className="card-base p-3">
            {currentUser && (
              <div className="mb-3 flex items-center gap-2.5 rounded-xl bg-slate-50 p-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                  <UserCheck className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-slate-900">
                    {currentUser.displayName}
                  </div>
                  <div className="truncate text-[11px] text-slate-500">
                    {currentUser.title || getRoleLabel(currentUser.role)}
                  </div>
                </div>
              </div>
            )}

            <nav className="flex flex-row gap-1 overflow-x-auto lg:flex-col">
              {navItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onTabChange(item.id)}
                    className={`flex shrink-0 items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${
                      active
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      {item.icon}
                      {item.label}
                    </span>
                    {item.badge !== undefined && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          active ? 'bg-white/20 text-white' : 'bg-orange-100 text-orange-700'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}

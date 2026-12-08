import React from 'react';
import { DiagnosisStage, TaskStatus } from '../../types/domain';
import { Info, ShieldAlert } from 'lucide-react';

export function Badge({
  children,
  tone = 'slate',
  className = '',
}: {
  children: React.ReactNode;
  tone?: 'blue' | 'green' | 'orange' | 'red' | 'slate' | 'purple';
  className?: string;
}) {
  const styles: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    orange: 'bg-orange-50 text-orange-700 border-orange-200',
    red: 'bg-rose-50 text-rose-700 border-rose-200',
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
    purple: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function TaskStatusPill({ status }: { status: TaskStatus }) {
  const map: Record<TaskStatus, { label: string; tone: 'slate' | 'blue' | 'orange' | 'purple' | 'green' }> = {
    not_started: { label: '待开始', tone: 'slate' },
    in_progress: { label: '进行中', tone: 'blue' },
    pending_submit: { label: '待提交', tone: 'orange' },
    pending_review: { label: '待审核', tone: 'purple' },
    completed: { label: '已完成', tone: 'green' },
  };
  const item = map[status];
  return <Badge tone={item.tone}>{item.label}</Badge>;
}

export function DiagnosisStagePill({ stage }: { stage: DiagnosisStage }) {
  const map: Record<DiagnosisStage, { label: string; tone: 'orange' | 'blue' | 'purple' | 'green' | 'red' }> = {
    pending: { label: '待诊断', tone: 'orange' },
    in_progress: { label: '诊断中', tone: 'blue' },
    pending_review: { label: '待复核', tone: 'purple' },
    completed: { label: '已完成', tone: 'green' },
    reassessment_due: { label: '待复评', tone: 'red' },
  };
  const item = map[stage];
  return <Badge tone={item.tone}>{item.label}</Badge>;
}

export function ProgressBar({
  value,
  color = 'blue',
  label,
}: {
  value: number;
  color?: 'blue' | 'green' | 'orange';
  label?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const barColors = {
    blue: 'bg-blue-600',
    green: 'bg-emerald-600',
    orange: 'bg-orange-500',
  };
  return (
    <div className="w-full">
      {label && (
        <div className="mb-1 flex items-center justify-between text-xs text-slate-600">
          <span>{label}</span>
          <span className="font-semibold text-slate-800">{clamped}%</span>
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColors[color]}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

export function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
        {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

export function MockEnvironmentBanner({ onReset }: { onReset?: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-100 bg-blue-50/70 px-4 py-1.5 text-xs text-blue-800">
      <div className="flex items-center gap-2">
        <Info className="h-3.5 w-3.5 shrink-0 text-blue-600" />
        <span>
          <strong>V1.0 演示环境（模拟数据与本地持久化）</strong>：当前全部学生与测评数据均为虚构脱敏样本，业务闭环支持跨角色实时联动。
        </span>
      </div>
      {onReset && (
        <button
          onClick={onReset}
          className="rounded border border-blue-200 bg-white px-2 py-0.5 text-xs font-medium text-blue-700 hover:bg-blue-100"
        >
          重置演示数据
        </button>
      )}
    </div>
  );
}

export function SecurityNotice({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-orange-200 bg-orange-50/80 p-3 text-xs text-orange-900">
      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
      <p className="leading-relaxed">{text}</p>
    </div>
  );
}

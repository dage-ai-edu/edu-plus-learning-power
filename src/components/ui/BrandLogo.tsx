import React from 'react';

export function BrandLogo({
  size = 'md',
  showSubtitle = false,
  subtitle = '学习力评估与精准干预平台',
}: {
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  subtitle?: string;
}) {
  const imgSize =
    size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';

  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-blue-100 bg-white p-1 shadow-xs ${imgSize}`}
      >
        <img
          src="./edu-plus-logo.png"
          alt="EDU+ Logo"
          className="h-full w-full object-contain"
        />
      </div>
      <div>
        <div className="flex items-center gap-1.5">
          <span className="text-base font-extrabold tracking-tight text-blue-900">
            EDU<span className="text-blue-500">+</span>
          </span>
          <span className="text-xs font-semibold text-slate-700">学习力平台</span>
        </div>
        {showSubtitle && (
          <div className="text-[11px] text-slate-500">{subtitle}</div>
        )}
      </div>
    </div>
  );
}

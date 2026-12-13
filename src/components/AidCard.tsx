import {
  Compass,
  FlaskConical,
  Gamepad2,
  GraduationCap,
  Monitor,
  Play,
  Shapes,
  Smartphone,
  Tablet,
  Trophy,
  User,
  FileSpreadsheet,
} from 'lucide-react';
import type { AidItem, AidType } from '../types/aid';
import { AID_TYPE_META } from '../types/aid';

interface AidCardProps {
  aid: AidItem;
  onOpen: (slug: string) => void;
}

const PREVIEW_THEMES: Record<AidType, { bg: string; iconColor: string; accent: string }> = {
  demo: {
    bg: 'from-sky-50 via-blue-50/70 to-indigo-50',
    iconColor: 'text-sky-600',
    accent: 'stroke-sky-300/60',
  },
  experiment: {
    bg: 'from-emerald-50 via-teal-50/70 to-cyan-50',
    iconColor: 'text-emerald-600',
    accent: 'stroke-emerald-300/60',
  },
  proof: {
    bg: 'from-violet-50 via-purple-50/70 to-indigo-50',
    iconColor: 'text-violet-600',
    accent: 'stroke-violet-300/60',
  },
  game: {
    bg: 'from-amber-50 via-orange-50/70 to-yellow-50',
    iconColor: 'text-amber-600',
    accent: 'stroke-amber-300/60',
  },
  construction: {
    bg: 'from-rose-50 via-pink-50/70 to-orange-50',
    iconColor: 'text-rose-600',
    accent: 'stroke-rose-300/60',
  },
  worksheet: {
    bg: 'from-teal-50 via-cyan-50/70 to-sky-50',
    iconColor: 'text-teal-600',
    accent: 'stroke-teal-300/60',
  },
};

function TypeGlyph({ type, className }: { type: AidType; className?: string }) {
  switch (type) {
    case 'demo':
      return <Play className={className} />;
    case 'experiment':
      return <FlaskConical className={className} />;
    case 'proof':
      return <Shapes className={className} />;
    case 'game':
      return <Gamepad2 className={className} />;
    case 'construction':
      return <Compass className={className} />;
    case 'worksheet':
      return <FileSpreadsheet className={className} />;
  }
}

export function AidCard({ aid, onOpen }: AidCardProps) {
  const primaryType = aid.types[0] ?? 'demo';
  const theme = PREVIEW_THEMES[primaryType];

  const hasPortrait = aid.devices.includes('mobile-portrait');
  const hasLandscape = aid.devices.includes('mobile-landscape');

  return (
    <button
      type="button"
      onClick={() => onOpen(aid.slug)}
      className="group text-left bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all duration-200 overflow-hidden flex flex-col focus:outline-none focus:ring-2 focus:ring-indigo-500"
    >
      {/* Visual Preview Header (16:9 Cover) */}
      <div className={`relative aspect-[16/9] w-full bg-gradient-to-br ${theme.bg} border-b border-slate-100 overflow-hidden`}>
        {aid.thumbnailPath ? (
          <>
            <img
              src={aid.thumbnailPath}
              alt={aid.title}
              loading="lazy"
              className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-slate-900/20 to-transparent" />
            <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white/92 backdrop-blur-sm text-slate-700 border border-slate-200/80 shadow-sm truncate">
                {aid.subUnit}
              </span>
              {aid.hasLeaderboard && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100/95 text-amber-800 border border-amber-200 shadow-sm shrink-0">
                  <Trophy className="w-3 h-3" />
                  排行榜
                </span>
              )}
            </div>
            <span className="pointer-events-none absolute bottom-2 right-2.5 text-[10.5px] font-mono font-semibold text-slate-700 bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded-md border border-slate-200/70 shadow-sm">
              {aid.curriculumCode}
            </span>
          </>
        ) : (
          <>
            {/* Subtle decorative math coordinate SVG */}
            <svg
              className={`absolute inset-0 w-full h-full ${theme.accent}`}
              viewBox="0 0 320 128"
              fill="none"
              aria-hidden="true"
            >
              <line x1="0" y1="64" x2="320" y2="64" strokeWidth="1" strokeDasharray="4 4" />
              <line x1="160" y1="0" x2="160" y2="128" strokeWidth="1" strokeDasharray="4 4" />
              <path
                d="M 20 105 Q 100 15, 160 64 T 300 28"
                strokeWidth="2"
                fill="none"
                opacity="0.7"
              />
              <circle cx="160" cy="64" r="32" strokeWidth="1.2" opacity="0.5" />
            </svg>
            <div className="relative z-10 h-full flex flex-col justify-between p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/90 text-slate-700 border border-slate-200/70 shadow-sm truncate">
                  {aid.subUnit}
                </span>
                {aid.hasLeaderboard && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100/95 text-amber-800 border border-amber-200 shrink-0">
                    <Trophy className="w-3 h-3" />
                    排行榜
                  </span>
                )}
              </div>
              <div className="flex items-end justify-between">
                <div className={`w-10 h-10 rounded-xl bg-white/90 shadow-sm border border-white flex items-center justify-center ${theme.iconColor} group-hover:scale-105 transition-transform`}>
                  <TypeGlyph type={primaryType} className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-mono font-medium text-slate-500 bg-white/80 px-2 py-0.5 rounded-md">
                  {aid.curriculumCode}
                </span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col">
        <h3 className="text-[15px] font-bold text-slate-900 group-hover:text-indigo-700 transition-colors line-clamp-2 leading-snug">
          {aid.title}
        </h3>

        <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
          {aid.summary}
        </p>

        {/* Type Tags */}
        <div className="flex flex-wrap gap-1.5 mt-3">
          {aid.types.map((t) => {
            const meta = AID_TYPE_META[t];
            return (
              <span
                key={t}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border ${meta.colorClass}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} />
                {meta.label}
              </span>
            );
          })}
        </div>

        {/* Footer: Audience + Device Icons */}
        <div className="mt-auto pt-3.5 mt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-500">
          <div className="flex items-center gap-2">
            {aid.audience.includes('teacher') && (
              <span className="inline-flex items-center gap-1 text-slate-600" title="適合老師課堂演示">
                <GraduationCap className="w-3.5 h-3.5 text-indigo-500" />
                師
              </span>
            )}
            {aid.audience.includes('student') && (
              <span className="inline-flex items-center gap-1 text-slate-600" title="適合學生自主探索">
                <User className="w-3.5 h-3.5 text-emerald-500" />
                生
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-slate-400">
            {aid.devices.includes('desktop') && (
              <span title="適合桌機／投影">
                <Monitor className="w-3.5 h-3.5 text-slate-600" />
              </span>
            )}
            {aid.devices.includes('tablet') && (
              <span title="適合平板">
                <Tablet className="w-3.5 h-3.5 text-slate-600" />
              </span>
            )}
            {hasPortrait && (
              <span
                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-medium text-[10px]"
                title="適合手機直向操作"
              >
                <Smartphone className="w-3 h-3" />
                直
              </span>
            )}
            {hasLandscape && (
              <span
                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-medium text-[10px]"
                title="適合手機橫向操作"
              >
                <Smartphone className="w-3 h-3 rotate-90" />
                橫
              </span>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}

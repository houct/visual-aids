import {
  Compass,
  FileSpreadsheet,
  FlaskConical,
  Gamepad2,
  GraduationCap,
  Monitor,
  Play,
  Shapes,
  Smartphone,
  Star,
  Tablet,
  Trophy,
  User,
} from 'lucide-react';
import type { AidItem, AidType } from '../types/aid';
import { AID_TYPE_META } from '../types/aid';
import { MathText } from './MathText';

interface AidCardProps {
  aid: AidItem;
  earnedStars?: number;
  showSubUnitMeta?: boolean;
  onOpen: (slug: string) => void;
}

const PREVIEW_THEMES: Record<AidType, { bg: string; iconColor: string; accent: string }> = {
  demo: { bg: 'from-sky-50 via-blue-50/70 to-indigo-50', iconColor: 'text-sky-600', accent: 'stroke-sky-300/60' },
  experiment: { bg: 'from-emerald-50 via-teal-50/70 to-cyan-50', iconColor: 'text-emerald-600', accent: 'stroke-emerald-300/60' },
  proof: { bg: 'from-violet-50 via-purple-50/70 to-indigo-50', iconColor: 'text-violet-600', accent: 'stroke-violet-300/60' },
  game: { bg: 'from-amber-50 via-orange-50/70 to-yellow-50', iconColor: 'text-amber-600', accent: 'stroke-amber-300/60' },
  construction: { bg: 'from-rose-50 via-pink-50/70 to-orange-50', iconColor: 'text-rose-600', accent: 'stroke-rose-300/60' },
  worksheet: { bg: 'from-teal-50 via-cyan-50/70 to-sky-50', iconColor: 'text-teal-600', accent: 'stroke-teal-300/60' },
};

function TypeGlyph({ type, className }: { type: AidType; className?: string }) {
  switch (type) {
    case 'demo': return <Play className={className} />;
    case 'experiment': return <FlaskConical className={className} />;
    case 'proof': return <Shapes className={className} />;
    case 'game': return <Gamepad2 className={className} />;
    case 'construction': return <Compass className={className} />;
    case 'worksheet': return <FileSpreadsheet className={className} />;
  }
}

export function AidCard({ aid, earnedStars = 0, showSubUnitMeta = false, onOpen }: AidCardProps) {
  const primaryType = aid.types[0] ?? 'demo';
  const theme = PREVIEW_THEMES[primaryType];
  const hasPortrait = aid.devices.includes('mobile-portrait');
  const hasLandscape = aid.devices.includes('mobile-landscape');

  return (
    <button
      type="button"
      onClick={() => onOpen(aid.slug)}
      className="group text-left bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-lg hover:-translate-y-0.5 hover:border-indigo-300 transition-all duration-200 overflow-hidden flex flex-col focus:outline-none focus:ring-2 focus:ring-indigo-500"
    >
      {/* Pure 16:9 Cover Image — Zero Clutter; only double-outlined 5-star badge on top-right if supported */}
      <div className={`relative aspect-[16/9] w-full bg-gradient-to-br ${theme.bg} border-b border-slate-100 overflow-hidden`}>
        {aid.thumbnailPath ? (
          <img
            src={aid.thumbnailPath}
            alt={aid.title}
            loading="lazy"
            className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className={`w-12 h-12 rounded-2xl bg-white/90 shadow-sm flex items-center justify-center ${theme.iconColor}`}>
              <TypeGlyph type={primaryType} className="w-6 h-6" />
            </div>
          </div>
        )}

        {/* High-Contrast Double-Outlined 5-Star Pill (works on BOTH light & dark thumbnails!) */}
        {aid.hasStars && (
          <div
            className="pointer-events-none absolute top-2.5 right-2.5 inline-flex items-center gap-0.5 px-2 py-1 rounded-full bg-slate-900/90 ring-1 ring-white/80 shadow-md"
            title={`闖關進度：${earnedStars} / 5 顆星`}
          >
            {[1, 2, 3, 4, 5].map((i) => (
              <Star
                key={i}
                className={`w-3 h-3 ${
                  i <= earnedStars
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-slate-500/90'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Clean Card Body */}
      <div className="p-3.5 flex-1 flex flex-col">
        {showSubUnitMeta && (
          <p className="text-[11px] font-semibold text-indigo-600/90 mb-0.5 truncate">
            {aid.unit} · {aid.subUnit}
            <span className="ml-1.5 font-mono text-slate-400 font-normal">{aid.curriculumCode}</span>
          </p>
        )}

        <h3 className="text-[15px] font-bold text-slate-900 group-hover:text-indigo-700 transition-colors line-clamp-1 leading-snug">
          <MathText text={aid.title} />
        </h3>

        <p className="text-xs text-slate-500 mt-1 line-clamp-1 leading-relaxed">
          <MathText text={aid.summary} />
        </p>

        {/* Type Tags + Leaderboard Badge */}
        <div className="flex flex-wrap gap-1.5 mt-2.5">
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
          {aid.hasLeaderboard && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
              <Trophy className="w-3 h-3" />
              排行榜
            </span>
          )}
        </div>

        {/* Footer: Audience + Devices */}
        <div className="mt-auto pt-3 mt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-500">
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
              <span title="適合桌機／投影"><Monitor className="w-3.5 h-3.5 text-slate-600" /></span>
            )}
            {aid.devices.includes('tablet') && (
              <span title="適合平板"><Tablet className="w-3.5 h-3.5 text-slate-600" /></span>
            )}
            {hasPortrait && (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-medium text-[10px]" title="適合手機直向操作">
                <Smartphone className="w-3 h-3" />直
              </span>
            )}
            {hasLandscape && (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-medium text-[10px]" title="適合手機橫向操作">
                <Smartphone className="w-3 h-3 rotate-90" />橫
              </span>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}

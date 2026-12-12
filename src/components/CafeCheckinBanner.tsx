import React from 'react';
import { Camera, Coffee, MapPin, Salad, UtensilsCrossed, X } from 'lucide-react';
import { PORTRAIT_ASSETS } from '../data/mockData';
import type { CafeCheckinEvent } from '../types/health';

export type CafeReplyAction = 'photo' | 'coffee' | 'salad' | 'cake';

interface CafeCheckinBannerProps {
  checkin: CafeCheckinEvent | null;
  timeframeLabel: string;
  customPhotoUrl: string | null;
  containedInPhone?: boolean;
  onReply: (action: CafeReplyAction) => void;
  onDismiss: () => void;
}

export const CafeCheckinBanner: React.FC<CafeCheckinBannerProps> = ({
  checkin,
  timeframeLabel,
  customPhotoUrl,
  containedInPhone = false,
  onReply,
  onDismiss,
}) => {
  if (!checkin) return null;

  const wrapperClass = containedInPhone
    ? 'absolute inset-0 z-45 flex flex-col justify-end bg-slate-950/40 backdrop-blur-[2px] p-3 pb-[76px]'
    : 'fixed inset-0 z-45 flex items-end sm:items-center justify-center bg-slate-950/45 backdrop-blur-xs p-3 pb-[76px] sm:pb-4';

  return (
    <div
      className={wrapperClass}
      role="dialog"
      aria-modal="true"
      aria-label="カフェ滞在中の未来の自分からのメッセージ"
    >
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200/90 shadow-[0_20px_50px_rgba(15,23,42,0.22)] p-4 space-y-3.5">
        {/* Location Detection Header */}
        <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-700 flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900 truncate">
                カフェ滞在を検知 · {checkin.placeName}
              </div>
              <div className="text-[11px] text-slate-500 font-mono-num truncate">
                {checkin.areaLabel} · {checkin.coordsLabel}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onDismiss}
            className="-mr-1 -mt-1 min-w-[36px] min-h-[36px] rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
            aria-label="閉じる"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Future-Self Playful Question */}
        <div className="flex items-start gap-3">
          <img
            src={customPhotoUrl ?? PORTRAIT_ASSETS.current}
            alt="未来の自分"
            referrerPolicy="no-referrer"
            className="w-12 h-12 rounded-2xl object-cover object-top border border-slate-200 shrink-0 bg-slate-100"
          />
          <div className="min-w-0 flex-1 bg-slate-50 rounded-2xl border border-slate-200/80 p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <span className="font-bold text-slate-800">{timeframeLabel}の私より</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">{checkin.detectedAt}</span>
            </div>
            <p className="mt-1 text-[13px] font-semibold text-slate-900 leading-relaxed">
              ねえ、今カフェにいるよね？何を食べているの？まさかケーキとか食べてないよね？
            </p>
          </div>
        </div>

        {/* Interactive Reply Choices */}
        <div className="space-y-2 pt-0.5">
          <button
            type="button"
            onClick={() => onReply('photo')}
            className="w-full min-h-[46px] px-3.5 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white text-xs font-semibold flex items-center justify-between gap-2 transition-all"
          >
            <span className="flex items-center gap-2 truncate">
              <Camera className="w-4 h-4 text-teal-300 shrink-0" />
              <span className="truncate">写真で証拠を送る（カロリー・PFC算出）</span>
            </span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onReply('coffee')}
              className="min-h-[46px] px-3 py-2 rounded-2xl border border-teal-200 bg-teal-50/70 hover:bg-teal-50 text-teal-900 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Coffee className="w-3.5 h-3.5 text-teal-700 shrink-0" />
              <span className="truncate">ブラックコーヒーだけ</span>
            </button>

            <button
              type="button"
              onClick={() => onReply('salad')}
              className="min-h-[46px] px-3 py-2 rounded-2xl border border-teal-200 bg-teal-50/70 hover:bg-teal-50 text-teal-900 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Salad className="w-3.5 h-3.5 text-teal-700 shrink-0" />
              <span className="truncate">サラダランチだよ</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onReply('cake')}
            className="w-full min-h-[44px] px-3.5 py-2 rounded-2xl border border-rose-200 bg-rose-50/60 hover:bg-rose-50 text-rose-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
          >
            <UtensilsCrossed className="w-3.5 h-3.5 text-rose-600 shrink-0" />
            <span>ごめん、ショートケーキ食べちゃった… (+510kcal)</span>
          </button>
        </div>
      </div>
    </div>
  );
};

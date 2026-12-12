import React from 'react';
import { AlertCircle, Heart, Sparkles, X } from 'lucide-react';
import { PORTRAIT_ASSETS } from '../data/mockData';
import type { FuturePraiseMessage } from '../types/health';

interface FutureSelfPraiseBannerProps {
  praise: FuturePraiseMessage | null;
  customPhotoUrl: string | null;
  containedInPhone?: boolean;
  onToggleLike: (id: string) => void;
  onDismiss: () => void;
}

export const FutureSelfPraiseBanner: React.FC<FutureSelfPraiseBannerProps> = ({
  praise,
  customPhotoUrl,
  containedInPhone = false,
  onToggleLike,
  onDismiss,
}) => {
  if (!praise) return null;

  const isTease = praise.tone === 'tease';

  const wrapperClass = containedInPhone
    ? 'absolute inset-x-3 bottom-[76px] z-40 pointer-events-none'
    : 'fixed inset-x-3 bottom-[76px] sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[390px] z-40 pointer-events-none';

  return (
    <div className={wrapperClass} role="status" aria-live="polite">
      <div
        className={`pointer-events-auto bg-white/97 backdrop-blur-md rounded-3xl border shadow-[0_14px_40px_rgba(15,23,42,0.16)] p-4 space-y-3 ${
          isTease ? 'border-amber-200/90' : 'border-teal-200/90'
        }`}
      >
        {/* Top Row: Future-Self Avatar + Sender Info + Dismiss */}
        <div className="flex items-start gap-3">
          <div
            className={`relative w-12 h-12 rounded-2xl overflow-hidden border bg-slate-100 shrink-0 ${
              isTease ? 'border-amber-200' : 'border-teal-200'
            }`}
          >
            <img
              src={customPhotoUrl ?? (isTease ? PORTRAIT_ASSETS.current : PORTRAIT_ASSETS.fit)}
              alt="未来の自分"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-xs">
              {isTease ? (
                <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-teal-600 shrink-0" />
              )}
              <span
                className={`font-bold truncate ${
                  isTease ? 'text-amber-900' : 'text-teal-800'
                }`}
              >
                {praise.senderLabel}
              </span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span className="text-[11px] text-slate-500 font-mono-num shrink-0">
                {praise.timestamp}
              </span>
            </div>
            <p className="mt-1.5 text-[13px] font-medium text-slate-900 leading-relaxed">
              {praise.message}
            </p>
          </div>

          <button
            type="button"
            onClick={onDismiss}
            className="-mr-1.5 -mt-1.5 min-w-[36px] min-h-[36px] rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
            aria-label="メッセージを閉じる"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Bottom Row: Highlight + Tactile Reaction Button */}
        <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
          <span
            className={`text-[11px] font-medium truncate ${
              isTease ? 'text-amber-800' : 'text-teal-700'
            }`}
          >
            {praise.highlightText}
          </span>

          <button
            type="button"
            onClick={() => onToggleLike(praise.id)}
            className={`min-h-[34px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              isTease
                ? praise.liked
                  ? 'bg-amber-600 text-white'
                  : 'bg-amber-50 text-amber-900 hover:bg-amber-100'
                : praise.liked
                  ? 'bg-teal-700 text-white'
                  : 'bg-teal-50 text-teal-800 hover:bg-teal-100'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${praise.liked ? 'fill-current' : ''}`} />
            <span>
              {isTease
                ? praise.liked
                  ? '約束したよ！'
                  : '帰りに歩く！'
                : praise.liked
                  ? '未来の私に届いた！'
                  : 'うれしい！'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

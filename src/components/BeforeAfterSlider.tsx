import React, { useCallback, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  TrendingDown,
  TrendingUp,
  User,
} from 'lucide-react';
import { PORTRAIT_ASSETS } from '../data/mockData';
import type { FuturePrediction } from '../types/health';

interface BeforeAfterSliderProps {
  prediction: FuturePrediction;
  customPhotoUrl: string | null;
  onUploadPhoto: (file: File) => void;
  onResetPhoto: () => void;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  prediction,
  customPhotoUrl,
  onUploadPhoto,
  onResetPhoto,
}) => {
  const [sliderPos, setSliderPos] = useState<number>(50);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [imgError, setImgError] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const updatePositionFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.min(94, Math.max(6, ratio)));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Ignore clicks on the top-right photo upload / reset controls
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updatePositionFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updatePositionFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSliderPos((p) => Math.max(6, p - 4));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSliderPos((p) => Math.min(94, p + 4));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImgError(false);
      onUploadPhoto(file);
    }
    e.target.value = '';
  };

  const { visual, riskLevel, timeframeLabel, weightDeltaKg } = prediction;

  // Amplify subtle CSS morph slightly when transforming a user's own uploaded photo
  const customScaleX = customPhotoUrl
    ? Number((1 + (visual.contourScaleX - 1) * 1.45).toFixed(3))
    : visual.contourScaleX;
  const customScaleY = customPhotoUrl
    ? Number((1 + (visual.contourScaleY - 1) * 1.25).toFixed(3))
    : visual.contourScaleY;

  const afterFilterStyle = `brightness(${visual.brightness}) saturate(${visual.saturate}) contrast(${visual.contrast}) sepia(${visual.sepia})`;
  const afterTransformStyle = `scaleX(${customScaleX}) scaleY(${customScaleY})`;

  const statusToneClass =
    riskLevel === 'optimal'
      ? 'text-teal-300'
      : riskLevel === 'warning'
        ? 'text-rose-300'
        : riskLevel === 'caution'
          ? 'text-amber-300'
          : 'text-slate-200';

  return (
    <section aria-label="現在と未来のBefore/After比較">
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative w-full aspect-[4/4.35] rounded-3xl overflow-hidden bg-[#D9DFE5] select-none touch-none cursor-ew-resize border border-slate-200/90 shadow-sm"
      >
        {/* Hidden file input for local photo replacement */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          aria-label="自分の写真を選択"
        />

        {imgError ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-slate-200 to-slate-300 text-slate-600 p-6 text-center">
            <User className="w-12 h-12 mb-2 text-slate-500" />
            <p className="text-sm font-medium text-slate-800">ポートレートプレビュー</p>
            <p className="text-xs text-slate-600 mt-1">右上のボタンから手元の写真を選択できます</p>
          </div>
        ) : (
          <>
            {/* BASE LAYER (RIGHT SIDE): FUTURE PREDICTION (AFTER) */}
            <div className="absolute inset-0 overflow-hidden">
              <div
                className="w-full h-full transition-all duration-500 ease-out will-change-transform"
                style={{
                  transform: afterTransformStyle,
                  filter: afterFilterStyle,
                  transformOrigin: 'center 42%',
                }}
              >
                {customPhotoUrl ? (
                  <img
                    src={customPhotoUrl}
                    alt={`${timeframeLabel}の予測イメージ`}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover object-top"
                    draggable={false}
                  />
                ) : (
                  <>
                    {/* Baseline layer underneath */}
                    <img
                      src={PORTRAIT_ASSETS.current}
                      alt={`${timeframeLabel}のベースイメージ`}
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className="absolute inset-0 w-full h-full object-cover object-top"
                      draggable={false}
                    />
                    {/* Fit / radiant future blend */}
                    <img
                      src={PORTRAIT_ASSETS.fit}
                      alt={`${timeframeLabel}の引き締め予測イメージ`}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover object-top transition-opacity duration-500 ease-out"
                      style={{ opacity: visual.fitBlend }}
                      draggable={false}
                    />
                    {/* Gain / fatigued future blend */}
                    <img
                      src={PORTRAIT_ASSETS.gain}
                      alt={`${timeframeLabel}の体重増加予測イメージ`}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover object-top transition-opacity duration-500 ease-out"
                      style={{ opacity: visual.gainBlend }}
                      draggable={false}
                    />
                  </>
                )}
              </div>

              {/* Subtle skin-radiance or fatigue atmosphere overlay on After side */}
              {visual.glowOpacity > 0 && (
                <div
                  className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                  style={{
                    opacity: visual.glowOpacity,
                    background:
                      'radial-gradient(circle at 50% 34%, rgba(255, 250, 240, 0.42) 0%, rgba(13, 148, 136, 0.08) 55%, transparent 80%)',
                    mixBlendMode: 'soft-light',
                  }}
                />
              )}
              {visual.fatigueOpacity > 0 && (
                <div
                  className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                  style={{
                    opacity: visual.fatigueOpacity,
                    background:
                      'radial-gradient(circle at 50% 38%, rgba(120, 108, 92, 0.24) 0%, rgba(30, 41, 59, 0.28) 85%)',
                    mixBlendMode: 'multiply',
                  }}
                />
              )}
            </div>

            {/* TOP CLIPPED LAYER (LEFT SIDE): CURRENT BASELINE (BEFORE) */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
            >
              <img
                src={customPhotoUrl ?? PORTRAIT_ASSETS.current}
                alt="現在の自分の写真（Before）"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover object-top"
                draggable={false}
              />
            </div>
          </>
        )}

        {/* Top measured contrast scrim for crisp labels & photo action */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-slate-950/60 via-slate-950/20 to-transparent" />

        {/* Bottom measured contrast scrim for live morph status */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent" />

        {/* Top overlay row: Before / After captions + photo upload trigger */}
        <div className="absolute inset-x-0 top-0 p-3.5 flex items-start justify-between gap-2 z-20">
          <div className="flex flex-col">
            <span className="text-[11px] font-medium tracking-wide text-white/80">Before</span>
            <span className="text-sm font-semibold text-white leading-tight">現在</span>
          </div>

          <div className="flex items-center gap-1.5">
            {customPhotoUrl && (
              <button
                type="button"
                onClick={onResetPhoto}
                className="min-h-[38px] px-2.5 rounded-xl bg-slate-950/55 hover:bg-slate-950/75 text-white text-xs font-medium backdrop-blur-md transition-colors flex items-center gap-1 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white"
                title="デフォルトモデル画像に戻す"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>戻す</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[38px] px-3 rounded-xl bg-white/92 hover:bg-white text-slate-900 text-xs font-semibold shadow-sm backdrop-blur-md transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-teal-600"
            >
              <Camera className="w-3.5 h-3.5 text-slate-700" />
              <span>{customPhotoUrl ? '写真変更' : '自分の写真で試す'}</span>
            </button>
          </div>
        </div>

        {/* Right-side After label positioned below upload button */}
        <div className="pointer-events-none absolute top-14 right-3.5 text-right z-10">
          <span className="block text-[11px] font-medium tracking-wide text-white/80">After</span>
          <span className="block text-sm font-semibold text-white leading-tight">
            {timeframeLabel}予測
          </span>
        </div>

        {/* Vertical divider line & tactile drag handle */}
        <div
          className="absolute inset-y-0 z-10 pointer-events-none"
          style={{ left: `${sliderPos}%` }}
        >
          <div className="absolute inset-y-0 -translate-x-1/2 w-[2px] bg-white/90 shadow-[0_0_10px_rgba(0,0,0,0.35)]" />
          <div
            role="slider"
            tabIndex={0}
            aria-label="現在と未来の比較スライダー"
            aria-valuemin={6}
            aria-valuemax={94}
            aria-valuenow={Math.round(sliderPos)}
            onKeyDown={handleKeyDown}
            className={`pointer-events-auto absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white text-slate-900 shadow-[0_4px_16px_rgba(15,23,42,0.32)] border border-slate-200 flex items-center justify-center transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-teal-500 ${
              isDragging ? 'scale-110' : 'hover:scale-105'
            }`}
          >
            <ChevronLeft className="w-4 h-4 -mr-0.5 text-slate-700" />
            <ChevronRight className="w-4 h-4 -ml-0.5 text-slate-700" />
          </div>
        </div>

        {/* Bottom overlay: Live visual change readout (unboxed editorial text on scrim) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 z-10 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <div className={`flex items-center gap-1.5 text-xs font-semibold ${statusToneClass}`}>
              {riskLevel === 'optimal' && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
              {riskLevel === 'warning' && <AlertTriangle className="w-3.5 h-3.5 shrink-0" />}
              {riskLevel === 'caution' && <TrendingUp className="w-3.5 h-3.5 shrink-0" />}
              {riskLevel === 'balanced' && <TrendingDown className="w-3.5 h-3.5 shrink-0" />}
              <span className="truncate">{visual.statusHeadline}</span>
            </div>
            <p className="text-[11px] text-white/80 mt-0.5 truncate">{visual.statusDetail}</p>
          </div>
          <div className="text-right shrink-0">
            <span className="block text-[10px] text-white/70">左右にドラッグ比較</span>
            <span className="font-mono-num text-sm font-semibold text-white">
              {weightDeltaKg > 0 ? `+${weightDeltaKg.toFixed(1)}` : weightDeltaKg.toFixed(1)}kg
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

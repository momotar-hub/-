import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Dumbbell,
  Flame,
  Heart,
  Loader2,
  MapPin,
  RotateCcw,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Undo2,
  Utensils,
} from 'lucide-react';
import { PORTRAIT_ASSETS, QUICK_PRESETS, TIMEFRAME_OPTIONS } from '../data/mockData';
import type {
  FuturePraiseMessage,
  FuturePrediction,
  QuickPreset,
  Timeframe,
  UserProfile,
} from '../types/health';
import { BeforeAfterSlider } from './BeforeAfterSlider';

interface HomeVisualizerTabProps {
  profile: UserProfile;
  prediction: FuturePrediction;
  timeframe: Timeframe;
  onChangeTimeframe: (tf: Timeframe) => void;
  customPhotoUrl: string | null;
  onUploadPhoto: (file: File) => void;
  onResetPhoto: () => void;
  onApplyPreset: (preset: QuickPreset) => void;
  onOpenPhotoScanner: () => void;
  onCheckCafeLocation: () => void;
  isLocatingCafe: boolean;
  onUndoLast: () => void;
  onResetSimulation: () => void;
  canUndo: boolean;
  lastFeedback: { title: string; deltaText: string; type: 'meal' | 'exercise' } | null;
  latestPraise: FuturePraiseMessage | null;
  onTogglePraiseLike: (id: string) => void;
}

export const HomeVisualizerTab: React.FC<HomeVisualizerTabProps> = ({
  profile,
  prediction,
  timeframe,
  onChangeTimeframe,
  customPhotoUrl,
  onUploadPhoto,
  onResetPhoto,
  onApplyPreset,
  onOpenPhotoScanner,
  onCheckCafeLocation,
  isLocatingCafe,
  onUndoLast,
  onResetSimulation,
  canUndo,
  lastFeedback,
  latestPraise,
  onTogglePraiseLike,
}) => {
  const [presetFilter, setPresetFilter] = useState<'all' | 'meal' | 'exercise'>('all');

  const filteredPresets =
    presetFilter === 'all'
      ? QUICK_PRESETS
      : QUICK_PRESETS.filter((p) => p.type === presetFilter);

  const deltaColor =
    prediction.riskLevel === 'optimal'
      ? 'text-teal-700'
      : prediction.riskLevel === 'warning'
        ? 'text-rose-700'
        : prediction.riskLevel === 'caution'
          ? 'text-amber-700'
          : 'text-slate-700';

  const adviceBg =
    prediction.riskLevel === 'optimal'
      ? 'bg-teal-50/70 border-teal-200/80'
      : prediction.riskLevel === 'warning'
        ? 'bg-rose-50/70 border-rose-200/80'
        : prediction.riskLevel === 'caution'
          ? 'bg-amber-50/70 border-amber-200/80'
          : 'bg-slate-50 border-slate-200/80';

  const scoreMeters = [
    {
      key: 'fat',
      label: '脂肪コントロール',
      value: prediction.scores.fatControl,
      hint: prediction.scores.fatControl >= 70 ? '引き締め優勢' : prediction.scores.fatControl >= 50 ? '標準ライン' : '蓄積リスク',
      barColor:
        prediction.scores.fatControl >= 70
          ? 'bg-teal-600'
          : prediction.scores.fatControl >= 50
            ? 'bg-slate-800'
            : 'bg-rose-600',
    },
    {
      key: 'muscle',
      label: '筋肉バランス',
      value: prediction.scores.muscleTone,
      hint: prediction.scores.muscleTone >= 72 ? '基礎代謝アップ' : prediction.scores.muscleTone >= 55 ? '維持レベル' : '運動不足気味',
      barColor:
        prediction.scores.muscleTone >= 72
          ? 'bg-teal-600'
          : prediction.scores.muscleTone >= 55
            ? 'bg-slate-800'
            : 'bg-amber-600',
    },
    {
      key: 'skin',
      label: '肌ツヤ・ハリ',
      value: prediction.scores.skinGlow,
      hint: prediction.scores.skinGlow >= 74 ? '透明感キープ' : prediction.scores.skinGlow >= 60 ? 'やや乾燥注意' : 'くすみ・むくみ注意',
      barColor:
        prediction.scores.skinGlow >= 74
          ? 'bg-teal-600'
          : prediction.scores.skinGlow >= 60
            ? 'bg-slate-800'
            : 'bg-rose-600',
    },
  ];

  return (
    <div className="space-y-5 pb-6">
      {/* 1. Hero Before / After Comparison Visualizer */}
      <BeforeAfterSlider
        prediction={prediction}
        customPhotoUrl={customPhotoUrl}
        onUploadPhoto={onUploadPhoto}
        onResetPhoto={onResetPhoto}
      />

      {/* 2. Timeframe Segmented Selector */}
      <div
        role="tablist"
        aria-label="予測する未来の時期を選択"
        className="grid grid-cols-3 gap-1 p-1 bg-slate-200/75 rounded-2xl"
      >
        {TIMEFRAME_OPTIONS.map((opt) => {
          const active = opt.value === timeframe;
          return (
            <button
              key={opt.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeTimeframe(opt.value)}
              className={`min-h-[42px] rounded-xl text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-slate-900 ${
                active
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* 2.5 Inline Future-Self Message Card (persists cleanly after good meal or cafe reply) */}
      {latestPraise && (
        <section
          aria-label="未来の自分からのメッセージ"
          className={`rounded-3xl border p-4 space-y-2.5 ${
            latestPraise.tone === 'tease'
              ? 'bg-amber-50/75 border-amber-200/90'
              : 'bg-teal-50/75 border-teal-200/90'
          }`}
        >
          <div className="flex items-start gap-3">
            <img
              src={
                customPhotoUrl ??
                (latestPraise.tone === 'tease'
                  ? PORTRAIT_ASSETS.current
                  : PORTRAIT_ASSETS.fit)
              }
              alt="未来の自分"
              referrerPolicy="no-referrer"
              className={`w-11 h-11 rounded-2xl object-cover object-top border shrink-0 bg-white ${
                latestPraise.tone === 'tease'
                  ? 'border-amber-200'
                  : 'border-teal-200'
              }`}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-xs">
                {latestPraise.tone === 'tease' ? (
                  <AlertCircle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                )}
                <span
                  className={`font-bold ${
                    latestPraise.tone === 'tease'
                      ? 'text-amber-900'
                      : 'text-teal-900'
                  }`}
                >
                  {latestPraise.senderLabel}
                </span>
                <span className="text-slate-400" aria-hidden="true">
                  ·
                </span>
                <span
                  className={`text-[11px] font-medium truncate ${
                    latestPraise.tone === 'tease'
                      ? 'text-amber-800'
                      : 'text-teal-700'
                  }`}
                >
                  {latestPraise.tone === 'tease'
                    ? 'カフェからの返信'
                    : 'いい選択をありがとう'}
                </span>
              </div>
              <p className="mt-1 text-[13px] font-medium text-slate-900 leading-relaxed">
                {latestPraise.message}
              </p>
            </div>
          </div>

          <div
            className={`pt-2 border-t flex items-center justify-between gap-2 ${
              latestPraise.tone === 'tease'
                ? 'border-amber-200/60'
                : 'border-teal-200/60'
            }`}
          >
            <span
              className={`text-[11px] font-mono-num truncate ${
                latestPraise.tone === 'tease'
                  ? 'text-amber-800'
                  : 'text-teal-800'
              }`}
            >
              {latestPraise.highlightText}
            </span>
            <button
              type="button"
              onClick={() => onTogglePraiseLike(latestPraise.id)}
              className={`min-h-[32px] px-2.5 rounded-xl text-[11px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 ${
                latestPraise.tone === 'tease'
                  ? latestPraise.liked
                    ? 'bg-amber-600 text-white'
                    : 'bg-white text-amber-900 border border-amber-200 hover:bg-amber-100/60'
                  : latestPraise.liked
                    ? 'bg-teal-700 text-white'
                    : 'bg-white text-teal-800 border border-teal-200 hover:bg-teal-100/60'
              }`}
            >
              <Heart
                className={`w-3 h-3 ${latestPraise.liked ? 'fill-current' : ''}`}
              />
              <span>
                {latestPraise.tone === 'tease'
                  ? latestPraise.liked
                    ? '約束した！'
                    : '帰りに歩く！'
                  : latestPraise.liked
                    ? '届いた！'
                    : 'うれしい！'}
              </span>
            </button>
          </div>
        </section>
      )}

      {/* 3. Predicted Metrics & AI Insight Card */}
      <section className="bg-white rounded-3xl border border-slate-200/90 p-5 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <span>{prediction.timeframeLabel}の予測体重</span>
              <span aria-hidden="true">·</span>
              <span className={`font-semibold ${deltaColor}`}>{prediction.riskLabel}</span>
            </div>
            <div className="mt-1.5 flex items-baseline flex-wrap gap-x-2 gap-y-0.5">
              <span className="font-mono-num text-lg font-medium text-slate-400">
                {profile.currentWeightKg.toFixed(1)}kg
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400 self-center" />
              <span className="font-mono-num text-2xl font-bold text-slate-900 tracking-tight">
                {prediction.predictedWeightKg.toFixed(1)}kg
              </span>
              <span className={`font-mono-num text-sm font-semibold ${deltaColor}`}>
                ({prediction.weightDeltaKg > 0 ? '+' : ''}
                {prediction.weightDeltaKg.toFixed(1)}kg)
              </span>
            </div>
          </div>

          <div className={`mt-1 shrink-0 ${deltaColor}`} aria-hidden="true">
            {prediction.riskLevel === 'optimal' && <CheckCircle2 className="w-5 h-5" />}
            {prediction.riskLevel === 'warning' && <AlertTriangle className="w-5 h-5" />}
            {prediction.riskLevel === 'caution' && <TrendingUp className="w-5 h-5" />}
            {prediction.riskLevel === 'balanced' && <TrendingDown className="w-5 h-5" />}
          </div>
        </div>

        {/* Clean 3-column metrics strip with hairline dividers */}
        <div className="grid grid-cols-3 divide-x divide-slate-200/80 border-y border-slate-100 py-3">
          <div className="pr-2">
            <span className="block text-[11px] text-slate-500">体脂肪率</span>
            <div className="mt-0.5 font-mono-num text-sm font-semibold text-slate-900">
              {prediction.predictedBodyFat.toFixed(1)}%
            </div>
            <span
              className={`block font-mono-num text-[11px] ${
                prediction.bodyFatDelta > 0.4
                  ? 'text-rose-600'
                  : prediction.bodyFatDelta < -0.3
                    ? 'text-teal-700'
                    : 'text-slate-500'
              }`}
            >
              {prediction.bodyFatDelta > 0 ? '+' : ''}
              {prediction.bodyFatDelta.toFixed(1)}%
            </span>
          </div>

          <div className="px-3">
            <span className="block text-[11px] text-slate-500">肌ツヤスコア</span>
            <div className="mt-0.5 font-mono-num text-sm font-semibold text-slate-900">
              {prediction.predictedSkinScore}
              <span className="text-[11px] font-normal text-slate-400"> /100</span>
            </div>
            <span
              className={`block font-mono-num text-[11px] ${
                prediction.skinDelta < -2
                  ? 'text-rose-600'
                  : prediction.skinDelta > 2
                    ? 'text-teal-700'
                    : 'text-slate-500'
              }`}
            >
              {prediction.skinDelta > 0 ? '+' : ''}
              {prediction.skinDelta}pt
            </span>
          </div>

          <div className="pl-3">
            <span className="block text-[11px] text-slate-500">本日の収支</span>
            <div className="mt-0.5 font-mono-num text-sm font-semibold text-slate-900">
              {prediction.todayNetKcal.toLocaleString()}
              <span className="text-[10px] font-normal text-slate-400"> kcal</span>
            </div>
            <span className="block font-mono-num text-[11px] text-slate-500">
              目標 {profile.dailyCalorieTarget}
            </span>
          </div>
        </div>

        {/* AI Insight / Warning Message (clean hairline box, no thick left bar) */}
        <div className={`rounded-2xl border p-3.5 ${adviceBg}`}>
          <div className="flex items-start gap-2.5">
            <Sparkles className={`w-4 h-4 mt-0.5 shrink-0 ${deltaColor}`} />
            <div className="space-y-1 min-w-0">
              <p className="text-[13px] font-medium text-slate-900 leading-relaxed">
                {prediction.aiMessage}
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                {prediction.aiSubAction}
              </p>
            </div>
          </div>
        </div>

        {/* Health Score Gauges (Fat / Muscle / Skin) */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-800">
              {prediction.timeframeLabel}のコンディション指標
            </span>
            <span className="text-slate-500">記録に応じてリアルタイム変動</span>
          </div>

          <div className="space-y-2.5">
            {scoreMeters.map((m) => (
              <div key={m.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-medium text-slate-800">{m.label}</span>
                    <span className="text-[11px] text-slate-500 truncate">{m.hint}</span>
                  </div>
                  <span className="font-mono-num font-semibold text-slate-900 shrink-0">
                    {m.value}
                    <span className="text-[10px] font-normal text-slate-400">/100</span>
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ease-out ${m.barColor}`}
                    style={{ width: `${m.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Quick Record & If-Simulation Panel */}
      <section className="bg-white rounded-3xl border border-slate-200/90 p-5 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-[15px] font-bold text-slate-900">
              クイック記録・Ifシミュレーション
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              ワンタップで今日の行動を追加し、未来の見た目の変化を体感
            </p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onUndoLast}
              disabled={!canUndo}
              className="min-h-[38px] min-w-[38px] rounded-xl border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 disabled:opacity-35 disabled:pointer-events-none transition-colors"
              title="直前の追加を取り消す"
              aria-label="直前の追加を取り消す"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onResetSimulation}
              className="min-h-[38px] min-w-[38px] rounded-xl border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 transition-colors"
              title="シミュレーションを初期状態に戻す"
              aria-label="シミュレーションを初期状態に戻す"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Photo Meal Scan + Cafe Location Check CTAs */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={onOpenPhotoScanner}
            className="w-full min-h-[54px] px-4 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white transition-all flex items-center justify-between gap-3 focus-visible:outline-2 focus-visible:outline-teal-600"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-white/12 flex items-center justify-center shrink-0">
                <Camera className="w-4 h-4 text-teal-300" />
              </div>
              <div className="text-left min-w-0">
                <div className="text-[13px] font-bold leading-tight truncate">
                  写真から食事を記録（カロリー・PFC算出）
                </div>
                <div className="text-[11px] text-slate-300 mt-0.5 truncate">
                  カメラ撮影またはサンプル写真で自動解析
                </div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-300 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onCheckCafeLocation}
            disabled={isLocatingCafe}
            className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl border border-amber-200/90 bg-amber-50/70 hover:bg-amber-50 active:scale-[0.99] text-slate-900 transition-all flex items-center justify-between gap-3 disabled:opacity-70"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-white border border-amber-200 flex items-center justify-center shrink-0 text-amber-700">
                {isLocatingCafe ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <MapPin className="w-4 h-4" />
                )}
              </div>
              <div className="text-left min-w-0">
                <div className="text-xs font-bold text-slate-900 truncate">
                  {isLocatingCafe
                    ? '現在地からカフェ滞在を確認中...'
                    : '位置情報チェック（カフェ滞在アラート）'}
                </div>
                <div className="text-[11px] text-slate-600 truncate">
                  カフェにいると未来の自分から確認メッセージが届きます
                </div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-amber-700 shrink-0" />
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => setPresetFilter('all')}
            className={`min-h-[36px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              presetFilter === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            すべて
          </button>
          <button
            type="button"
            onClick={() => setPresetFilter('meal')}
            className={`min-h-[36px] rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1 whitespace-nowrap shrink-0 ${
              presetFilter === 'meal'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Utensils className="w-3.5 h-3.5" />
            <span>食事を追加</span>
          </button>
          <button
            type="button"
            onClick={() => setPresetFilter('exercise')}
            className={`min-h-[36px] rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1 whitespace-nowrap shrink-0 ${
              presetFilter === 'exercise'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Dumbbell className="w-3.5 h-3.5" />
            <span>運動を追加</span>
          </button>
        </div>

        {/* Live Action Feedback Strip */}
        {lastFeedback && (
          <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-900 text-white text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <Flame className="w-3.5 h-3.5 text-teal-400 shrink-0" />
              <span className="truncate font-medium">
                「{lastFeedback.title}」を反映しました
              </span>
            </div>
            <span className="font-mono-num font-semibold text-teal-300 shrink-0">
              {lastFeedback.deltaText}
            </span>
          </div>
        )}

        {/* Preset Buttons Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          {filteredPresets.map((preset) => {
            const isMeal = preset.type === 'meal';
            const isPositiveHabit = preset.fatImpact > 0;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onApplyPreset(preset)}
                className="group text-left min-h-[78px] p-3 rounded-2xl border border-slate-200/90 bg-slate-50/50 hover:bg-white hover:border-slate-900/35 active:scale-[0.98] transition-all duration-150 flex flex-col justify-between focus-visible:outline-2 focus-visible:outline-slate-900"
              >
                <div className="flex items-start justify-between gap-1.5 w-full">
                  <span className="text-lg leading-none" aria-hidden="true">
                    {preset.emoji}
                  </span>
                  <span
                    className={`font-mono-num text-xs font-semibold ${
                      isMeal
                        ? isPositiveHabit
                          ? 'text-teal-700'
                          : 'text-rose-700'
                        : 'text-teal-700'
                    }`}
                  >
                    {preset.calories > 0 ? `+${preset.calories}` : preset.calories}kcal
                  </span>
                </div>
                <div className="mt-2">
                  <div className="text-[13px] font-semibold text-slate-900 leading-snug truncate">
                    {preset.shortLabel}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                    {preset.detail}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};

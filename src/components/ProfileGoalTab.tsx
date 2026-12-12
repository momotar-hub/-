import React, { useRef } from 'react';
import { Camera, Check, RotateCcw, SlidersHorizontal, Target } from 'lucide-react';
import { DEMO_SCENARIOS, PORTRAIT_ASSETS } from '../data/mockData';
import type { FocusTheme, FuturePrediction, UserProfile } from '../types/health';

interface ProfileGoalTabProps {
  profile: UserProfile;
  prediction1y: FuturePrediction;
  customPhotoUrl: string | null;
  activeScenarioId: string;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onUploadPhoto: (file: File) => void;
  onResetPhoto: () => void;
  onApplyScenario: (scenarioId: string) => void;
}

const FOCUS_THEMES: { value: FocusTheme; label: string; desc: string }[] = [
  { value: 'slim', label: '引き締め・減量', desc: '体脂肪とフェイスライン重視' },
  { value: 'muscle', label: 'ボディメイク', desc: '筋肉量と姿勢の引き上げ' },
  { value: 'skin', label: '肌ツヤ・整え', desc: '糖化・むくみ対策と透明感' },
];

export const ProfileGoalTab: React.FC<ProfileGoalTabProps> = ({
  profile,
  prediction1y,
  customPhotoUrl,
  activeScenarioId,
  onUpdateProfile,
  onUploadPhoto,
  onResetPhoto,
  onApplyScenario,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const gapToTarget = Number(
    (prediction1y.predictedWeightKg - profile.targetWeightKg).toFixed(1)
  );
  const bmi = (
    profile.currentWeightKg /
    Math.pow(profile.heightCm / 100, 2)
  ).toFixed(1);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onUploadPhoto(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-5 pb-6">
      {/* Profile Identity & Photo Card */}
      <section className="bg-white rounded-3xl border border-slate-200/90 p-5">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          aria-label="基準写真を変更"
        />

        <div className="flex items-center gap-4">
          <div className="relative w-16 h-16 rounded-2xl overflow-hidden bg-slate-200 border border-slate-200 shrink-0">
            <img
              src={customPhotoUrl ?? PORTRAIT_ASSETS.current}
              alt="基準ポートレート"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-base font-bold text-slate-900 truncate">{profile.name}</h2>
            <p className="text-xs text-slate-500 mt-0.5 font-mono-num">
              {profile.age}歳 · {profile.heightCm}cm · BMI {bmi}
            </p>
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[34px] px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>基準写真を差し替え</span>
              </button>
              {customPhotoUrl && (
                <button
                  type="button"
                  onClick={onResetPhoto}
                  className="min-h-[34px] px-2.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-medium inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>初期に戻す</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Live 1-Year Goal Attainment Readout */}
        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Target className="w-4 h-4 text-teal-700 shrink-0" />
            <span>1年後予測と目標体重の差</span>
          </div>
          <span
            className={`font-mono-num text-sm font-bold ${
              gapToTarget <= 0 ? 'text-teal-700' : 'text-rose-700'
            }`}
          >
            {gapToTarget <= 0
              ? `目標達成見込み (${gapToTarget.toFixed(1)}kg)`
              : `目標まであと +${gapToTarget.toFixed(1)}kg`}
          </span>
        </div>
      </section>

      {/* Interactive Target & Body Baseline Controls */}
      <section className="bg-white rounded-3xl border border-slate-200/90 p-5 space-y-5">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-slate-700" />
          <h3 className="text-[15px] font-bold text-slate-900">体格・目標パラメータ設定</h3>
        </div>

        {/* Current Weight */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="slider-current-weight" className="font-medium text-slate-700">
              現在の体重
            </label>
            <span className="font-mono-num text-sm font-bold text-slate-900">
              {profile.currentWeightKg.toFixed(1)} kg
            </span>
          </div>
          <input
            id="slider-current-weight"
            type="range"
            min={40}
            max={95}
            step={0.2}
            value={profile.currentWeightKg}
            onChange={(e) =>
              onUpdateProfile({ currentWeightKg: Number(e.target.value) })
            }
            className="w-full mirai-range"
          />
        </div>

        {/* Target Weight */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="slider-target-weight" className="font-medium text-slate-700">
              目標体重
            </label>
            <span className="font-mono-num text-sm font-bold text-teal-700">
              {profile.targetWeightKg.toFixed(1)} kg
            </span>
          </div>
          <input
            id="slider-target-weight"
            type="range"
            min={40}
            max={90}
            step={0.2}
            value={profile.targetWeightKg}
            onChange={(e) =>
              onUpdateProfile({ targetWeightKg: Number(e.target.value) })
            }
            className="w-full mirai-range"
          />
        </div>

        {/* Current Body Fat */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="slider-body-fat" className="font-medium text-slate-700">
              現在の体脂肪率
            </label>
            <span className="font-mono-num text-sm font-bold text-slate-900">
              {profile.currentBodyFat.toFixed(1)} %
            </span>
          </div>
          <input
            id="slider-body-fat"
            type="range"
            min={12}
            max={40}
            step={0.2}
            value={profile.currentBodyFat}
            onChange={(e) =>
              onUpdateProfile({ currentBodyFat: Number(e.target.value) })
            }
            className="w-full mirai-range"
          />
        </div>

        {/* Daily Calorie Budget */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="slider-calorie-target" className="font-medium text-slate-700">
              1日の目標摂取カロリー
            </label>
            <span className="font-mono-num text-sm font-bold text-slate-900">
              {profile.dailyCalorieTarget.toLocaleString()} kcal
            </span>
          </div>
          <input
            id="slider-calorie-target"
            type="range"
            min={1300}
            max={2600}
            step={50}
            value={profile.dailyCalorieTarget}
            onChange={(e) =>
              onUpdateProfile({ dailyCalorieTarget: Number(e.target.value) })
            }
            className="w-full mirai-range"
          />
        </div>

        {/* Focus Theme Selector */}
        <div className="pt-2 border-t border-slate-100 space-y-2.5">
          <span className="block text-xs font-medium text-slate-700">
            重点シミュレーションテーマ
          </span>
          <div className="space-y-2">
            {FOCUS_THEMES.map((theme) => {
              const selected = profile.focusTheme === theme.value;
              return (
                <button
                  key={theme.value}
                  type="button"
                  onClick={() => onUpdateProfile({ focusTheme: theme.value })}
                  className={`w-full min-h-[52px] px-3.5 py-2.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition-colors ${
                    selected
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-slate-50/50 text-slate-900 hover:bg-white'
                  }`}
                >
                  <div>
                    <div className="text-xs font-semibold">{theme.label}</div>
                    <div
                      className={`text-[11px] mt-0.5 ${
                        selected ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {theme.desc}
                    </div>
                  </div>
                  {selected && <Check className="w-4 h-4 text-teal-400 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Presentation Demo Scenarios */}
      <section className="bg-white rounded-3xl border border-slate-200/90 p-5 space-y-3">
        <div>
          <h3 className="text-[15px] font-bold text-slate-900">デモ用シナリオ一括切替</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            発表時に「悪化」「理想」の極端な比較をワンタップで再現できます
          </p>
        </div>

        <div className="space-y-2">
          {DEMO_SCENARIOS.map((sc) => {
            const active = activeScenarioId === sc.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => onApplyScenario(sc.id)}
                className={`w-full min-h-[54px] px-3.5 py-2.5 rounded-2xl border text-left flex items-center justify-between gap-2 transition-colors ${
                  active
                    ? 'border-teal-700 bg-teal-50/70'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="text-xs font-semibold text-slate-900">{sc.label}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{sc.description}</div>
                </div>
                <span
                  className={`text-xs font-semibold shrink-0 ${
                    active ? 'text-teal-700' : 'text-slate-400'
                  }`}
                >
                  {active ? '適用中' : '切替'}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};

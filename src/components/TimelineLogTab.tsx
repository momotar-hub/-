import React, { useState } from 'react';
import { Camera, Dumbbell, Plus, Trash2, Utensils, X } from 'lucide-react';
import type { ActivityLog, FuturePrediction, LogType } from '../types/health';

interface TimelineLogTabProps {
  logs: ActivityLog[];
  prediction: FuturePrediction;
  onOpenPhotoScanner: () => void;
  onAddCustomLog: (entry: {
    title: string;
    type: LogType;
    calories: number;
  }) => void;
  onDeleteLog: (id: string) => void;
}

const DATE_GROUPS: ('今日' | '昨日' | '2日前')[] = ['今日', '昨日', '2日前'];

export const TimelineLogTab: React.FC<TimelineLogTabProps> = ({
  logs,
  prediction,
  onOpenPhotoScanner,
  onAddCustomLog,
  onDeleteLog,
}) => {
  const [filter, setFilter] = useState<'all' | LogType>('all');
  const [isComposerOpen, setIsComposerOpen] = useState<boolean>(false);
  const [customType, setCustomType] = useState<LogType>('meal');
  const [customTitle, setCustomTitle] = useState<string>('');
  const [customCalories, setCustomCalories] = useState<string>('450');

  const filteredLogs =
    filter === 'all' ? logs : logs.filter((log) => log.type === filter);

  const handleSubmitCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customTitle.trim();
    const kcalNum = Math.max(10, Math.min(3000, Number(customCalories) || 0));
    if (!trimmed || kcalNum <= 0) return;

    onAddCustomLog({
      title: trimmed,
      type: customType,
      calories: customType === 'meal' ? kcalNum : -kcalNum,
    });
    setCustomTitle('');
    setCustomCalories(customType === 'meal' ? '450' : '200');
    setIsComposerOpen(false);
  };

  const { todayPfc } = prediction;
  const pKcal = todayPfc.proteinG * 4;
  const fKcal = todayPfc.fatG * 9;
  const cKcal = todayPfc.carbsG * 4;
  const pfcTotalKcal = Math.max(1, pKcal + fKcal + cKcal);
  const pPct = Math.round((pKcal / pfcTotalKcal) * 100);
  const fPct = Math.round((fKcal / pfcTotalKcal) * 100);
  const cPct = Math.max(0, 100 - pPct - fPct);

  return (
    <div className="space-y-5 pb-6">
      {/* Daily Balance & PFC Summary Card */}
      <section className="bg-white rounded-3xl border border-slate-200/90 p-5 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-[15px] font-bold text-slate-900">今日のエネルギー・PFC収支</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              削除や追加を行うと未来予測へ即座に反映されます
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onOpenPhotoScanner}
            className="min-h-[42px] px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Camera className="w-3.5 h-3.5 text-teal-300 shrink-0" />
            <span>写真で記録（PFC算出）</span>
          </button>
          <button
            type="button"
            onClick={() => setIsComposerOpen((v) => !v)}
            className="min-h-[42px] px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
          >
            {isComposerOpen ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{isComposerOpen ? '閉じる' : '手動で入力'}</span>
          </button>
        </div>

        <div className="grid grid-cols-3 divide-x divide-slate-200/80 border-t border-slate-100 pt-3.5">
          <div className="pr-2">
            <span className="block text-[11px] text-slate-500">摂取</span>
            <span className="mt-0.5 block font-mono-num text-base font-bold text-slate-900">
              +{prediction.todayIntakeKcal.toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-400">kcal</span>
          </div>
          <div className="px-3">
            <span className="block text-[11px] text-slate-500">運動消費</span>
            <span className="mt-0.5 block font-mono-num text-base font-bold text-teal-700">
              -{prediction.todayBurnKcal.toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-400">kcal</span>
          </div>
          <div className="pl-3">
            <span className="block text-[11px] text-slate-500">正味収支</span>
            <span className="mt-0.5 block font-mono-num text-base font-bold text-slate-900">
              {prediction.todayNetKcal.toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-400">kcal</span>
          </div>
        </div>

        {/* Today's Cumulative PFC Balance Strip */}
        <div className="pt-3 border-t border-slate-100 space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-slate-700">今日のPFC合計</span>
            <span className="font-mono-num text-slate-600">
              <span className="text-teal-700 font-semibold">P {todayPfc.proteinG}g</span>
              <span className="mx-1 text-slate-300">·</span>
              <span className="text-amber-700 font-semibold">F {todayPfc.fatG}g</span>
              <span className="mx-1 text-slate-300">·</span>
              <span className="text-slate-800 font-semibold">C {todayPfc.carbsG}g</span>
            </span>
          </div>
          <div className="h-2 w-full rounded-full overflow-hidden flex bg-slate-100">
            <div className="h-full bg-teal-600 transition-all duration-300" style={{ width: `${pPct}%` }} />
            <div className="h-full bg-amber-500 transition-all duration-300" style={{ width: `${fPct}%` }} />
            <div className="h-full bg-slate-700 transition-all duration-300" style={{ width: `${cPct}%` }} />
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono-num">
            <span>タンパク質 {pPct}%</span>
            <span>脂質 {fPct}%</span>
            <span>炭水化物 {cPct}%</span>
          </div>
        </div>

        {/* Expandable Manual Entry Composer */}
        {isComposerOpen && (
          <form
            onSubmit={handleSubmitCustom}
            className="pt-4 border-t border-slate-100 space-y-3"
          >
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setCustomType('meal');
                  setCustomCalories('520');
                }}
                className={`min-h-[38px] rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  customType === 'meal'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                <Utensils className="w-3.5 h-3.5" />
                <span>食事を記録</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCustomType('exercise');
                  setCustomCalories('220');
                }}
                className={`min-h-[38px] rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  customType === 'exercise'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                <Dumbbell className="w-3.5 h-3.5" />
                <span>運動を記録</span>
              </button>
            </div>

            <div className="space-y-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {customType === 'meal' ? 'メニュー名' : '運動メニュー'}
                </label>
                <input
                  type="text"
                  required
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder={
                    customType === 'meal'
                      ? '例：玄米おにぎり＆味噌汁'
                      : '例：サイクリング 30分'
                  }
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {customType === 'meal' ? '摂取カロリー (kcal)' : '消費カロリー (kcal)'}
                </label>
                <input
                  type="number"
                  min={10}
                  max={3000}
                  required
                  value={customCalories}
                  onChange={(e) => setCustomCalories(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 font-mono-num text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors"
            >
              タイムラインに追加して予測を更新
            </button>
          </form>
        )}
      </section>

      {/* Filter Bar */}
      <div className="grid grid-cols-3 gap-1 p-1 bg-slate-200/75 rounded-2xl">
        {[
          { value: 'all', label: `すべて (${logs.length})` },
          {
            value: 'meal',
            label: `食事 (${logs.filter((l) => l.type === 'meal').length})`,
          },
          {
            value: 'exercise',
            label: `運動 (${logs.filter((l) => l.type === 'exercise').length})`,
          },
        ].map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setFilter(tab.value as 'all' | LogType)}
            className={`min-h-[40px] rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              filter === tab.value
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Grouped Chronological Timeline */}
      {filteredLogs.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-8 text-center">
          <p className="text-sm font-medium text-slate-700">該当する記録がありません</p>
          <p className="text-xs text-slate-500 mt-1">
            ホームのクイック記録または上の「手動記録」から追加できます
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {DATE_GROUPS.map((group) => {
            const groupItems = filteredLogs.filter((item) => item.dateGroup === group);
            if (groupItems.length === 0) return null;

            return (
              <section key={group} className="space-y-2">
                <div className="px-1 flex items-center justify-between text-xs">
                  <h3 className="font-bold text-slate-700">{group}</h3>
                  <span className="text-slate-500 font-mono-num">
                    {groupItems.length}件の記録
                  </span>
                </div>

                <div className="bg-white rounded-3xl border border-slate-200/90 divide-y divide-slate-100 overflow-hidden">
                  {groupItems.map((item) => {
                    const isMeal = item.type === 'meal';
                    return (
                      <div
                        key={item.id}
                        className="px-4 py-3.5 flex items-center gap-3 hover:bg-slate-50/70 transition-colors"
                      >
                        {item.photoUrl ? (
                          <img
                            src={item.photoUrl}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            className="w-11 h-11 rounded-2xl object-cover shrink-0 border border-slate-200/80 bg-slate-100"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-2xl bg-slate-100 flex items-center justify-center text-lg shrink-0">
                            <span aria-hidden="true">{item.emoji}</span>
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <p className="text-sm font-semibold text-slate-900 truncate">
                              {item.title}
                            </p>
                          </div>
                          <div className="mt-0.5 flex items-center flex-wrap gap-x-1.5 gap-y-0.5 text-[11px] text-slate-500">
                            <span className="font-mono-num">{item.time}</span>
                            <span aria-hidden="true">·</span>
                            <span>{isMeal ? '食事' : '運動'}</span>
                            {item.photoUrl && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-teal-700 font-medium">写真解析</span>
                              </>
                            )}
                            {item.pfc && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono-num">
                                  P{item.pfc.proteinG} F{item.pfc.fatG} C{item.pfc.carbsG}
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <span
                            className={`font-mono-num text-xs font-semibold ${
                              isMeal ? 'text-slate-900' : 'text-teal-700'
                            }`}
                          >
                            {item.calories > 0 ? `+${item.calories}` : item.calories}
                            <span className="text-[10px] font-normal text-slate-400 ml-0.5">
                              kcal
                            </span>
                          </span>

                          <button
                            type="button"
                            onClick={() => onDeleteLog(item.id)}
                            className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            aria-label={`${item.title}の記録を削除`}
                            title="記録を削除"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};

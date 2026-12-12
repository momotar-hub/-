import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  ClipboardList,
  Loader2,
  MapPin,
  Monitor,
  ScanFace,
  Smartphone,
  UserRound,
} from 'lucide-react';
import {
  CafeCheckinBanner,
  type CafeReplyAction,
} from './components/CafeCheckinBanner';
import { FutureSelfPraiseBanner } from './components/FutureSelfPraiseBanner';
import { HomeVisualizerTab } from './components/HomeVisualizerTab';
import { MealPhotoScannerModal } from './components/MealPhotoScannerModal';
import { ProfileGoalTab } from './components/ProfileGoalTab';
import { TimelineLogTab } from './components/TimelineLogTab';
import {
  computeFuturePrediction,
  createCakeConfessionReply,
  createFutureSelfPraise,
  DEFAULT_PROFILE,
  DEMO_SCENARIOS,
  INITIAL_LOGS,
  TIMEFRAME_OPTIONS,
} from './data/mockData';
import type {
  ActivityLog,
  CafeCheckinEvent,
  FuturePraiseMessage,
  LogType,
  NavTab,
  QuickPreset,
  ScannedMealPayload,
  Timeframe,
  UserProfile,
} from './types/health';

function getCurrentTimeHHMM(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [timeframe, setTimeframe] = useState<Timeframe>('1y');
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [logs, setLogs] = useState<ActivityLog[]>(INITIAL_LOGS);
  const [historyStack, setHistoryStack] = useState<ActivityLog[][]>([]);
  const [activeScenarioId, setActiveScenarioId] = useState<string>('baseline');
  const [customPhotoUrl, setCustomPhotoUrl] = useState<string | null>(null);
  const [desktopViewMode, setDesktopViewMode] = useState<'phone' | 'wide'>('phone');
  const [isPhotoScannerOpen, setIsPhotoScannerOpen] = useState<boolean>(false);
  const [activePraise, setActivePraise] = useState<FuturePraiseMessage | null>(null);
  const [latestPraise, setLatestPraise] = useState<FuturePraiseMessage | null>(null);
  const [cafeCheckin, setCafeCheckin] = useState<CafeCheckinEvent | null>(null);
  const [isLocatingCafe, setIsLocatingCafe] = useState<boolean>(false);
  const [lastFeedback, setLastFeedback] = useState<{
    title: string;
    deltaText: string;
    type: LogType;
  } | null>(null);

  const phoneScrollRef = useRef<HTMLDivElement | null>(null);

  // Clean up object URL when photo changes or component unmounts
  useEffect(() => {
    return () => {
      if (customPhotoUrl) {
        URL.revokeObjectURL(customPhotoUrl);
      }
    };
  }, [customPhotoUrl]);

  // Live predictions across all 3 horizons
  const prediction3m = useMemo(
    () => computeFuturePrediction(profile, logs, '3m'),
    [profile, logs]
  );
  const prediction1y = useMemo(
    () => computeFuturePrediction(profile, logs, '1y'),
    [profile, logs]
  );
  const prediction3y = useMemo(
    () => computeFuturePrediction(profile, logs, '3y'),
    [profile, logs]
  );

  const activePrediction =
    timeframe === '3m'
      ? prediction3m
      : timeframe === '1y'
        ? prediction1y
        : prediction3y;

  const handleUploadPhoto = (file: File) => {
    const nextUrl = URL.createObjectURL(file);
    setCustomPhotoUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return nextUrl;
    });
  };

  const handleResetPhoto = () => {
    setCustomPhotoUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  };

  const triggerPraiseForMeal = (meal: {
    title: string;
    calories: number;
    pfc?: { proteinG: number; fatG: number; carbsG: number };
    fatImpact: number;
    skinImpact: number;
  }) => {
    const tfLabel =
      TIMEFRAME_OPTIONS.find((t) => t.value === timeframe)?.label ?? '1年後';
    const praise = createFutureSelfPraise(meal, tfLabel, getCurrentTimeHHMM());
    if (praise) {
      setActivePraise(praise);
      setLatestPraise(praise);
    } else {
      setActivePraise(null);
      setLatestPraise(null);
    }
  };

  const handleTogglePraiseLike = (id: string) => {
    setActivePraise((prev) =>
      prev && prev.id === id ? { ...prev, liked: !prev.liked } : prev
    );
    setLatestPraise((prev) =>
      prev && prev.id === id ? { ...prev, liked: !prev.liked } : prev
    );
  };

  const handleCheckCafeLocation = () => {
    if (isLocatingCafe) return;
    setIsLocatingCafe(true);
    setActivePraise(null);

    const openCheckin = (coordsLabel: string, areaLabel: string) => {
      setIsLocatingCafe(false);
      setCafeCheckin({
        id: `cafe-${Date.now()}`,
        placeName: '表参道ロースタリーカフェ',
        areaLabel,
        coordsLabel,
        detectedAt: getCurrentTimeHHMM(),
      });
    };

    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      let settled = false;
      const fallbackTimer = window.setTimeout(() => {
        if (!settled) {
          settled = true;
          openCheckin('35.6654°N, 139.7123°E', '現在地付近のカフェ');
        }
      }, 1400);

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          if (settled) return;
          settled = true;
          window.clearTimeout(fallbackTimer);
          const lat = pos.coords.latitude.toFixed(4);
          const lng = pos.coords.longitude.toFixed(4);
          openCheckin(`${lat}°N, ${lng}°E`, 'GPS取得済み');
        },
        () => {
          if (settled) return;
          settled = true;
          window.clearTimeout(fallbackTimer);
          openCheckin('35.6654°N, 139.7123°E', 'デモ位置情報');
        },
        { enableHighAccuracy: false, timeout: 1200, maximumAge: 60000 }
      );
    } else {
      window.setTimeout(() => {
        openCheckin('35.6654°N, 139.7123°E', 'デモ位置情報');
      }, 550);
    }
  };

  const handleCafeReply = (action: CafeReplyAction) => {
    setCafeCheckin(null);

    if (action === 'photo') {
      setIsPhotoScannerOpen(true);
      return;
    }

    const tfLabel =
      TIMEFRAME_OPTIONS.find((t) => t.value === timeframe)?.label ?? '1年後';
    const before1y = prediction1y.predictedWeightKg;

    if (action === 'coffee') {
      const coffeeLog: ActivityLog = {
        id: `cafe-coffee-${Date.now()}`,
        dateGroup: '今日',
        time: getCurrentTimeHHMM(),
        title: 'カフェのブラックコーヒー（無糖）',
        emoji: '☕',
        type: 'meal',
        calories: 5,
        pfc: { proteinG: 0, fatG: 0, carbsG: 1 },
        fatImpact: 9,
        muscleImpact: 1,
        skinImpact: 9,
        isSimulation: true,
      };
      const nextLogs = [coffeeLog, ...logs];
      const after1y = computeFuturePrediction(profile, nextLogs, '1y').predictedWeightKg;
      const diff = Number((after1y - before1y).toFixed(1));
      setHistoryStack((prev) => [...prev.slice(-14), logs]);
      setLogs(nextLogs);
      setActiveScenarioId('custom');
      setLastFeedback({
        title: 'ブラックコーヒー',
        deltaText: diff === 0 ? '1年後 ±0.0kg' : `1年後 ${diff > 0 ? '+' : ''}${diff.toFixed(1)}kg`,
        type: 'meal',
      });
      triggerPraiseForMeal({
        title: coffeeLog.title,
        calories: coffeeLog.calories,
        pfc: coffeeLog.pfc,
        fatImpact: coffeeLog.fatImpact,
        skinImpact: coffeeLog.skinImpact,
      });
      return;
    }

    if (action === 'salad') {
      const saladLog: ActivityLog = {
        id: `cafe-salad-${Date.now()}`,
        dateGroup: '今日',
        time: getCurrentTimeHHMM(),
        title: 'カフェのチキンサラダプレート',
        emoji: '🥗',
        type: 'meal',
        calories: 430,
        pfc: { proteinG: 34, fatG: 14, carbsG: 38 },
        fatImpact: 11,
        muscleImpact: 11,
        skinImpact: 10,
        isSimulation: true,
      };
      const nextLogs = [saladLog, ...logs];
      const after1y = computeFuturePrediction(profile, nextLogs, '1y').predictedWeightKg;
      const diff = Number((after1y - before1y).toFixed(1));
      setHistoryStack((prev) => [...prev.slice(-14), logs]);
      setLogs(nextLogs);
      setActiveScenarioId('custom');
      setLastFeedback({
        title: 'チキンサラダプレート',
        deltaText: diff === 0 ? '1年後 ±0.0kg' : `1年後 ${diff > 0 ? '+' : ''}${diff.toFixed(1)}kg`,
        type: 'meal',
      });
      triggerPraiseForMeal({
        title: saladLog.title,
        calories: saladLog.calories,
        pfc: saladLog.pfc,
        fatImpact: saladLog.fatImpact,
        skinImpact: saladLog.skinImpact,
      });
      return;
    }

    // action === 'cake' confession
    const cakeLog: ActivityLog = {
      id: `cafe-cake-${Date.now()}`,
      dateGroup: '今日',
      time: getCurrentTimeHHMM(),
      title: 'カフェの苺ショートケーキ＆ラテ',
      emoji: '🍰',
      type: 'meal',
      calories: 510,
      pfc: { proteinG: 9, fatG: 26, carbsG: 61 },
      fatImpact: -14,
      muscleImpact: -2,
      skinImpact: -12,
      isSimulation: true,
    };
    const nextLogs = [cakeLog, ...logs];
    const after1y = computeFuturePrediction(profile, nextLogs, '1y').predictedWeightKg;
    const diff = Number((after1y - before1y).toFixed(1));
    setHistoryStack((prev) => [...prev.slice(-14), logs]);
    setLogs(nextLogs);
    setActiveScenarioId('custom');
    setLastFeedback({
      title: '苺ショートケーキ＆ラテ',
      deltaText: `1年後 ${diff >= 0 ? '+' : ''}${diff.toFixed(1)}kg`,
      type: 'meal',
    });
    const tease = createCakeConfessionReply(tfLabel, getCurrentTimeHHMM());
    setActivePraise(tease);
    setLatestPraise(tease);
  };

  const handleApplyPreset = (preset: QuickPreset) => {
    const before1y = prediction1y.predictedWeightKg;

    const newLog: ActivityLog = {
      id: `sim-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      dateGroup: '今日',
      time: getCurrentTimeHHMM(),
      title: preset.title,
      emoji: preset.emoji,
      type: preset.type,
      calories: preset.calories,
      pfc: preset.pfc,
      fatImpact: preset.fatImpact,
      muscleImpact: preset.muscleImpact,
      skinImpact: preset.skinImpact,
      isSimulation: true,
    };

    const nextLogs = [newLog, ...logs];
    const after1y = computeFuturePrediction(profile, nextLogs, '1y').predictedWeightKg;
    const diff = Number((after1y - before1y).toFixed(1));

    setHistoryStack((prev) => [...prev.slice(-14), logs]);
    setLogs(nextLogs);
    setActiveScenarioId('custom');
    setLastFeedback({
      title: preset.shortLabel,
      deltaText:
        diff === 0
          ? '1年後 ±0.0kg'
          : `1年後 ${diff > 0 ? '+' : ''}${diff.toFixed(1)}kg`,
      type: preset.type,
    });

    if (preset.type === 'meal') {
      triggerPraiseForMeal({
        title: preset.title,
        calories: preset.calories,
        pfc: preset.pfc,
        fatImpact: preset.fatImpact,
        skinImpact: preset.skinImpact,
      });
    }
  };

  const handleConfirmScannedMeal = (meal: ScannedMealPayload) => {
    const before1y = prediction1y.predictedWeightKg;

    const newLog: ActivityLog = {
      id: `scan-${Date.now()}`,
      dateGroup: '今日',
      time: getCurrentTimeHHMM(),
      title: meal.title,
      emoji: meal.emoji,
      type: 'meal',
      calories: meal.calories,
      pfc: meal.pfc,
      photoUrl: meal.photoUrl,
      fatImpact: meal.fatImpact,
      muscleImpact: meal.muscleImpact,
      skinImpact: meal.skinImpact,
      isSimulation: true,
    };

    const nextLogs = [newLog, ...logs];
    const after1y = computeFuturePrediction(profile, nextLogs, '1y').predictedWeightKg;
    const diff = Number((after1y - before1y).toFixed(1));

    setHistoryStack((prev) => [...prev.slice(-14), logs]);
    setLogs(nextLogs);
    setActiveScenarioId('custom');
    setLastFeedback({
      title: meal.title,
      deltaText:
        diff === 0
          ? '1年後 ±0.0kg'
          : `1年後 ${diff > 0 ? '+' : ''}${diff.toFixed(1)}kg`,
      type: 'meal',
    });

    triggerPraiseForMeal({
      title: meal.title,
      calories: meal.calories,
      pfc: meal.pfc,
      fatImpact: meal.fatImpact,
      skinImpact: meal.skinImpact,
    });
  };

  const handleAddCustomLog = (entry: {
    title: string;
    type: LogType;
    calories: number;
  }) => {
    const isMeal = entry.type === 'meal';
    const absKcal = Math.abs(entry.calories);

    const fatImpact = isMeal
      ? absKcal > 650
        ? -12
        : absKcal <= 550
          ? 7
          : -4
      : Math.min(18, Math.round(absKcal / 18));
    const muscleImpact = isMeal
      ? absKcal <= 550
        ? 5
        : -1
      : Math.min(16, Math.round(absKcal / 22));
    const skinImpact = isMeal
      ? absKcal > 700
        ? -9
        : 6
      : Math.min(12, Math.round(absKcal / 25));

    const newLog: ActivityLog = {
      id: `custom-${Date.now()}`,
      dateGroup: '今日',
      time: getCurrentTimeHHMM(),
      title: entry.title,
      emoji: isMeal ? '🍽️' : '🏃',
      type: entry.type,
      calories: entry.calories,
      fatImpact,
      muscleImpact,
      skinImpact,
      isSimulation: true,
    };

    setHistoryStack((prev) => [...prev.slice(-14), logs]);
    setLogs((prev) => [newLog, ...prev]);
    setActiveScenarioId('custom');

    if (isMeal) {
      triggerPraiseForMeal({
        title: entry.title,
        calories: entry.calories,
        fatImpact,
        skinImpact,
      });
    }
  };

  const handleDeleteLog = (id: string) => {
    setHistoryStack((prev) => [...prev.slice(-14), logs]);
    setLogs((prev) => prev.filter((item) => item.id !== id));
    setActiveScenarioId('custom');
  };

  const handleUndoLast = () => {
    if (historyStack.length === 0) return;
    const previous = historyStack[historyStack.length - 1];
    setHistoryStack((prev) => prev.slice(0, -1));
    setLogs(previous);
    setLastFeedback(null);
    setActivePraise(null);
  };

  const handleResetSimulation = () => {
    setHistoryStack((prev) => [...prev.slice(-14), logs]);
    setLogs(INITIAL_LOGS);
    setActiveScenarioId('baseline');
    setLastFeedback(null);
    setActivePraise(null);
    setLatestPraise(null);
  };

  const handleApplyScenario = (scenarioId: string) => {
    const scenario = DEMO_SCENARIOS.find((s) => s.id === scenarioId);
    if (!scenario) return;
    setHistoryStack((prev) => [...prev.slice(-14), logs]);
    setLogs(scenario.logs);
    setActiveScenarioId(scenario.id);
    setLastFeedback({
      title: scenario.label,
      deltaText: 'シナリオ適用',
      type: scenario.id === 'ideal' ? 'exercise' : 'meal',
    });

    if (scenario.id === 'ideal') {
      triggerPraiseForMeal({
        title: 'グリルチキン＆アボカドサラダボウル',
        calories: 470,
        pfc: { proteinG: 38, fatG: 18, carbsG: 34 },
        fatImpact: 12,
        skinImpact: 11,
      });
    } else {
      setActivePraise(null);
      setLatestPraise(null);
    }
  };

  const handleUpdateProfile = (patch: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  const handleSelectTab = (tab: NavTab) => {
    setActiveTab(tab);
    if (phoneScrollRef.current) {
      phoneScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const pageTitle =
    activeTab === 'home'
      ? '未来予測'
      : activeTab === 'timeline'
        ? '記録ログ'
        : 'マイページ';

  const navItems: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: 'ホーム', icon: ScanFace },
    { id: 'timeline', label: '記録ログ', icon: ClipboardList },
    { id: 'profile', label: 'マイページ', icon: UserRound },
  ];

  const tabContent = (
    <>
      {activeTab === 'home' && (
        <HomeVisualizerTab
          profile={profile}
          prediction={activePrediction}
          timeframe={timeframe}
          onChangeTimeframe={setTimeframe}
          customPhotoUrl={customPhotoUrl}
          onUploadPhoto={handleUploadPhoto}
          onResetPhoto={handleResetPhoto}
          onApplyPreset={handleApplyPreset}
          onOpenPhotoScanner={() => setIsPhotoScannerOpen(true)}
          onCheckCafeLocation={handleCheckCafeLocation}
          isLocatingCafe={isLocatingCafe}
          onUndoLast={handleUndoLast}
          onResetSimulation={handleResetSimulation}
          canUndo={historyStack.length > 0}
          lastFeedback={lastFeedback}
          latestPraise={latestPraise}
          onTogglePraiseLike={handleTogglePraiseLike}
        />
      )}

      {activeTab === 'timeline' && (
        <TimelineLogTab
          logs={logs}
          prediction={activePrediction}
          onOpenPhotoScanner={() => setIsPhotoScannerOpen(true)}
          onAddCustomLog={handleAddCustomLog}
          onDeleteLog={handleDeleteLog}
        />
      )}

      {activeTab === 'profile' && (
        <ProfileGoalTab
          profile={profile}
          prediction1y={prediction1y}
          customPhotoUrl={customPhotoUrl}
          activeScenarioId={activeScenarioId}
          onUpdateProfile={handleUpdateProfile}
          onUploadPhoto={handleUploadPhoto}
          onResetPhoto={handleResetPhoto}
          onApplyScenario={handleApplyScenario}
        />
      )}
    </>
  );

  return (
    <div className="min-h-dvh bg-[#F5F6F8] lg:bg-[#ECEEF2] text-[#111827]">
      {/* =================================================================== */}
      {/* MOBILE VIEWPORT (< lg): Full-bleed native-feel mobile app           */}
      {/* =================================================================== */}
      <div className="lg:hidden min-h-dvh flex flex-col bg-[#F5F6F8]">
        {/* Compact sticky top header (52px) */}
        <header className="sticky top-0 z-30 h-[52px] px-4 bg-[#F5F6F8]/90 backdrop-blur-md border-b border-slate-200/80 flex items-center justify-between gap-4">
          <span className="font-display text-base font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            MiraiBody
          </span>
          <span className="text-xs font-semibold text-slate-600 truncate">
            {pageTitle}
          </span>
          <span className="font-mono-num text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0">
            {activePrediction.timeframeLabel} {activePrediction.predictedWeightKg.toFixed(1)}kg
          </span>
        </header>

        {/* Scrollable page body */}
        <main className="flex-1 px-4 pt-4 pb-24 max-w-lg w-full mx-auto">
          {tabContent}
        </main>

        {/* Fixed Bottom Navigation (64px; combined sticky height 116px <= 15% cap) */}
        <nav
          aria-label="メインナビゲーション"
          className="fixed bottom-0 inset-x-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-2 pb-[env(safe-area-inset-bottom)]"
        >
          <div className="h-full max-w-lg mx-auto grid grid-cols-3 items-center">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors ${
                    isActive
                      ? 'text-slate-900 font-semibold'
                      : 'text-slate-400 hover:text-slate-600 font-medium'
                  }`}
                >
                  <Icon className={`w-[22px] h-[22px] ${isActive ? 'stroke-[2.3]' : 'stroke-[1.8]'}`} />
                  <span className="text-[11px] leading-none whitespace-nowrap">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Mobile Future-Self Praise Floating Card */}
        <FutureSelfPraiseBanner
          praise={activePraise}
          customPhotoUrl={customPhotoUrl}
          containedInPhone={false}
          onToggleLike={handleTogglePraiseLike}
          onDismiss={() => setActivePraise(null)}
        />

        {/* Mobile Cafe Location Check-In Prompt */}
        <CafeCheckinBanner
          checkin={cafeCheckin}
          timeframeLabel={activePrediction.timeframeLabel}
          customPhotoUrl={customPhotoUrl}
          containedInPhone={false}
          onReply={handleCafeReply}
          onDismiss={() => setCafeCheckin(null)}
        />

        {/* Mobile Meal Photo Scanner Sheet */}
        <MealPhotoScannerModal
          isOpen={isPhotoScannerOpen}
          containedInPhone={false}
          profile={profile}
          logs={logs}
          onClose={() => setIsPhotoScannerOpen(false)}
          onConfirmMeal={handleConfirmScannedMeal}
        />
      </div>

      {/* =================================================================== */}
      {/* DESKTOP VIEWPORT (>= lg): Phone Frame Presentation Studio / Wide    */}
      {/* =================================================================== */}
      <div className="hidden lg:block min-h-dvh">
        {/* Clean 3-Zone Top Bar */}
        <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
          <div className="max-w-6xl mx-auto px-8 h-16 flex items-center justify-between gap-8">
            <span className="font-display text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
              MiraiBody
            </span>

            <nav className="flex items-center gap-6 text-sm font-medium text-slate-600">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                      isActive
                        ? 'text-slate-900 font-semibold border-slate-900'
                        : 'border-transparent hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl shrink-0">
              <button
                type="button"
                onClick={() => setDesktopViewMode('phone')}
                className={`h-8 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  desktopViewMode === 'phone'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>スマホ枠</span>
              </button>
              <button
                type="button"
                onClick={() => setDesktopViewMode('wide')}
                className={`h-8 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  desktopViewMode === 'wide'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>ワイド表示</span>
              </button>
            </div>
          </div>
        </header>

        {desktopViewMode === 'phone' ? (
          <div className="max-w-6xl mx-auto px-8 py-8 grid grid-cols-[1fr_412px_1fr] items-start gap-8">
            {/* Left Presentation Column: App Concept & 1-Click Demo Scenarios */}
            <aside className="space-y-6 pt-4">
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-teal-700">
                  ヘルスケア未来予測シミュレーション
                </p>
                <h1 className="text-2xl font-bold text-slate-900 leading-snug text-balance">
                  今日のひと口が、1年後のリアルな姿を変える。
                </h1>
                <p className="text-sm text-slate-600 leading-relaxed">
                  食事や運動をタップして追加すると、中央のスマホ画面内のBefore / After比較写真と予測体重・肌ツヤスコアがリアルタイムに変化します。
                </p>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200/90 p-5 space-y-3">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    デモ用シナリオ切替
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    発表中に変化の振り幅をワンクリックで比較できます
                  </p>
                </div>
                <div className="space-y-2">
                  {DEMO_SCENARIOS.map((sc) => {
                    const active = activeScenarioId === sc.id;
                    return (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => {
                          handleApplyScenario(sc.id);
                          setActiveTab('home');
                        }}
                        className={`w-full px-3.5 py-2.5 rounded-2xl border text-left transition-colors ${
                          active
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-slate-50/50 hover:bg-white text-slate-900'
                        }`}
                      >
                        <div className="text-xs font-semibold">{sc.label}</div>
                        <div
                          className={`text-[11px] mt-0.5 ${
                            active ? 'text-slate-300' : 'text-slate-500'
                          }`}
                        >
                          {sc.description}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => setIsPhotoScannerOpen(true)}
                  className="w-full min-h-[48px] px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <Camera className="w-4 h-4 text-teal-300" />
                  <span>食事写真スキャン（PFC算出）を開く</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('home');
                    handleCheckCafeLocation();
                  }}
                  disabled={isLocatingCafe}
                  className="w-full min-h-[48px] px-4 rounded-2xl border border-amber-300 bg-amber-50 hover:bg-amber-100/80 text-amber-950 text-xs font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-70"
                >
                  {isLocatingCafe ? (
                    <Loader2 className="w-4 h-4 animate-spin text-amber-700" />
                  ) : (
                    <MapPin className="w-4 h-4 text-amber-700" />
                  )}
                  <span>
                    {isLocatingCafe
                      ? '現在地を取得中...'
                      : 'カフェ滞在（位置情報）を検知デモ'}
                  </span>
                </button>
              </div>
            </aside>

            {/* Center Column: Realistic Interactive Smartphone Frame */}
            <div className="flex justify-center">
              <div className="w-[412px] h-[824px] rounded-[48px] bg-[#14171F] p-[11px] shadow-[0_24px_70px_rgba(15,23,42,0.20)] ring-1 ring-slate-900/10 flex flex-col">
                <div className="relative flex-1 rounded-[38px] bg-[#F5F6F8] overflow-hidden flex flex-col">
                  {/* iOS-style minimal status bar + Dynamic Island */}
                  <div className="shrink-0 h-11 px-6 bg-[#F5F6F8] flex items-center justify-between text-[12px] font-semibold text-slate-900 select-none">
                    <span className="font-mono-num">9:41</span>
                    <div className="w-[96px] h-[24px] rounded-full bg-[#14171F]" aria-hidden="true" />
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-700 font-mono-num">
                      <span>5G</span>
                      <span>100%</span>
                    </div>
                  </div>

                  {/* In-phone compact app header */}
                  <div className="shrink-0 h-11 px-4 bg-[#F5F6F8]/95 border-b border-slate-200/75 flex items-center justify-between">
                    <span className="font-display text-[15px] font-extrabold tracking-tight text-slate-900">
                      MiraiBody
                    </span>
                    <span className="text-xs font-semibold text-slate-600">
                      {pageTitle}
                    </span>
                    <span className="font-mono-num text-xs font-semibold text-slate-700">
                      {activePrediction.timeframeLabel}
                    </span>
                  </div>

                  {/* Scrollable Phone Screen Body */}
                  <div
                    ref={phoneScrollRef}
                    className="flex-1 overflow-y-auto phone-scroll px-4 pt-3.5 pb-4"
                  >
                    {tabContent}
                  </div>

                  {/* Fixed Bottom Navigation inside Phone */}
                  <nav
                    aria-label="スマホ内ナビゲーション"
                    className="shrink-0 h-[68px] bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-2 pb-1.5 grid grid-cols-3 items-center"
                  >
                    {navItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectTab(item.id)}
                          aria-current={isActive ? 'page' : undefined}
                          className={`min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors ${
                            isActive
                              ? 'text-slate-900 font-semibold'
                              : 'text-slate-400 hover:text-slate-600 font-medium'
                          }`}
                        >
                          <Icon
                            className={`w-[21px] h-[21px] ${
                              isActive ? 'stroke-[2.3]' : 'stroke-[1.8]'
                            }`}
                          />
                          <span className="text-[11px] leading-none whitespace-nowrap">
                            {item.label}
                          </span>
                        </button>
                      );
                    })}
                  </nav>

                  {/* In-Phone Future-Self Praise Floating Card */}
                  <FutureSelfPraiseBanner
                    praise={activePraise}
                    customPhotoUrl={customPhotoUrl}
                    containedInPhone={true}
                    onToggleLike={handleTogglePraiseLike}
                    onDismiss={() => setActivePraise(null)}
                  />

                  {/* In-Phone Cafe Location Check-In Prompt */}
                  <CafeCheckinBanner
                    checkin={cafeCheckin}
                    timeframeLabel={activePrediction.timeframeLabel}
                    customPhotoUrl={customPhotoUrl}
                    containedInPhone={true}
                    onReply={handleCafeReply}
                    onDismiss={() => setCafeCheckin(null)}
                  />

                  {/* In-Phone Meal Photo Scanner Bottom Sheet */}
                  <MealPhotoScannerModal
                    isOpen={isPhotoScannerOpen}
                    containedInPhone={true}
                    profile={profile}
                    logs={logs}
                    onClose={() => setIsPhotoScannerOpen(false)}
                    onConfirmMeal={handleConfirmScannedMeal}
                  />
                </div>
              </div>
            </div>

            {/* Right Presentation Column: Live 3-Horizon Comparison Summary */}
            <aside className="space-y-5 pt-4">
              <div className="bg-white rounded-3xl border border-slate-200/90 p-5 space-y-4">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    3つの時間軸リアルタイム推移
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    クリックするとスマホ内の予測期間が切り替わります
                  </p>
                </div>

                <div className="divide-y divide-slate-100">
                  {[
                    { opt: TIMEFRAME_OPTIONS[0], pred: prediction3m },
                    { opt: TIMEFRAME_OPTIONS[1], pred: prediction1y },
                    { opt: TIMEFRAME_OPTIONS[2], pred: prediction3y },
                  ].map(({ opt, pred }) => {
                    const selected = timeframe === opt.value;
                    const tone =
                      pred.weightDeltaKg <= -1.0
                        ? 'text-teal-700'
                        : pred.weightDeltaKg >= 2.5
                          ? 'text-rose-700'
                          : 'text-slate-700';

                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setTimeframe(opt.value);
                          setActiveTab('home');
                        }}
                        className={`w-full py-3 flex items-center justify-between gap-2 text-left transition-colors rounded-xl px-2 -mx-2 ${
                          selected ? 'bg-slate-100/90' : 'hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <div className="text-xs font-bold text-slate-900">
                            {opt.label}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            体脂肪 {pred.predictedBodyFat.toFixed(1)}% · 肌ツヤ{' '}
                            {pred.predictedSkinScore}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-mono-num text-sm font-bold text-slate-900">
                            {pred.predictedWeightKg.toFixed(1)}kg
                          </div>
                          <div className={`font-mono-num text-xs font-semibold ${tone}`}>
                            {pred.weightDeltaKg > 0 ? '+' : ''}
                            {pred.weightDeltaKg.toFixed(1)}kg
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200/90 p-5 space-y-2.5 text-xs text-slate-600 leading-relaxed">
                <h3 className="text-sm font-bold text-slate-900">操作のポイント</h3>
                <p>
                  ・写真上の白いハンドルを左右にドラッグして現在と未来を比較できます。
                </p>
                <p>
                  ・「自分の写真で試す」から端末内の写真を選ぶと、その場で擬似変化プレビューを体験できます。
                </p>
                <p>
                  ・クイック記録のラーメンやランニングをタップするたびに、写真・体重・肌スコアが連動します。
                </p>
              </div>
            </aside>
          </div>
        ) : (
          /* Desktop Wide Responsive Mode */
          <main className="max-w-5xl mx-auto px-8 py-8">
            <div className="max-w-xl mx-auto">{tabContent}</div>
            <FutureSelfPraiseBanner
              praise={activePraise}
              customPhotoUrl={customPhotoUrl}
              containedInPhone={false}
              onToggleLike={handleTogglePraiseLike}
              onDismiss={() => setActivePraise(null)}
            />
            <CafeCheckinBanner
              checkin={cafeCheckin}
              timeframeLabel={activePrediction.timeframeLabel}
              customPhotoUrl={customPhotoUrl}
              containedInPhone={false}
              onReply={handleCafeReply}
              onDismiss={() => setCafeCheckin(null)}
            />
            <MealPhotoScannerModal
              isOpen={isPhotoScannerOpen}
              containedInPhone={false}
              profile={profile}
              logs={logs}
              onClose={() => setIsPhotoScannerOpen(false)}
              onConfirmMeal={handleConfirmScannedMeal}
            />
          </main>
        )}
      </div>
    </div>
  );
}

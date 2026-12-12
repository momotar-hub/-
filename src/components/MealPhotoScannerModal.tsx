import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Camera,
  Check,
  Image as ImageIcon,
  Pencil,
  RotateCcw,
  ScanLine,
  Sparkles,
  Video,
  X,
} from 'lucide-react';
import {
  computeFuturePrediction,
  deriveImpactsFromPfc,
  estimateMealFromPhotoUpload,
  MEAL_PHOTO_SAMPLES,
} from '../data/mockData';
import type {
  ActivityLog,
  MealPhotoSample,
  PfcMacros,
  ScannedMealPayload,
  UserProfile,
} from '../types/health';

interface MealPhotoScannerModalProps {
  isOpen: boolean;
  containedInPhone?: boolean;
  profile: UserProfile;
  logs: ActivityLog[];
  onClose: () => void;
  onConfirmMeal: (meal: ScannedMealPayload) => void;
}

type ScannerPhase = 'capture' | 'liveCamera' | 'analyzing' | 'result';

interface EditableMealDraft {
  title: string;
  emoji: string;
  photoUrl: string;
  calories: number;
  pfc: PfcMacros;
  detectedItems: string[];
  advice: string;
  fatImpact: number;
  muscleImpact: number;
  skinImpact: number;
}

export const MealPhotoScannerModal: React.FC<MealPhotoScannerModalProps> = ({
  isOpen,
  containedInPhone = false,
  profile,
  logs,
  onClose,
  onConfirmMeal,
}) => {
  const [phase, setPhase] = useState<ScannerPhase>('capture');
  const [draft, setDraft] = useState<EditableMealDraft | null>(null);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scanStepText, setScanStepText] = useState<string>('料理と食材を検出中...');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);
  const stepTimerRef = useRef<number | null>(null);
  const createdObjectUrlsRef = useRef<string[]>([]);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  const clearTimers = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (stepTimerRef.current !== null) {
      window.clearTimeout(stepTimerRef.current);
      stepTimerRef.current = null;
    }
  };

  useEffect(() => {
    if (!isOpen) {
      stopCameraStream();
      clearTimers();
      setPhase('capture');
      setDraft(null);
      setIsEditing(false);
      setCameraError(null);
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      stopCameraStream();
      clearTimers();
      createdObjectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  // Attach MediaStream once video element is mounted in liveCamera phase
  useEffect(() => {
    if (phase === 'liveCamera' && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {
        // Autoplay fallback ignored
      });
    }
  }, [phase]);

  const startAnalysis = (nextDraft: EditableMealDraft) => {
    stopCameraStream();
    clearTimers();
    setDraft(nextDraft);
    setIsEditing(false);
    setScanStepText('料理と食材を検出中...');
    setPhase('analyzing');

    stepTimerRef.current = window.setTimeout(() => {
      setScanStepText('推定カロリー・PFCバランスを算出中...');
    }, 450);

    timerRef.current = window.setTimeout(() => {
      setPhase('result');
    }, 950);
  };

  const handleSelectSample = (sample: MealPhotoSample) => {
    setCameraError(null);
    startAnalysis({
      title: sample.title,
      emoji: sample.emoji,
      photoUrl: sample.photoUrl,
      calories: sample.calories,
      pfc: { ...sample.pfc },
      detectedItems: [...sample.detectedItems],
      advice: sample.advice,
      fatImpact: sample.fatImpact,
      muscleImpact: sample.muscleImpact,
      skinImpact: sample.skinImpact,
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    createdObjectUrlsRef.current.push(objectUrl);
    const est = estimateMealFromPhotoUpload(file.name);
    setCameraError(null);
    startAnalysis({
      ...est,
      photoUrl: objectUrl,
    });
  };

  const handleOpenLiveCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('このブラウザではライブカメラを利用できません。「写真を選択 / 撮影」またはサンプル写真をお試しください。');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      setPhase('liveCamera');
    } catch {
      setCameraError('カメラへのアクセスが許可されませんでした。「写真を選択 / 撮影」または下のサンプル写真からデモできます。');
    }
  };

  const handleCaptureFromCamera = () => {
    const video = videoRef.current;
    if (!video) return;

    const canvas = document.createElement('canvas');
    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, width, height);
    }

    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    const est = estimateMealFromPhotoUpload('camera_capture.jpg');
    startAnalysis({
      ...est,
      photoUrl: dataUrl,
    });
  };

  const handleUpdateMacro = (key: keyof PfcMacros, rawValue: string) => {
    if (!draft) return;
    const num = Math.max(0, Math.min(250, Math.round(Number(rawValue) || 0)));
    const nextPfc: PfcMacros = { ...draft.pfc, [key]: num };
    const nextCalories = Math.max(
      10,
      nextPfc.proteinG * 4 + nextPfc.fatG * 9 + nextPfc.carbsG * 4
    );
    const impacts = deriveImpactsFromPfc(nextCalories, nextPfc);
    setDraft({
      ...draft,
      pfc: nextPfc,
      calories: nextCalories,
      ...impacts,
    });
  };

  const handleUpdateCaloriesDirectly = (rawValue: string) => {
    if (!draft) return;
    const nextCalories = Math.max(10, Math.min(3000, Math.round(Number(rawValue) || 0)));
    const impacts = deriveImpactsFromPfc(nextCalories, draft.pfc);
    setDraft({
      ...draft,
      calories: nextCalories,
      ...impacts,
    });
  };

  // Compute live 1-year impact preview if this meal is confirmed
  const impactPreview = useMemo(() => {
    if (!draft) return null;
    const before = computeFuturePrediction(profile, logs, '1y');
    const hypotheticalLog: ActivityLog = {
      id: 'preview-meal',
      dateGroup: '今日',
      time: '12:00',
      title: draft.title,
      emoji: draft.emoji,
      type: 'meal',
      calories: draft.calories,
      pfc: draft.pfc,
      fatImpact: draft.fatImpact,
      muscleImpact: draft.muscleImpact,
      skinImpact: draft.skinImpact,
    };
    const after = computeFuturePrediction(profile, [hypotheticalLog, ...logs], '1y');
    return {
      beforeWeight: before.predictedWeightKg,
      afterWeight: after.predictedWeightKg,
      weightDiff: Number((after.predictedWeightKg - before.predictedWeightKg).toFixed(1)),
      skinDiff: after.predictedSkinScore - before.predictedSkinScore,
    };
  }, [draft, profile, logs]);

  if (!isOpen) return null;

  // PFC calorie ratio math
  const pKcal = (draft?.pfc.proteinG ?? 0) * 4;
  const fKcal = (draft?.pfc.fatG ?? 0) * 9;
  const cKcal = (draft?.pfc.carbsG ?? 0) * 4;
  const totalMacroKcal = Math.max(1, pKcal + fKcal + cKcal);
  const pPct = Math.round((pKcal / totalMacroKcal) * 100);
  const fPct = Math.round((fKcal / totalMacroKcal) * 100);
  const cPct = Math.max(0, 100 - pPct - fPct);

  const wrapperPositionClass = containedInPhone
    ? 'absolute inset-0 z-50 flex flex-col justify-end bg-slate-950/55 backdrop-blur-[2px]'
    : 'fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/55 backdrop-blur-xs p-0 sm:p-4';

  const sheetSizeClass = containedInPhone
    ? 'w-full h-[92%] rounded-t-[28px] bg-[#F5F6F8] flex flex-col overflow-hidden shadow-2xl'
    : 'w-full max-w-md max-h-[92dvh] rounded-t-[28px] sm:rounded-[28px] bg-[#F5F6F8] flex flex-col overflow-hidden shadow-2xl';

  return (
    <div
      className={wrapperPositionClass}
      role="dialog"
      aria-modal="true"
      aria-label="食事写真スキャン・カロリーPFC算出"
    >
      <div className={sheetSizeClass}>
        {/* Hidden file input supporting native mobile camera capture */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          className="hidden"
          aria-label="食事写真を撮影または選択"
        />

        {/* Drag handle & Header */}
        <div className="shrink-0 bg-white border-b border-slate-200/80 px-4 pt-2.5 pb-3">
          <div className="w-10 h-1 rounded-full bg-slate-300 mx-auto mb-2.5" aria-hidden="true" />
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-bold text-slate-900">
                写真から食事をスキャン
              </h2>
              <p className="text-[11px] text-slate-500">
                撮影した料理からカロリーとPFCを自動算出
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              aria-label="閉じる"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Sheet Body */}
        <div className="flex-1 overflow-y-auto phone-scroll p-4 space-y-4">
          {/* PHASE 1: CAPTURE OPTIONS */}
          {phase === 'capture' && (
            <>
              {/* Camera Launch / Upload Drop Zone */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-5 space-y-4">
                <div className="aspect-[4/3] rounded-2xl bg-slate-900 relative overflow-hidden flex flex-col items-center justify-center text-center px-5">
                  {/* Subtle viewfinder corner framing */}
                  <div className="pointer-events-none absolute inset-4">
                    <div className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-white/60 rounded-tl-md" />
                    <div className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-white/60 rounded-tr-md" />
                    <div className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-white/60 rounded-bl-md" />
                    <div className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-white/60 rounded-br-md" />
                  </div>

                  <div className="w-12 h-12 rounded-2xl bg-white/10 text-white flex items-center justify-center mb-3">
                    <Camera className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-semibold text-white">
                    料理全体を枠内に収めて撮影
                  </p>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    スマホのカメラ撮影やアルバム内の食事写真から、カロリーとP・F・Cを算出します
                  </p>
                </div>

                {cameraError && (
                  <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5 leading-relaxed">
                    {cameraError}
                  </p>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleOpenLiveCamera}
                    className="min-h-[48px] px-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <Video className="w-4 h-4 shrink-0" />
                    <span>カメラを起動</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="min-h-[48px] px-3 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <ImageIcon className="w-4 h-4 shrink-0" />
                    <span>写真を選択 / 撮影</span>
                  </button>
                </div>
              </div>

              {/* Demo Sample Photos Section */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-4 space-y-3">
                <div>
                  <h3 className="text-xs font-bold text-slate-900">
                    サンプル写真で今すぐスキャンを試す
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    手元に料理がない場合でもワンタップで解析デモができます
                  </p>
                </div>

                <div className="space-y-2.5">
                  {MEAL_PHOTO_SAMPLES.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => handleSelectSample(sample)}
                      className="w-full p-2.5 rounded-2xl border border-slate-200/90 bg-slate-50/50 hover:bg-white hover:border-slate-900/35 active:scale-[0.99] transition-all flex items-center gap-3 text-left"
                    >
                      <img
                        src={sample.photoUrl}
                        alt={sample.title}
                        referrerPolicy="no-referrer"
                        className="w-16 h-14 rounded-xl object-cover shrink-0 bg-slate-200"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {sample.shortLabel}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500 font-mono-num">
                          {sample.calories}kcal · P {sample.pfc.proteinG}g · F {sample.pfc.fatG}g · C {sample.pfc.carbsG}g
                        </div>
                      </div>
                      <ScanLine className="w-4 h-4 text-slate-400 shrink-0 mr-1" />
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* PHASE 2: LIVE CAMERA VIEWFINDER */}
          {phase === 'liveCamera' && (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-4 space-y-4">
              <div className="aspect-[4/3] rounded-2xl bg-slate-950 relative overflow-hidden">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                {/* Framing guides */}
                <div className="pointer-events-none absolute inset-4">
                  <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-white/80 rounded-tl-md" />
                  <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-white/80 rounded-tr-md" />
                  <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-white/80 rounded-bl-md" />
                  <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-white/80 rounded-br-md" />
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    stopCameraStream();
                    setPhase('capture');
                  }}
                  className="min-h-[48px] px-4 rounded-2xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
                >
                  戻る
                </button>
                <button
                  type="button"
                  onClick={handleCaptureFromCamera}
                  className="flex-1 min-h-[48px] rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <Camera className="w-4 h-4" />
                  <span>シャッターを切って解析</span>
                </button>
              </div>
            </div>
          )}

          {/* PHASE 3: ANALYZING SCANNER OVERLAY */}
          {phase === 'analyzing' && draft && (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-4 space-y-4">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden relative bg-slate-900">
                <img
                  src={draft.photoUrl}
                  alt="解析中の食事写真"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-80"
                />
                {/* Animated scanning bar */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                  <div className="w-full h-16 bg-gradient-to-b from-teal-400/35 via-teal-300/15 to-transparent border-t-2 border-teal-300 animate-mirai-scan" />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent text-white">
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <ScanLine className="w-4 h-4 text-teal-300 shrink-0" />
                    <span>{scanStepText}</span>
                  </div>
                </div>
              </div>
              <p className="text-center text-xs text-slate-500">
                食材の種類・盛り付け量からエネルギーと三大栄養素を推定しています
              </p>
            </div>
          )}

          {/* PHASE 4: RESULT & PFC BREAKDOWN */}
          {phase === 'result' && draft && (
            <>
              {/* Photo + Title + Detected Ingredients */}
              <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden">
                <div className="aspect-[16/10] relative bg-slate-200">
                  <img
                    src={draft.photoUrl}
                    alt={draft.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-3.5 flex items-end justify-between gap-2 text-white">
                    <div className="min-w-0">
                      <span className="block text-[10px] text-white/80">画像解析結果</span>
                      <h3 className="text-sm font-bold leading-snug truncate">
                        {draft.title}
                      </h3>
                    </div>
                    <span className="font-mono-num text-lg font-bold shrink-0">
                      {draft.calories}
                      <span className="text-xs font-normal text-white/80 ml-0.5">kcal</span>
                    </span>
                  </div>
                </div>

                <div className="p-4 space-y-4">
                  {/* Detected ingredients as clean unboxed metadata */}
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      検出食材：{draft.detectedItems.join(' · ')}
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsEditing((v) => !v)}
                      className="min-h-[32px] px-2.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>{isEditing ? '完了' : '微調整'}</span>
                    </button>
                  </div>

                  {/* PFC 3-Column Numbers */}
                  <div className="grid grid-cols-3 divide-x divide-slate-200/80 border-y border-slate-100 py-3">
                    <div className="pr-2">
                      <div className="text-[11px] font-semibold text-teal-700">
                        P タンパク質
                      </div>
                      <div className="mt-0.5 font-mono-num text-lg font-bold text-slate-900">
                        {draft.pfc.proteinG}
                        <span className="text-xs font-normal text-slate-400 ml-0.5">g</span>
                      </div>
                      <span className="font-mono-num text-[11px] text-slate-500">
                        {pPct}% ({pKcal}kcal)
                      </span>
                    </div>

                    <div className="px-3">
                      <div className="text-[11px] font-semibold text-amber-700">
                        F 脂質
                      </div>
                      <div className="mt-0.5 font-mono-num text-lg font-bold text-slate-900">
                        {draft.pfc.fatG}
                        <span className="text-xs font-normal text-slate-400 ml-0.5">g</span>
                      </div>
                      <span className="font-mono-num text-[11px] text-slate-500">
                        {fPct}% ({fKcal}kcal)
                      </span>
                    </div>

                    <div className="pl-3">
                      <div className="text-[11px] font-semibold text-slate-700">
                        C 炭水化物
                      </div>
                      <div className="mt-0.5 font-mono-num text-lg font-bold text-slate-900">
                        {draft.pfc.carbsG}
                        <span className="text-xs font-normal text-slate-400 ml-0.5">g</span>
                      </div>
                      <span className="font-mono-num text-[11px] text-slate-500">
                        {cPct}% ({cKcal}kcal)
                      </span>
                    </div>
                  </div>

                  {/* PFC Composition Ratio Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>PFCエネルギー構成比</span>
                      <span className="font-mono-num">
                        P {pPct}% / F {fPct}% / C {cPct}%
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-slate-100">
                      <div
                        className="h-full bg-teal-600 transition-all duration-300"
                        style={{ width: `${pPct}%` }}
                      />
                      <div
                        className="h-full bg-amber-500 transition-all duration-300"
                        style={{ width: `${fPct}%` }}
                      />
                      <div
                        className="h-full bg-slate-700 transition-all duration-300"
                        style={{ width: `${cPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Optional Inline Edit Controls */}
                  {isEditing && (
                    <div className="pt-3 border-t border-slate-100 space-y-3">
                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          料理名
                        </label>
                        <input
                          type="text"
                          value={draft.title}
                          onChange={(e) =>
                            setDraft({ ...draft, title: e.target.value })
                          }
                          className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-900 focus:bg-white focus:border-slate-900 focus:outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-4 gap-2">
                        <div>
                          <label className="block text-[10px] font-medium text-slate-600 mb-1">
                            kcal
                          </label>
                          <input
                            type="number"
                            min={10}
                            max={3000}
                            value={draft.calories}
                            onChange={(e) => handleUpdateCaloriesDirectly(e.target.value)}
                            className="w-full h-10 px-2 rounded-xl border border-slate-200 bg-slate-50 font-mono-num text-xs text-slate-900 focus:bg-white focus:border-slate-900 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-medium text-teal-700 mb-1">
                            P (g)
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={250}
                            value={draft.pfc.proteinG}
                            onChange={(e) => handleUpdateMacro('proteinG', e.target.value)}
                            className="w-full h-10 px-2 rounded-xl border border-slate-200 bg-slate-50 font-mono-num text-xs text-slate-900 focus:bg-white focus:border-slate-900 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-medium text-amber-700 mb-1">
                            F (g)
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={250}
                            value={draft.pfc.fatG}
                            onChange={(e) => handleUpdateMacro('fatG', e.target.value)}
                            className="w-full h-10 px-2 rounded-xl border border-slate-200 bg-slate-50 font-mono-num text-xs text-slate-900 focus:bg-white focus:border-slate-900 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-medium text-slate-700 mb-1">
                            C (g)
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={250}
                            value={draft.pfc.carbsG}
                            onChange={(e) => handleUpdateMacro('carbsG', e.target.value)}
                            className="w-full h-10 px-2 rounded-xl border border-slate-200 bg-slate-50 font-mono-num text-xs text-slate-900 focus:bg-white focus:border-slate-900 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Nutrition Advice */}
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-3 flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-teal-700 mt-0.5 shrink-0" />
                    <p className="text-xs text-slate-700 leading-relaxed">{draft.advice}</p>
                  </div>
                </div>
              </div>

              {/* Real-Time Impact Preview on 1-Year Future Self */}
              {impactPreview && (
                <div className="bg-white rounded-2xl border border-slate-200/90 px-4 py-3.5 flex items-center justify-between gap-2">
                  <div>
                    <span className="block text-[11px] text-slate-500">
                      この食事を記録した場合の1年後予測
                    </span>
                    <div className="mt-0.5 flex items-center gap-1.5 font-mono-num text-sm font-bold text-slate-900">
                      <span className="text-slate-400 font-medium">
                        {impactPreview.beforeWeight.toFixed(1)}kg
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                      <span>{impactPreview.afterWeight.toFixed(1)}kg</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`block font-mono-num text-sm font-bold ${
                        impactPreview.weightDiff > 0.3
                          ? 'text-rose-700'
                          : impactPreview.weightDiff <= 0
                            ? 'text-teal-700'
                            : 'text-amber-700'
                      }`}
                    >
                      {impactPreview.weightDiff > 0 ? '+' : ''}
                      {impactPreview.weightDiff.toFixed(1)}kg
                    </span>
                    <span className="block font-mono-num text-[11px] text-slate-500">
                      肌ツヤ {impactPreview.skinDiff >= 0 ? `+${impactPreview.skinDiff}` : impactPreview.skinDiff}pt
                    </span>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Sticky Footer CTA in Result Phase */}
        {phase === 'result' && draft && (
          <div className="shrink-0 bg-white border-t border-slate-200/90 p-3.5 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setPhase('capture');
                setDraft(null);
              }}
              className="min-h-[48px] px-3.5 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>撮り直す</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onConfirmMeal({
                  title: draft.title.trim() || '撮影した食事',
                  emoji: draft.emoji,
                  photoUrl: draft.photoUrl,
                  calories: draft.calories,
                  pfc: draft.pfc,
                  fatImpact: draft.fatImpact,
                  muscleImpact: draft.muscleImpact,
                  skinImpact: draft.skinImpact,
                });
                onClose();
              }}
              className="flex-1 min-h-[48px] px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap"
            >
              <Check className="w-4 h-4 shrink-0" />
              <span>記録して未来予測に反映</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

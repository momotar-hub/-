export type Timeframe = '3m' | '1y' | '3y';

export type NavTab = 'home' | 'timeline' | 'profile';

export type LogType = 'meal' | 'exercise';

export type FocusTheme = 'slim' | 'muscle' | 'skin';

export interface PfcMacros {
  proteinG: number;
  fatG: number;
  carbsG: number;
}

export interface QuickPreset {
  id: string;
  title: string;
  shortLabel: string;
  emoji: string;
  type: LogType;
  calories: number; // positive for meals, negative for exercise
  pfc?: PfcMacros;
  fatImpact: number; // -20 to +20
  muscleImpact: number; // -10 to +20
  skinImpact: number; // -20 to +20
  detail: string;
}

export interface ActivityLog {
  id: string;
  dateGroup: '今日' | '昨日' | '2日前';
  time: string;
  title: string;
  emoji: string;
  type: LogType;
  calories: number; // positive for meals, negative for exercise
  pfc?: PfcMacros;
  photoUrl?: string;
  fatImpact: number;
  muscleImpact: number;
  skinImpact: number;
  isSimulation?: boolean;
}

export interface MealPhotoSample {
  id: string;
  title: string;
  shortLabel: string;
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

export interface ScannedMealPayload {
  title: string;
  emoji: string;
  photoUrl: string;
  calories: number;
  pfc: PfcMacros;
  fatImpact: number;
  muscleImpact: number;
  skinImpact: number;
}

export interface FuturePraiseMessage {
  id: string;
  senderLabel: string;
  mealTitle: string;
  message: string;
  highlightText: string;
  liked: boolean;
  timestamp: string;
  tone?: 'praise' | 'tease';
}

export interface CafeCheckinEvent {
  id: string;
  placeName: string;
  areaLabel: string;
  coordsLabel: string;
  detectedAt: string;
}

export interface UserProfile {
  name: string;
  age: number;
  heightCm: number;
  currentWeightKg: number;
  currentBodyFat: number;
  currentSkinScore: number;
  targetWeightKg: number;
  targetBodyFat: number;
  dailyCalorieTarget: number;
  focusTheme: FocusTheme;
}

export type RiskLevel = 'optimal' | 'balanced' | 'caution' | 'warning';

export interface VisualMorphEffect {
  fitBlend: number; // 0 to 1 opacity of fit portrait
  gainBlend: number; // 0 to 1 opacity of gain portrait
  contourScaleX: number; // subtle horizontal morphing for both default and uploaded photos
  contourScaleY: number;
  brightness: number;
  saturate: number;
  contrast: number;
  sepia: number;
  glowOpacity: number;
  fatigueOpacity: number;
  statusHeadline: string;
  statusDetail: string;
}

export interface FuturePrediction {
  timeframe: Timeframe;
  timeframeLabel: string;
  predictedWeightKg: number;
  weightDeltaKg: number;
  predictedBodyFat: number;
  bodyFatDelta: number;
  predictedSkinScore: number;
  skinDelta: number;
  todayIntakeKcal: number;
  todayBurnKcal: number;
  todayNetKcal: number;
  todayPfc: PfcMacros;
  dailySurplusKcal: number;
  scores: {
    fatControl: number; // 0 - 100 (higher = leaner/better control)
    muscleTone: number; // 0 - 100
    skinGlow: number; // 0 - 100
  };
  riskLevel: RiskLevel;
  riskLabel: string;
  aiMessage: string;
  aiSubAction: string;
  visual: VisualMorphEffect;
}

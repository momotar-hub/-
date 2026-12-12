import type {
  ActivityLog,
  FuturePraiseMessage,
  FuturePrediction,
  MealPhotoSample,
  PfcMacros,
  QuickPreset,
  RiskLevel,
  Timeframe,
  UserProfile,
} from '../types/health';

export const PORTRAIT_ASSETS = {
  current: '/src/assets/images/wedding_current_baseline_1797066609452.jpg',
  fit: '/src/assets/images/wedding_future_fit_1797066608843.jpg',
  gain: '/src/assets/images/wedding_future_gain_1797066609970.jpg',
} as const;

export const MEAL_PHOTO_SAMPLES: MealPhotoSample[] = [
  {
    id: 'sample-ramen',
    title: '特製家系豚骨醤油ラーメン',
    shortLabel: '家系ラーメン',
    emoji: '🍜',
    photoUrl: '/src/assets/images/meal_sample_ramen_1797066770209.jpg',
    calories: 950,
    pfc: { proteinG: 34, fatG: 46, carbsG: 98 },
    detectedItems: ['豚骨醤油スープ', '中太麺', 'チャーシュー3枚', '味玉', 'ほうれん草・海苔'],
    advice: '脂質と塩分が高めです。スープを半分残すと脂質約14g・塩分を大幅にカットできます。',
    fatImpact: -18,
    muscleImpact: -2,
    skinImpact: -14,
  },
  {
    id: 'sample-salad',
    title: 'グリルチキン＆アボカドサラダボウル',
    shortLabel: 'チキンサラダボウル',
    emoji: '🥗',
    photoUrl: '/src/assets/images/meal_sample_salad_bowl_1797066770145.jpg',
    calories: 470,
    pfc: { proteinG: 38, fatG: 18, carbsG: 34 },
    detectedItems: ['鶏むねグリル', 'アボカド', '半熟卵', 'ブロッコリー・彩り野菜', '豆腐味噌汁'],
    advice: '高タンパクかつ良質な脂質バランス。ドレスに向けた引き締めと肌ツヤ維持に最適です。',
    fatImpact: 12,
    muscleImpact: 13,
    skinImpact: 11,
  },
  {
    id: 'sample-salmon',
    title: '鮭の塩焼き＆雑穀米バランス定食',
    shortLabel: '鮭の塩焼き定食',
    emoji: '🐟',
    photoUrl: '/src/assets/images/meal_sample_salmon_set_1797066770725.jpg',
    calories: 610,
    pfc: { proteinG: 33, fatG: 16, carbsG: 79 },
    detectedItems: ['塩鮭', '雑穀ご飯', 'だし巻き卵', 'ひじき煮', '豆腐とわかめの味噌汁'],
    advice: '鮭のオメガ3脂肪酸と適度な糖質が好バランス。むくみを防ぎつつ代謝を保ちます。',
    fatImpact: 8,
    muscleImpact: 9,
    skinImpact: 10,
  },
];

export const TIMEFRAME_OPTIONS: { value: Timeframe; label: string; months: number }[] = [
  { value: '3m', label: '3ヶ月後', months: 3 },
  { value: '1y', label: '1年後', months: 12 },
  { value: '3y', label: '3年後', months: 36 },
];

export const DEFAULT_PROFILE: UserProfile = {
  name: '佐藤 美咲',
  age: 27,
  heightCm: 161,
  currentWeightKg: 54.2,
  currentBodyFat: 24.8,
  currentSkinScore: 76,
  targetWeightKg: 51.0,
  targetBodyFat: 21.5,
  dailyCalorieTarget: 1750,
  focusTheme: 'slim',
};

export const QUICK_PRESETS: QuickPreset[] = [
  {
    id: 'ramen',
    title: '家系ラーメン',
    shortLabel: '家系ラーメン',
    emoji: '🍜',
    type: 'meal',
    calories: 950,
    pfc: { proteinG: 34, fatG: 46, carbsG: 98 },
    fatImpact: -18,
    muscleImpact: -2,
    skinImpact: -14,
    detail: '脂質・塩分高め / むくみ注意',
  },
  {
    id: 'salad-chicken',
    title: 'サラダチキン定食',
    shortLabel: 'サラダチキン定食',
    emoji: '🥗',
    type: 'meal',
    calories: 480,
    pfc: { proteinG: 39, fatG: 11, carbsG: 54 },
    fatImpact: 10,
    muscleImpact: 11,
    skinImpact: 9,
    detail: '高タンパク・低脂質バランス',
  },
  {
    id: 'oolong-tea',
    title: 'ウーロン茶（ビール我慢）',
    shortLabel: 'ウーロン茶',
    emoji: '🍵',
    type: 'meal',
    calories: 0,
    pfc: { proteinG: 0, fatG: 0, carbsG: 0 },
    fatImpact: 9,
    muscleImpact: 1,
    skinImpact: 11,
    detail: 'ビールを我慢 / むくみ予防',
  },
  {
    id: 'sweets',
    title: '深夜のコンビニスイーツ',
    shortLabel: 'コンビニスイーツ',
    emoji: '🍰',
    type: 'meal',
    calories: 420,
    pfc: { proteinG: 6, fatG: 22, carbsG: 49 },
    fatImpact: -12,
    muscleImpact: -2,
    skinImpact: -11,
    detail: '糖質ピーク / 肌糖化リスク',
  },
  {
    id: 'running',
    title: 'ランニング 30分',
    shortLabel: 'ランニング30分',
    emoji: '🏃',
    type: 'exercise',
    calories: -280,
    fatImpact: 16,
    muscleImpact: 9,
    skinImpact: 12,
    detail: '有酸素燃焼・血行促進',
  },
  {
    id: 'strength',
    title: '筋トレ 20分',
    shortLabel: '筋トレ20分',
    emoji: '💪',
    type: 'exercise',
    calories: -150,
    fatImpact: 11,
    muscleImpact: 18,
    skinImpact: 7,
    detail: '基礎代謝・姿勢ライン向上',
  },
  {
    id: 'walking',
    title: '早歩きウォーキング 45分',
    shortLabel: 'ウォーキング45分',
    emoji: '🚶',
    type: 'exercise',
    calories: -210,
    fatImpact: 12,
    muscleImpact: 6,
    skinImpact: 10,
    detail: '脂肪燃焼・むくみ解消',
  },
  {
    id: 'stretch',
    title: '寝る前ストレッチ 15分',
    shortLabel: 'ストレッチ15分',
    emoji: '🧘',
    type: 'exercise',
    calories: -60,
    fatImpact: 5,
    muscleImpact: 6,
    skinImpact: 11,
    detail: '睡眠の質・翌朝のむくみケア',
  },
];

export const INITIAL_LOGS: ActivityLog[] = [
  {
    id: 'log-1',
    dateGroup: '今日',
    time: '08:15',
    title: 'オートミール＆ギリシャヨーグルト',
    emoji: '🥣',
    type: 'meal',
    calories: 390,
    pfc: { proteinG: 22, fatG: 9, carbsG: 54 },
    fatImpact: 6,
    muscleImpact: 6,
    skinImpact: 8,
  },
  {
    id: 'log-2',
    dateGroup: '今日',
    time: '12:40',
    title: 'カフェラテ＆明太クリームパスタ',
    emoji: '🍝',
    type: 'meal',
    calories: 860,
    pfc: { proteinG: 26, fatG: 34, carbsG: 108 },
    fatImpact: -8,
    muscleImpact: -1,
    skinImpact: -5,
  },
  {
    id: 'log-3',
    dateGroup: '今日',
    time: '15:30',
    title: 'アーモンドミルク＆ナッツ',
    emoji: '🥜',
    type: 'meal',
    calories: 240,
    pfc: { proteinG: 8, fatG: 18, carbsG: 12 },
    fatImpact: 2,
    muscleImpact: 2,
    skinImpact: 6,
  },
  {
    id: 'log-4',
    dateGroup: '今日',
    time: '18:20',
    title: '帰宅時ウォーキング 20分',
    emoji: '🚶',
    type: 'exercise',
    calories: -95,
    fatImpact: 5,
    muscleImpact: 3,
    skinImpact: 4,
  },
  {
    id: 'log-5',
    dateGroup: '昨日',
    time: '20:45',
    title: '鮭の塩焼き定食（雑穀米）',
    emoji: '🐟',
    type: 'meal',
    calories: 620,
    pfc: { proteinG: 34, fatG: 16, carbsG: 80 },
    fatImpact: 8,
    muscleImpact: 8,
    skinImpact: 10,
  },
  {
    id: 'log-6',
    dateGroup: '昨日',
    time: '19:10',
    title: 'ピラティス＆体幹トレーニング 30分',
    emoji: '🧘',
    type: 'exercise',
    calories: -160,
    fatImpact: 9,
    muscleImpact: 12,
    skinImpact: 8,
  },
  {
    id: 'log-7',
    dateGroup: '昨日',
    time: '12:30',
    title: '特製つけ麺（大盛り）',
    emoji: '🍜',
    type: 'meal',
    calories: 920,
    pfc: { proteinG: 31, fatG: 34, carbsG: 118 },
    fatImpact: -14,
    muscleImpact: -2,
    skinImpact: -10,
  },
  {
    id: 'log-8',
    dateGroup: '2日前',
    time: '22:15',
    title: 'フライドポテト＆ハイボール',
    emoji: '🍟',
    type: 'meal',
    calories: 680,
    pfc: { proteinG: 9, fatG: 31, carbsG: 68 },
    fatImpact: -13,
    muscleImpact: -3,
    skinImpact: -12,
  },
  {
    id: 'log-9',
    dateGroup: '2日前',
    time: '07:40',
    title: '朝ランニング 25分',
    emoji: '🏃',
    type: 'exercise',
    calories: -230,
    fatImpact: 14,
    muscleImpact: 8,
    skinImpact: 11,
  },
];

export const DEMO_SCENARIOS: {
  id: string;
  label: string;
  description: string;
  logs: ActivityLog[];
}[] = [
  {
    id: 'baseline',
    label: '標準（初期状態）',
    description: '少し食べ過ぎ気味のリアルな平日',
    logs: INITIAL_LOGS,
  },
  {
    id: 'overeating',
    label: '暴飲暴食モード',
    description: '家系ラーメン＋深夜スイーツで悪化',
    logs: [
      {
        id: 'sim-over-1',
        dateGroup: '今日',
        time: '22:40',
        title: '深夜のコンビニスイーツ',
        emoji: '🍰',
        type: 'meal',
        calories: 420,
        pfc: { proteinG: 6, fatG: 22, carbsG: 49 },
        fatImpact: -12,
        muscleImpact: -2,
        skinImpact: -11,
        isSimulation: true,
      },
      {
        id: 'sim-over-2',
        dateGroup: '今日',
        time: '20:15',
        title: '家系ラーメン',
        emoji: '🍜',
        type: 'meal',
        calories: 950,
        pfc: { proteinG: 34, fatG: 46, carbsG: 98 },
        photoUrl: '/src/assets/images/meal_sample_ramen_1797066770209.jpg',
        fatImpact: -18,
        muscleImpact: -2,
        skinImpact: -14,
        isSimulation: true,
      },
      ...INITIAL_LOGS,
    ],
  },
  {
    id: 'ideal',
    label: '理想の引き締め習慣',
    description: '高タンパク食＋ランニング＋筋トレ',
    logs: [
      {
        id: 'sim-fit-1',
        dateGroup: '今日',
        time: '20:10',
        title: '筋トレ 20分',
        emoji: '💪',
        type: 'exercise',
        calories: -150,
        fatImpact: 11,
        muscleImpact: 18,
        skinImpact: 7,
        isSimulation: true,
      },
      {
        id: 'sim-fit-2',
        dateGroup: '今日',
        time: '19:30',
        title: 'ランニング 30分',
        emoji: '🏃',
        type: 'exercise',
        calories: -280,
        fatImpact: 16,
        muscleImpact: 9,
        skinImpact: 12,
        isSimulation: true,
      },
      {
        id: 'sim-fit-3',
        dateGroup: '今日',
        time: '18:45',
        title: 'グリルチキン＆アボカドサラダボウル',
        emoji: '🥗',
        type: 'meal',
        calories: 470,
        pfc: { proteinG: 38, fatG: 18, carbsG: 34 },
        photoUrl: '/src/assets/images/meal_sample_salad_bowl_1797066770145.jpg',
        fatImpact: 12,
        muscleImpact: 13,
        skinImpact: 11,
        isSimulation: true,
      },
      ...INITIAL_LOGS.filter((l) => l.id !== 'log-2'),
    ],
  },
];

export function estimateMealFromPhotoUpload(fileName: string): Omit<MealPhotoSample, 'id' | 'photoUrl'> {
  const lower = fileName.toLowerCase();
  if (lower.includes('ramen') || lower.includes('ラーメン') || lower.includes('noodle')) {
    const sample = MEAL_PHOTO_SAMPLES[0];
    return {
      title: sample.title,
      shortLabel: sample.shortLabel,
      emoji: sample.emoji,
      calories: sample.calories,
      pfc: { ...sample.pfc },
      detectedItems: [...sample.detectedItems],
      advice: sample.advice,
      fatImpact: sample.fatImpact,
      muscleImpact: sample.muscleImpact,
      skinImpact: sample.skinImpact,
    };
  }
  if (lower.includes('salad') || lower.includes('サラダ') || lower.includes('chicken')) {
    const sample = MEAL_PHOTO_SAMPLES[1];
    return {
      title: sample.title,
      shortLabel: sample.shortLabel,
      emoji: sample.emoji,
      calories: sample.calories,
      pfc: { ...sample.pfc },
      detectedItems: [...sample.detectedItems],
      advice: sample.advice,
      fatImpact: sample.fatImpact,
      muscleImpact: sample.muscleImpact,
      skinImpact: sample.skinImpact,
    };
  }
  if (lower.includes('cake') || lower.includes('sweet') || lower.includes('dessert') || lower.includes('スイーツ')) {
    return {
      title: '苺ショートケーキ＆カフェラテ',
      shortLabel: 'ケーキ＆ラテ',
      emoji: '🍰',
      calories: 510,
      pfc: { proteinG: 9, fatG: 26, carbsG: 61 },
      detectedItems: ['生クリームショートケーキ', '苺', 'ミルクカフェラテ'],
      advice: '脂質と糖質が中心のため、食後の軽いウォーキングと組み合わせると血糖値上昇を緩やかにできます。',
      fatImpact: -13,
      muscleImpact: -2,
      skinImpact: -12,
    };
  }

  // Default realistic balanced plate estimation for arbitrary camera snapshots
  return {
    title: '撮影メニュー（彩りバランスプレート）',
    shortLabel: 'バランスプレート',
    emoji: '🍽️',
    calories: 560,
    pfc: { proteinG: 29, fatG: 17, carbsG: 71 },
    detectedItems: ['主菜（タンパク質源）', '副菜・温野菜', '主食（適量）'],
    advice: '全体のPFCバランスが良好です。必要に応じて下の編集ボタンから料理名やグラム数を微調整できます。',
    fatImpact: 6,
    muscleImpact: 7,
    skinImpact: 7,
  };
}

export function deriveImpactsFromPfc(calories: number, pfc: PfcMacros): {
  fatImpact: number;
  muscleImpact: number;
  skinImpact: number;
} {
  const proteinRatio = (pfc.proteinG * 4) / Math.max(1, calories);
  const fatRatio = (pfc.fatG * 9) / Math.max(1, calories);

  let fatImpact = 0;
  if (calories >= 800 || fatRatio > 0.4) {
    fatImpact = -16;
  } else if (calories >= 650 || fatRatio > 0.34) {
    fatImpact = -8;
  } else if (calories <= 520 && proteinRatio >= 0.24) {
    fatImpact = 11;
  } else {
    fatImpact = 5;
  }

  const muscleImpact =
    pfc.proteinG >= 30 ? 12 : pfc.proteinG >= 20 ? 6 : pfc.proteinG < 10 ? -2 : 2;

  let skinImpact = 0;
  if (fatRatio > 0.4 || calories >= 850) {
    skinImpact = -12;
  } else if (pfc.proteinG >= 25 && fatRatio <= 0.32) {
    skinImpact = 9;
  } else {
    skinImpact = 3;
  }

  return { fatImpact, muscleImpact, skinImpact };
}

export function createFutureSelfPraise(
  meal: {
    title: string;
    calories: number;
    pfc?: PfcMacros;
    fatImpact: number;
    skinImpact: number;
  },
  timeframeLabel: string,
  timeStr: string
): FuturePraiseMessage | null {
  const proteinG = meal.pfc?.proteinG ?? 0;
  const isGoodMeal =
    meal.fatImpact >= 4 || (proteinG >= 24 && meal.calories <= 660);

  if (!isGoodMeal) return null;

  const lower = meal.title.toLowerCase();
  let message = '';
  let highlightText = '';

  if (
    lower.includes('ウーロン茶') ||
    lower.includes('烏龍茶') ||
    lower.includes('お茶') ||
    lower.includes('緑茶') ||
    lower.includes('炭酸水')
  ) {
    const drinkName = lower.includes('緑茶')
      ? '緑茶'
      : lower.includes('炭酸水')
        ? '炭酸水'
        : 'ウーロン茶';
    message = `今日はビールじゃなくて、${drinkName}にしたんだね、えらい！その一杯の我慢のおかげで、${timeframeLabel}のドレス姿のフェイスラインがすっきりしてるよ。`;
    highlightText = 'アルコール回避 · むくみ予防＆肌ツヤプラス';
  } else if (
    lower.includes('ブラックコーヒー') ||
    lower.includes('無糖') ||
    lower.includes('アメリカーノ')
  ) {
    message = `よかった〜！カフェでケーキを我慢して、ブラックコーヒーだけにしたんだね、えらい！その自制心のおかげで${timeframeLabel}のドレス姿がさらに綺麗だよ。`;
    highlightText = 'スイーツ回避 · 糖質＆むくみブロック';
  } else if (
    lower.includes('サラダ') ||
    lower.includes('チキン') ||
    lower.includes('アボカド')
  ) {
    message = `今日はこってり系じゃなくて、${meal.title}にしたんだね、えらい！ちゃんとタンパク質も摂れてて、${timeframeLabel}の二の腕とデコルテがすごく綺麗になってるよ。`;
    highlightText =
      proteinG > 0
        ? `タンパク質 ${proteinG}g · 引き締め＆美肌プラス`
        : '高タンパク・低脂質 · 引き締めプラス';
  } else if (lower.includes('鮭') || lower.includes('魚') || lower.includes('定食')) {
    message = `今日は揚げ物じゃなくて、${meal.title}にしたんだね、えらい！おかげで${timeframeLabel}の肌ツヤまで明るくなったよ、今日の自分ナイス！`;
    highlightText =
      proteinG > 0
        ? `タンパク質 ${proteinG}g · 肌ツヤ・代謝プラス`
        : '栄養バランス良好 · 肌ツヤプラス';
  } else if (proteinG >= 25) {
    message = `今日はジャンクフードじゃなくて、${meal.title}を選んだんだね、えらい！その小さな積み重ねが${timeframeLabel}の私をちゃんと変えてくれてるよ。`;
    highlightText = `タンパク質 ${proteinG}g · ${meal.calories}kcal`;
  } else {
    message = `今日は食べ過ぎないで、${meal.title}にしたんだね、えらい！無理せずこういう選択ができるの、本当にすごいよ。`;
    highlightText = `${meal.calories}kcal · コンディション向上`;
  }

  return {
    id: `praise-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    senderLabel: `${timeframeLabel}の私より`,
    mealTitle: meal.title,
    message,
    highlightText,
    liked: false,
    timestamp: timeStr,
    tone: 'praise',
  };
}

export function createCakeConfessionReply(
  timeframeLabel: string,
  timeStr: string
): FuturePraiseMessage {
  return {
    id: `tease-${Date.now()}`,
    senderLabel: `${timeframeLabel}の私より`,
    mealTitle: 'カフェの苺ショートケーキ＆ラテ',
    message: `あっ、やっぱりケーキ食べちゃったんだね…！でも隠さず正直に記録してえらいよ。帰りにひと駅歩けば${timeframeLabel}のドレス姿もちゃんと取り戻せるからね！`,
    highlightText: '+510kcal · 帰宅ウォーキングでリカバリー推奨',
    liked: false,
    timestamp: timeStr,
    tone: 'tease',
  };
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

/**
 * Deterministically computes the future-self projection from profile + today's logs + timeframe.
 * Engineered so one-tap preset actions produce responsive, plausible, demo-worthy changes.
 */
export function computeFuturePrediction(
  profile: UserProfile,
  logs: ActivityLog[],
  timeframe: Timeframe
): FuturePrediction {
  const todayLogs = logs.filter((l) => l.dateGroup === '今日');
  const todayMeals = todayLogs.filter((l) => l.type === 'meal');
  const todayIntakeKcal = todayMeals.reduce((sum, l) => sum + Math.max(0, l.calories), 0);
  const todayBurnKcal = todayLogs
    .filter((l) => l.type === 'exercise')
    .reduce((sum, l) => sum + Math.abs(l.calories), 0);

  const todayPfc: PfcMacros = todayMeals.reduce(
    (acc, meal) => ({
      proteinG: acc.proteinG + (meal.pfc?.proteinG ?? Math.round((meal.calories * 0.18) / 4)),
      fatG: acc.fatG + (meal.pfc?.fatG ?? Math.round((meal.calories * 0.28) / 9)),
      carbsG: acc.carbsG + (meal.pfc?.carbsG ?? Math.round((meal.calories * 0.54) / 4)),
    }),
    { proteinG: 0, fatG: 0, carbsG: 0 }
  );

  const todayNetKcal = todayIntakeKcal - todayBurnKcal;

  // Baseline daily surplus/deficit relative to daily target
  const projectedDailyNet = todayNetKcal + 420;
  const dailySurplusKcal = projectedDailyNet - profile.dailyCalorieTarget;

  // Timeframe multipliers (non-linear biological adaptation curve)
  const tfMeta = TIMEFRAME_OPTIONS.find((t) => t.value === timeframe) ?? TIMEFRAME_OPTIONS[1];
  const weightMultiplier = timeframe === '3m' ? 0.34 : timeframe === '1y' ? 1.0 : 1.95;
  const scoreMultiplier = timeframe === '3m' ? 0.55 : timeframe === '1y' ? 1.0 : 1.35;

  // Caloric impact -> kg delta (1 year @ +500kcal/day ≈ +5.5kg after metabolic adaptation)
  const rawWeightDelta1y = (dailySurplusKcal / 100) * 0.92;
  const weightDeltaKg = round1(clamp(rawWeightDelta1y * weightMultiplier, -11.5, 14.5));
  const predictedWeightKg = round1(clamp(profile.currentWeightKg + weightDeltaKg, 39.0, 125.0));

  // Aggregate qualitative habit scores from today's logs
  const fatImpactSum = todayLogs.reduce((acc, l) => acc + l.fatImpact, 0);
  const muscleImpactSum = todayLogs.reduce((acc, l) => acc + l.muscleImpact, 0);
  const skinImpactSum = todayLogs.reduce((acc, l) => acc + l.skinImpact, 0);

  // Body fat % shifts with weight delta + muscle stimulus
  const rawBodyFatDelta =
    weightDeltaKg * 0.62 - muscleImpactSum * 0.045 * weightMultiplier;
  const bodyFatDelta = round1(clamp(rawBodyFatDelta, -7.5, 11.0));
  const predictedBodyFat = round1(clamp(profile.currentBodyFat + bodyFatDelta, 12.0, 44.0));

  // Health scores (0-100)
  const fatControl = Math.round(
    clamp(68 - weightDeltaKg * 5.2 + fatImpactSum * 0.55 * scoreMultiplier, 12, 98)
  );
  const muscleTone = Math.round(
    clamp(62 + muscleImpactSum * 1.15 * scoreMultiplier - Math.max(0, weightDeltaKg) * 1.6, 18, 98)
  );
  const skinGlow = Math.round(
    clamp(
      profile.currentSkinScore +
        skinImpactSum * 0.85 * scoreMultiplier -
        Math.max(0, dailySurplusKcal / 110) * scoreMultiplier,
      24,
      98
    )
  );

  const skinDelta = skinGlow - profile.currentSkinScore;

  // Determine risk classification (always paired with explicit text + icon)
  let riskLevel: RiskLevel;
  let riskLabel: string;
  if (weightDeltaKg <= -1.2 && skinGlow >= 74) {
    riskLevel = 'optimal';
    riskLabel = '理想的な引き締め軌道';
  } else if (weightDeltaKg <= 1.0 && skinGlow >= 65) {
    riskLevel = 'balanced';
    riskLabel = '安定・現状維持ペース';
  } else if (weightDeltaKg <= 3.8) {
    riskLevel = 'caution';
    riskLabel = 'ゆるやかな増加サイン';
  } else {
    riskLevel = 'warning';
    riskLabel = '体型・肌コンディション警告';
  }

  // Visual morph intensity: normalized -1 (super fit) to +1 (heavy/fatigued)
  const morphIndex = clamp((weightDeltaKg / 6.2) * 0.78 - (skinDelta / 40) * 0.22, -1, 1);

  const fitBlend = morphIndex < 0 ? clamp(Math.abs(morphIndex) * 1.15, 0, 1) : 0;
  const gainBlend = morphIndex > 0 ? clamp(morphIndex * 1.15, 0, 1) : 0;

  // Subtle realistic contour & tone adjustments that also animate custom uploaded photos
  const contourScaleX = round1((1 + morphIndex * 0.055) * 100) / 100;
  const contourScaleY = round1((1 - morphIndex * 0.015) * 100) / 100;
  const brightness = Number((1 - morphIndex * 0.055).toFixed(3));
  const saturate = Number((1 - morphIndex * 0.14).toFixed(3));
  const contrast = Number((1 - morphIndex * 0.04).toFixed(3));
  const sepia = Number((morphIndex > 0 ? morphIndex * 0.08 : 0).toFixed(3));
  const glowOpacity = morphIndex < -0.1 ? Number((Math.abs(morphIndex) * 0.35).toFixed(2)) : 0;
  const fatigueOpacity = morphIndex > 0.15 ? Number((morphIndex * 0.32).toFixed(2)) : 0;

  let statusHeadline = '現状に近いバランスを維持';
  let statusDetail = '輪郭・肌トーンともに大きな変化なし';
  if (morphIndex <= -0.45) {
    statusHeadline = 'フェイスライン引き締め・透明感アップ';
    statusDetail = `輪郭シャープ化 · 肌ツヤ +${Math.max(1, skinDelta)}pt`;
  } else if (morphIndex < -0.12) {
    statusHeadline = 'すっきりとした健康的な印象へ';
    statusDetail = `体脂肪 ${bodyFatDelta > 0 ? '+' : ''}${bodyFatDelta}% · 血色感改善`;
  } else if (morphIndex >= 0.48) {
    statusHeadline = 'フェイスライン丸み・くすみ進行';
    statusDetail = `むくみ・脂肪蓄積傾向 · 肌ツヤ ${skinDelta}pt`;
  } else if (morphIndex > 0.14) {
    statusHeadline = 'わずかなむくみ・疲れが出やすい兆候';
    statusDetail = `体脂肪 +${Math.max(0.2, bodyFatDelta).toFixed(1)}% · 塩分/脂質やや過多`;
  }

  // Contextual Japanese AI-style coach message reacting to latest log + timeframe
  const latestSim = todayLogs[0];
  let aiMessage = '';
  let aiSubAction = '';

  if (riskLevel === 'warning') {
    if (latestSim && latestSim.calories >= 700) {
      aiMessage = `${latestSim.title}のペースが続くと、${tfMeta.label}には体重が+${weightDeltaKg.toFixed(1)}kg増加し、フェイスラインや二の腕のむくみ・くすみが定着しやすくなります。`;
      aiSubAction = '今夜20分の筋トレか、明日の昼をサラダチキン定食に置き換えると増加幅を約40%抑えられます。';
    } else {
      aiMessage = `摂取カロリーが目標を${Math.round(dailySurplusKcal)}kcal上回る傾向です。${tfMeta.label}には体脂肪率が${predictedBodyFat.toFixed(1)}%まで上昇する予測です。`;
      aiSubAction = 'まずは30分の有酸素運動を追加して、1年後の予測ラインを引き戻してみましょう。';
    }
  } else if (riskLevel === 'caution') {
    aiMessage = `一見わずかなカロリー超過ですが、積み重なると${tfMeta.label}には+${weightDeltaKg.toFixed(1)}kgの差となって輪郭やデコルテに表れます。`;
    aiSubAction = '週2回のウォーキングまたは夜の糖質控えめで、十分に現状維持ラインへ戻せます。';
  } else if (riskLevel === 'optimal') {
    aiMessage = `素晴らしいバランスです。この食事と運動を続けると${tfMeta.label}には${predictedWeightKg.toFixed(1)}kgへ引き締まり、肌ツヤも+${Math.max(1, skinDelta)}pt向上が見込めます。`;
    aiSubAction =
      predictedWeightKg <= profile.targetWeightKg
        ? `目標体重（${profile.targetWeightKg.toFixed(1)}kg）の達成圏内です。無理のない継続を優先しましょう。`
        : `目標体重（${profile.targetWeightKg.toFixed(1)}kg）まであと${(predictedWeightKg - profile.targetWeightKg).toFixed(1)}kgの好ペースです。`;
  } else {
    aiMessage = `現在の習慣は比較的安定しています。${tfMeta.label}の体重変動は${weightDeltaKg >= 0 ? '+' : ''}${weightDeltaKg.toFixed(1)}kgと緩やかな推移です。`;
    aiSubAction = '筋トレ20分をプラスすると、筋肉量スコアとドレス映えする引き締め効果がさらに高まります。';
  }

  return {
    timeframe,
    timeframeLabel: tfMeta.label,
    predictedWeightKg,
    weightDeltaKg,
    predictedBodyFat,
    bodyFatDelta,
    predictedSkinScore: skinGlow,
    skinDelta,
    todayIntakeKcal,
    todayBurnKcal,
    todayNetKcal,
    todayPfc,
    dailySurplusKcal,
    scores: {
      fatControl,
      muscleTone,
      skinGlow,
    },
    riskLevel,
    riskLabel,
    aiMessage,
    aiSubAction,
    visual: {
      fitBlend,
      gainBlend,
      contourScaleX,
      contourScaleY,
      brightness,
      saturate,
      contrast,
      sepia,
      glowOpacity,
      fatigueOpacity,
      statusHeadline,
      statusDetail,
    },
  };
}

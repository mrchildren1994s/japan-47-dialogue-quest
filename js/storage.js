/**
 * Persistence layer (localStorage) for progress, settings, and custom datasets.
 */

const KEYS = {
  PROGRESS: 'jp47_progress_v1',
  SETTINGS: 'jp47_settings_v1',
  CUSTOM_DATA: 'jp47_custom_dataset_v1',
};

const DEFAULT_PROGRESS = {
  maxUnlocked: 1,
  cleared: {}, // { [levelId]: { bestScore: number, stars: number, mode: string, updatedAt: number } }
  snacks: {
    inventory: {}, // { [treatId]: count }
    totalEarned: 0,
    totalFed: 0,
  },
};

const DEFAULT_SETTINGS = {
  difficultyOverride: 'auto', // 'auto' | profileKey
  autoSpeak: true,
  sfx: true,
  speechRate: 0.95,
  freeExplore: false,
  catId: 'orange_tabby',
  catName: '',
  catChosen: false,
};

export function loadProgress() {
  try {
    const raw = localStorage.getItem(KEYS.PROGRESS);
    if (!raw) return structuredClone(DEFAULT_PROGRESS);
    const parsed = JSON.parse(raw);
    return {
      maxUnlocked: Math.max(1, Math.min(47, Number(parsed.maxUnlocked) || 1)),
      cleared: parsed.cleared && typeof parsed.cleared === 'object' ? parsed.cleared : {},
      snacks: {
        inventory: parsed.snacks?.inventory && typeof parsed.snacks.inventory === 'object' ? parsed.snacks.inventory : {},
        totalEarned: Number(parsed.snacks?.totalEarned) || 0,
        totalFed: Number(parsed.snacks?.totalFed) || 0,
      },
    };
  } catch {
    return structuredClone(DEFAULT_PROGRESS);
  }
}

export function saveProgress(progress) {
  localStorage.setItem(KEYS.PROGRESS, JSON.stringify(progress));
}

export function resetProgress() {
  const fresh = structuredClone(DEFAULT_PROGRESS);
  saveProgress(fresh);
  return fresh;
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings) {
  localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
}

export function loadCustomDataset() {
  try {
    const raw = localStorage.getItem(KEYS.CUSTOM_DATA);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const err = validateDataset(parsed);
    return err ? null : parsed;
  } catch {
    return null;
  }
}

export function saveCustomDataset(dataset) {
  localStorage.setItem(KEYS.CUSTOM_DATA, JSON.stringify(dataset));
}

export function clearCustomDataset() {
  localStorage.removeItem(KEYS.CUSTOM_DATA);
}

/**
 * Validates that a dataset matches the Japan 47-City Dialogue Quest JSON schema.
 * Returns null if valid, or a Chinese error string if invalid.
 */
export function validateDataset(data) {
  if (!data || typeof data !== 'object') return 'JSON 必須是物件格式。';
  if (!data.difficultyProfiles || typeof data.difficultyProfiles !== 'object') {
    return '缺少 "difficultyProfiles" 難度設定欄位。';
  }
  if (!data.levels || typeof data.levels !== 'object') {
    return '缺少 "levels" 關卡資料欄位。';
  }
  const levelKeys = Object.keys(data.levels);
  if (levelKeys.length === 0) return '"levels" 至少需包含 1 個關卡。';

  for (const key of levelKeys) {
    const lvl = data.levels[key];
    if (!lvl || !lvl.prefZh || !lvl.cityZh || !Array.isArray(lvl.turns) || lvl.turns.length === 0) {
      return `關卡 ${key} 格式不完整（需包含 prefZh、cityZh 與 turns）。`;
    }
    for (let i = 0; i < lvl.turns.length; i++) {
      const turn = lvl.turns[i];
      if (!Array.isArray(turn.npc) || turn.npc.length < 4) {
        return `關卡 ${key} 第 ${i + 1} 句的 npc 需為 4 欄陣列 [日文, 假名, 羅馬拼音, 中文]。`;
      }
      if (!Array.isArray(turn.options) || turn.options.length < 2) {
        return `關卡 ${key} 第 ${i + 1} 句至少需有 2 個選項。`;
      }
    }
  }
  return null;
}

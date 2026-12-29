/**
 * Main Application Controller
 * Japan 47-City Dialogue Quest
 */

import { JapanRealMap } from './japan-map.js';
import { DialogueGame, CATEGORY_META } from './game.js';
import { audio } from './audio.js';
import { CAT_BREEDS, getCatById, renderCatSvg } from './cats.js';
import { CAT_TREATS, getTreatById, getTreatForLevel, getCatRank } from './treats.js';
import {
  loadProgress,
  saveProgress,
  resetProgress,
  loadSettings,
  saveSettings,
  loadCustomDataset,
} from './storage.js';
import { DataManagerModal } from './editor.js';

const REGIONS = ['all', '北海道', '東北', '關東', '中部', '關西', '中國', '四國', '九州', '沖繩'];
const REGION_LABELS = { all: '全日本 47 城' };

const state = {
  dataset: null,
  progress: loadProgress(),
  settings: loadSettings(),
  activeTab: 'map', // 'map' | 'list' | 'phrasebook'
  activeRegion: 'all',
  activeCategory: 'all',
  activePhraseCat: 'all',
  selectedLevelId: null,
  lastResult: null,
};

let gameEngine = null;
let dataManager = null;
let japanMap = null;
let toastTimer = null;

// DOM refs
const els = {
  mapView: document.getElementById('mapView'),
  gameView: document.getElementById('gameView'),
  resultView: document.getElementById('resultView'),
  progressSummary: document.getElementById('progressSummary'),
  statUnlocked: document.getElementById('statUnlocked'),
  statCleared: document.getElementById('statCleared'),
  statStars: document.getElementById('statStars'),
  progressFill: document.getElementById('progressFill'),
  btnQuickNext: document.getElementById('btnQuickNext'),
  difficultySelect: document.getElementById('difficultySelect'),
  tabMap: document.getElementById('tabMap'),
  tabList: document.getElementById('tabList'),
  tabPhrasebook: document.getElementById('tabPhrasebook'),
  mapPanel: document.getElementById('mapPanel'),
  listPanel: document.getElementById('listPanel'),
  phrasebookPanel: document.getElementById('phrasebookPanel'),
  regionFilterBar: document.getElementById('regionFilterBar'),
  categoryFilterBar: document.getElementById('categoryFilterBar'),
  phraseCategoryBar: document.getElementById('phraseCategoryBar'),
  japanMapContainer: document.getElementById('japanMapContainer'),
  cityGrid: document.getElementById('cityGrid'),
  phraseList: document.getElementById('phraseList'),

  // City Modal
  cityModal: document.getElementById('cityModal'),
  btnCloseCityModal: document.getElementById('btnCloseCityModal'),
  modalBadges: document.getElementById('modalBadges'),
  modalCityName: document.getElementById('modalCityName'),
  modalReading: document.getElementById('modalReading'),
  modalDesc: document.getElementById('modalDesc'),
  modalDifficulty: document.getElementById('modalDifficulty'),
  modalPassRule: document.getElementById('modalPassRule'),
  modalBestScore: document.getElementById('modalBestScore'),
  modalLockNotice: document.getElementById('modalLockNotice'),
  btnStartCity: document.getElementById('btnStartCity'),

  // Audio Modal
  audioModal: document.getElementById('audioModal'),
  btnAudioSettings: document.getElementById('btnAudioSettings'),
  btnCloseAudioModal: document.getElementById('btnCloseAudioModal'),
  audioIcon: document.getElementById('audioIcon'),
  toggleAutoSpeak: document.getElementById('toggleAutoSpeak'),
  toggleSfx: document.getElementById('toggleSfx'),
  speechRateSelect: document.getElementById('speechRateSelect'),
  btnTestVoice: document.getElementById('btnTestVoice'),

  // Result View
  resultStamp: document.getElementById('resultStamp'),
  stampPref: document.getElementById('stampPref'),
  stampCity: document.getElementById('stampCity'),
  resultTitle: document.getElementById('resultTitle'),
  resultSubtitle: document.getElementById('resultSubtitle'),
  resultStars: document.getElementById('resultStars'),
  resultScoreText: document.getElementById('resultScoreText'),
  resultPassText: document.getElementById('resultPassText'),
  resultModeText: document.getElementById('resultModeText'),
  unlockCallout: document.getElementById('unlockCallout'),
  btnResultNext: document.getElementById('btnResultNext'),
  btnResultRetry: document.getElementById('btnResultRetry'),
  btnResultMap: document.getElementById('btnResultMap'),
  resultReviewList: document.getElementById('resultReviewList'),

  toast: document.getElementById('toast'),

  // Cat & Snacks UI
  btnOpenCatPicker: document.getElementById('btnOpenCatPicker'),
  topCatAvatar: document.getElementById('topCatAvatar'),
  topCatName: document.getElementById('topCatName'),
  btnOpenSnackBag: document.getElementById('btnOpenSnackBag'),
  statSnacks: document.getElementById('statSnacks'),
  catModal: document.getElementById('catModal'),
  btnCloseCatModal: document.getElementById('btnCloseCatModal'),
  modalSnackTotal: document.getElementById('modalSnackTotal'),
  pickerPreviewAvatar: document.getElementById('pickerPreviewAvatar'),
  pickerCatRank: document.getElementById('pickerCatRank'),
  pickerCatBreedTitle: document.getElementById('pickerCatBreedTitle'),
  pickerCatTagline: document.getElementById('pickerCatTagline'),
  inputCatNickname: document.getElementById('inputCatNickname'),
  catBreedGrid: document.getElementById('catBreedGrid'),
  btnConfirmCat: document.getElementById('btnConfirmCat'),
  feedingStage: document.getElementById('feedingStage'),
  feedingHearts: document.getElementById('feedingHearts'),
  feedingSpeech: document.getElementById('feedingSpeech'),
  feedingCatAvatar: document.getElementById('feedingCatAvatar'),
  feedingRankBadge: document.getElementById('feedingRankBadge'),
  snackEarnedCount: document.getElementById('snackEarnedCount'),
  snackFedCount: document.getElementById('snackFedCount'),
  snackInventoryGrid: document.getElementById('snackInventoryGrid'),
  snackRewardCard: document.getElementById('snackRewardCard'),
  rewardCatAvatar: document.getElementById('rewardCatAvatar'),
  rewardTag: document.getElementById('rewardTag'),
  rewardTreatTitle: document.getElementById('rewardTreatTitle'),
  rewardTreatSub: document.getElementById('rewardTreatSub'),
  btnQuickFeedReward: document.getElementById('btnQuickFeedReward'),
};

function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.add('hidden'), 2400);
}

async function fetchDefaultDataset() {
  const res = await fetch('./data/levels.json');
  if (!res.ok) throw new Error('無法載入 levels.json');
  return res.json();
}

function getEffectiveProfile(level) {
  const profiles = state.dataset.difficultyProfiles;
  const override = state.settings.difficultyOverride;
  if (override && override !== 'auto' && profiles[override]) {
    return { key: override, profile: profiles[override] };
  }
  const tierKey = level.tier && profiles[level.tier] ? level.tier : Object.keys(profiles)[0];
  return { key: tierKey, profile: profiles[tierKey] };
}

function getFrontierLevelId() {
  const maxU = Math.min(47, state.progress.maxUnlocked || 1);
  for (let i = 1; i <= maxU; i++) {
    if (!state.progress.cleared[i]) return i;
  }
  return maxU;
}

function switchView(viewName) {
  els.mapView.classList.toggle('hidden', viewName !== 'map');
  els.gameView.classList.toggle('hidden', viewName !== 'game');
  els.resultView.classList.toggle('hidden', viewName !== 'result');
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function renderDifficultySelect() {
  const profiles = state.dataset.difficultyProfiles;
  const current = state.settings.difficultyOverride || 'auto';

  let html = `<option value="auto">依關卡進階</option>`;
  for (const [key, p] of Object.entries(profiles)) {
    html += `<option value="${key}">${p.name}${p.timeLimitSec > 0 ? ` (${p.timeLimitSec}s)` : ''}</option>`;
  }
  els.difficultySelect.innerHTML = html;
  els.difficultySelect.value = current === 'auto' || profiles[current] ? current : 'auto';
}

function renderRegionPills() {
  els.regionFilterBar.innerHTML = REGIONS.map((r) => {
    const label = REGION_LABELS[r] || r;
    const active = state.activeRegion === r ? 'active' : '';
    return `<button class="pill-btn ${active}" data-region="${r}">${label}</button>`;
  }).join('');

  els.regionFilterBar.querySelectorAll('[data-region]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeRegion = btn.dataset.region;
      renderRegionPills();
      renderMapAndList();
    });
  });
}

function renderCategoryPills(container, activeVal, onSelect) {
  const cats = ['all', 'greetings', 'travel', 'customs', 'dining', 'help', 'medical'];
  container.innerHTML = cats
    .map((c) => {
      const label = c === 'all' ? '全部主題' : `${CATEGORY_META[c].icon} ${CATEGORY_META[c].label}`;
      return `<button class="pill-btn ${activeVal === c ? 'active' : ''}" data-cat="${c}">${label}</button>`;
    })
    .join('');

  container.querySelectorAll('[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => onSelect(btn.dataset.cat));
  });
}

function getTotalSnackCount() {
  const inv = state.progress.snacks?.inventory || {};
  return Object.values(inv).reduce((sum, n) => sum + (Number(n) || 0), 0);
}

function getDisplayCatName() {
  const cat = getCatById(state.settings.catId);
  return (state.settings.catName || '').trim() || cat.nameZh;
}

function updateStatsUI() {
  const clearedEntries = Object.values(state.progress.cleared || {});
  const clearedCount = clearedEntries.length;
  const unlockedCount = state.settings.freeExplore ? 47 : Math.min(47, state.progress.maxUnlocked || 1);
  const totalStars = clearedEntries.reduce((sum, item) => sum + (item.stars || 0), 0);
  const snackTotal = getTotalSnackCount();

  els.statUnlocked.textContent = String(unlockedCount);
  els.statCleared.textContent = String(clearedCount);
  els.statStars.textContent = String(totalStars);
  els.statSnacks.textContent = String(snackTotal);
  els.modalSnackTotal.textContent = String(snackTotal);
  els.progressSummary.textContent = '每關5句實戰對話・通關解鎖日本47都道府縣';

  // Topbar cat avatar
  els.topCatAvatar.innerHTML = renderCatSvg(state.settings.catId, { size: 26, mood: 'normal' });
  els.topCatName.textContent = getDisplayCatName();

  const pct = Math.max(2, Math.round((clearedCount / 47) * 100));
  els.progressFill.style.width = `${pct}%`;

  const frontierId = getFrontierLevelId();
  const nextLvl = state.dataset.levels[String(frontierId)];
  if (nextLvl) {
    els.btnQuickNext.innerHTML =
      clearedCount >= 47
        ? `<span>🎉 全制霸！重溫旅行</span><span class="arrow">→</span>`
        : `<span>挑戰 Lv.${nextLvl.id} ${nextLvl.cityZh}</span><span class="arrow">→</span>`;
  }
}

async function renderMapAndList() {
  if (!japanMap) {
    japanMap = new JapanRealMap(els.japanMapContainer);
  }
  await japanMap.render({
    levels: state.dataset.levels,
    progress: state.progress,
    freeExplore: state.settings.freeExplore,
    activeRegion: state.activeRegion,
    catId: state.settings.catId,
    catName: getDisplayCatName(),
    onSelectLevel: openCityModal,
  });

  renderCityGrid();
  if (state.activeTab === 'phrasebook') {
    renderPhrasebook();
  }
}

function renderCityGrid() {
  const frontierId = getFrontierLevelId();
  const highestUnlocked = Math.min(47, state.progress.maxUnlocked || 1);

  const cards = [];
  for (let id = 1; id <= 47; id++) {
    const lvl = state.dataset.levels[String(id)];
    if (!lvl) continue;

    const matchRegion =
      state.activeRegion === 'all' ||
      lvl.region === state.activeRegion ||
      (state.activeRegion === '九州沖繩' && (lvl.region === '九州' || lvl.region === '沖繩'));
    const matchCat = state.activeCategory === 'all' || lvl.category === state.activeCategory;
    if (!matchRegion || !matchCat) continue;

    const rec = state.progress.cleared[id];
    const isCleared = Boolean(rec);
    const isUnlocked = state.settings.freeExplore || id <= highestUnlocked;
    const isCurrent = id === frontierId && !isCleared;

    const cat = CATEGORY_META[lvl.category] || { label: lvl.category, icon: '💬' };
    const { profile } = getEffectiveProfile(lvl);

    const statusHtml = isCleared
      ? `<span class="stars-text">${'★'.repeat(rec.stars)}${'☆'.repeat(3 - rec.stars)}</span>`
      : isUnlocked
      ? `<span style="color:var(--vermilion);font-weight:700;">可挑戰</span>`
      : `<span>🔒 未解鎖</span>`;

    cards.push(`
      <button class="city-card ${isCleared ? 'cleared' : isCurrent ? 'current' : !isUnlocked ? 'locked' : ''}" data-level-id="${id}">
        <div class="city-card-top">
          <span>Lv.${id}・${lvl.region}</span>
          <span>${cat.icon} ${cat.label}</span>
        </div>
        <h3 class="city-card-title">${lvl.prefZh}・${lvl.cityZh}</h3>
        <p class="city-card-sub">${profile.name}</p>
        <div class="city-card-foot">
          ${statusHtml}
          <span>${isCleared ? `${rec.bestScore}/5` : '5句'}</span>
        </div>
      </button>
    `);
  }

  els.cityGrid.innerHTML = cards.length
    ? cards.join('')
    : '<p class="muted" style="grid-column:1/-1;text-align:center;padding:24px 0;">此篩選條件下沒有城市，請切換地區或主題。</p>';

  els.cityGrid.querySelectorAll('[data-level-id]').forEach((btn) => {
    btn.addEventListener('click', () => openCityModal(Number(btn.dataset.levelId)));
  });
}

function renderPhrasebook() {
  const highestUnlocked = state.settings.freeExplore ? 47 : Math.min(47, state.progress.maxUnlocked || 1);
  const items = [];

  for (let id = 1; id <= highestUnlocked; id++) {
    const lvl = state.dataset.levels[String(id)];
    if (!lvl) continue;
    if (state.activePhraseCat !== 'all' && lvl.category !== state.activePhraseCat) continue;
    const cat = CATEGORY_META[lvl.category] || { label: lvl.category, icon: '💬' };

    lvl.turns.forEach((turn, idx) => {
      const ansIdx = typeof turn.answerIndex === 'number' ? turn.answerIndex : 0;
      const ans = turn.options[ansIdx];
      items.push(`
        <article class="phrase-item">
          <div class="phrase-item-head">
            <span class="badge badge-cat-${lvl.category}">Lv.${lvl.id} ${lvl.cityZh}・${cat.label}</span>
            <button class="mini-btn" data-speak="${encodeURIComponent(ans[0])}">🔊 發音</button>
          </div>
          <p class="phrase-ja">${ans[0]}</p>
          <p class="phrase-kana">${ans[1]} ・ ${ans[2]}</p>
          <p class="phrase-zh">${ans[3]}</p>
          <p class="phrase-tip">💡 ${turn.tip}</p>
        </article>
      `);
    });
  }

  els.phraseList.innerHTML = items.length
    ? items.join('')
    : '<p class="muted" style="text-align:center;padding:24px 0;">尚未解鎖此主題的句庫，快去闖關解鎖更多城市吧！</p>';

  els.phraseList.querySelectorAll('[data-speak]').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.speakJa(decodeURIComponent(btn.dataset.speak));
    });
  });
}

function openCityModal(levelId) {
  const lvl = state.dataset.levels[String(levelId)];
  if (!lvl) return;
  state.selectedLevelId = levelId;

  const isUnlocked = state.settings.freeExplore || levelId <= (state.progress.maxUnlocked || 1);
  const rec = state.progress.cleared[levelId];
  const cat = CATEGORY_META[lvl.category] || { label: lvl.category, icon: '💬' };
  const { profile } = getEffectiveProfile(lvl);

  els.modalBadges.innerHTML = `
    <span class="badge badge-region">Lv.${lvl.id}・${lvl.region}</span>
    <span class="badge badge-cat-${lvl.category}">${cat.icon} ${cat.label}</span>
    <span class="badge badge-tier">${profile.name}</span>
  `;

  els.modalCityName.textContent = `${lvl.prefZh}・${lvl.cityZh}`;
  els.modalReading.textContent = lvl.jaReading || '';
  els.modalDesc.textContent = lvl.description || '';
  els.modalDifficulty.textContent = profile.name;
  els.modalPassRule.textContent = `答對 ${profile.minPass} / ${lvl.turns.length} 題`;
  els.modalBestScore.textContent = rec
    ? `${rec.bestScore}/${lvl.turns.length}（${'★'.repeat(rec.stars)}）`
    : '尚未挑戰';

  if (isUnlocked) {
    els.modalLockNotice.classList.add('hidden');
    els.btnStartCity.disabled = false;
    els.btnStartCity.textContent = rec ? '再次挑戰 5 句對話' : '開始 5 句對話挑戰';
  } else {
    const prevLvl = state.dataset.levels[String(levelId - 1)];
    els.modalLockNotice.textContent = `🔒 請先通過 Lv.${levelId - 1} ${prevLvl ? prevLvl.cityZh : '前一關'} 即可解鎖此城市！（或在右上角設定開啟自由探索）`;
    els.modalLockNotice.classList.remove('hidden');
    els.btnStartCity.disabled = true;
    els.btnStartCity.textContent = '尚未解鎖';
  }

  els.cityModal.classList.remove('hidden');
}

function closeCityModal() {
  els.cityModal.classList.add('hidden');
}

function startLevel(levelId) {
  const lvl = state.dataset.levels[String(levelId)];
  if (!lvl) return;
  closeCityModal();
  const { key, profile } = getEffectiveProfile(lvl);
  switchView('game');
  gameEngine.start({
    level: lvl,
    profileKey: key,
    profile,
    settings: state.settings,
  });
}

function handleGameFinish(result) {
  state.lastResult = result;
  const { level, profile, score, total, passed, stars, history } = result;
  let newlyUnlockedCity = null;
  let earnedReward = null; // { treat, qty, isFirstClear }

  if (passed) {
    audio.playStampUnlock();
    const prev = state.progress.cleared[level.id];
    const isFirstClear = !prev;
    state.progress.cleared[level.id] = {
      bestScore: Math.max(score, prev?.bestScore || 0),
      stars: Math.max(stars, prev?.stars || 0),
      mode: profile.name,
      updatedAt: Date.now(),
    };
    if (level.id < 47 && state.progress.maxUnlocked <= level.id) {
      state.progress.maxUnlocked = level.id + 1;
      newlyUnlockedCity = state.dataset.levels[String(level.id + 1)];
    }

    // Award Japanese Cat Snack Reward!
    if (!state.progress.snacks) {
      state.progress.snacks = { inventory: {}, totalEarned: 0, totalFed: 0 };
    }
    const treat = getTreatForLevel(level);
    let qty = 0;
    if (isFirstClear) {
      qty = stars === 3 ? 2 : 1; // 3-star perfect clear earns 2 snacks!
    } else if (score > (prev?.bestScore || 0) || score === total) {
      qty = 1; // Replay bonus treat!
    }
    if (qty > 0) {
      state.progress.snacks.inventory[treat.id] = (state.progress.snacks.inventory[treat.id] || 0) + qty;
      state.progress.snacks.totalEarned += qty;
      earnedReward = { treat, qty, isFirstClear };
    }

    saveProgress(state.progress);
  }

  // Render result view
  els.stampPref.textContent = level.prefZh;
  els.stampCity.textContent = level.cityZh.replace(/市$/, '');
  const stampEl = els.resultStamp.querySelector('.eki-stamp');
  stampEl.classList.toggle('failed', !passed);
  stampEl.querySelector('.eki-stamp-bottom').textContent = passed ? '制霸記念' : '再接再厲';

  els.resultTitle.textContent = passed
    ? score === total
      ? '完美過關！日語達人！'
      : '恭喜過關！獲得城市印章'
    : '還差一點點就過關了！';
  els.resultSubtitle.textContent = `${level.prefZh}・${level.cityZh}（${level.description}）`;
  els.resultStars.textContent = passed ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '☆☆☆';
  els.resultScoreText.textContent = `${score} / ${total}`;
  els.resultPassText.textContent = `${profile.minPass} 題`;
  els.resultModeText.textContent = profile.name;

  if (newlyUnlockedCity) {
    els.unlockCallout.textContent = `🗺️ 新城市解鎖！${getDisplayCatName()}已前進至 Lv.${newlyUnlockedCity.id} ${newlyUnlockedCity.prefZh}・${newlyUnlockedCity.cityZh}`;
    els.unlockCallout.classList.remove('hidden');
  } else if (passed && level.id === 47) {
    els.unlockCallout.textContent = `🏆 恭喜${getDisplayCatName()}完成日本 47 都道府縣環島制霸！`;
    els.unlockCallout.classList.remove('hidden');
  } else {
    els.unlockCallout.classList.add('hidden');
  }

  // Render Snack Reward Card
  if (earnedReward) {
    const { treat, qty, isFirstClear } = earnedReward;
    els.snackRewardCard.classList.remove('hidden');
    els.rewardCatAvatar.innerHTML = renderCatSvg(state.settings.catId, { size: 44, mood: 'happy' });
    els.rewardTag.textContent = isFirstClear
      ? stars === 3
        ? '🎁 滿分通關・雙倍解鎖零食獎勵！'
        : '🎁 成功解鎖城市・獲得限定零食！'
      : '🎁 複習滿分・額外零食獎勵！';
    els.rewardTreatTitle.textContent = `${treat.icon} ${treat.nameZh} × ${qty}`;
    els.rewardTreatSub.textContent = `${treat.nameJa}（${treat.regionHint}）`;
    els.btnQuickFeedReward.disabled = false;
    els.btnQuickFeedReward.textContent = `🍽️ 馬上餵${getDisplayCatName()}`;
    els.btnQuickFeedReward.onclick = () => {
      const ok = feedSnackToCat(treat.id);
      if (ok) {
        els.rewardCatAvatar.innerHTML = renderCatSvg(state.settings.catId, { size: 44, mood: 'eating' });
        els.btnQuickFeedReward.disabled = true;
        els.btnQuickFeedReward.textContent = '💖 吃得好開心！';
        showToast(`${getDisplayCatName()}：${treat.reaction}`);
      }
    };
  } else {
    els.snackRewardCard.classList.add('hidden');
  }

  const nextId = level.id < 47 ? level.id + 1 : null;
  const canGoNext = nextId && (passed || state.settings.freeExplore || nextId <= state.progress.maxUnlocked);
  if (canGoNext) {
    const nxt = state.dataset.levels[String(nextId)];
    els.btnResultNext.classList.remove('hidden');
    els.btnResultNext.textContent = `前往下一站：Lv.${nextId} ${nxt.cityZh} →`;
    els.btnResultNext.onclick = () => startLevel(nextId);
  } else {
    els.btnResultNext.classList.add('hidden');
  }

  els.btnResultRetry.onclick = () => startLevel(level.id);
  els.btnResultMap.onclick = () => {
    updateStatsUI();
    renderMapAndList();
    switchView('map');
  };

  // Render 5-turn review
  els.resultReviewList.innerHTML = history
    .map(
      (h, idx) => `
      <div class="review-item">
        <div class="review-item-head">
          <span>第 ${idx + 1} 句・${h.turn.role}</span>
          <span class="${h.isCorrect ? 'review-status-ok' : 'review-status-ng'}">${h.isCorrect ? '✔ 答對' : '✘ 需複習'}</span>
        </div>
        <p class="muted" style="margin:0 0 4px;">對方：${h.turn.npc[0]}（${h.turn.npc[3]}）</p>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <strong style="color:var(--indigo);">${h.correctOpt[0]}</strong>
            <div class="muted" style="margin:0;">${h.correctOpt[1]} ／ ${h.correctOpt[3]}</div>
          </div>
          <button class="mini-btn" data-rev-speak="${encodeURIComponent(h.correctOpt[0])}">🔊</button>
        </div>
        <p class="phrase-tip" style="margin-top:6px;">💡 ${h.turn.tip}</p>
      </div>`
    )
    .join('');

  els.resultReviewList.querySelectorAll('[data-rev-speak]').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.speakJa(decodeURIComponent(btn.dataset.revSpeak));
    });
  });

  updateStatsUI();
  switchView('result');
}

function feedSnackToCat(treatId) {
  const inv = state.progress.snacks?.inventory;
  if (!inv || (inv[treatId] || 0) <= 0) return false;
  inv[treatId] -= 1;
  state.progress.snacks.totalFed = (state.progress.snacks.totalFed || 0) + 1;
  saveProgress(state.progress);
  audio.playTreatFeed();
  updateStatsUI();
  return true;
}

function spawnFeedingHearts() {
  if (!els.feedingHearts) return;
  const symbols = ['❤️', '✨', '💖', '🐟', '🐾'];
  for (let i = 0; i < 6; i++) {
    const span = document.createElement('span');
    span.className = 'float-heart';
    span.textContent = symbols[i % symbols.length];
    span.style.left = `${22 + Math.random() * 56}%`;
    span.style.top = `${45 + Math.random() * 25}%`;
    span.style.animationDelay = `${i * 0.06}s`;
    els.feedingHearts.appendChild(span);
    setTimeout(() => span.remove(), 1250);
  }
}

let draftCatId = state.settings.catId || 'orange_tabby';

function renderCatPickerUI() {
  const cat = getCatById(draftCatId);
  const clearedCount = Object.keys(state.progress.cleared || {}).length;
  const fedCount = state.progress.snacks?.totalFed || 0;

  els.pickerPreviewAvatar.innerHTML = renderCatSvg(cat.id, { size: 70, mood: 'happy' });
  els.pickerCatRank.textContent = getCatRank(fedCount, clearedCount);
  els.pickerCatBreedTitle.textContent = `${cat.nameZh}（${cat.nameJa}）`;
  els.pickerCatTagline.textContent = cat.tagline;

  els.catBreedGrid.innerHTML = CAT_BREEDS.map(
    (b) => `
      <button type="button" class="cat-option-card ${b.id === draftCatId ? 'selected' : ''}" data-cat-id="${b.id}">
        ${renderCatSvg(b.id, { size: 54, mood: b.id === draftCatId ? 'happy' : 'normal' })}
        <span class="cat-option-name">${b.nameZh}</span>
        <span class="cat-option-ja">${b.nameJa}</span>
      </button>
    `
  ).join('');

  els.catBreedGrid.querySelectorAll('[data-cat-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      draftCatId = btn.dataset.catId;
      audio.playCorrect();
      renderCatPickerUI();
    });
  });
}

function renderSnackBagUI(mood = 'normal', speechText = null) {
  const inv = state.progress.snacks?.inventory || {};
  const clearedCount = Object.keys(state.progress.cleared || {}).length;
  const fedCount = state.progress.snacks?.totalFed || 0;
  const earnedCount = state.progress.snacks?.totalEarned || 0;
  const name = getDisplayCatName();

  els.feedingCatAvatar.innerHTML = renderCatSvg(state.settings.catId, { size: 86, mood });
  els.feedingRankBadge.textContent = getCatRank(fedCount, clearedCount);
  els.snackEarnedCount.textContent = String(earnedCount);
  els.snackFedCount.textContent = String(fedCount);
  if (speechText) {
    els.feedingSpeech.textContent = speechText;
  } else {
    els.feedingSpeech.textContent =
      getTotalSnackCount() > 0
        ? `${name}：點點下面的零食餵我吃喵～`
        : `${name}：肚子餓了喵！去地圖解鎖城市拿限定零食吧！`;
  }

  // Sort owned snacks first
  const sorted = [...CAT_TREATS].sort((a, b) => (inv[b.id] || 0) - (inv[a.id] || 0));
  els.snackInventoryGrid.innerHTML = sorted
    .map((t) => {
      const qty = inv[t.id] || 0;
      return `
        <button type="button" class="snack-item-btn" data-feed-id="${t.id}" ${qty <= 0 ? 'disabled' : ''}>
          <span class="snack-emoji">${t.icon}</span>
          <span class="snack-meta">
            <span class="snack-name">${t.nameZh}</span>
            <span class="snack-ja">${t.nameJa}</span>
          </span>
          <span class="snack-qty">×${qty}</span>
        </button>
      `;
    })
    .join('');

  els.snackInventoryGrid.querySelectorAll('[data-feed-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.feedId;
      const treat = getTreatById(id);
      if (feedSnackToCat(id)) {
        spawnFeedingHearts();
        els.feedingCatAvatar.classList.remove('bounce');
        void els.feedingCatAvatar.offsetWidth;
        els.feedingCatAvatar.classList.add('bounce');
        renderSnackBagUI('eating', `${getDisplayCatName()}：${treat.reaction}`);
        setTimeout(() => {
          els.feedingCatAvatar.innerHTML = renderCatSvg(state.settings.catId, { size: 86, mood: 'happy' });
        }, 900);
      }
    });
  });
}

function openCatModal(initialTab = 'catPickTab') {
  draftCatId = state.settings.catId || 'orange_tabby';
  els.inputCatNickname.value = state.settings.catName || '';
  renderCatPickerUI();
  renderSnackBagUI();

  els.catModal.querySelectorAll('[data-cat-tab]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.catTab === initialTab);
  });
  els.catModal.querySelectorAll('.cat-pane').forEach((pane) => {
    pane.classList.toggle('hidden', pane.id !== initialTab);
  });

  els.catModal.classList.remove('hidden');
}

function closeCatModal() {
  els.catModal.classList.add('hidden');
}

function syncAudioUI() {
  els.toggleAutoSpeak.checked = state.settings.autoSpeak;
  els.toggleSfx.checked = state.settings.sfx;
  els.speechRateSelect.value = String(state.settings.speechRate);
  els.audioIcon.textContent = state.settings.autoSpeak || state.settings.sfx ? '🔊' : '🔇';
  audio.configure({ sfx: state.settings.sfx, speechRate: Number(state.settings.speechRate) });
}

function bindEvents() {
  // Quick Next button
  els.btnQuickNext.addEventListener('click', () => {
    openCityModal(getFrontierLevelId());
  });

  // Difficulty select
  els.difficultySelect.addEventListener('change', () => {
    state.settings.difficultyOverride = els.difficultySelect.value;
    saveSettings(state.settings);
    renderMapAndList();
    const label = els.difficultySelect.options[els.difficultySelect.selectedIndex]?.text || '';
    showToast(`難度已切換：${label}`);
  });

  // View tabs
  const setTab = (tab) => {
    state.activeTab = tab;
    els.tabMap.classList.toggle('active', tab === 'map');
    els.tabList.classList.toggle('active', tab === 'list');
    els.tabPhrasebook.classList.toggle('active', tab === 'phrasebook');
    els.mapPanel.classList.toggle('hidden', tab !== 'map');
    els.listPanel.classList.toggle('hidden', tab !== 'list');
    els.phrasebookPanel.classList.toggle('hidden', tab !== 'phrasebook');
    els.regionFilterBar.classList.toggle('hidden', tab === 'phrasebook');
    if (tab === 'phrasebook') renderPhrasebook();
  };

  els.tabMap.addEventListener('click', () => setTab('map'));
  els.tabList.addEventListener('click', () => setTab('list'));
  els.tabPhrasebook.addEventListener('click', () => setTab('phrasebook'));

  // City modal
  els.btnCloseCityModal.addEventListener('click', closeCityModal);
  els.cityModal.addEventListener('click', (e) => {
    if (e.target === els.cityModal) closeCityModal();
  });
  els.btnStartCity.addEventListener('click', () => {
    if (state.selectedLevelId) startLevel(state.selectedLevelId);
  });

  // Audio settings modal
  els.btnAudioSettings.addEventListener('click', () => {
    syncAudioUI();
    els.audioModal.classList.remove('hidden');
  });
  els.btnCloseAudioModal.addEventListener('click', () => els.audioModal.classList.add('hidden'));
  els.audioModal.addEventListener('click', (e) => {
    if (e.target === els.audioModal) els.audioModal.classList.add('hidden');
  });

  els.toggleAutoSpeak.addEventListener('change', () => {
    state.settings.autoSpeak = els.toggleAutoSpeak.checked;
    saveSettings(state.settings);
    syncAudioUI();
  });
  els.toggleSfx.addEventListener('change', () => {
    state.settings.sfx = els.toggleSfx.checked;
    saveSettings(state.settings);
    syncAudioUI();
  });
  els.speechRateSelect.addEventListener('change', () => {
    state.settings.speechRate = Number(els.speechRateSelect.value);
    saveSettings(state.settings);
    syncAudioUI();
  });
  els.btnTestVoice.addEventListener('click', () => {
    audio.speakJa('こんにちは！日本47都道府県の旅へようこそ！');
  });

  // Cat companion & snack bag modal events
  els.btnOpenCatPicker.addEventListener('click', () => openCatModal('catPickTab'));
  els.btnOpenSnackBag.addEventListener('click', () => openCatModal('catSnackTab'));
  els.btnCloseCatModal.addEventListener('click', closeCatModal);
  els.catModal.addEventListener('click', (e) => {
    if (e.target === els.catModal) closeCatModal();
  });

  els.catModal.querySelectorAll('[data-cat-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.catTab;
      els.catModal.querySelectorAll('[data-cat-tab]').forEach((b) => b.classList.toggle('active', b === btn));
      els.catModal.querySelectorAll('.cat-pane').forEach((p) => p.classList.toggle('hidden', p.id !== target));
      if (target === 'catSnackTab') renderSnackBagUI();
    });
  });

  els.btnConfirmCat.addEventListener('click', () => {
    state.settings.catId = draftCatId;
    state.settings.catName = els.inputCatNickname.value.trim();
    state.settings.catChosen = true;
    saveSettings(state.settings);
    audio.playTreatFeed();
    updateStatsUI();
    renderMapAndList();
    closeCatModal();
    showToast(`🐾 旅伴「${getDisplayCatName()}」已就位！出發吧！`);
  });
}

async function init() {
  try {
    const custom = loadCustomDataset();
    state.dataset = custom || (await fetchDefaultDataset());
  } catch (err) {
    els.japanMapContainer.innerHTML = `<p style="padding:24px;text-align:center;color:var(--vermilion);">載入題庫失敗：${err.message}<br>請透過本機伺服器（例如 python -m http.server）開啟本網頁。</p>`;
    return;
  }

  syncAudioUI();
  bindEvents();

  gameEngine = new DialogueGame({
    onFinish: handleGameFinish,
    onExit: () => {
      updateStatsUI();
      renderMapAndList();
      switchView('map');
    },
  });

  dataManager = new DataManagerModal({
    getDataset: () => state.dataset,
    setDataset: (next) => {
      state.dataset = next;
      renderDifficultySelect();
      updateStatsUI();
      renderMapAndList();
    },
    getSettings: () => state.settings,
    onSettingsChange: (patch) => {
      state.settings = { ...state.settings, ...patch };
      saveSettings(state.settings);
      updateStatsUI();
      renderMapAndList();
    },
    onResetProgress: () => {
      state.progress = resetProgress();
      updateStatsUI();
      renderMapAndList();
    },
    onReloadDefault: async () => {
      state.dataset = await fetchDefaultDataset();
      renderDifficultySelect();
      updateStatsUI();
      renderMapAndList();
    },
    showToast,
  });

  renderDifficultySelect();
  renderRegionPills();

  const onSelectListCat = (cat) => {
    state.activeCategory = cat;
    renderCategoryPills(els.categoryFilterBar, state.activeCategory, onSelectListCat);
    renderCityGrid();
  };
  const onSelectPhraseCat = (cat) => {
    state.activePhraseCat = cat;
    renderCategoryPills(els.phraseCategoryBar, state.activePhraseCat, onSelectPhraseCat);
    renderPhrasebook();
  };

  renderCategoryPills(els.categoryFilterBar, state.activeCategory, onSelectListCat);
  renderCategoryPills(els.phraseCategoryBar, state.activePhraseCat, onSelectPhraseCat);

  updateStatsUI();
  renderMapAndList();

  // Welcome first-time players to choose their cat protagonist!
  if (!state.settings.catChosen) {
    setTimeout(() => openCatModal('catPickTab'), 350);
  }
}

init();

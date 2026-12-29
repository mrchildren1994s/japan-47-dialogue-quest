/**
 * 5-Turn Dialogue Game Engine
 */

import { audio } from './audio.js';
import { renderCatSvg, getCatById } from './cats.js';

export const CATEGORY_META = {
  greetings: { label: '問候語', icon: '🙏', avatar: '👘' },
  travel:    { label: '旅行交通', icon: '🚄', avatar: '🚉' },
  dining:    { label: '用餐點餐', icon: '🍜', avatar: '🍽️' },
  customs:   { label: '機場海關', icon: '🛂', avatar: '🛃' },
  help:      { label: '求助應急', icon: '🆘', avatar: '👮' },
  medical:   { label: '就醫藥局', icon: '🏥', avatar: '🩺' },
};

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export class DialogueGame {
  constructor({ onFinish, onExit }) {
    this.onFinish = onFinish;
    this.onExit = onExit;

    this.level = null;
    this.profile = null;
    this.profileKey = 'tier1';
    this.settings = null;

    this.turnIndex = 0;
    this.score = 0;
    this.answered = false;
    this.history = [];
    this.timerId = null;
    this.timeRemaining = 0;

    this._bindDom();
  }

  _bindDom() {
    this.el = {
      hudCityTitle: document.getElementById('hudCityTitle'),
      hudMeta: document.getElementById('hudMeta'),
      hudScore: document.getElementById('hudScore'),
      turnDots: document.getElementById('turnDots'),
      timerWrap: document.getElementById('timerWrap'),
      timerText: document.getElementById('timerText'),
      timerFill: document.getElementById('timerFill'),
      activeProfilePills: document.getElementById('activeProfilePills'),
      npcAvatar: document.getElementById('npcAvatar'),
      npcRole: document.getElementById('npcRole'),
      npcJa: document.getElementById('npcJa'),
      npcKana: document.getElementById('npcKana'),
      npcRomaji: document.getElementById('npcRomaji'),
      npcZh: document.getElementById('npcZh'),
      btnPeekNpc: document.getElementById('btnPeekNpc'),
      btnReplayNpc: document.getElementById('btnReplayNpc'),
      btnSlowNpc: document.getElementById('btnSlowNpc'),
      optionsList: document.getElementById('optionsList'),
      feedbackCard: document.getElementById('feedbackCard'),
      feedbackBadge: document.getElementById('feedbackBadge'),
      feedbackAnswer: document.getElementById('feedbackAnswer'),
      feedbackTip: document.getElementById('feedbackTip'),
      btnPlayAnswer: document.getElementById('btnPlayAnswer'),
      btnNextTurn: document.getElementById('btnNextTurn'),
      btnExitGame: document.getElementById('btnExitGame'),
      gameCatAvatar: document.getElementById('gameCatAvatar'),
      gameCatSpeech: document.getElementById('gameCatSpeech'),
    };

    this.el.btnExitGame.addEventListener('click', () => {
      this.stopTimer();
      audio.stopSpeech();
      this.onExit();
    });

    this.el.btnReplayNpc.addEventListener('click', () => {
      const turn = this.currentTurn();
      if (turn) audio.speakJa(turn.npc[0]);
    });

    this.el.btnSlowNpc.addEventListener('click', () => {
      const turn = this.currentTurn();
      if (turn) audio.speakJa(turn.npc[0], 0.72);
    });

    this.el.btnPeekNpc.addEventListener('click', () => {
      const turn = this.currentTurn();
      if (!turn) return;
      this.el.npcJa.textContent = turn.npc[0];
      this.el.npcKana.textContent = turn.npc[1];
      this.el.npcKana.classList.remove('hidden');
      this.el.btnPeekNpc.classList.add('hidden');
    });

    this.el.btnPlayAnswer.addEventListener('click', () => {
      const turn = this.currentTurn();
      if (!turn) return;
      const ansIdx = typeof turn.answerIndex === 'number' ? turn.answerIndex : 0;
      audio.speakJa(turn.options[ansIdx][0]);
    });

    this.el.btnNextTurn.addEventListener('click', () => {
      this.nextTurn();
    });
  }

  currentTurn() {
    return this.level?.turns?.[this.turnIndex] || null;
  }

  start({ level, profileKey, profile, settings }) {
    this.stopTimer();
    this.level = level;
    this.profileKey = profileKey;
    this.profile = profile;
    this.settings = settings;
    this.turnIndex = 0;
    this.score = 0;
    this.history = [];
    this.answered = false;

    const cat = CATEGORY_META[level.category] || { label: level.category, icon: '💬', avatar: '💬' };
    this.el.hudCityTitle.textContent = `Lv.${level.id} ${level.prefZh}・${level.cityZh}`;
    this.el.hudMeta.textContent = `${profile.name}・${cat.icon} ${cat.label}`;
    this.el.npcAvatar.textContent = cat.avatar;

    this._renderProfileTags();
    this._renderTurnDots();
    this._renderCatHelper('normal');
    this._renderTurn();
  }

  _renderCatHelper(mood = 'normal', customText = null) {
    if (!this.el.gameCatAvatar || !this.settings) return;
    const cat = getCatById(this.settings.catId);
    const name = this.settings.catName || cat.nameZh;
    this.el.gameCatAvatar.innerHTML = renderCatSvg(cat.id, { size: 30, mood });
    if (this.el.gameCatSpeech) {
      this.el.gameCatSpeech.textContent =
        customText || `幫「${name}」選擇最適合的日語回應：`;
    }
  }

  _renderProfileTags() {
    const p = this.profile;
    const tags = [
      p.showKana ? '假名 ON' : '假名 OFF',
      p.showRomaji ? '羅馬拼音 ON' : '羅馬拼音 OFF',
      p.showZh ? '中文提示 ON' : '中文提示 OFF',
      p.hideNpcJa ? '🎧 純聽力模式' : null,
      p.timeLimitSec > 0 ? `⏱ 限時 ${p.timeLimitSec} 秒` : '無時間限制',
      `過關門檻 ${p.minPass}/${this.level.turns.length}`,
    ].filter(Boolean);

    this.el.activeProfilePills.innerHTML = tags
      .map((t) => `<span class="mini-tag">${t}</span>`)
      .join('');
  }

  _renderTurnDots() {
    const total = this.level.turns.length;
    this.el.turnDots.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const dot = document.createElement('div');
      dot.className = 'turn-dot';
      if (i < this.history.length) {
        dot.classList.add(this.history[i].isCorrect ? 'correct' : 'wrong');
      } else if (i === this.turnIndex) {
        dot.classList.add('active');
      }
      this.el.turnDots.appendChild(dot);
    }
    this.el.hudScore.textContent = `${this.score} / ${total}`;
  }

  _renderTurn() {
    this.answered = false;
    this.stopTimer();
    const turn = this.currentTurn();
    if (!turn) return;

    const p = this.profile;
    this.el.feedbackCard.classList.add('hidden');
    this.el.feedbackCard.classList.remove('is-correct', 'is-wrong');
    this._renderCatHelper('normal');

    this.el.npcRole.textContent = turn.role;

    if (p.hideNpcJa) {
      this.el.npcJa.textContent = '🎧 請仔細聆聽對方說的日語...';
      this.el.npcKana.classList.add('hidden');
      this.el.npcRomaji.classList.add('hidden');
      this.el.npcZh.classList.add('hidden');
      this.el.btnPeekNpc.classList.remove('hidden');
    } else {
      this.el.btnPeekNpc.classList.add('hidden');
      this.el.npcJa.textContent = turn.npc[0];

      this.el.npcKana.textContent = turn.npc[1];
      this.el.npcKana.classList.toggle('hidden', !p.showKana || turn.npc[1] === turn.npc[0]);

      this.el.npcRomaji.textContent = turn.npc[2];
      this.el.npcRomaji.classList.toggle('hidden', !p.showRomaji);

      this.el.npcZh.textContent = turn.npc[3];
      this.el.npcZh.classList.toggle('hidden', !p.showZh);
    }

    // Build shuffled options preserving correct answer identity
    const correctIdx = typeof turn.answerIndex === 'number' ? turn.answerIndex : 0;
    const indexedOptions = turn.options.map((opt, idx) => ({
      opt,
      isCorrect: idx === correctIdx,
    }));
    const shuffled = shuffleArray(indexedOptions);
    const letters = ['A', 'B', 'C', 'D', 'E'];

    this.el.optionsList.innerHTML = '';
    shuffled.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.dataset.correct = item.isCorrect ? '1' : '0';

      const [ja, kana, romaji, zh] = item.opt;
      let inner = `<span class="option-letter">${letters[idx] || idx + 1}</span><div class="option-content">`;
      inner += `<span class="option-ja">${ja}</span>`;
      if (p.showKana && kana !== ja) {
        inner += `<span class="option-kana">${kana}</span>`;
      }
      if (p.showRomaji) {
        inner += `<span class="option-romaji">${romaji}</span>`;
      }
      if (p.showZh) {
        inner += `<span class="option-zh">${zh}</span>`;
      }
      inner += `</div>`;
      btn.innerHTML = inner;

      btn.addEventListener('click', () => this._handleAnswer(btn, item));
      this.el.optionsList.appendChild(btn);
    });

    this._renderTurnDots();

    // Auto speak Japanese NPC line
    if (this.settings.autoSpeak || p.hideNpcJa) {
      setTimeout(() => audio.speakJa(turn.npc[0]), 160);
    }

    // Start countdown if configured
    if (p.timeLimitSec > 0) {
      this._startTimer(p.timeLimitSec);
    } else {
      this.el.timerWrap.classList.add('hidden');
    }
  }

  _startTimer(seconds) {
    this.timeRemaining = seconds;
    this.el.timerWrap.classList.remove('hidden');
    this.el.timerText.textContent = String(seconds);
    this.el.timerFill.style.width = '100%';

    const startedAt = Date.now();
    const totalMs = seconds * 1000;

    this.timerId = setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const leftMs = Math.max(0, totalMs - elapsed);
      const secLeft = Math.ceil(leftMs / 1000);
      this.timeRemaining = secLeft;
      this.el.timerText.textContent = String(secLeft);
      this.el.timerFill.style.width = `${(leftMs / totalMs) * 100}%`;

      if (leftMs <= 0) {
        this.stopTimer();
        if (!this.answered) {
          this._handleAnswer(null, { opt: null, isCorrect: false, timedOut: true });
        }
      }
    }, 100);
  }

  stopTimer() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  _handleAnswer(clickedBtn, item) {
    if (this.answered) return;
    this.answered = true;
    this.stopTimer();

    const turn = this.currentTurn();
    const correctIdx = typeof turn.answerIndex === 'number' ? turn.answerIndex : 0;
    const correctOpt = turn.options[correctIdx];

    // Reveal full NPC sentence after answering (great for listening & hard modes!)
    this.el.npcJa.textContent = turn.npc[0];
    this.el.npcKana.textContent = turn.npc[1];
    this.el.npcKana.classList.toggle('hidden', turn.npc[1] === turn.npc[0]);
    this.el.npcZh.textContent = turn.npc[3];
    this.el.npcZh.classList.remove('hidden');
    this.el.btnPeekNpc.classList.add('hidden');

    // Lock and highlight buttons
    const buttons = this.el.optionsList.querySelectorAll('.option-btn');
    buttons.forEach((b) => {
      b.disabled = true;
      if (b.dataset.correct === '1') {
        b.classList.add('correct');
      }
    });

    if (item.isCorrect) {
      this.score += 1;
      audio.playCorrect();
      this._renderCatHelper('happy', '太棒了喵！繼續加油往零食邁進！');
      this.el.feedbackCard.classList.add('is-correct');
      this.el.feedbackBadge.textContent = '✨ 答對了！非常自然';
    } else {
      if (clickedBtn) clickedBtn.classList.add('wrong');
      audio.playWrong();
      this._renderCatHelper('normal', '沒關係喵，記住這句下次一定會！');
      this.el.feedbackCard.classList.add('is-wrong');
      this.el.feedbackBadge.textContent = item.timedOut ? '⏱ 時間到了！' : '💡 差一點，看正確說法';
    }

    this.history.push({
      turn,
      correctOpt,
      chosenOpt: item.opt,
      isCorrect: item.isCorrect,
    });

    this.el.feedbackAnswer.innerHTML = `<strong>正確回應：</strong>${correctOpt[0]}<br><span class="muted">${correctOpt[1]} ／ ${correctOpt[3]}</span>`;
    this.el.feedbackTip.textContent = `📝 小筆記：${turn.tip}`;

    const isLast = this.turnIndex >= this.level.turns.length - 1;
    this.el.btnNextTurn.textContent = isLast ? '查看過關結果 →' : '下一句對話 →';
    this.el.feedbackCard.classList.remove('hidden');
    this._renderTurnDots();

    // Scroll feedback smoothly into view on compact phone screens
    setTimeout(() => {
      this.el.feedbackCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  }

  nextTurn() {
    audio.stopSpeech();
    if (this.turnIndex < this.level.turns.length - 1) {
      this.turnIndex += 1;
      this._renderTurn();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const total = this.level.turns.length;
      const passed = this.score >= this.profile.minPass;
      let stars = 0;
      if (passed) {
        if (this.score === total) stars = 3;
        else if (this.score >= total - 1) stars = 2;
        else stars = 1;
      }
      this.onFinish({
        level: this.level,
        profileKey: this.profileKey,
        profile: this.profile,
        score: this.score,
        total,
        passed,
        stars,
        history: this.history,
      });
    }
  }
}

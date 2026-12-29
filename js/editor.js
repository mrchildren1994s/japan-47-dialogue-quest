/**
 * In-App Extensibility Manager:
 * - Export / Import full levels.json
 * - Add / Edit Difficulty Profiles
 * - Quick-edit any of the 47 levels' 5 dialogue turns
 * - Toggle Free Explore or Reset Progress
 */

import {
  saveCustomDataset,
  clearCustomDataset,
  validateDataset,
} from './storage.js';

export class DataManagerModal {
  constructor({ getDataset, setDataset, getSettings, onSettingsChange, onResetProgress, onReloadDefault, showToast }) {
    this.getDataset = getDataset;
    this.setDataset = setDataset;
    this.getSettings = getSettings;
    this.onSettingsChange = onSettingsChange;
    this.onResetProgress = onResetProgress;
    this.onReloadDefault = onReloadDefault;
    this.showToast = showToast;

    this._bindDom();
  }

  _bindDom() {
    this.modal = document.getElementById('dataModal');
    this.btnOpen = document.getElementById('btnDataManager');
    this.btnClose = document.getElementById('btnCloseDataModal');

    this.tabs = this.modal.querySelectorAll('.manager-tab');
    this.panes = this.modal.querySelectorAll('.manager-pane');

    // JSON tab
    this.btnExportJson = document.getElementById('btnExportJson');
    this.inputImportJsonFile = document.getElementById('inputImportJsonFile');
    this.jsonPasteArea = document.getElementById('jsonPasteArea');
    this.btnApplyPastedJson = document.getElementById('btnApplyPastedJson');
    this.btnResetDataset = document.getElementById('btnResetDataset');
    this.jsonStatusMsg = document.getElementById('jsonStatusMsg');

    // Difficulty tab
    this.profKey = document.getElementById('profKey');
    this.profName = document.getElementById('profName');
    this.profTime = document.getElementById('profTime');
    this.profPass = document.getElementById('profPass');
    this.profKana = document.getElementById('profKana');
    this.profRomaji = document.getElementById('profRomaji');
    this.profZh = document.getElementById('profZh');
    this.profHideNpc = document.getElementById('profHideNpc');
    this.btnSaveProfile = document.getElementById('btnSaveProfile');
    this.savedProfilesList = document.getElementById('savedProfilesList');

    // Phrase edit tab
    this.editLevelSelect = document.getElementById('editLevelSelect');
    this.editTurnSelect = document.getElementById('editTurnSelect');
    this.editRole = document.getElementById('editRole');
    this.editNpcJa = document.getElementById('editNpcJa');
    this.editNpcKana = document.getElementById('editNpcKana');
    this.editNpcRomaji = document.getElementById('editNpcRomaji');
    this.editNpcZh = document.getElementById('editNpcZh');
    this.editAnsJa = document.getElementById('editAnsJa');
    this.editAnsKana = document.getElementById('editAnsKana');
    this.editAnsRomaji = document.getElementById('editAnsRomaji');
    this.editAnsZh = document.getElementById('editAnsZh');
    this.editTip = document.getElementById('editTip');
    this.btnSaveTurnEdit = document.getElementById('btnSaveTurnEdit');
    this.turnEditMsg = document.getElementById('turnEditMsg');

    // Progress tab
    this.toggleFreeExplore = document.getElementById('toggleFreeExplore');
    this.btnResetProgress = document.getElementById('btnResetProgress');

    // Wire events
    this.btnOpen.addEventListener('click', () => this.open());
    this.btnClose.addEventListener('click', () => this.close());
    this.modal.addEventListener('click', (e) => {
      if (e.target === this.modal) this.close();
    });

    this.tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        this.tabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        const target = tab.dataset.tab;
        this.panes.forEach((p) => p.classList.toggle('hidden', p.id !== target));
      });
    });

    this.btnExportJson.addEventListener('click', () => this._exportJson());
    this.inputImportJsonFile.addEventListener('change', (e) => this._importFile(e));
    this.btnApplyPastedJson.addEventListener('click', () => this._applyPastedJson());
    this.btnResetDataset.addEventListener('click', async () => {
      if (!confirm('確定要還原成內建的 47 關預設題庫嗎？您自訂的修改將會清除。')) return;
      clearCustomDataset();
      await this.onReloadDefault();
      this.refresh();
      this._setJsonStatus('已還原內建 47 關預設題庫！', false);
      this.showToast('已還原內建題庫');
    });

    this.btnSaveProfile.addEventListener('click', () => this._saveProfile());

    this.editLevelSelect.addEventListener('change', () => this._loadTurnToForm());
    this.editTurnSelect.addEventListener('change', () => this._loadTurnToForm());
    this.btnSaveTurnEdit.addEventListener('click', () => this._saveTurnEdit());

    this.toggleFreeExplore.addEventListener('change', () => {
      this.onSettingsChange({ freeExplore: this.toggleFreeExplore.checked });
      this.showToast(this.toggleFreeExplore.checked ? '已開啟自由探索（全 47 城解鎖）' : '已切回逐關解鎖模式');
    });

    this.btnResetProgress.addEventListener('click', () => {
      if (!confirm('確定要清除全部通關紀錄，從 Lv.1 札幌重新開始嗎？')) return;
      this.onResetProgress();
      this.close();
      this.showToast('進度已重置');
    });
  }

  open() {
    this.refresh();
    this.modal.classList.remove('hidden');
  }

  close() {
    this.modal.classList.add('hidden');
  }

  refresh() {
    const dataset = this.getDataset();
    const settings = this.getSettings();
    this.toggleFreeExplore.checked = Boolean(settings.freeExplore);
    this._renderProfilesList(dataset);
    this._populateLevelSelect(dataset);
    this._loadTurnToForm();
    this.jsonStatusMsg.textContent = '';
    this.turnEditMsg.textContent = '';
  }

  _setJsonStatus(msg, isError) {
    this.jsonStatusMsg.textContent = msg;
    this.jsonStatusMsg.classList.toggle('error', Boolean(isError));
  }

  _exportJson() {
    const data = this.getDataset();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'japan-47-dialogue-levels.json';
    a.click();
    URL.revokeObjectURL(url);
    this._setJsonStatus('已下載目前題庫 JSON 檔案！', false);
  }

  _importFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      this._parseAndApply(String(reader.result || ''));
      e.target.value = '';
    };
    reader.readAsText(file, 'utf-8');
  }

  _applyPastedJson() {
    this._parseAndApply(this.jsonPasteArea.value.trim());
  }

  _parseAndApply(text) {
    if (!text) {
      this._setJsonStatus('請先貼上或選擇 JSON 內容。', true);
      return;
    }
    try {
      const parsed = JSON.parse(text);
      const err = validateDataset(parsed);
      if (err) {
        this._setJsonStatus(`格式驗證失敗：${err}`, true);
        return;
      }
      saveCustomDataset(parsed);
      this.setDataset(parsed);
      this.refresh();
      this._setJsonStatus(`匯入成功！已載入 ${Object.keys(parsed.levels).length} 個關卡與 ${Object.keys(parsed.difficultyProfiles).length} 種難度。`, false);
      this.showToast('自訂題庫已套用！');
    } catch (ex) {
      this._setJsonStatus(`JSON 解析錯誤：${ex.message}`, true);
    }
  }

  _renderProfilesList(dataset) {
    const entries = Object.entries(dataset.difficultyProfiles || {});
    this.savedProfilesList.innerHTML = entries
      .map(([key, p]) => {
        const flags = [
          p.showKana ? '假名' : null,
          p.showRomaji ? '羅馬音' : null,
          p.showZh ? '中文' : null,
          p.hideNpcJa ? '聽力' : null,
          p.timeLimitSec > 0 ? `${p.timeLimitSec}秒` : '不限時',
          `門檻${p.minPass}題`,
        ].filter(Boolean).join('・');
        return `
          <div class="profile-item-row">
            <div>
              <strong>${p.name}</strong> <code>${key}</code>
              <div class="muted">${flags}</div>
            </div>
            <button class="mini-btn" data-edit-prof="${key}">編輯</button>
          </div>`;
      })
      .join('');

    this.savedProfilesList.querySelectorAll('[data-edit-prof]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.editProf;
        const p = dataset.difficultyProfiles[key];
        if (!p) return;
        this.profKey.value = key;
        this.profName.value = p.name;
        this.profTime.value = p.timeLimitSec || 0;
        this.profPass.value = p.minPass || 3;
        this.profKana.checked = Boolean(p.showKana);
        this.profRomaji.checked = Boolean(p.showRomaji);
        this.profZh.checked = Boolean(p.showZh);
        this.profHideNpc.checked = Boolean(p.hideNpcJa);
      });
    });
  }

  _saveProfile() {
    const key = this.profKey.value.trim().replace(/[^a-zA-Z0-9_-]/g, '');
    const name = this.profName.value.trim();
    if (!key || !name) {
      this.showToast('請輸入難度代碼與顯示名稱');
      return;
    }
    const dataset = structuredClone(this.getDataset());
    dataset.difficultyProfiles[key] = {
      name,
      showKana: this.profKana.checked,
      showRomaji: this.profRomaji.checked,
      showZh: this.profZh.checked,
      hideNpcJa: this.profHideNpc.checked,
      timeLimitSec: Math.max(0, Number(this.profTime.value) || 0),
      minPass: Math.max(1, Math.min(5, Number(this.profPass.value) || 3)),
    };
    saveCustomDataset(dataset);
    this.setDataset(dataset);
    this._renderProfilesList(dataset);
    this.showToast(`已儲存難度「${name}」！`);
  }

  _populateLevelSelect(dataset) {
    const prev = this.editLevelSelect.value || '1';
    const keys = Object.keys(dataset.levels).sort((a, b) => Number(a) - Number(b));
    this.editLevelSelect.innerHTML = keys
      .map((k) => {
        const l = dataset.levels[k];
        return `<option value="${k}">Lv.${l.id} ${l.prefZh}・${l.cityZh}</option>`;
      })
      .join('');
    if (dataset.levels[prev]) this.editLevelSelect.value = prev;
  }

  _loadTurnToForm() {
    const dataset = this.getDataset();
    const lvl = dataset.levels[this.editLevelSelect.value];
    const idx = Number(this.editTurnSelect.value) || 0;
    const turn = lvl?.turns?.[idx];
    if (!turn) return;
    const ansIdx = typeof turn.answerIndex === 'number' ? turn.answerIndex : 0;
    const ans = turn.options[ansIdx] || ['', '', '', ''];

    this.editRole.value = turn.role || '';
    this.editNpcJa.value = turn.npc[0] || '';
    this.editNpcKana.value = turn.npc[1] || '';
    this.editNpcRomaji.value = turn.npc[2] || '';
    this.editNpcZh.value = turn.npc[3] || '';
    this.editAnsJa.value = ans[0] || '';
    this.editAnsKana.value = ans[1] || '';
    this.editAnsRomaji.value = ans[2] || '';
    this.editAnsZh.value = ans[3] || '';
    this.editTip.value = turn.tip || '';
  }

  _saveTurnEdit() {
    const dataset = structuredClone(this.getDataset());
    const lvlKey = this.editLevelSelect.value;
    const idx = Number(this.editTurnSelect.value) || 0;
    const turn = dataset.levels[lvlKey]?.turns?.[idx];
    if (!turn) return;
    const ansIdx = typeof turn.answerIndex === 'number' ? turn.answerIndex : 0;

    turn.role = this.editRole.value.trim() || turn.role;
    turn.npc = [
      this.editNpcJa.value.trim(),
      this.editNpcKana.value.trim() || this.editNpcJa.value.trim(),
      this.editNpcRomaji.value.trim(),
      this.editNpcZh.value.trim(),
    ];
    turn.options[ansIdx] = [
      this.editAnsJa.value.trim(),
      this.editAnsKana.value.trim() || this.editAnsJa.value.trim(),
      this.editAnsRomaji.value.trim(),
      this.editAnsZh.value.trim(),
    ];
    turn.tip = this.editTip.value.trim();

    saveCustomDataset(dataset);
    this.setDataset(dataset);
    this.turnEditMsg.textContent = `已更新 Lv.${lvlKey} 第 ${idx + 1} 句對話！`;
    this.showToast('對話用語已儲存');
  }
}

const API_BASE = 'https://api.us.elevenlabs.io';
const AUTH_LABEL = '网页 Token';

const DEFAULT_GENERATION_SETTINGS = {
  modelId: 'eleven_v4',
  stability: 50,
  similarity: 75,
  style: 0,
  v3Stability: '0.50'
};

const AI_TEXT_ENHANCER_PORT = {
  enabled: false,
  async enhance({ text, voiceSettings }) {
    return { text, voiceSettings };
  }
};

window.ELEVEN_BATCH_AI_PORT = AI_TEXT_ENHANCER_PORT;

let appState = {
  latestCapturedToken: '',
  lastCapturedTokenAt: null,
  isGenerating: false,
  generationController: null,
  activePreview: null,
  previewRunning: false,
  draftsRevision: 0,
  folderRevision: 0,
  downloadsByFolder: {},
  exportLink: null,
  exportLinkRevision: 0,
  quotaRemaining: 0,
  continueFolderSeq: true,
  linkedDirHandle: null,
  folderScanCache: null,
  voicesList: [],
  multiVoiceEnabled: false,
  multiVoiceIds: [],
  autoVoiceSubfolder: true,
  includeVoiceInName: false,
  hiddenVoiceIds: [],
  dedupeVoiceSelect: true,
  selectedVoiceCleanupIds: new Set(),
  lastBatchSheetRows: [],
  lastCopiedSheetText: '',
  lastBatchSheetCsv: '',
  lastBatchSheetCsvPath: '',
  generationSettings: { ...DEFAULT_GENERATION_SETTINGS }
};

const DOM = {
  listContainer: document.getElementById('listContainer'),
  addCardBtn: document.getElementById('addCardBtn'),
  clearAllBtn: document.getElementById('clearAllBtn'),
  splitLongBtn: document.getElementById('splitLongBtn'),
  copySheetBtn: document.getElementById('copySheetBtn'),
  generateBtn: document.getElementById('generateBtn'),
  stopBtn: document.getElementById('stopBtn'),
  totalCharsDisplay: document.getElementById('totalCharsDisplay'),
  totalDurationDisplay: document.getElementById('totalDurationDisplay'),
  costEstimate: document.getElementById('costEstimate'),
  status: document.getElementById('status'),
  currentAliasDisplay: document.getElementById('currentAliasDisplay'),
  userQuota: document.getElementById('userQuota'),
  statusDot: document.getElementById('statusDot'),
  extractPageTokenBtn: document.getElementById('extractPageTokenBtn'),
  toggleManualTokenBtn: document.getElementById('toggleManualTokenBtn'),
  manualTokenBox: document.getElementById('manualTokenBox'),
  manualTokenInput: document.getElementById('manualTokenInput'),
  saveManualTokenBtn: document.getElementById('saveManualTokenBtn'),
  voiceSelect: document.getElementById('voiceSelect'),
  refreshVoices: document.getElementById('refreshVoices'),
  multiVoiceToggle: document.getElementById('multiVoiceToggle'),
  multiVoicePanel: document.getElementById('multiVoicePanel'),
  multiVoiceSearch: document.getElementById('multiVoiceSearch'),
  multiVoiceList: document.getElementById('multiVoiceList'),
  multiVoiceSummary: document.getElementById('multiVoiceSummary'),
  multiVoiceSelectAllBtn: document.getElementById('multiVoiceSelectAllBtn'),
  multiVoiceClearBtn: document.getElementById('multiVoiceClearBtn'),
  multiVoiceSyncCurBtn: document.getElementById('multiVoiceSyncCurBtn'),
  autoVoiceSubfolder: document.getElementById('autoVoiceSubfolder'),
  includeVoiceInName: document.getElementById('includeVoiceInName'),
  cleanVoicesBtn: document.getElementById('cleanVoicesBtn'),
  voiceCleanupModal: document.getElementById('voiceCleanupModal'),
  closeVoiceCleanupBtn: document.getElementById('closeVoiceCleanupBtn'),
  cancelVoiceCleanupBtn: document.getElementById('cancelVoiceCleanupBtn'),
  voiceCleanupSummary: document.getElementById('voiceCleanupSummary'),
  voiceCleanupSearch: document.getElementById('voiceCleanupSearch'),
  selectDuplicateVoicesBtn: document.getElementById('selectDuplicateVoicesBtn'),
  clearVoiceSelectionBtn: document.getElementById('clearVoiceSelectionBtn'),
  restoreHiddenVoicesBtn: document.getElementById('restoreHiddenVoicesBtn'),
  dedupeVoiceSelectToggle: document.getElementById('dedupeVoiceSelectToggle'),
  voiceCleanupList: document.getElementById('voiceCleanupList'),
  voiceCleanupStatus: document.getElementById('voiceCleanupStatus'),
  confirmDeleteVoicesBtn: document.getElementById('confirmDeleteVoicesBtn'),
  modelSelect: document.getElementById('modelSelect'),
  v2Settings: document.getElementById('v2Settings'),
  v3Settings: document.getElementById('v3Settings'),
  stabilitySlider: document.getElementById('stabilitySlider'),
  similaritySlider: document.getElementById('similaritySlider'),
  styleSlider: document.getElementById('styleSlider'),
  stabilityValue: document.getElementById('stabilityValue'),
  similarityValue: document.getElementById('similarityValue'),
  styleValue: document.getElementById('styleValue'),
  v3StabilitySelect: document.getElementById('v3StabilitySelect'),
  autoSplit3Min: document.getElementById('autoSplit3Min'),
  autoDelete: document.getElementById('autoDelete'),
  quickFolderInput: document.getElementById('quickFolderInput'),
  pickLocalFolderBtn: document.getElementById('pickLocalFolderBtn'),
  unlinkLocalFolderBtn: document.getElementById('unlinkLocalFolderBtn'),
  continueFolderSeq: document.getElementById('continueFolderSeq'),
  folderSeqHint: document.getElementById('folderSeqHint'),
  openFolderBtn: document.getElementById('openFolderBtn'),
  exportFolderStatus: document.getElementById('exportFolderStatus'),
  themeToggle: document.getElementById('themeToggle'),
  otherToolsBtn: document.getElementById('otherToolsBtn'),
  sidebarOtherToolsBtn: document.getElementById('sidebarOtherToolsBtn'),
  otherToolsModal: document.getElementById('otherToolsModal'),
  closeOtherToolsBtn: document.getElementById('closeOtherToolsBtn'),
  otherToolsStatus: document.getElementById('otherToolsStatus'),
  otherToolsAudioPanel: document.getElementById('otherToolsAudioPanel'),
  otherToolsAudioMeta: document.getElementById('otherToolsAudioMeta'),
  otherToolsAudioPlayer: document.getElementById('otherToolsAudioPlayer'),
  otherToolsDownloadBtn: document.getElementById('otherToolsDownloadBtn'),
  otherToolsHistoryWrap: document.getElementById('otherToolsHistoryWrap'),
  otherToolsHistoryList: document.getElementById('otherToolsHistoryList'),
  sfxPrompt: document.getElementById('sfxPrompt'),
  sfxDurationMode: document.getElementById('sfxDurationMode'),
  sfxDuration: document.getElementById('sfxDuration'),
  sfxInfluence: document.getElementById('sfxInfluence'),
  valSfxInfluence: document.getElementById('valSfxInfluence'),
  sfxLoop: document.getElementById('sfxLoop'),
  sfxAutoDownload: document.getElementById('sfxAutoDownload'),
  sfxGenerateBtn: document.getElementById('sfxGenerateBtn'),
  musicPrompt: document.getElementById('musicPrompt'),
  musicDurationMode: document.getElementById('musicDurationMode'),
  musicDurationSec: document.getElementById('musicDurationSec'),
  musicModel: document.getElementById('musicModel'),
  musicInstrumental: document.getElementById('musicInstrumental'),
  musicAutoDownload: document.getElementById('musicAutoDownload'),
  musicGenerateBtn: document.getElementById('musicGenerateBtn'),
  stsAudioFile: document.getElementById('stsAudioFile'),
  stsCustomVoiceId: document.getElementById('stsCustomVoiceId'),
  stsModel: document.getElementById('stsModel'),
  stsRemoveNoise: document.getElementById('stsRemoveNoise'),
  stsAutoDownload: document.getElementById('stsAutoDownload'),
  stsGenerateBtn: document.getElementById('stsGenerateBtn'),
  isoAudioFile: document.getElementById('isoAudioFile'),
  isoAutoDownload: document.getElementById('isoAutoDownload'),
  isoGenerateBtn: document.getElementById('isoGenerateBtn'),
  sttAudioFile: document.getElementById('sttAudioFile'),
  sttModel: document.getElementById('sttModel'),
  sttTagEvents: document.getElementById('sttTagEvents'),
  sttDiarize: document.getElementById('sttDiarize'),
  sttGenerateBtn: document.getElementById('sttGenerateBtn'),
  sttOutputText: document.getElementById('sttOutputText'),
  sttCopyBtn: document.getElementById('sttCopyBtn'),
  sttDownloadTxtBtn: document.getElementById('sttDownloadTxtBtn'),
  sttSendToQueueBtn: document.getElementById('sttSendToQueueBtn'),
  audioEffectEnv: document.getElementById('audioEffectEnv'),
  clearAudioEffectEnvBtn: document.getElementById('clearAudioEffectEnvBtn'),
  toggleMoreEffectsBtn: document.getElementById('toggleMoreEffectsBtn'),
  moreAudioEffectsPanel: document.getElementById('moreAudioEffectsPanel'),
  audioEffectFilter: document.getElementById('audioEffectFilter'),
  audioEffectNoise: document.getElementById('audioEffectNoise'),
  audioEffectSendLevel: document.getElementById('audioEffectSendLevel'),
  audioEffectDistance: document.getElementById('audioEffectDistance'),
  valEffectSend: document.getElementById('valEffectSend'),
  valEffectDistance: document.getElementById('valEffectDistance'),
  refreshAudioEffectsBtn: document.getElementById('refreshAudioEffectsBtn'),
  resetAudioEffectsBtn: document.getElementById('resetAudioEffectsBtn'),
  checkUpdateBtn: document.getElementById('checkUpdateBtn'),
  githubUpdateBanner: document.getElementById('githubUpdateBanner'),
  githubUpdateText: document.getElementById('githubUpdateText'),
  dismissUpdateBtn: document.getElementById('dismissUpdateBtn'),
  downloadUpdateBtn: document.getElementById('downloadUpdateBtn'),
  openGithubReleaseBtn: document.getElementById('openGithubReleaseBtn'),
  autoCheckUpdate: document.getElementById('autoCheckUpdate'),
  prefixTagPresetSelect: document.getElementById('prefixTagPresetSelect'),
  prefixTagInput: document.getElementById('prefixTagInput'),
  prependTagAllBtn: document.getElementById('prependTagAllBtn'),
  removePrefixTagAllBtn: document.getElementById('removePrefixTagAllBtn'),
  autoPrependTagToggle: document.getElementById('autoPrependTagToggle'),
  autoTagStyleSelect: document.getElementById('autoTagStyleSelect'),
  autoAddTagsAllBtn: document.getElementById('autoAddTagsAllBtn'),
  clearAllTagsBtn: document.getElementById('clearAllTagsBtn'),
  undoTagBtn: document.getElementById('undoTagBtn')
};

if (DOM.autoSplit3Min) {
  DOM.autoSplit3Min.checked = false;
}

document.addEventListener('DOMContentLoaded', async () => {
  initTheme();
  initEventListeners();
  initAudioEffectsAndGithubUpdate();
  initBatchTagControls();
  await loadGenerationSettings();
  await loadExportFolder();
  await loadFolderSeqSettings();
  await loadDrafts();
  await loadAuthState();
});

function initTheme() {
  chrome.storage.local.get(['theme'], (res) => {
    if (res && res.theme === 'light') document.documentElement.classList.add('light-theme');
    if (DOM.autoSplit3Min) DOM.autoSplit3Min.checked = false;
  });
}

function initEventListeners() {
  DOM.themeToggle.addEventListener('click', () => {
    const isLight = document.documentElement.classList.toggle('light-theme');
    chrome.storage.local.set({ theme: isLight ? 'light' : 'dark' });
  });

  if (DOM.autoSplit3Min) {
    DOM.autoSplit3Min.addEventListener('change', () => {
      chrome.storage.local.set({ autoSplit3Min: Boolean(DOM.autoSplit3Min.checked) });
      updateStats();
    });
  }

  if (DOM.splitLongBtn) {
    DOM.splitLongBtn.addEventListener('click', () => {
      if (appState.isGenerating) return;
      const count = splitAllOverThreeMinutesCards();
      if (count > 0) showStatus(`✂️ 已将 ${count} 段超 3 分钟文案各智能拆分为 2 份`);
    });
  }

  if (DOM.copySheetBtn) {
    DOM.copySheetBtn.addEventListener('click', () => {
      copyTextsToSheet();
    });
  }

  DOM.openFolderBtn.addEventListener('click', (event) => {
    event.preventDefault();
    openExportFolder();
  });
  const onFolderChanged = () => {
    saveExportFolder();
    const typedSub = getExportSubFolder();
    if (appState.linkedDirHandle && DOM.quickFolderInput.value.trim() !== appState.linkedDirHandle.name && typedSub !== appState.linkedDirHandle.name) {
      clearLinkedDirectoryHandle(true);
    } else {
      scheduleFolderSeqHintRefresh();
    }
  };
  DOM.quickFolderInput.addEventListener('input', onFolderChanged);
  DOM.quickFolderInput.addEventListener('change', onFolderChanged);
  if (DOM.continueFolderSeq) {
    DOM.continueFolderSeq.addEventListener('change', () => {
      appState.continueFolderSeq = Boolean(DOM.continueFolderSeq.checked);
      chrome.storage.local.set({ continueFolderSeq: appState.continueFolderSeq });
      refreshFolderSeqHint();
    });
  }
  if (DOM.unlinkLocalFolderBtn) {
    DOM.unlinkLocalFolderBtn.addEventListener('click', () => clearLinkedDirectoryHandle(false));
  }
  if (DOM.pickLocalFolderBtn) {
    DOM.pickLocalFolderBtn.addEventListener('click', async () => {
      if (appState.isGenerating) return;
      if (typeof window.showDirectoryPicker !== 'function') {
        return alert('当前浏览器环境不支持选择磁盘文件夹；您可以直接在左侧输入子文件夹名，系统会自动检测并延续编号。');
      }
      try {
        const handle = await window.showDirectoryPicker({ mode: 'readwrite' });
        if (!handle) return;
        appState.linkedDirHandle = handle;
        await helperIdbHandleOp('readwrite', s => s.put(handle, 'output_dir')).catch(() => {});
        DOM.quickFolderInput.value = handle.name || '';
        saveExportFolder();
        await refreshFolderSeqHint();
        const scan = appState.folderScanCache;
        const msg = scan && scan.maxIndex > 0
          ? `📁 已绑定「${handle.name}」：已有至 ${formatSeqNum(scan.maxIndex, scan.padWidth || 3)}，下批从 ${formatSeqNum(scan.nextIndex, scan.padWidth || 3)} 起直接写入该目录`
          : `📁 已绑定「${handle.name}」：新生成音频将直接写入该文件夹`;
        showExportFolderStatus(msg);
      } catch (err) {
        if (err && err.name === 'AbortError') return;
        showExportFolderStatus(`❌ 选择文件夹失败：${err.message || '未获得权限'}`);
      }
    });
  }
  if (DOM.multiVoiceToggle) {
    DOM.multiVoiceToggle.addEventListener('change', () => {
      appState.multiVoiceEnabled = Boolean(DOM.multiVoiceToggle.checked);
      if (appState.multiVoiceEnabled) {
        if (!appState.multiVoiceIds.length && DOM.voiceSelect && DOM.voiceSelect.value) {
          const cur = DOM.voiceSelect.value;
          if (!cur.includes('失败') && !cur.includes('等待')) appState.multiVoiceIds = [cur];
        }
        if (DOM.includeVoiceInName && !DOM.includeVoiceInName.checked && appState.includeVoiceInName === false) {
          appState.includeVoiceInName = true;
          DOM.includeVoiceInName.checked = true;
        }
      }
      saveHelperMultiVoicePrefs();
      renderMultiVoiceControls();
    });
  }
  if (DOM.autoVoiceSubfolder) {
    DOM.autoVoiceSubfolder.addEventListener('change', () => {
      appState.autoVoiceSubfolder = Boolean(DOM.autoVoiceSubfolder.checked);
      saveHelperMultiVoicePrefs();
    });
  }
  if (DOM.includeVoiceInName) {
    DOM.includeVoiceInName.addEventListener('change', () => {
      appState.includeVoiceInName = Boolean(DOM.includeVoiceInName.checked);
      saveHelperMultiVoicePrefs();
    });
  }
  if (DOM.multiVoiceSearch) {
    DOM.multiVoiceSearch.addEventListener('input', renderMultiVoiceControls);
  }
  if (DOM.multiVoiceSelectAllBtn) {
    DOM.multiVoiceSelectAllBtn.addEventListener('click', () => {
      const checkboxes = DOM.multiVoiceList && typeof DOM.multiVoiceList.querySelectorAll === 'function'
        ? DOM.multiVoiceList.querySelectorAll('input[type="checkbox"]')
        : [];
      const next = new Set(appState.multiVoiceIds || []);
      for (const cb of checkboxes) if (cb.value) next.add(cb.value);
      appState.multiVoiceIds = [...next];
      saveHelperMultiVoicePrefs();
      renderMultiVoiceControls();
    });
  }
  if (DOM.multiVoiceClearBtn) {
    DOM.multiVoiceClearBtn.addEventListener('click', () => {
      appState.multiVoiceIds = [];
      saveHelperMultiVoicePrefs();
      renderMultiVoiceControls();
    });
  }
  if (DOM.multiVoiceSyncCurBtn) {
    DOM.multiVoiceSyncCurBtn.addEventListener('click', () => {
      const cur = DOM.voiceSelect && DOM.voiceSelect.value;
      if (!cur || cur.includes('失败') || cur.includes('等待')) return;
      const next = new Set(appState.multiVoiceIds || []);
      next.add(cur);
      appState.multiVoiceIds = [...next];
      saveHelperMultiVoicePrefs();
      renderMultiVoiceControls();
    });
  }

  DOM.addCardBtn.addEventListener('click', () => addEmptyCard());
  DOM.clearAllBtn.addEventListener('click', clearAllDrafts);

  DOM.listContainer.addEventListener('input', (e) => {
    if (e.target.tagName === 'TEXTAREA') updateStats();
  });

  document.addEventListener('paste', handleGlobalPaste);
  DOM.generateBtn.addEventListener('click', startBatchGeneration);
  DOM.stopBtn.addEventListener('click', () => {
    stopGeneration();
    showStatus('🛑 已手动终止批量生成');
  });

  DOM.refreshVoices.addEventListener('click', async () => {
    DOM.refreshVoices.disabled = true;
    showStatus('🔄 正在刷新当前账号与 Token...');
    const curAuth = getActiveAuth();
    if (!curAuth || isTokenExpired(curAuth.secret)) {
      await tryExtractTokenFromOpenTabs(false);
    }
    await refreshActiveAccount();
    setTimeout(() => { DOM.refreshVoices.disabled = false; }, 1000);
  });

  if (DOM.extractPageTokenBtn) {
    DOM.extractPageTokenBtn.addEventListener('click', async () => {
      DOM.extractPageTokenBtn.disabled = true;
      showStatus('🔍 正在扫描已打开的 ElevenLabs 网页提取 Token...');
      try {
        const res = await tryExtractTokenFromOpenTabs(true);
        if (res && res.ok) {
          await refreshActiveAccount();
        }
      } finally {
        DOM.extractPageTokenBtn.disabled = false;
      }
    });
  }

  if (DOM.toggleManualTokenBtn && DOM.manualTokenBox) {
    DOM.toggleManualTokenBtn.addEventListener('click', () => {
      DOM.manualTokenBox.classList.toggle('hidden');
      if (!DOM.manualTokenBox.classList.contains('hidden') && DOM.manualTokenInput && typeof DOM.manualTokenInput.focus === 'function') {
        DOM.manualTokenInput.focus();
      }
    });
  }

  const applyManualTokenInput = async () => {
    const raw = DOM.manualTokenInput ? DOM.manualTokenInput.value : '';
    const cleaned = normalizeSecret(raw);
    if (!cleaned || cleaned.length <= 20) {
      return showStatus('⚠️ 请输入有效的 ElevenLabs Bearer Token（至少 20 个字符）');
    }
    appState.latestCapturedToken = cleaned;
    appState.lastCapturedTokenAt = Date.now();
    await chrome.storage.local.set({ token: cleaned, lastCapturedTokenAt: appState.lastCapturedTokenAt });
    if (DOM.manualTokenBox) DOM.manualTokenBox.classList.add('hidden');
    if (DOM.manualTokenInput) DOM.manualTokenInput.value = '';
    showStatus('✅ 已应用手动粘贴的 Token，正在同步账号...');
    await refreshActiveAccount();
  };

  if (DOM.saveManualTokenBtn) {
    DOM.saveManualTokenBtn.addEventListener('click', applyManualTokenInput);
  }
  if (DOM.manualTokenInput) {
    DOM.manualTokenInput.addEventListener('keydown', (e) => {
      if (e && e.key === 'Enter') {
        if (typeof e.preventDefault === 'function') e.preventDefault();
        applyManualTokenInput();
      }
    });
  }

  DOM.modelSelect.addEventListener('change', () => {
    syncSettingsPanel();
    saveGenerationSettingsFromUI();
  });

  [DOM.stabilitySlider, DOM.similaritySlider, DOM.styleSlider, DOM.v3StabilitySelect].forEach((input) => {
    input.addEventListener('input', saveGenerationSettingsFromUI);
    input.addEventListener('change', saveGenerationSettingsFromUI);
  });
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'local') return;
    if (!changes.token && !changes.lastCapturedTokenAt) return;

    appState.latestCapturedToken = changes.token?.newValue || appState.latestCapturedToken || '';
    appState.lastCapturedTokenAt = changes.lastCapturedTokenAt?.newValue || Date.now();

    if (changes.token?.newValue) {
      showStatus('✅ 已自动识别网页 Token，正在同步账号信息');
      refreshActiveAccount();
    }
  });
  initOtherTools();
  initVoiceCleanup();
}

async function loadExportFolder() {
  const revision = appState.folderRevision;
  const data = await chrome.storage.local.get('exportSubFolder');
  if (revision !== appState.folderRevision) return;
  DOM.quickFolderInput.value = typeof data.exportSubFolder === 'string' ? data.exportSubFolder : '';
  updateExportFolderHint();
}

function saveExportFolder() {
  appState.folderRevision++;
  chrome.storage.local.set({ exportSubFolder: DOM.quickFolderInput.value });
  updateExportFolderHint();
}

function getExportSubFolder() {
  return DOM.quickFolderInput.value.trim().split(/[\\/]+/)
    .map(part => part.replace(/[:*?"<>|\u0000-\u001f\u007f]/g, '_').trim().replace(/[. ]+$/g, ''))
    .filter(Boolean)
    .map(part => /^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(part) ? `_${part}` : part)
    .join('/') || '批量导出';
}

function updateExportFolderHint() {
  const folder = `ElevenLabs_Pro/${getExportSubFolder()}`;
  DOM.quickFolderInput.title = `保存到浏览器下载目录下的 ${folder}`;
  DOM.openFolderBtn.title = `打开 ${folder}（定位到已下载的音频）`;
  refreshExportLink();
  scheduleFolderSeqHintRefresh();
}

function parseAudioSequenceInfo(filePathOrName) {
  const raw = String(filePathOrName || '').trim();
  if (!raw) return null;
  const base = raw.split(/[\\/]/).pop() || '';
  if (!/\.(mp3|wav|mp4|m4a|ogg|aac|flac|webm|opus)$/i.test(base)) return null;
  const match = base.match(/^(\d+)(?:[_\-.\s]|(?=\.[^.]+$))/);
  if (!match || match[1].length > 5) return null;
  const index = Number.parseInt(match[1], 10);
  if (!Number.isFinite(index) || index < 1 || index > 99999) return null;
  const isZeroPadded = match[1].length >= 2 && match[1].startsWith('0');
  return { index, padWidth: isZeroPadded ? match[1].length : 0, basename: base };
}

function scanFolderSequences(items, targetRelDir = '', defaultPadWidth = 3) {
  const targetLower = String(targetRelDir || '').replace(/\\/g, '/').replace(/^\/+|\/+$/g, '').toLowerCase();
  let maxIndex = 0;
  let detectedPadWidth = 0;
  for (const item of items || []) {
    const nameOrPath = typeof item === 'string' ? item : item && item.filename;
    if (!nameOrPath) continue;
    if (typeof item === 'object' && (item.exists === false || (item.state && item.state !== 'complete'))) continue;
    const norm = String(nameOrPath).replace(/\\/g, '/');
    const lastSlash = norm.lastIndexOf('/');
    const basename = lastSlash >= 0 ? norm.slice(lastSlash + 1) : norm;
    if (targetLower) {
      const parentLower = (lastSlash >= 0 ? norm.slice(0, lastSlash) : '').toLowerCase();
      if (!parentLower || (parentLower !== targetLower && !parentLower.endsWith('/' + targetLower))) continue;
    }
    const parsed = parseAudioSequenceInfo(basename);
    if (!parsed) continue;
    if (parsed.index > maxIndex) maxIndex = parsed.index;
    if (parsed.padWidth > detectedPadWidth) detectedPadWidth = parsed.padWidth;
  }
  const padWidth = detectedPadWidth > 0 ? detectedPadWidth : Math.max(0, Number(defaultPadWidth) || 0);
  return { maxIndex, padWidth, nextIndex: maxIndex + 1 };
}

function formatSeqNum(index, padWidth = 3) {
  const n = Math.max(1, Number(index) || 1);
  return padWidth > 0 ? String(n).padStart(padWidth, '0') : String(n);
}

let helperDirDbPromise = null;
function openHelperDirDb() {
  if (typeof indexedDB === 'undefined') return Promise.reject(new Error('IndexedDB unavailable'));
  if (!helperDirDbPromise) {
    helperDirDbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open('elevenlabs-helper-handles', 1);
      req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains('handles')) req.result.createObjectStore('handles'); };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => { helperDirDbPromise = null; reject(req.error); };
    });
  }
  return helperDirDbPromise;
}

async function helperIdbHandleOp(mode, fn) {
  const db = await openHelperDirDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('handles', mode);
    const req = fn(tx.objectStore('handles'));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = () => reject(tx.error);
  });
}

async function ensureHelperDirPermission(handle, mode = 'readwrite', promptUser = false) {
  if (!handle) return false;
  if (typeof handle.queryPermission !== 'function') return true;
  try {
    const cur = await handle.queryPermission({ mode });
    if (cur === 'granted') return true;
    if (!promptUser || typeof handle.requestPermission !== 'function') return false;
    return (await handle.requestPermission({ mode })) === 'granted';
  } catch (_) { return false; }
}

function sanitizeHelperPathSegment(name, fallback = 'voice') {
  const clean = String(name || '')
    .replace(/[\\/:*?"<>|\u0000-\u001f\u007f]/g, '_')
    .replace(/\s+/g, ' ')
    .replace(/^\.+|[. ]+$/g, '')
    .trim()
    .slice(0, 36)
    .replace(/^\.+|[. ]+$/g, '');
  if (!clean || clean === '.' || clean === '..') return fallback;
  return /^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(clean) ? `_${clean}` : clean;
}

async function resolveHelperVoiceSubDirHandle(rootHandle, voiceName) {
  if (!rootHandle) return null;
  if (typeof rootHandle.getDirectoryHandle !== 'function') return rootHandle;
  const dirName = sanitizeHelperPathSegment(voiceName, 'voice');
  return await rootHandle.getDirectoryHandle(dirName, { create: true });
}

async function loadFolderSeqSettings() {
  try {
    const data = await chrome.storage.local.get([
      'continueFolderSeq',
      'multiVoiceEnabled',
      'multiVoiceIds',
      'autoVoiceSubfolder',
      'includeVoiceInName'
    ]);
    appState.continueFolderSeq = data?.continueFolderSeq !== false;
    appState.multiVoiceEnabled = Boolean(data?.multiVoiceEnabled);
    appState.multiVoiceIds = Array.isArray(data?.multiVoiceIds) ? data.multiVoiceIds.filter(v => typeof v === 'string' && v.trim()) : [];
    appState.autoVoiceSubfolder = data?.autoVoiceSubfolder !== false;
    appState.includeVoiceInName = Boolean(data?.includeVoiceInName);
  } catch (_) {
    appState.continueFolderSeq = true;
    appState.multiVoiceEnabled = false;
    appState.multiVoiceIds = [];
    appState.autoVoiceSubfolder = true;
    appState.includeVoiceInName = false;
  }
  if (DOM.continueFolderSeq) DOM.continueFolderSeq.checked = appState.continueFolderSeq;
  if (DOM.multiVoiceToggle) DOM.multiVoiceToggle.checked = appState.multiVoiceEnabled;
  if (DOM.autoVoiceSubfolder) DOM.autoVoiceSubfolder.checked = appState.autoVoiceSubfolder;
  if (DOM.includeVoiceInName) DOM.includeVoiceInName.checked = appState.includeVoiceInName;
  if (DOM.multiVoicePanel && DOM.multiVoicePanel.classList) DOM.multiVoicePanel.classList.toggle('hidden', !appState.multiVoiceEnabled);
  try {
    const handle = await helperIdbHandleOp('readonly', s => s.get('output_dir'));
    if (handle && typeof handle === 'object' && handle.name) {
      appState.linkedDirHandle = handle;
      if (!DOM.quickFolderInput.value.trim()) DOM.quickFolderInput.value = handle.name;
    }
  } catch (_) { appState.linkedDirHandle = null; }
  await refreshFolderSeqHint();
}

async function clearLinkedDirectoryHandle(silent = false) {
  appState.linkedDirHandle = null;
  await helperIdbHandleOp('readwrite', s => s.delete('output_dir')).catch(() => {});
  if (DOM.unlinkLocalFolderBtn) DOM.unlinkLocalFolderBtn.classList.add('hidden');
  if (!silent) showExportFolderStatus('已取消绑定本地文件夹，改回保存到浏览器默认下载目录');
  await refreshFolderSeqHint();
}

async function scanCurrentFolderSequence(overrideSubFolder = null, overrideDirHandle = null) {
  const effectiveSub = overrideSubFolder !== null ? overrideSubFolder : getExportSubFolder();
  const effectiveHandle = overrideDirHandle !== null ? overrideDirHandle : appState.linkedDirHandle;
  const relDir = `ElevenLabs_Pro/${effectiveSub}`;
  if (effectiveHandle) {
    const ok = await ensureHelperDirPermission(effectiveHandle, 'read', false);
    if (!ok) return { source: 'local_locked', dirName: effectiveHandle.name, maxIndex: 0, padWidth: 3, nextIndex: 1 };
    const names = [];
    for await (const entry of effectiveHandle.values()) if (entry && entry.kind === 'file' && entry.name) names.push(entry.name);
    return { source: 'local', dirName: effectiveHandle.name, ...scanFolderSequences(names, '', 3) };
  }
  try {
    const items = await chrome.downloads.search({ exists: true, state: 'complete' });
    return { source: 'downloads', dirName: relDir, ...scanFolderSequences(items, relDir, 3) };
  } catch (_) {
    return { source: 'downloads', dirName: relDir, maxIndex: 0, padWidth: 3, nextIndex: 1 };
  }
}

let helperFolderScanRev = 0;
let helperFolderScanTimer = null;
async function refreshFolderSeqHint() {
  const rev = ++helperFolderScanRev;
  if (DOM.unlinkLocalFolderBtn) DOM.unlinkLocalFolderBtn.classList.toggle('hidden', !appState.linkedDirHandle);
  try {
    const scan = await scanCurrentFolderSequence();
    if (rev !== helperFolderScanRev) return;
    appState.folderScanCache = scan;
    if (!DOM.folderSeqHint) return;
    const fmt = n => formatSeqNum(n, scan.padWidth || 3);
    if (scan.source === 'local_locked') DOM.folderSeqHint.textContent = `📁 ${scan.dirName} (需授权)`;
    else if (appState.continueFolderSeq === false) DOM.folderSeqHint.textContent = '已关闭续排 · 从 001 起';
    else if (scan.maxIndex > 0) DOM.folderSeqHint.textContent = `${appState.linkedDirHandle ? '📁 ' : ''}已有至 ${fmt(scan.maxIndex)} · 从 ${fmt(scan.nextIndex)} 起`;
    else DOM.folderSeqHint.textContent = `${appState.linkedDirHandle ? `📁 ${scan.dirName} · ` : ''}下批从 ${fmt(1)} 起`;
  } catch (_) {
    if (DOM.folderSeqHint) DOM.folderSeqHint.textContent = '下批从 001 起';
  }
}

function scheduleFolderSeqHintRefresh() {
  if (typeof setTimeout !== 'function') return refreshFolderSeqHint();
  clearTimeout(helperFolderScanTimer);
  helperFolderScanTimer = setTimeout(() => { refreshFolderSeqHint(); }, 180);
}

async function writeBlobToHelperDirectory(dirHandle, basename, blob) {
  const dot = basename.lastIndexOf('.');
  const stem = dot > 0 ? basename.slice(0, dot) : basename;
  const ext = dot > 0 ? basename.slice(dot) : '';
  let candidate = basename;
  for (let attempt = 1; attempt <= 200; attempt++) {
    let exists = false;
    try { await dirHandle.getFileHandle(candidate, { create: false }); exists = true; } catch (_) {}
    if (!exists) break;
    candidate = `${stem} (${attempt})${ext}`;
  }
  const fh = await dirHandle.getFileHandle(candidate, { create: true });
  const w = await fh.createWritable();
  await w.write(blob);
  await w.close();
  return candidate;
}

async function findExportDownload(subFolder) {
  const storageKey = `exportDownload:${subFolder}`;
  const saved = await chrome.storage.local.get(storageKey);
  const downloadId = appState.downloadsByFolder[subFolder] ?? saved[storageKey];
  if (Number.isInteger(downloadId)) {
    const [item] = await chrome.downloads.search({ id: downloadId });
    if (item && item.exists !== false && ['complete', 'in_progress'].includes(item.state)) return item;
  }
  const folder = `ElevenLabs_Pro/${subFolder}`;
  const escapedParts = folder.split('/').map(part => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const separator = '[\\\\/]';
  const filenameRegex = `${separator}${escapedParts.join(separator)}${separator}[^\\\\/]+$`;
  const [item] = await chrome.downloads.search({ filenameRegex, exists: true, state: 'complete', limit: 1, orderBy: ['-startTime'] });
  return item;
}

async function refreshExportLink() {
  const revision = ++appState.exportLinkRevision;
  const subFolder = getExportSubFolder();
  appState.exportLink = null;
  DOM.openFolderBtn.href = '#';
  try {
    const item = await findExportDownload(subFolder);
    if (revision !== appState.exportLinkRevision || subFolder !== getExportSubFolder()) return;
    if (item?.state === 'complete' && item.filename) {
      appState.exportLink = { subFolder, item };
      DOM.openFolderBtn.title = `打开下载位置：${item.filename.replace(/[\\/][^\\/]+$/, '')}`;
    }
  } catch (err) {
    DOM.openFolderBtn.title = `读取下载位置失败：${err.message}`;
  }
}

function showExportFolderStatus(message) {
  DOM.exportFolderStatus.textContent = message;
  showStatus(message);
}

async function openExportFolder() {
  const subFolder = getExportSubFolder();
  const folder = `ElevenLabs_Pro/${subFolder}`;
  showExportFolderStatus('📂 正在打开下载位置...');
  try {
    // 已加载的记录直接调用系统定位接口，保持点击即打开的行为。
    const cached = appState.exportLink;
    const item = cached?.subFolder === subFolder ? cached.item : await findExportDownload(subFolder);
    if (item?.state === 'in_progress') {
      showExportFolderStatus('⏳ 音频正在保存，下载完成后可打开所在文件夹。');
      return;
    }
    if (!item?.filename) {
      showExportFolderStatus(`📂 请先在 ${folder} 中生成音频。若文件已移动或下载记录已清除，无法定位。`);
      return;
    }
    // 在 Windows 文件资源管理器中打开所在文件夹并选中音频。
    chrome.downloads.show(item.id);
    showExportFolderStatus(`📂 已请求在文件资源管理器中打开：${item.filename.replace(/[\\/][^\\/]+$/, '')}`);
  } catch (err) {
    showExportFolderStatus(`❌ 打开保存位置失败：${err.message}`);
  }
}

function waitForDownload(downloadId, signal) {
  return new Promise((resolve, reject) => {
    let settled = false;
    let pollTimer = null;
    let safetyTimer = null;
    const finish = (error) => {
      if (settled) return;
      settled = true;
      chrome.downloads.onChanged.removeListener(onChanged);
      if (signal && typeof signal.removeEventListener === 'function') {
        signal.removeEventListener('abort', onAbort);
      }
      if (pollTimer && typeof clearInterval === 'function') clearInterval(pollTimer);
      if (safetyTimer && typeof clearTimeout === 'function') clearTimeout(safetyTimer);
      error ? reject(error) : resolve();
    };
    const onAbort = () => finish(signal?.reason || new Error('已取消下载等待'));
    if (signal && typeof signal.addEventListener === 'function') {
      if (signal.aborted) return onAbort();
      signal.addEventListener('abort', onAbort, { once: true });
    }
    const onChanged = (delta) => {
      if (delta.id !== downloadId) return;
      if (delta.state?.current === 'complete') finish();
      else if (delta.state?.current === 'interrupted' || delta.error) {
        finish(new Error(`音频下载失败：${delta.error?.current || '下载被中断'}`));
      }
    };
    chrome.downloads.onChanged.addListener(onChanged);
    // 小文件可能在注册监听之前就已完成，因此也核对一次当前状态。
    const checkDownloadState = (allowMissing) => {
      chrome.downloads.search({ id: downloadId }).then(([item]) => {
        if (!item) {
          if (!allowMissing) finish(new Error('找不到音频下载记录'));
        } else if (item.state === 'complete') {
          finish();
        } else if (item.state === 'interrupted') {
          finish(new Error(`音频下载失败：${item.error || '下载被中断'}`));
        }
      }, finish);
    };
    checkDownloadState(false);
    if (!settled && typeof setTimeout === 'function' && typeof setInterval === 'function') {
      pollTimer = setInterval(() => checkDownloadState(true), 600);
      safetyTimer = setTimeout(() => finish(), 12000);
    }
  });
}

async function downloadAudio(blob, filename, subFolder, signal) {
  const url = URL.createObjectURL(blob);
  try {
    let downloadId;
    try {
      downloadId = await chrome.downloads.download({ url, filename, saveAs: false });
    } catch (downloadErr) {
      const safeFallback = `ElevenLabs_Pro/${subFolder || '批量导出'}/audio_${Date.now()}.mp3`;
      downloadId = await chrome.downloads.download({ url: url, filename: safeFallback, saveAs: false });
    }
    appState.downloadsByFolder[subFolder] = downloadId;
    await chrome.storage.local.set({ [`exportDownload:${subFolder}`]: downloadId });
    await waitForDownload(downloadId, signal);
    await refreshExportLink();
  } finally {
    // download() 仅代表开始下载；必须等文件保存完成才能释放音频 URL。
    URL.revokeObjectURL(url);
  }
}

function stopGeneration() {
  stopActivePreview();
  appState.isGenerating = false;
  appState.generationController?.abort();
}

function clearAllDrafts() {
  stopGeneration();
  DOM.listContainer.replaceChildren();
  updateStats();
  showStatus('✅ 已清空所有文案和保存的草稿');
}

async function loadGenerationSettings() {
  const data = await chrome.storage.local.get('generationSettings');
  appState.generationSettings = {
    ...DEFAULT_GENERATION_SETTINGS,
    ...(data.generationSettings || {}),
    // 每次打开或刷新都以 V4 开始，其他声音参数继续保留。
    modelId: 'eleven_v4'
  };
  applyGenerationSettingsToUI();
}

function applyGenerationSettingsToUI() {
  const settings = appState.generationSettings;
  if ([...DOM.modelSelect.options].some(option => option.value === settings.modelId)) {
    DOM.modelSelect.value = settings.modelId;
  }
  DOM.stabilitySlider.value = settings.stability;
  DOM.similaritySlider.value = settings.similarity;
  DOM.styleSlider.value = settings.style;
  DOM.v3StabilitySelect.value = settings.v3Stability;
  updateSliderLabels();
  syncSettingsPanel();
}

function saveGenerationSettingsFromUI() {
  updateSliderLabels();
  syncSettingsPanel();
  appState.generationSettings = {
    modelId: DOM.modelSelect.value,
    stability: Number(DOM.stabilitySlider.value),
    similarity: Number(DOM.similaritySlider.value),
    style: Number(DOM.styleSlider.value),
    v3Stability: DOM.v3StabilitySelect.value
  };
  chrome.storage.local.set({ generationSettings: appState.generationSettings });
}

function updateSliderLabels() {
  DOM.stabilityValue.textContent = toVoiceSettingValue(DOM.stabilitySlider.value).toFixed(2);
  DOM.similarityValue.textContent = toVoiceSettingValue(DOM.similaritySlider.value).toFixed(2);
  DOM.styleValue.textContent = toVoiceSettingValue(DOM.styleSlider.value).toFixed(2);
}

function syncSettingsPanel() {
  const isV3 = DOM.modelSelect.value === 'eleven_v3';
  const isV4 = DOM.modelSelect.value === 'eleven_v4';
  DOM.v2Settings.classList.toggle('hidden', isV3);
  DOM.v3Settings.classList.toggle('hidden', !isV3);
  DOM.styleSlider.closest('.slider-row').classList.toggle('hidden', isV4);
}

async function loadAuthState() {
  const data = await chrome.storage.local.get([
    'token',
    'lastCapturedTokenAt'
  ]);

  appState.latestCapturedToken = data.token || '';
  appState.lastCapturedTokenAt = data.lastCapturedTokenAt || null;
  if (!appState.latestCapturedToken || isTokenExpired(appState.latestCapturedToken)) {
    await tryExtractTokenFromOpenTabs(false);
  }
  await refreshActiveAccount();
}

function normalizeSecret(secret) {
  let trimmed = String(secret || '').trim();
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    trimmed = trimmed.slice(1, -1).trim();
  }
  trimmed = trimmed.replace(/^authorization\s*:\s*/i, '').trim();
  return trimmed.replace(/^Bearer\s+/i, '').trim();
}

function parseJwtExpMs(token) {
  try {
    const parts = String(token || '').split('.');
    if (parts.length < 2) return 0;
    const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const jsonStr = typeof atob === 'function' ? atob(b64) : '';
    if (!jsonStr) return 0;
    const data = JSON.parse(jsonStr);
    return Number(data && data.exp) ? Number(data.exp) * 1000 : 0;
  } catch (_) {
    return 0;
  }
}

function isTokenExpired(token) {
  const expMs = parseJwtExpMs(token);
  return Boolean(expMs && expMs <= Date.now() + 5000);
}

async function tryExtractTokenFromOpenTabs(manual = false) {
  if (typeof chrome === 'undefined' || !chrome.runtime || typeof chrome.runtime.sendMessage !== 'function') {
    if (manual) showStatus('⚠️ 当前环境不支持读取浏览器标签页');
    return { ok: false, tabCount: 0 };
  }
  try {
    const res = await new Promise((resolve) => {
      try {
        chrome.runtime.sendMessage({ action: 'extractTokenFromTabs' }, (reply) => {
          if (chrome.runtime && chrome.runtime.lastError) resolve({ ok: false, tabCount: 0 });
          else resolve(reply || { ok: false, tabCount: 0 });
        });
      } catch (_) {
        resolve({ ok: false, tabCount: 0 });
      }
    });
    if (res && res.ok && res.token) {
      appState.latestCapturedToken = res.token;
      appState.lastCapturedTokenAt = Date.now();
      if (manual) showStatus('✅ 已成功从已打开的 ElevenLabs 网页提取到最新 Token！');
      return res;
    }
    const stored = await chrome.storage.local.get(['token', 'lastCapturedTokenAt']);
    if (stored && stored.token && !isTokenExpired(stored.token)) {
      appState.latestCapturedToken = stored.token;
      appState.lastCapturedTokenAt = stored.lastCapturedTokenAt || Date.now();
      return { ok: true, token: stored.token };
    }
    if (manual) {
      if (!res || !res.tabCount) {
        showStatus('⚠️ 未找到已打开的 elevenlabs.io 标签页，请先在浏览器打开并登录 ElevenLabs');
      } else if (res.expiredFound) {
        showStatus('⚠️ 网页中的登录凭据已过期，请切回 ElevenLabs 网页刷新一下或点击一次播放/生成');
      } else {
        showStatus('⚠️ 暂未读取到新 Token，请切回 ElevenLabs 网页刷新或点一次生成按钮');
      }
    }
    return res || { ok: false };
  } catch (_) {
    return { ok: false };
  }
}

function getActiveAuth() {
  if (!appState.latestCapturedToken) return null;

  return {
    mode: 'token',
    name: '自动识别 Token',
    secret: normalizeSecret(appState.latestCapturedToken),
    temporary: false
  };
}

function formatTime(timestamp) {
  const date = new Date(timestamp);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${mm}-${dd} ${hh}:${min}`;
}

async function refreshActiveAccount() {
  let auth = getActiveAuth();
  if (!auth || isTokenExpired(auth.secret)) {
    const extracted = await tryExtractTokenFromOpenTabs(false);
    if (extracted && extracted.ok) auth = getActiveAuth();
  }
  if (!auth) {
    appState.quotaRemaining = 0;
    DOM.currentAliasDisplay.textContent = '等待自动识别 Token';
    DOM.currentAliasDisplay.style.color = '#ef4444';
    DOM.statusDot.style.background = '#ef4444';
    DOM.userQuota.textContent = '请打开 ElevenLabs 网页或点下方「提取网页 Token」';
    DOM.voiceSelect.innerHTML = '<option>等待账号...</option>';
    return;
  }

  const expired = isTokenExpired(auth.secret);
  DOM.currentAliasDisplay.textContent = expired ? `${AUTH_LABEL}: 已过期 (请刷新网页)` : `${AUTH_LABEL}: ${auth.name}${auth.temporary ? '（未保存）' : ''}`;
  DOM.currentAliasDisplay.style.color = expired ? '#f59e0b' : '#10b981';
  DOM.statusDot.style.background = expired ? '#f59e0b' : '#10b981';
  await fetchQuota(auth);
  await fetchVoices(auth);
}

async function fetchQuota(auth = getActiveAuth(), allowRetryExtract = true) {
  if (!auth) return;
  DOM.userQuota.textContent = '🔄 获取额度中...';
  DOM.userQuota.style.color = 'var(--text-sub)';

  try {
    const res = await fetch(`${API_BASE}/v1/user?t=${Date.now()}`, {
      method: 'GET',
      headers: buildAuthHeaders(auth, { 'Cache-Control': 'no-cache' })
    });
    if (!res.ok) {
      if (res.status === 401 && allowRetryExtract) {
        const refetched = await tryExtractTokenFromOpenTabs(false);
        if (refetched && refetched.ok && refetched.token && refetched.token !== auth.secret) {
          return await fetchQuota(getActiveAuth(), false);
        }
      }
      throw new Error(await readResponseError(res));
    }

    const data = await res.json();
    const used = Number(data.subscription?.character_count || 0);
    const total = Number(data.subscription?.character_limit || 0);
    appState.quotaRemaining = Math.max(total - used, 0);

    DOM.userQuota.textContent = `额度: ${used} / ${total} (剩余 ${appState.quotaRemaining})`;
    DOM.userQuota.style.color = appState.quotaRemaining < 1000 ? '#ef4444' : 'var(--text-sub)';
    DOM.currentAliasDisplay.textContent = `${AUTH_LABEL}: ${auth.name}`;
    DOM.currentAliasDisplay.style.color = '#10b981';
    DOM.statusDot.style.background = '#10b981';
  } catch (err) {
    appState.quotaRemaining = 0;
    DOM.userQuota.textContent = `❌ 额度获取失败: ${err.message}`;
    DOM.userQuota.style.color = '#ef4444';
  }
}

async function fetchVoices(auth = getActiveAuth(), allowRetryExtract = true) {
  if (!auth) return;
  DOM.voiceSelect.innerHTML = '<option>加载声音列表中...</option>';

  try {
    const pref = await chrome.storage.local.get(['hiddenVoiceIds', 'dedupeVoiceSelect']);
    if (Array.isArray(pref?.hiddenVoiceIds)) appState.hiddenVoiceIds = pref.hiddenVoiceIds;
    if (pref?.dedupeVoiceSelect !== undefined) appState.dedupeVoiceSelect = Boolean(pref.dedupeVoiceSelect);
    if (DOM.dedupeVoiceSelectToggle) DOM.dedupeVoiceSelectToggle.checked = appState.dedupeVoiceSelect;

    const allVoices = [];
    let nextPageToken = '';
    for (let page = 0; page < 3; page++) {
      const pageUrl = nextPageToken
        ? `${API_BASE}/v2/voices?page_size=100&next_page_token=${encodeURIComponent(nextPageToken)}`
        : `${API_BASE}/v2/voices?page_size=100`;
      const res = await fetch(pageUrl, {
        headers: buildAuthHeaders(auth)
      });
      if (!res.ok) {
        if (res.status === 401 && allowRetryExtract) {
          const refetched = await tryExtractTokenFromOpenTabs(false);
          if (refetched && refetched.ok && refetched.token && refetched.token !== auth.secret) {
            return await fetchVoices(getActiveAuth(), false);
          }
        }
        throw new Error(await readResponseError(res));
      }

      const data = await res.json();
      if (data?.detail?.status === 'invalid_authorization_header') {
        throw new Error('凭据已过期或无效，请在 ElevenLabs 网页刷新一下');
      }
      const batch = Array.isArray(data.voices) ? data.voices : [];
      allVoices.push(...batch);
      if (data.has_more && data.next_page_token) {
        nextPageToken = data.next_page_token;
      } else {
        break;
      }
    }

    if (allVoices.length === 0) throw new Error('没有读取到声音');
    appState.voicesList = allVoices;
    renderVoiceSelectOptions();
    showStatus('✅ 账号、余额与声音库已同步');
  } catch (err) {
    DOM.voiceSelect.innerHTML = '<option>声音获取失败</option>';
    showStatus(`❌ ${err.message}`);
  }
}

function normalizeVoiceNameKey(name) {
  return String(name || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

function addSelectOption(selectEl, text, value) {
  if (!selectEl) return;
  if (typeof Option === 'function' && typeof selectEl.add === 'function') {
    selectEl.add(new Option(text, value));
  } else {
    const opt = document.createElement('option');
    opt.textContent = text;
    opt.value = value;
    if (typeof selectEl.appendChild === 'function') selectEl.appendChild(opt);
  }
}

function analyzeVoicesForCleanup() {
  const hiddenSet = new Set(Array.isArray(appState.hiddenVoiceIds) ? appState.hiddenVoiceIds : []);
  const visibleVoices = (Array.isArray(appState.voicesList) ? appState.voicesList : []).filter(v => v && v.voice_id && !hiddenSet.has(v.voice_id));
  const groupsByName = new Map();
  for (const voice of visibleVoices) {
    const key = normalizeVoiceNameKey(voice.name);
    if (!key) continue;
    const list = groupsByName.get(key) || [];
    list.push(voice);
    groupsByName.set(key, list);
  }

  const duplicateGroups = [];
  const duplicateExtraIds = [];
  const singleCustomVoices = [];
  for (const [, group] of groupsByName.entries()) {
    if (group.length > 1) {
      duplicateGroups.push(group);
      for (let i = 1; i < group.length; i++) {
        if (group[i].category !== 'premade') {
          duplicateExtraIds.push(group[i].voice_id);
        }
      }
    } else if (group[0] && group[0].category !== 'premade') {
      singleCustomVoices.push(group[0]);
    }
  }

  return {
    visibleVoices,
    duplicateGroups,
    duplicateExtraIds,
    singleCustomVoices,
    hiddenCount: hiddenSet.size
  };
}

function renderVoiceSelectOptions() {
  if (!DOM.voiceSelect) return;
  const previousValue = DOM.voiceSelect.value;
  const { visibleVoices, duplicateExtraIds } = analyzeVoicesForCleanup();

  if (DOM.cleanVoicesBtn) {
    const dupCount = duplicateExtraIds.length;
    DOM.cleanVoicesBtn.textContent = dupCount > 0 ? `🧹 清理重名 (${dupCount})` : '🧹 清理声音';
    DOM.cleanVoicesBtn.classList.toggle('has-dups', dupCount > 0);
  }

  DOM.voiceSelect.innerHTML = '';
  if (typeof DOM.voiceSelect.replaceChildren === 'function') {
    DOM.voiceSelect.replaceChildren();
  }

  const seenNames = new Map();
  const addedVoiceIds = new Set();
  for (const v of visibleVoices) {
    const nameKey = normalizeVoiceNameKey(v.name);
    const count = (seenNames.get(nameKey) || 0) + 1;
    seenNames.set(nameKey, count);
    if (appState.dedupeVoiceSelect && count > 1) {
      continue;
    }
    const label = count > 1 ? `${v.name} (#${count} · ${String(v.voice_id).slice(-4)})` : v.name;
    addSelectOption(DOM.voiceSelect, label, v.voice_id);
    addedVoiceIds.add(v.voice_id);
  }

  if (previousValue && addedVoiceIds.has(previousValue)) {
    DOM.voiceSelect.value = previousValue;
  }
  renderMultiVoiceControls();
}

function saveHelperMultiVoicePrefs() {
  try {
    chrome.storage.local.set({
      multiVoiceEnabled: Boolean(appState.multiVoiceEnabled),
      multiVoiceIds: Array.isArray(appState.multiVoiceIds) ? appState.multiVoiceIds : [],
      autoVoiceSubfolder: appState.autoVoiceSubfolder !== false,
      includeVoiceInName: Boolean(appState.includeVoiceInName)
    });
  } catch (_) {}
}

function resolveHelperVoiceName(voiceId) {
  const id = String(voiceId || '').trim();
  if (!id) return '';
  const match = (Array.isArray(appState.voicesList) ? appState.voicesList : []).find(v => v && v.voice_id === id);
  if (match && match.name) return String(match.name);
  if (DOM.voiceSelect && DOM.voiceSelect.options) {
    const opt = Array.from(DOM.voiceSelect.options).find(o => o.value === id);
    if (opt && opt.textContent) return opt.textContent.replace(/\s*\(#\d+\s*·.*\)$/, '').trim();
  }
  return id;
}

function getSelectedHelperMultiVoiceTargets() {
  const ids = Array.isArray(appState.multiVoiceIds) ? appState.multiVoiceIds : [];
  const seen = new Set();
  const out = [];
  for (const rawId of ids) {
    const id = String(rawId || '').trim();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    out.push({ voiceId: id, voiceName: resolveHelperVoiceName(id) || id });
  }
  return out;
}

function renderMultiVoiceControls() {
  if (!DOM.multiVoiceList || !DOM.multiVoiceSummary) return;
  if (DOM.multiVoicePanel && DOM.multiVoicePanel.classList) {
    DOM.multiVoicePanel.classList.toggle('hidden', !appState.multiVoiceEnabled);
  }
  const checkedSet = new Set(Array.isArray(appState.multiVoiceIds) ? appState.multiVoiceIds : []);
  const hiddenSet = new Set(Array.isArray(appState.hiddenVoiceIds) ? appState.hiddenVoiceIds : []);
  const query = DOM.multiVoiceSearch && DOM.multiVoiceSearch.value ? DOM.multiVoiceSearch.value.trim().toLowerCase() : '';
  const rawList = (Array.isArray(appState.voicesList) ? appState.voicesList : []).filter(v => v && v.voice_id && !hiddenSet.has(v.voice_id));
  const items = [];
  const seen = new Set();
  for (const v of rawList) {
    if (seen.has(v.voice_id)) continue;
    seen.add(v.voice_id);
    items.push({ id: v.voice_id, name: String(v.name || v.voice_id), category: v.category || '' });
  }
  for (const id of checkedSet) {
    if (id && !seen.has(id)) {
      seen.add(id);
      items.unshift({ id, name: resolveHelperVoiceName(id) || id, category: 'custom' });
    }
  }
  items.sort((a, b) => (a.category === 'premade' ? 1 : 0) - (b.category === 'premade' ? 1 : 0) || a.name.localeCompare(b.name));
  const visible = items.filter(item => !query || checkedSet.has(item.id) || item.name.toLowerCase().includes(query) || item.id.toLowerCase().includes(query));
  if (typeof DOM.multiVoiceList.replaceChildren === 'function') DOM.multiVoiceList.replaceChildren();
  else DOM.multiVoiceList.innerHTML = '';
  if (!visible.length) {
    const tip = document.createElement('div');
    tip.className = 'empty-tip';
    tip.textContent = items.length ? '无匹配声音' : '暂无可用声音，请先刷新列表';
    if (typeof DOM.multiVoiceList.appendChild === 'function') DOM.multiVoiceList.appendChild(tip);
  } else if (typeof DOM.multiVoiceList.appendChild === 'function') {
    for (const item of visible) {
      const row = document.createElement('div');
      const isChecked = checkedSet.has(item.id);
      row.className = 'multi-voice-item' + (isChecked ? ' checked' : '');
      const label = document.createElement('label');
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.value = item.id;
      cb.checked = isChecked;
      if (typeof cb.addEventListener === 'function') {
        cb.addEventListener('change', () => {
          const next = new Set(appState.multiVoiceIds || []);
          if (cb.checked) next.add(item.id);
          else next.delete(item.id);
          appState.multiVoiceIds = [...next];
          saveHelperMultiVoicePrefs();
          renderMultiVoiceControls();
        });
      }
      const span = document.createElement('span');
      span.className = 'multi-voice-name';
      span.textContent = (item.category === 'premade' ? '' : '★ ') + item.name;
      span.title = `${item.name} (${item.id})`;
      label.appendChild(cb);
      label.appendChild(span);
      row.appendChild(label);
      DOM.multiVoiceList.appendChild(row);
    }
  }
  const selectedCount = getSelectedHelperMultiVoiceTargets().length;
  DOM.multiVoiceSummary.textContent = appState.multiVoiceEnabled ? `已选 ${selectedCount} 个声音` : '单声模式';
  updateStats();
}

function buildAuthHeaders(auth, extraHeaders = {}) {
  const headers = { ...extraHeaders };
  headers.authorization = `Bearer ${normalizeSecret(auth.secret)}`;
  return headers;
}

async function readResponseError(response) {
  const text = await response.text();
  if (!text) return `HTTP ${response.status}`;
  try {
    const data = JSON.parse(text);
    return data.detail?.message || data.detail?.status || data.message || `HTTP ${response.status}`;
  } catch {
    return text.slice(0, 120);
  }
}

const SPLIT_REASON_LABELS = {
  paragraph: '段落换行处',
  transition: '转折句末处',
  sentence: '完整句末处',
  semicolon: '分号/停顿处',
  clause: '分句逗号处',
  space: '词语空格处',
  midpoint: '时长中点处'
};

function extractFirstSentence(text) {
  const normalized = String(text || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim();
  if (!normalized) return '';
  const leadingTagsMatch = normalized.match(/^(?:\[[^\]\n]{1,300}\]\s*)+/);
  const prefix = leadingTagsMatch ? leadingTagsMatch[0].replace(/\s*\n\s*/g, ' ').trim() + ' ' : '';
  const restText = leadingTagsMatch ? normalized.slice(leadingTagsMatch[0].length).trim() : normalized;
  if (!restText) return prefix.trim().slice(0, 300);

  const firstLine = restText.split('\n').map(line => line.trim()).find(Boolean) || '';
  if (!firstLine) return prefix.trim();
  const body = firstLine;

  const sentenceMatch = body.match(/^[\s\S]*?(?:[。！？!?；;]+|\.{3,}|…+|\.(?!\d)(?=\s|$|["'”’）)\]}]))["'”’）)\]}]*\s*/);
  if (sentenceMatch && sentenceMatch[0].trim()) {
    return (prefix + sentenceMatch[0]).trim();
  }

  if (Array.from(body).length > 35) {
    const clauses = body.match(/[^，,、：:—\-]+[，,、：:—\-]?/g) || [body];
    let acc = '';
    for (const clause of clauses) {
      if (acc && Array.from(acc + clause).length > 45) break;
      acc += clause;
      if (Array.from(acc).length >= 12) break;
    }
    if (acc.trim()) return (prefix + acc).trim();
  }
  return (prefix + Array.from(body).slice(0, 80).join('')).trim();
}

function formatDuration(seconds) {
  const sec = Math.max(0, Math.round(Number(seconds) || 0));
  if (sec <= 0) return '0秒';
  if (sec < 60) return `约 ${sec}秒`;
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return rem > 0 ? `约 ${mins}分${rem}秒` : `约 ${mins}分钟`;
}

function estimateDuration(text, options = {}) {
  const normalized = String(text || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim();
  if (!normalized) {
    return { seconds: 0, rawSeconds: 0, speechSeconds: 0, pauseSeconds: 0, clauses: 0, shortClauses: 0, formatted: '0秒' };
  }
  const speedInput = Number(options && options.speed);
  const speed = Number.isFinite(speedInput) && speedInput > 0 ? Math.max(0.5, Math.min(2, speedInput)) : 1;

  let nonVerbalPause = 0;
  const withoutTags = normalized.replace(/\[([^\]\n]{1,300})\]/g, (_, tag) => {
    if (tag.length <= 50 && /pause|break|silence|sigh|breath|gasp|laugh|chuckle|sob|cry|yawn|cough|throat|停顿|叹气|笑|哭|呼吸/i.test(tag)) {
      nonVerbalPause += 0.55;
    }
    return ' ';
  });

  const cjkChars = (withoutTags.match(/[\u3400-\u9FFF\uF900-\uFAFF\u3040-\u30FF\uAC00-\uD7AF]/g) || []).length;
  const nonCjkText = withoutTags.replace(/[\u3400-\u9FFF\uF900-\uFAFF\u3040-\u30FF\uAC00-\uD7AF]/g, ' ');
  const englishWords = (nonCjkText.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g) || []).length;
  const numberTokens = (nonCjkText.match(/\d+(?:\.\d+)?/g) || []);
  let digitUnits = 0;
  for (const token of numberTokens) digitUnits += Math.min(8, token.replace(/\D/g, '').length);

  const majorPauses = (withoutTags.match(/[。！？!?]+|\.(?!\d)(?=\s|$)/g) || []).length;
  const mediumPauses = (withoutTags.match(/[；;：:]+/g) || []).length;
  const minorPauses = (withoutTags.match(/[，,、]+/g) || []).length;
  const dashEllipsisPauses = (withoutTags.match(/…+|\.{3,}|——|--+/g) || []).length;
  const lineBreaks = (withoutTags.match(/\n+/g) || []).length;

  const rawClauses = withoutTags
    .split(/(?:[。！？!?；;：:，,、\n]+|\.{3,}|…+|——|--+|\.(?!\d)(?=\s|$))+/)
    .map(part => part.trim())
    .filter(Boolean);

  let shortClauses = 0;
  let shortClauseOverhead = 0;
  for (const clause of rawClauses) {
    const cjk = (clause.match(/[\u3400-\u9FFF\uF900-\uFAFF\u3040-\u30FF\uAC00-\uD7AF]/g) || []).length;
    const words = (clause.replace(/[\u3400-\u9FFF\uF900-\uFAFF\u3040-\u30FF\uAC00-\uD7AF]/g, ' ').match(/[A-Za-z0-9]+/g) || []).length;
    const units = cjk + words * 1.6;
    if (units > 0 && units <= 4) {
      shortClauses++;
      shortClauseOverhead += 0.24;
    } else if (units > 4 && units <= 8) {
      shortClauses++;
      shortClauseOverhead += 0.14;
    }
  }

  const baseSpeechSec = (cjkChars / 4.2) + (englishWords / 2.6) + (digitUnits * 0.28);
  const punctuationPauseSec =
    majorPauses * 0.58 +
    mediumPauses * 0.40 +
    minorPauses * 0.28 +
    dashEllipsisPauses * 0.48 +
    lineBreaks * 0.62 +
    nonVerbalPause;

  const speechSec = (baseSpeechSec + shortClauseOverhead) / speed;
  const pauseSec = (punctuationPauseSec + 0.18) / Math.pow(speed, 0.65);
  const totalRaw = speechSec + pauseSec;
  const seconds = Math.max(1, Math.round(totalRaw));

  return {
    seconds,
    rawSeconds: Number(totalRaw.toFixed(1)),
    speechSeconds: Number(speechSec.toFixed(1)),
    pauseSeconds: Number(pauseSec.toFixed(1)),
    clauses: rawClauses.length,
    shortClauses,
    formatted: formatDuration(seconds)
  };
}

function findQuoteDepthMap(text) {
  const depth = new Uint16Array(text.length + 1);
  const pairs = new Map([
    ['\u201c', '\u201d'], ['\u2018', '\u2019'], ['\u300c', '\u300d'], ['\u300e', '\u300f'],
    ['\uff08', '\uff09'], ['(', ')'], ['[', ']'], ['\u300a', '\u300b']
  ]);
  const closers = new Set(pairs.values());
  const stack = [];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (pairs.has(ch)) stack.push(pairs.get(ch));
    else if (closers.has(ch)) {
      const idx = stack.lastIndexOf(ch);
      if (idx !== -1) stack.splice(idx, 1);
    }
    depth[i + 1] = stack.length;
  }
  return depth;
}

function splitTextIntoTwo(text, options = {}) {
  const normalized = String(text || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim();
  const speedInput = Number(options && options.speed);
  const speed = Number.isFinite(speedInput) && speedInput > 0 ? Math.max(0.5, Math.min(2, speedInput)) : 1;
  const maxSeconds = Number(options && options.maxSeconds) > 0 ? Number(options.maxSeconds) : 180;
  const totalDuration = estimateDuration(normalized, { speed });
  if (!normalized || (totalDuration.clauses < 2 && !/\s/.test(normalized))) {
    return { split: false, parts: normalized ? [normalized] : [], boundaryType: 'none', reason: 'none', durations: [totalDuration], partDurations: [totalDuration], totalDuration };
  }

  const quoteDepth = findQuoteDepthMap(normalized);
  const transitionRe = /^(?:\[[^\]\n]{1,40}\]\s*)*(?:(?:第[一二三四五六七八九十百]+[部分点条步章节段]?|其[次二三四]|另外|此外|同时|与此同时|不仅如此|相反|然而|但是|不过|接下来|紧接着|再来看|下面我们|现在我们|最后|总之|总的来说|总而言之|综上所述|换句话说|一方面|另一方面|首先|其次|再者|所以|因此|那么|说完了|聊完了|讲完了)|(?:next|second|secondly|third|finally|moreover|furthermore|however|meanwhile|in addition|on the other hand|lastly)\b)/i;

  const boundaryRe = /(?:[。！？!?；;，,、：:.]+["'”’）)\]}》」』]*)?\n+|([。！？!?]+|[；;]+|\.{3,}|…+|——|--+|\.(?!\d)(?=\s|$|["'”’）)\]}》」』])|[，,、：:]+)(["'”’）)\]}》」』]*)/g;
  const rawCandidates = [];
  let match;
  while ((match = boundaryRe.exec(normalized)) !== null) {
    const fullMatch = match[0];
    const punct = match[1] || fullMatch;
    const splitPos = match.index + fullMatch.length;
    if (splitPos <= 0 || splitPos >= normalized.length) continue;

    let type = 'clause';
    let baseScore = 35;
    if (fullMatch.includes('\n')) {
      type = 'paragraph';
      baseScore = 100;
    } else if (/[。！？!?]/.test(punct) || punct === '.') {
      const rightPreview = normalized.slice(splitPos).trim();
      if (transitionRe.test(rightPreview)) {
        type = 'transition';
        baseScore = 95;
      } else {
        type = 'sentence';
        baseScore = 82;
      }
    } else if (/[；;]/.test(punct) || /…|\.{3,}|——|--/.test(punct)) {
      type = 'semicolon';
      baseScore = 65;
    }

    rawCandidates.push({
      pos: splitPos,
      type,
      baseScore,
      insideQuote: quoteDepth[splitPos] > 0
    });
  }

  if (rawCandidates.length === 0) {
    const spaceRe = /\s+/g;
    while ((match = spaceRe.exec(normalized)) !== null) {
      const splitPos = match.index + match[0].length;
      if (splitPos > 0 && splitPos < normalized.length) {
        rawCandidates.push({ pos: splitPos, type: 'space', baseScore: 20, insideQuote: quoteDepth[splitPos] > 0 });
      }
    }
  }

  if (rawCandidates.length === 0) {
    return { split: false, parts: [normalized], boundaryType: 'none', reason: 'none', durations: [totalDuration], partDurations: [totalDuration], totalDuration };
  }

  const totalLen = normalized.length;
  let windowCandidates = rawCandidates.filter(c => {
    const charRatio = c.pos / totalLen;
    return charRatio >= 0.20 && charRatio <= 0.80;
  });
  if (windowCandidates.length === 0) windowCandidates = rawCandidates;

  const highTierInCore = windowCandidates.filter(c => {
    const charRatio = c.pos / totalLen;
    return c.baseScore >= 65 && charRatio >= 0.28 && charRatio <= 0.72;
  });
  const poolToEvaluate = highTierInCore.length > 0 ? highTierInCore : windowCandidates;

  let best = null;
  const totalRaw = Math.max(0.1, totalDuration.rawSeconds);

  for (const cand of poolToEvaluate) {
    const leftText = normalized.slice(0, cand.pos).trim();
    const rightText = normalized.slice(cand.pos).trim();
    if (!leftText || !rightText) continue;

    const d1 = estimateDuration(leftText, { speed });
    const d2 = estimateDuration(rightText, { speed });
    if (d1.seconds <= 0 || d2.seconds <= 0) continue;

    const sumRaw = Math.max(0.1, d1.rawSeconds + d2.rawSeconds);
    const ratio = d1.rawSeconds / sumRaw;
    const distFromHalf = Math.abs(ratio - 0.5);

    let score = cand.baseScore - distFromHalf * 180;
    if (cand.insideQuote) score -= 50;
    if (ratio < 0.28 || ratio > 0.72) score -= 35;
    if (totalRaw <= maxSeconds * 1.95 && (d1.seconds > maxSeconds || d2.seconds > maxSeconds)) {
      score -= 45;
    }

    if (!best || score > best.score) {
      best = { score, part1: leftText, part2: rightText, type: cand.type, d1, d2 };
    }
  }

  if (!best) {
    return { split: false, parts: [normalized], boundaryType: 'none', reason: 'none', durations: [totalDuration], partDurations: [totalDuration], totalDuration };
  }

  return {
    split: true,
    parts: [best.part1, best.part2],
    boundaryType: best.type,
    reason: best.type,
    durations: [best.d1, best.d2],
    partDurations: [best.d1, best.d2],
    totalDuration
  };
}

function splitOverThreeMinutes(text, options = {}) {
  const maxSeconds = Number(options && options.maxSeconds) > 0 ? Number(options.maxSeconds) : 180;
  const normalized = String(text || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim();
  const totalDuration = estimateDuration(normalized, options);
  if (!normalized || totalDuration.seconds <= maxSeconds) {
    return { split: false, parts: normalized ? [normalized] : [], boundaryType: 'none', reason: 'none', durations: [totalDuration], partDurations: [totalDuration], totalDuration };
  }
  return splitTextIntoTwo(normalized, { ...options, maxSeconds });
}

function expandOverThreeMinutes(texts, options = {}) {
  const expanded = [];
  const splitNotes = [];
  let splitCount = 0;
  let origIdx = 0;
  for (const item of Array.isArray(texts) ? texts : []) {
    const text = String(item || '').trim();
    if (!text) continue;
    origIdx++;
    const result = splitOverThreeMinutes(text, options);
    if (result.split && result.parts.length === 2) {
      expanded.push(result.parts[0], result.parts[1]);
      splitNotes.push(`✂️ 超3分拆分(原#${origIdx}-1/2)`, `✂️ 超3分拆分(原#${origIdx}-2/2)`);
      splitCount++;
    } else {
      expanded.push(text);
      splitNotes.push(`原#${origIdx}`);
    }
  }
  return { texts: expanded, splitNotes, splitCount };
}

function buildPreviewSignature(firstSentence) {
  if (!firstSentence) return '';
  return JSON.stringify({
    text: firstSentence,
    voiceId: DOM.voiceSelect.value,
    modelId: DOM.modelSelect.value,
    voiceSettings: getVoiceSettings(),
    audioEffects: buildAudioEffectsPayload()
  });
}

function stopActivePreview() {
  if (!appState.activePreview) return;
  const current = appState.activePreview;
  appState.activePreview = null;
  if (current.timer && typeof clearTimeout === 'function') clearTimeout(current.timer);
  if (current.audio) {
    current.audio.onended = null;
    current.audio.onerror = null;
    try { current.audio.pause(); } catch (e) {}
  }
  if (current.url) URL.revokeObjectURL(current.url);
  if (current.card && current.card.isConnected) {
    if (current.card.previewBtn) {
      current.card.previewBtn.classList.remove('playing');
      current.card.previewBtn.textContent = '🔊 试听首句';
    }
    updateCardMeta(current.card);
  }
}

async function playPreviewBlob(card, blob, firstSentence, fromCache = false) {
  stopActivePreview();
  const btn = card.previewBtn;
  const url = URL.createObjectURL(blob);
  const audio = typeof Audio === 'function' ? new Audio(url) : null;
  const session = { card, audio, url, timer: null };
  appState.activePreview = session;
  if (btn) {
    btn.disabled = false;
    btn.classList.add('playing');
    btn.textContent = '⏹️ 停止';
    btn.title = `正在试听第一句：${firstSentence}\n点击停止播放`;
  }
  showStatus(`🔊 正在试听首句 (${fromCache ? '缓存免扣费' : '网页 Token'})：${firstSentence}`);

  const finish = () => {
    if (appState.activePreview !== session) return;
    stopActivePreview();
    if (!appState.isGenerating) showStatus('✅ 试听完毕');
  };
  const scheduleFallbackFinish = () => {
    if (appState.activePreview !== session || session.timer || typeof setTimeout !== 'function') return;
    const fallbackMs = Math.min(2500, Math.max(600, estimateDuration(firstSentence).seconds * 350));
    session.timer = setTimeout(finish, fallbackMs);
  };
  if (audio) {
    audio.onended = finish;
    audio.onerror = scheduleFallbackFinish;
    try {
      await audio.play();
    } catch (err) {
      scheduleFallbackFinish();
    }
  } else {
    scheduleFallbackFinish();
  }
}

async function previewCardFirstSentence(card) {
  if (appState.activePreview && appState.activePreview.card === card) {
    stopActivePreview();
    showStatus('⏹️ 已停止试听');
    return;
  }
  if (appState.isGenerating || appState.previewRunning) return;
  stopActivePreview();
  const rawText = card.textarea ? card.textarea.value.trim() : '';
  const firstSentence = extractFirstSentence(rawText);
  if (!firstSentence) return showStatus('⚠️ 请先输入文案后再试听第一句');
  let auth = getActiveAuth();
  if (!auth || isTokenExpired(auth.secret)) {
    const extracted = await tryExtractTokenFromOpenTabs(false);
    if (extracted && extracted.ok) auth = getActiveAuth();
  }
  if (!auth) return alert('未检测到可用 Token，请先打开 ElevenLabs 网页刷新一下，或点击左侧「🔍 提取网页 Token / 📋 粘贴 Token」。');
  const voiceId = DOM.voiceSelect.value;
  if (!voiceId || voiceId.includes('失败') || voiceId.includes('等待')) {
    return showStatus('⚠️ 请先选择一个可用声音');
  }

  const signature = buildPreviewSignature(firstSentence);
  if (card.previewCache && card.previewCache.key === signature && card.previewCache.blob) {
    await playPreviewBlob(card, card.previewCache.blob, firstSentence, true);
    return;
  }

  appState.previewRunning = true;
  if (card.previewBtn) {
    card.previewBtn.disabled = true;
    card.previewBtn.textContent = '⏳ 合成中';
  }
  try {
    showStatus(`🎧 正在合成首句试听：${firstSentence}`);
    const prepared = await prepareGenerationItem(firstSentence, 0, {
      authMode: 'token',
      accountName: auth.name,
      modelId: DOM.modelSelect.value,
      voiceId
    });
    const response = await requestTtsStreamWithFallback({
      auth,
      voiceId,
      text: prepared.text,
      modelId: DOM.modelSelect.value || 'eleven_v4',
      voiceSettings: prepared.voiceSettings
    });
    const blob = await response.blob();
    appState.previewRunning = false;
    card.previewCache = { key: signature, blob, text: firstSentence };
    updateCardMeta(card);
    await playPreviewBlob(card, blob, firstSentence, false);
    fetchQuota(auth);
  } catch (err) {
    appState.previewRunning = false;
    if (card.previewBtn) {
      card.previewBtn.classList.remove('playing');
      card.previewBtn.textContent = '🔊 试听首句';
    }
    updateCardMeta(card);
    showStatus(`❌ 试听失败：${err.message}`);
  }
}

function updateCardMeta(card) {
  const raw = card.textarea ? card.textarea.value : '';
  if (card.charBadge) card.charBadge.textContent = `${raw.length} 字`;
  const est = estimateDuration(raw);
  const firstSentence = extractFirstSentence(raw);
  const splitInfo = est.seconds > 180 ? splitOverThreeMinutes(raw) : null;
  const canSplit = Boolean(splitInfo && splitInfo.split);

  if (card.durBadge) {
    card.durBadge.classList.toggle('over-limit', est.seconds > 180);
    card.durBadge.textContent = est.seconds > 180 ? `${est.formatted} · 超3分` : est.formatted;
    const splitHint = canSplit && splitInfo.partDurations
      ? `\n⚠️ 超过 3 分钟，建议在「${SPLIT_REASON_LABELS[splitInfo.reason] || '语义边界'}」拆分为 2 份（${splitInfo.partDurations[0].formatted} + ${splitInfo.partDurations[1].formatted}）`
      : '';
    card.durBadge.title = est.seconds > 0
      ? `预计时长：${est.formatted}（朗读 ${est.speechSeconds}秒 + 标点/短句停顿 ${est.pauseSeconds}秒 · 共 ${est.clauses} 个分句${est.shortClauses ? '，含 ' + est.shortClauses + ' 个短句' : ''}）${splitHint}${firstSentence ? '\n首句：' + firstSentence : ''}`
      : '输入文案后自动根据标点与短句智能估算时长';
  }
  if (card.splitBtn) {
    card.splitBtn.classList.toggle('hidden', !canSplit);
    card.splitBtn.disabled = appState.isGenerating || appState.previewRunning || !canSplit;
    if (canSplit && splitInfo.partDurations) {
      const reasonLabel = SPLIT_REASON_LABELS[splitInfo.reason] || '语义边界';
      card.splitBtn.title = `预计时长超过 3 分钟，点击在「${reasonLabel}」智能分为 2 段（${splitInfo.partDurations[0].formatted} + ${splitInfo.partDurations[1].formatted}）`;
    }
  }
  if (card.previewBtn && (!appState.activePreview || appState.activePreview.card !== card)) {
    const signature = buildPreviewSignature(firstSentence);
    const isCached = Boolean(firstSentence && card.previewCache && card.previewCache.key === signature);
    if (!appState.previewRunning) {
      card.previewBtn.textContent = '🔊 试听首句';
      card.previewBtn.classList.remove('playing');
    }
    card.previewBtn.disabled = appState.isGenerating || appState.previewRunning || !firstSentence;
    card.previewBtn.title = firstSentence
      ? `试听第一句：${firstSentence}${isCached ? '\n（已缓存，点击直接免扣费播放）' : ''}`
      : '请先输入文案后再试听第一句';
  }
  return { est, canSplit };
}

function insertCardAfter(targetCard, newCard) {
  if (typeof DOM.listContainer.insertBefore === 'function') {
    DOM.listContainer.insertBefore(newCard, targetCard.nextSibling);
    return;
  }
  const list = DOM.listContainer.children;
  const currentIdx = list.indexOf(newCard);
  if (currentIdx !== -1) list.splice(currentIdx, 1);
  const targetIdx = list.indexOf(targetCard);
  if (targetIdx !== -1) list.splice(targetIdx + 1, 0, newCard);
  else list.push(newCard);
}

function splitCardIntoTwo(card, persist = true) {
  if (!card || !card.isConnected || appState.isGenerating) return false;
  const raw = card.textarea ? card.textarea.value : '';
  const res = splitOverThreeMinutes(raw);
  if (!res.split || res.parts.length < 2) return false;
  if (appState.activePreview && appState.activePreview.card === card) stopActivePreview();
  const prevNote = card.splitNote && /^原#\d+$/.test(card.splitNote) ? card.splitNote + '-' : '';
  card.textarea.value = res.parts[0];
  card.splitNote = `✂️ 超3分拆分(${prevNote}1/2)`;
  updateCardMeta(card);

  const secondCard = addEmptyCard(res.parts[1]);
  secondCard.splitNote = `✂️ 超3分拆分(${prevNote}2/2)`;
  insertCardAfter(card, secondCard);
  if (persist) {
    updateStats();
    const d1 = res.partDurations[0] ? res.partDurations[0].formatted : '';
    const d2 = res.partDurations[1] ? res.partDurations[1].formatted : '';
    const reasonLabel = SPLIT_REASON_LABELS[res.reason] || '合适语义边界';
    showStatus(`✂️ 已在「${reasonLabel}」智能分为 2 段（${d1} + ${d2}）`);
  }
  return true;
}

function splitAllOverThreeMinutesCards() {
  if (appState.isGenerating) return 0;
  const cards = Array.from(DOM.listContainer.children || []);
  let splitCount = 0;
  for (const card of cards) {
    if (splitCardIntoTwo(card, false)) splitCount++;
  }
  if (splitCount > 0) updateStats();
  return splitCount;
}

async function writeTextToClipboard(text) {
  appState.lastCopiedSheetText = text;
  if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {}
  }
  if (typeof document !== 'undefined' && document.body && typeof document.body.appendChild === 'function') {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      if (typeof ta.select === 'function') ta.select();
      if (typeof document.execCommand === 'function') document.execCommand('copy');
      if (typeof ta.remove === 'function') ta.remove();
    } catch (_) {}
  }
  return true;
}

function buildBatchSheetCsvLines(records) {
  const escapeCsv = (val) => {
    const str = String(val ?? '').replace(/\r\n?/g, '\n');
    return '"' + str.replace(/"/g, '""') + '"';
  };
  return records.map(r => [
    escapeCsv(r.indexLabel),
    escapeCsv(r.audioFilename),
    escapeCsv(r.splitNote || '原段'),
    escapeCsv(r.chars),
    escapeCsv(r.duration),
    escapeCsv(r.status || '已完成'),
    escapeCsv(r.text)
  ].join(','));
}

function buildBatchSheetCsv(records) {
  const header = '序号,音频文件名,分段说明,字数,预计时长,状态,完整文案';
  return '\uFEFF' + [header, ...buildBatchSheetCsvLines(records)].join('\r\n') + '\r\n';
}

async function saveBatchSheetCsv(records, subFolder, dirHandle = null) {
  if (!Array.isArray(records) || !records.length) return;
  const csvContent = buildBatchSheetCsv(records);
  const csvPath = `ElevenLabs_Pro/${subFolder || '批量导出'}/000_文案对照表.csv`;
  appState.lastBatchSheetCsv = csvContent;
  appState.lastBatchSheetCsvPath = csvPath;
  if (dirHandle) {
    try {
      let existingText = '';
      try {
        const eh = await dirHandle.getFileHandle('000_文案对照表.csv', { create: false });
        existingText = await (await eh.getFile()).text();
      } catch (_) {}
      const finalContent = (existingText && /^(?:\uFEFF)?序号,/.test(existingText))
        ? (existingText.endsWith('\n') ? existingText : existingText + '\r\n') + buildBatchSheetCsvLines(records).join('\r\n') + '\r\n'
        : csvContent;
      appState.lastBatchSheetCsv = finalContent;
      const fh = await dirHandle.getFileHandle('000_文案对照表.csv', { create: true });
      const w = await fh.createWritable();
      await w.write(new Blob([finalContent], { type: 'text/csv;charset=utf-8;' }));
      await w.close();
      return;
    } catch (_) {}
  }
  let url = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csvContent);
  let createdObjUrl = false;
  if (typeof Blob === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    try {
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      url = URL.createObjectURL(blob);
      createdObjUrl = true;
    } catch (_) {}
  }
  try {
    await chrome.downloads.download({ url, filename: csvPath, saveAs: false, conflictAction: 'uniquify' });
  } catch (_) {
  } finally {
    if (createdObjUrl && typeof setTimeout === 'function') {
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, 2000);
    } else if (createdObjUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      try { URL.revokeObjectURL(url); } catch (_) {}
    }
  }
}

async function copyTextsToSheet() {
  const textareas = Array.from(DOM.listContainer.querySelectorAll('textarea'));
  let rows = textareas.map(ta => ta.value.trim()).filter(Boolean);
  let fromBackup = false;
  if (rows.length === 0 && Array.isArray(appState.lastBatchSheetRows) && appState.lastBatchSheetRows.length > 0) {
    rows = appState.lastBatchSheetRows.map(r => String(r && r.text || '').trim()).filter(Boolean);
    fromBackup = true;
  }
  if (rows.length === 0) {
    showStatus('⚠️ 当前没有可复制的文案');
    return '';
  }
  const cleanRows = rows.map(t => t.replace(/[\r\n\t]+/g, ' ').trim());
  const sheetText = cleanRows.join('\n');
  await writeTextToClipboard(sheetText);
  if (DOM.copySheetBtn) {
    const prev = DOM.copySheetBtn.textContent || '📋 复制到表格';
    DOM.copySheetBtn.textContent = `✅ 已复制 (${cleanRows.length}段)`;
    if (typeof setTimeout === 'function') {
      setTimeout(() => { if (DOM.copySheetBtn) DOM.copySheetBtn.textContent = prev; }, 1800);
    }
  }
  showStatus(fromBackup
    ? `📋 已从刚完成的任务恢复并复制 ${cleanRows.length} 段文案（可直接 Ctrl+V 粘贴到谷歌表格/Excel）`
    : `📋 已复制 ${cleanRows.length} 段文案到剪贴板（可直接 Ctrl+V 粘贴到谷歌表格/Excel，每段占一行）`);
  return sheetText;
}

function handleGlobalPaste(e) {
  const clipboardData = e.clipboardData || window.clipboardData;
  if (!clipboardData) return;
  const html = typeof clipboardData.getData === 'function' ? clipboardData.getData('text/html') : '';
  const pasteText = typeof clipboardData.getData === 'function' ? clipboardData.getData('text') : '';
  if (!pasteText && !html) return;

  let htmlSegments = [];
  if (html && typeof DOMParser === 'function' && /<td[\s>]/i.test(html)) {
    try {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const tds = doc.querySelectorAll('td');
      if (tds && tds.length > 0) {
        tds.forEach(td => {
          let rawHtml = td.innerHTML || '';
          rawHtml = rawHtml.replace(/<br\s*\/?>/gi, ' ').replace(/<\/p>/gi, ' ').replace(/<\/div>/gi, ' ').replace(/<\/tr>/gi, ' ');
          const tempDiv = document.createElement('div');
          tempDiv.innerHTML = rawHtml;
          const txt = String(tempDiv.textContent || tempDiv.innerText || '').replace(/\s+/g, ' ').trim();
          if (txt) htmlSegments.push(txt);
        });
      }
    } catch (_) {}
  }

  const isMultiLine = htmlSegments.length > 1 || pasteText.includes('\t') || pasteText.includes('\n');
  if (htmlSegments.length > 0 || isMultiLine) {
    e.preventDefault();
    const rawSegments = maybeAutoPrependTagToSegments(htmlSegments.length > 0
      ? htmlSegments
      : (isMultiLine
        ? pasteText.split(/\r?\n|\t/).map(s => s.trim()).filter(s => s.length > 0)
        : [pasteText.trim()]));
    if (rawSegments.length === 0) return;

    const textareas = DOM.listContainer.querySelectorAll('textarea');
    if (textareas.length === 1 && textareas[0].value.trim() === '') DOM.listContainer.replaceChildren();

    rawSegments.forEach((text) => {
      addEmptyCard(text);
    });
    updateStats();
    const overLimitCount = expandOverThreeMinutes(rawSegments).splitCount;
    showStatus(overLimitCount > 0
      ? `⚠️ 成功导入 ${rawSegments.length} 条文案（含 ${overLimitCount} 段超 3 分钟，未自动拆分，如需拆分请点击上方红色按钮）`
      : `✅ 成功导入 ${rawSegments.length} 条文案`);
  }
}

function addEmptyCard(text = '') {
  appState.draftsRevision++;
  const card = document.createElement('div');
  card.className = 'card-item';
  const textarea = document.createElement('textarea');
  textarea.placeholder = '输入文案... (支持直接从 Excel/Google Sheets 复制粘贴多行)';
  textarea.value = text;
  const deleteBtn = document.createElement('button');
  deleteBtn.innerHTML = '删除';
  deleteBtn.className = 'delete-btn';
  deleteBtn.onclick = () => {
    if (appState.activePreview && appState.activePreview.card === card) stopActivePreview();
    card.remove();
    updateStats();
  };

  const metaBar = document.createElement('div');
  metaBar.className = 'card-meta-bar';
  const metaLeft = document.createElement('div');
  metaLeft.className = 'card-meta-left';
  const idxBadge = document.createElement('span');
  idxBadge.className = 'idx-tag';
  idxBadge.textContent = `#${(DOM.listContainer.children ? DOM.listContainer.children.length : 0) + 1}`;
  metaLeft.appendChild(idxBadge);

  const metaRight = document.createElement('div');
  metaRight.className = 'card-meta-right';
  const charBadge = document.createElement('span');
  charBadge.className = 'char-c';
  const durBadge = document.createElement('span');
  durBadge.className = 'dur-c';
  const splitBtn = document.createElement('button');
  splitBtn.type = 'button';
  splitBtn.className = 'card-tool-btn task-split hidden';
  splitBtn.textContent = '✂️ 超3分·可拆分';
  splitBtn.addEventListener('click', () => splitCardIntoTwo(card, true));

  const autoTagBtn = document.createElement('button');
  autoTagBtn.type = 'button';
  autoTagBtn.className = 'card-tool-btn task-autotag';
  autoTagBtn.textContent = '🎭 自动加标签';
  autoTagBtn.title = '智能分析当前段落语义并自动插入 ElevenLabs 表现力标签（如 [reverent]、[emotional]、[short pause] 等）';
  autoTagBtn.addEventListener('click', () => autoTagSingleCard(card));

  const previewBtn = document.createElement('button');
  previewBtn.type = 'button';
  previewBtn.className = 'card-tool-btn task-preview';
  previewBtn.textContent = '🔊 试听首句';
  previewBtn.addEventListener('click', () => previewCardFirstSentence(card));

  metaRight.appendChild(charBadge);
  metaRight.appendChild(durBadge);
  metaRight.appendChild(splitBtn);
  metaRight.appendChild(autoTagBtn);
  metaRight.appendChild(previewBtn);
  metaBar.appendChild(metaLeft);
  metaBar.appendChild(metaRight);

  card.textarea = textarea;
  card.idxBadge = idxBadge;
  card.charBadge = charBadge;
  card.durBadge = durBadge;
  card.splitBtn = splitBtn;
  card.autoTagBtn = autoTagBtn;
  card.previewBtn = previewBtn;

  card.appendChild(textarea);
  card.appendChild(deleteBtn);
  card.appendChild(metaBar);
  DOM.listContainer.appendChild(card);
  updateCardMeta(card);
  return card;
}

function updateStats() {
  appState.draftsRevision++;
  const textareas = Array.from(DOM.listContainer.querySelectorAll('textarea'));
  let totalChars = 0;
  let totalSeconds = 0;
  let totalClauses = 0;
  let totalShortClauses = 0;
  let overLimitCount = 0;
  const drafts = [];

  textareas.forEach((ta, index) => {
    const card = ta.parentElement;
    if (card && card.idxBadge) card.idxBadge.textContent = `#${index + 1}`;
    const meta = card && card.textarea ? updateCardMeta(card) : { est: estimateDuration(ta.value), canSplit: false };
    totalSeconds += meta.est.seconds;
    totalClauses += meta.est.clauses;
    totalShortClauses += meta.est.shortClauses;
    if (meta.canSplit) overLimitCount++;

    const text = ta.value.trim();
    totalChars += text.length;
    if (text) drafts.push(text);
  });

  if (DOM.splitLongBtn) {
    DOM.splitLongBtn.classList.toggle('hidden', overLimitCount === 0);
    DOM.splitLongBtn.disabled = appState.isGenerating || appState.previewRunning || overLimitCount === 0;
    DOM.splitLongBtn.textContent = overLimitCount > 0 ? `🔴 超3分钟·可拆分 (${overLimitCount}段)` : '🔴 超3分钟·可拆分';
  }

  DOM.totalCharsDisplay.textContent = `总字数: ${totalChars}`;
  if (DOM.totalDurationDisplay) {
    DOM.totalDurationDisplay.textContent = `预计时长: ${formatDuration(totalSeconds)}`;
    DOM.totalDurationDisplay.title = totalSeconds > 0
      ? `共 ${totalClauses} 个分句（含 ${totalShortClauses} 个短句）· 按标点停顿与短句节奏智能估算`
      : '输入文案后自动根据标点与短句智能估算总时长';
  }
  DOM.costEstimate.textContent = `(预计消耗: ${totalChars} 字符)`;

  if (appState.quotaRemaining > 0 && totalChars > appState.quotaRemaining) {
    DOM.totalCharsDisplay.style.color = '#ef4444';
    DOM.costEstimate.textContent += ' ⚠️ 额度可能不足!';
  } else {
    DOM.totalCharsDisplay.style.color = 'inherit';
  }

  if (DOM.generateBtn) {
    const voiceCount = appState.multiVoiceEnabled ? getSelectedHelperMultiVoiceTargets().length : 1;
    DOM.generateBtn.textContent = (appState.multiVoiceEnabled && voiceCount > 0 && drafts.length > 0)
      ? `🚀 开始多声音生成 (${voiceCount}声·共${drafts.length * voiceCount}条)`
      : (appState.multiVoiceEnabled ? `🚀 开始多声音生成 (${voiceCount}声)` : '🚀 开始批量生成');
  }
  chrome.storage.local.set({ savedDrafts: drafts });
}

async function loadDrafts() {
  try {
    const cachedRows = typeof localStorage !== 'undefined' && localStorage.getItem('elevenlabs_last_batch_rows');
    if (cachedRows) appState.lastBatchSheetRows = JSON.parse(cachedRows);
  } catch (_) {}
  const revision = appState.draftsRevision;
  const res = await chrome.storage.local.get('savedDrafts');
  // 清空或编辑发生后，迟到的读取结果不能把旧草稿恢复回来。
  if (revision !== appState.draftsRevision) return;
  DOM.listContainer.replaceChildren();
  const drafts = Array.isArray(res.savedDrafts) ? res.savedDrafts.filter(text => typeof text === 'string') : [];
  drafts.forEach(text => addEmptyCard(text));
  updateStats();
}

function normalizeV3Stability(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0.5;
  if (num <= 0.35) return 0;
  if (num >= 0.75) return 1;
  return 0.5;
}

function getVoiceSettings() {
  if (DOM.modelSelect.value === 'eleven_v3') {
    return { stability: normalizeV3Stability(DOM.v3StabilitySelect.value) };
  }

  const settings = {
    stability: toVoiceSettingValue(DOM.stabilitySlider.value),
    similarity_boost: toVoiceSettingValue(DOM.similaritySlider.value)
  };
  if (DOM.modelSelect.value !== 'eleven_v4') settings.style = toVoiceSettingValue(DOM.styleSlider.value);
  return settings;
}

function buildVoiceSettingsForModel(targetModelId, preferredSettings) {
  if (targetModelId === 'eleven_v3') {
    const raw = preferredSettings?.stability ?? DOM.v3StabilitySelect?.value ?? 0.5;
    return { stability: normalizeV3Stability(raw) };
  }
  const stability = preferredSettings?.stability !== undefined
    ? Number(preferredSettings.stability)
    : toVoiceSettingValue(DOM.stabilitySlider.value);
  const similarity_boost = preferredSettings?.similarity_boost !== undefined
    ? Number(preferredSettings.similarity_boost)
    : toVoiceSettingValue(DOM.similaritySlider.value);
  const settings = { stability, similarity_boost };
  if (targetModelId !== 'eleven_v4') {
    settings.style = preferredSettings?.style !== undefined
      ? Number(preferredSettings.style)
      : toVoiceSettingValue(DOM.styleSlider.value);
  }
  return settings;
}

async function requestTtsStreamWithFallback({ auth, voiceId, text, modelId, voiceSettings, signal }) {
  let activeAuth = auth;
  const primaryModel = appState.workingFallbackModelId || modelId || 'eleven_v4';
  const primarySettings = appState.workingFallbackModelId
    ? buildVoiceSettingsForModel(primaryModel, voiceSettings)
    : voiceSettings;
  const activeEffects = buildAudioEffectsPayload();

  const sendRequest = (targetModel, targetSettings, includeEffects = true) => {
    const reqBody = {
      text,
      model_id: targetModel,
      voice_settings: targetSettings
    };
    if (includeEffects && activeEffects && Object.keys(activeEffects).length > 0) {
      reqBody.audio_effects = activeEffects;
    }
    const fetchOptions = {
      method: 'POST',
      headers: buildAuthHeaders(activeAuth, { 'content-type': 'application/json' }),
      body: JSON.stringify(reqBody)
    };
    if (signal) fetchOptions.signal = signal;
    return fetch(`${API_BASE}/v1/text-to-speech/${voiceId}/stream`, fetchOptions);
  };

  let firstResponse = await sendRequest(primaryModel, primarySettings, true);
  if (firstResponse.ok) return firstResponse;

  if (firstResponse.status === 401) {
    const refetched = await tryExtractTokenFromOpenTabs(false);
    if (refetched && refetched.ok && refetched.token && refetched.token !== activeAuth.secret) {
      activeAuth = getActiveAuth() || activeAuth;
      firstResponse = await sendRequest(primaryModel, primarySettings, true);
      if (firstResponse.ok) return firstResponse;
    }
  }

  const firstError = await readResponseError(firstResponse);
  // 若是凭据失效或余额彻底耗尽，则直接报错，不作无谓重试
  if (firstResponse.status === 401 || /invalid_authorization|unauthorized|quota_exceeded|insufficient_credit/i.test(firstError)) {
    throw new Error(firstError);
  }

  let effectsAllowed = true;
  // 若启用了音频效果且接口返回参数校验类错误，尝试剥离 audio_effects 重试一次同模型
  if (activeEffects && Object.keys(activeEffects).length > 0 && [400, 404, 422].includes(firstResponse.status)) {
    const plainRes = await sendRequest(primaryModel, primarySettings, false);
    if (plainRes.ok) return plainRes;
    effectsAllowed = false;
  }

  const hasEmotionTag = /\[\s*[A-Za-z\u4e00-\u9fa5][^\]]{0,300}\]/.test(String(text || ''));
  const baseChain = hasEmotionTag
    ? ['eleven_v3', 'eleven_multilingual_v2', 'eleven_flash_v2_5', 'eleven_turbo_v2_5']
    : ['eleven_multilingual_v2', 'eleven_flash_v2_5', 'eleven_turbo_v2_5', 'eleven_v3'];
  const fallbackChain = baseChain.filter(candidate => candidate !== primaryModel);

  let lastError = firstError;
  for (const candidateModel of fallbackChain) {
    if (signal?.aborted) signal.throwIfAborted();
    const candidateSettings = buildVoiceSettingsForModel(candidateModel, voiceSettings);
    const retryResponse = await sendRequest(candidateModel, candidateSettings, effectsAllowed);
    if (retryResponse.ok) {
      appState.workingFallbackModelId = candidateModel;
      return retryResponse;
    }
    lastError = await readResponseError(retryResponse);
    if (retryResponse.status === 401 || /invalid_authorization|unauthorized|quota_exceeded|insufficient_credit/i.test(lastError)) {
      break;
    }
  }

  throw new Error(lastError || firstError);
}

function toVoiceSettingValue(value) {
  return Number(value) / 100;
}

async function prepareGenerationItem(text, index, context) {
  const voiceSettings = getVoiceSettings();
  if (!AI_TEXT_ENHANCER_PORT.enabled) return { text, voiceSettings };

  const enhanced = await AI_TEXT_ENHANCER_PORT.enhance({
    text,
    index,
    voiceSettings,
    ...context
  });

  return {
    text: enhanced?.text || text,
    voiceSettings: {
      ...voiceSettings,
      ...(enhanced?.voiceSettings || {})
    }
  };
}

function buildAudioFilename(text, index, padWidth = 3, voiceName = '') {
  // 剥离最开头的 [...] 风格/情绪标签后，取第一行中的第一句话；没有句末标点时使用整行。
  const cleanedText = String(text || '').replace(/^(?:\s*\[[^\]\n]{1,300}\]\s*)+/, '').replace(/\[[^\]\n]{1,80}\]\s*/g, '').trim() || String(text || '').trim();
  const firstLine = cleanedText.split(/\r?\n/)[0];
  const firstSentence = firstLine.match(/^.*?(?:[。！？!?]+|\.(?=\s|$)|$)/u)?.[0] || firstLine;
  const safeSentence = Array.from(firstSentence
    .replace(/[\\/:*?"<>|\u0000-\u001f\u007f]/g, '_')
    .replace(/\s+/g, ' ')
    .trim())
    .slice(0, 80)
    .join('')
    .replace(/[. ]+$/g, '') || '文案';
  const safeVoice = voiceName ? sanitizeHelperPathSegment(voiceName, '') : '';
  const voicePart = safeVoice ? `${safeVoice}_` : '';
  return `${formatSeqNum(index, padWidth)}_${voicePart}${safeSentence}.mp3`;
}

async function startBatchGeneration() {
  if (appState.generationController) return;
  let auth = getActiveAuth();
  if (!auth || isTokenExpired(auth.secret)) {
    const extracted = await tryExtractTokenFromOpenTabs(false);
    if (extracted && extracted.ok) auth = getActiveAuth();
  }
  if (!auth) return alert('未检测到可用 Token，请先打开 ElevenLabs 网页刷新一下，或点击左侧「🔍 提取网页 Token / 📋 粘贴 Token」。');

  const textareas = Array.from(DOM.listContainer.querySelectorAll('textarea'));
  const validEntries = textareas
    .map(ta => ({ ta, card: ta.parentElement, text: ta.value.trim() }))
    .filter(item => item.text.length > 0);
  if (validEntries.length === 0) return showStatus('⚠️ 没有需要生成的文案');

  const voiceId = DOM.voiceSelect.value;
  const multiVoiceMode = Boolean(appState.multiVoiceEnabled);
  const voiceTargets = multiVoiceMode
    ? getSelectedHelperMultiVoiceTargets()
    : ((voiceId && !voiceId.includes('失败') && !voiceId.includes('等待')) ? [{ voiceId, voiceName: resolveHelperVoiceName(voiceId) }] : []);
  if (voiceTargets.length === 0) {
    return showStatus(multiVoiceMode ? '⚠️ 已开启多选声音模式，请至少勾选 1 个声音' : '⚠️ 请先选择一个可用声音');
  }

  let activeDirHandle = appState.linkedDirHandle || null;
  if (activeDirHandle) {
    const granted = await ensureHelperDirPermission(activeDirHandle, 'readwrite', true);
    if (!granted) {
      return alert(`未获得本地文件夹「${activeDirHandle.name}」的读写权限，请重新授权或点击文件夹旁的「✕」改回默认下载目录。`);
    }
  }

  stopActivePreview();
  appState.isGenerating = true;
  appState.workingFallbackModelId = null;
  const controller = new AbortController();
  appState.generationController = controller;
  DOM.generateBtn.classList.add('hidden');
  DOM.stopBtn.classList.remove('hidden');

  const modelId = DOM.modelSelect.value || 'eleven_v4';
  const subFolder = getExportSubFolder();
  saveExportFolder();
  const autoDelete = Boolean(DOM.autoDelete && DOM.autoDelete.checked);
  const includeVoiceInName = Boolean(appState.includeVoiceInName || (DOM.includeVoiceInName && DOM.includeVoiceInName.checked));
  const useVoiceSubfolder = voiceTargets.length > 1 && (DOM.autoVoiceSubfolder ? DOM.autoVoiceSubfolder.checked !== false : appState.autoVoiceSubfolder !== false);

  const uniqueBackupRows = validEntries.map((entry, idx) => {
    const est = estimateDuration(entry.text);
    return {
      index: idx + 1,
      indexLabel: formatSeqNum(idx + 1, 3),
      audioFilename: buildAudioFilename(entry.text, idx + 1, 3, ''),
      splitNote: (entry.card && entry.card.splitNote) ? entry.card.splitNote : '原段',
      chars: entry.text.length,
      duration: est.formatted,
      status: '待生成',
      text: entry.text,
      downloaded: false
    };
  });
  appState.lastBatchSheetRows = uniqueBackupRows;
  try { if (typeof localStorage !== 'undefined') localStorage.setItem('elevenlabs_last_batch_rows', JSON.stringify(uniqueBackupRows)); } catch (_) {}

  const failedCards = new Set();
  const usedVoiceFolders = new Set();
  let lastSavedSubFolder = subFolder;
  let lastSavedDirHandle = activeDirHandle;

  for (let vIdx = 0; vIdx < voiceTargets.length; vIdx++) {
    if (!appState.isGenerating) break;
    const target = voiceTargets[vIdx];
    const isLastVoice = vIdx === voiceTargets.length - 1;
    const voiceSafeDir = sanitizeHelperPathSegment(target.voiceName, target.voiceId || `voice_${vIdx + 1}`);
    let uniqueVoiceDir = voiceSafeDir;
    let dupIdx = 2;
    while (usedVoiceFolders.has(uniqueVoiceDir.toLowerCase())) {
      uniqueVoiceDir = `${voiceSafeDir}_${dupIdx++}`;
    }
    usedVoiceFolders.add(uniqueVoiceDir.toLowerCase());

    const voiceSubFolder = useVoiceSubfolder ? `${subFolder}/${uniqueVoiceDir}` : subFolder;
    let voiceDirHandle = activeDirHandle;
    if (useVoiceSubfolder && activeDirHandle) {
      try {
        voiceDirHandle = await resolveHelperVoiceSubDirHandle(activeDirHandle, uniqueVoiceDir);
      } catch (dirErr) {
        alert(`无法创建声音子文件夹「${uniqueVoiceDir}」：${dirErr.message}`);
        appState.isGenerating = false;
        break;
      }
    }
    lastSavedSubFolder = voiceSubFolder;
    lastSavedDirHandle = voiceDirHandle;

    const folderScan = await scanCurrentFolderSequence(voiceSubFolder, voiceDirHandle);
    const seqStart = (appState.continueFolderSeq !== false && folderScan.maxIndex > 0) ? folderScan.nextIndex : 1;
    const seqPadWidth = (appState.continueFolderSeq !== false && folderScan.padWidth) ? folderScan.padWidth : 3;
    const voiceNameForFile = includeVoiceInName ? target.voiceName : '';
    const context = {
      authMode: 'token',
      accountName: auth.name,
      modelId,
      voiceId: target.voiceId
    };

    const batchSheetRecords = validEntries.map((entry, idx) => {
      const seqNum = seqStart + idx;
      const est = estimateDuration(entry.text);
      return {
        index: seqNum,
        indexLabel: formatSeqNum(seqNum, seqPadWidth),
        audioFilename: buildAudioFilename(entry.text, seqNum, seqPadWidth, voiceNameForFile),
        splitNote: (entry.card && entry.card.splitNote) ? entry.card.splitNote : '原段',
        chars: entry.text.length,
        duration: est.formatted,
        status: '待生成',
        text: entry.text,
        downloaded: false
      };
    });

    for (let i = 0; i < validEntries.length; i++) {
      if (!appState.isGenerating) break;

      const entry = validEntries[i];
      const originalText = entry.text;
      const seqNum = seqStart + i;
      const voicePrefix = voiceTargets.length > 1 ? `[${target.voiceName} ${vIdx + 1}/${voiceTargets.length}] ` : '';
      showStatus(`⏳ ${voicePrefix}正在生成: ${i + 1} / ${validEntries.length}${seqNum !== i + 1 ? ` (序号 ${formatSeqNum(seqNum, seqPadWidth)})` : ''} ...`);

      try {
        const prepared = await prepareGenerationItem(originalText, i, context);
        controller.signal.throwIfAborted();

        const response = await requestTtsStreamWithFallback({
          auth,
          voiceId: target.voiceId,
          text: prepared.text,
          modelId,
          voiceSettings: prepared.voiceSettings,
          signal: controller.signal
        });

        const blob = await response.blob();
        controller.signal.throwIfAborted();
        const baseAudioName = buildAudioFilename(originalText, seqNum, seqPadWidth, voiceNameForFile);
        let writtenName = baseAudioName;
        if (voiceDirHandle) {
          writtenName = await writeBlobToHelperDirectory(voiceDirHandle, baseAudioName, blob);
        } else {
          const filename = `ElevenLabs_Pro/${voiceSubFolder}/${baseAudioName}`;
          await downloadAudio(blob, filename, voiceSubFolder, controller.signal);
        }
        controller.signal.throwIfAborted();
        if (batchSheetRecords[i]) {
          batchSheetRecords[i].downloaded = true;
          batchSheetRecords[i].status = '已完成';
          batchSheetRecords[i].audioFilename = writtenName;
        }

        if (autoDelete && isLastVoice && !failedCards.has(entry.ta)) {
          if (entry.ta && entry.ta.isConnected && entry.ta.parentElement) {
            entry.ta.parentElement.remove();
            updateStats();
          }
        }

        await fetchQuota(auth);

        const hasMoreItems = (i < validEntries.length - 1) || !isLastVoice;
        if (hasMoreItems && appState.isGenerating && typeof setTimeout === 'function') {
          showStatus(`✅ ${voicePrefix}已完成 ${i + 1} / ${validEntries.length}，准备下一条...`);
          const randomDelay = Math.floor(Math.random() * 2000) + 2500;
          await new Promise((resolve) => {
            const timer = setTimeout(resolve, randomDelay);
            if (controller.signal && typeof controller.signal.addEventListener === 'function') {
              controller.signal.addEventListener('abort', () => {
                if (typeof clearTimeout === 'function') clearTimeout(timer);
                resolve();
              }, { once: true });
            }
          });
        }
      } catch (err) {
        failedCards.add(entry.ta);
        if (batchSheetRecords[i]) batchSheetRecords[i].status = '失败';
        if (!controller.signal.aborted) {
          const errorMsg = `❌ ${voicePrefix}第 ${i + 1} 段生成失败：${err.message}`;
          showStatus(errorMsg);
          alert(`${voicePrefix}第 ${i + 1} 段生成失败：${err.message}`);
        }
        appState.isGenerating = false;
        break;
      }
    }

    if (batchSheetRecords.some(r => r.downloaded)) {
      await saveBatchSheetCsv(batchSheetRecords, voiceSubFolder, voiceDirHandle);
    }
    if (!appState.isGenerating) break;
  }

  refreshFolderSeqHint();
  if (appState.isGenerating) {
    if (voiceTargets.length > 1) {
      showStatus(activeDirHandle
        ? `🎉 多声音任务完成！已在「${activeDirHandle.name}」为 ${voiceTargets.length} 个声音生成子文件夹与对照表`
        : `🎉 多声音任务完成！已生成 ${voiceTargets.length} 个声音版本并保存各自对照表`);
    } else {
      showStatus(lastSavedDirHandle
        ? `🎉 批量任务完成！已直接写入文件夹「${lastSavedDirHandle.name}」并更新 000_文案对照表.csv`
        : '🎉 批量任务完成！音频与 000_文案对照表.csv 已保存在你的下载目录中。');
    }
  }
  appState.isGenerating = false;
  appState.generationController = null;
  DOM.generateBtn.classList.remove('hidden');
  DOM.stopBtn.classList.add('hidden');
  updateStats();
}

function showStatus(msg) {
  DOM.status.textContent = msg;
}

// ==========================================
// 其他工具工坊 (AI 音效 / 音乐 / 语音变声 / 人声提取 / 语音转文字)
// ==========================================
let currentToolAudio = null;
const toolHistory = [];
let toolTaskRunning = false;

function setToolStatus(msg, type = 'normal') {
  if (!DOM.otherToolsStatus) return;
  DOM.otherToolsStatus.textContent = msg;
  DOM.otherToolsStatus.className = 'other-tools-status';
  if (type === 'error') DOM.otherToolsStatus.classList.add('error');
  else if (type === 'success') DOM.otherToolsStatus.classList.add('success');
}

function openOtherToolsModal(defaultTab = '') {
  if (defaultTab) switchOtherToolTab(defaultTab);
  if (DOM.otherToolsModal) DOM.otherToolsModal.classList.remove('hidden');
}

function closeOtherToolsModal() {
  if (DOM.otherToolsAudioPlayer && typeof DOM.otherToolsAudioPlayer.pause === 'function') {
    try { DOM.otherToolsAudioPlayer.pause(); } catch (_) {}
  }
  if (DOM.otherToolsModal) DOM.otherToolsModal.classList.add('hidden');
}

function switchOtherToolTab(tabName) {
  if (!DOM.otherToolsModal || typeof DOM.otherToolsModal.querySelectorAll !== 'function') return;
  Array.from(DOM.otherToolsModal.querySelectorAll('.tool-tab-btn') || []).forEach(btn => {
    const active = btn.dataset && btn.dataset.tab === tabName;
    btn.classList.toggle('active', active);
    if (typeof btn.setAttribute === 'function') btn.setAttribute('aria-selected', String(active));
  });
  Array.from(DOM.otherToolsModal.querySelectorAll('.tool-pane') || []).forEach(pane => {
    const active = pane.dataset && pane.dataset.pane === tabName;
    pane.classList.toggle('active', active);
    pane.classList.toggle('hidden', !active);
  });
}

function sanitizeToolFilename(raw, fallback = 'audio') {
  const cleaned = String(raw || '')
    .replace(/[\r\n]+/g, ' ')
    .replace(/[\\/:*?"<>|\u0000-\u001f\u007f]/g, '_')
    .replace(/\s+/g, '_')
    .slice(0, 32)
    .replace(/^_+|_+$/g, '');
  return cleaned || fallback;
}

async function saveToolAudioBlob(blob, subfolder, prefix, ext = 'mp3') {
  const baseSub = getExportSubFolder();
  const stamp = new Date().toISOString().slice(11, 19).replace(/:/g, '');
  const filename = `${prefix}_${stamp}.${ext}`;
  const fullPath = `ElevenLabs_Pro/${baseSub}/${subfolder}/${filename}`;
  await downloadAudio(blob, fullPath, baseSub);
  return { finalPath: fullPath };
}

function showToolAudioResult({ blob, title, subfolder, prefix, ext = 'mp3', accountName }) {
  const url = URL.createObjectURL(blob);
  const item = { blob, url, title, subfolder, prefix, ext, accountName, time: new Date().toLocaleTimeString() };
  currentToolAudio = item;
  toolHistory.unshift(item);
  if (toolHistory.length > 10) {
    const popped = toolHistory.pop();
    if (popped && popped.url && popped !== currentToolAudio) {
      try { URL.revokeObjectURL(popped.url); } catch (_) {}
    }
  }

  if (DOM.otherToolsAudioPanel) DOM.otherToolsAudioPanel.classList.remove('hidden');
  if (DOM.otherToolsAudioMeta) DOM.otherToolsAudioMeta.textContent = `${title} · 账号: ${accountName}`;
  if (DOM.otherToolsAudioPlayer) {
    DOM.otherToolsAudioPlayer.src = url;
    if (typeof DOM.otherToolsAudioPlayer.play === 'function') {
      DOM.otherToolsAudioPlayer.play().catch(() => {});
    }
  }
  renderToolHistory();
}

function renderToolHistory() {
  if (!DOM.otherToolsHistoryWrap || !DOM.otherToolsHistoryList) return;
  DOM.otherToolsHistoryWrap.classList.toggle('hidden', toolHistory.length === 0);
  DOM.otherToolsHistoryList.replaceChildren();
  toolHistory.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'tool-history-item';
    const titleSpan = document.createElement('span');
    titleSpan.className = 'tool-history-title';
    titleSpan.title = item.title;
    titleSpan.textContent = `[${item.time}] ${item.title} (${item.accountName})`;

    const actions = document.createElement('div');
    actions.className = 'tool-history-actions';
    const playBtn = document.createElement('button');
    playBtn.type = 'button';
    playBtn.className = 'btn-outlined';
    playBtn.textContent = '▶ 播放';
    playBtn.addEventListener('click', () => {
      currentToolAudio = item;
      if (DOM.otherToolsAudioMeta) DOM.otherToolsAudioMeta.textContent = `${item.title} · 账号: ${item.accountName}`;
      if (DOM.otherToolsAudioPlayer) {
        DOM.otherToolsAudioPlayer.src = item.url;
        if (typeof DOM.otherToolsAudioPlayer.play === 'function') DOM.otherToolsAudioPlayer.play().catch(() => {});
      }
    });

    const dlBtn = document.createElement('button');
    dlBtn.type = 'button';
    dlBtn.className = 'btn-outlined';
    dlBtn.textContent = '💾 下载';
    dlBtn.addEventListener('click', async () => {
      try {
        const saved = await saveToolAudioBlob(item.blob, item.subfolder, item.prefix, item.ext);
        setToolStatus(`✅ 已保存至 下载/${saved.finalPath}`, 'success');
      } catch (err) {
        setToolStatus(`❌ 下载失败：${err.message}`, 'error');
      }
    });

    actions.appendChild(playBtn);
    actions.appendChild(dlBtn);
    row.appendChild(titleSpan);
    row.appendChild(actions);
    DOM.otherToolsHistoryList.appendChild(row);
  });
}

function setToolButtonsBusy(busy) {
  toolTaskRunning = busy;
  [DOM.sfxGenerateBtn, DOM.musicGenerateBtn, DOM.stsGenerateBtn, DOM.isoGenerateBtn, DOM.sttGenerateBtn].forEach(btn => {
    if (btn) btn.disabled = busy;
  });
}

function initOtherTools() {
  if (DOM.otherToolsBtn) DOM.otherToolsBtn.addEventListener('click', () => openOtherToolsModal());
  if (DOM.sidebarOtherToolsBtn) DOM.sidebarOtherToolsBtn.addEventListener('click', () => openOtherToolsModal());
  if (DOM.closeOtherToolsBtn) DOM.closeOtherToolsBtn.addEventListener('click', closeOtherToolsModal);

  if (DOM.otherToolsModal && typeof DOM.otherToolsModal.querySelectorAll === 'function') {
    Array.from(DOM.otherToolsModal.querySelectorAll('.tool-tab-btn') || []).forEach(btn => {
      btn.addEventListener('click', () => switchOtherToolTab(btn.dataset.tab));
    });
    Array.from(DOM.otherToolsModal.querySelectorAll('.tool-chip') || []).forEach(chip => {
      chip.addEventListener('click', () => {
        const target = document.getElementById(chip.dataset.target);
        if (target) {
          target.value = chip.dataset.prompt || '';
          if (typeof target.focus === 'function') target.focus();
        }
      });
    });
  }

  if (DOM.sfxDurationMode) {
    DOM.sfxDurationMode.addEventListener('change', () => {
      if (DOM.sfxDuration) DOM.sfxDuration.classList.toggle('hidden', DOM.sfxDurationMode.value !== 'custom');
    });
  }
  if (DOM.sfxInfluence) {
    DOM.sfxInfluence.addEventListener('input', (e) => {
      if (DOM.valSfxInfluence) DOM.valSfxInfluence.textContent = parseFloat(e.target.value).toFixed(2);
    });
  }
  if (DOM.musicDurationMode) {
    DOM.musicDurationMode.addEventListener('change', () => {
      if (DOM.musicDurationSec) DOM.musicDurationSec.classList.toggle('hidden', DOM.musicDurationMode.value !== 'custom');
    });
  }

  if (DOM.otherToolsDownloadBtn) {
    DOM.otherToolsDownloadBtn.addEventListener('click', async () => {
      if (!currentToolAudio) return;
      try {
        const saved = await saveToolAudioBlob(currentToolAudio.blob, currentToolAudio.subfolder, currentToolAudio.prefix, currentToolAudio.ext);
        setToolStatus(`✅ 已保存至 下载/${saved.finalPath}`, 'success');
      } catch (err) {
        setToolStatus(`❌ 下载失败：${err.message}`, 'error');
      }
    });
  }

  // 1. 音效生成 (POST /v1/sound-generation)
  if (DOM.sfxGenerateBtn) {
    DOM.sfxGenerateBtn.addEventListener('click', async () => {
      if (toolTaskRunning) return;
      const auth = getActiveAuth();
      if (!auth) return setToolStatus('⚠️ 未检测到可用 Token，请先打开 ElevenLabs 网页自动授权', 'error');
      const prompt = DOM.sfxPrompt ? DOM.sfxPrompt.value.trim() : '';
      if (!prompt) return setToolStatus('⚠️ 请先输入音效描述提示词', 'error');

      const isCustomDur = DOM.sfxDurationMode && DOM.sfxDurationMode.value === 'custom';
      const customDur = DOM.sfxDuration ? Math.min(30, Math.max(0.5, parseFloat(DOM.sfxDuration.value) || 5)) : 5;
      const influence = DOM.sfxInfluence ? Math.min(1, Math.max(0, parseFloat(DOM.sfxInfluence.value) || 0.3)) : 0.3;
      const loop = Boolean(DOM.sfxLoop && DOM.sfxLoop.checked);
      const autoDl = Boolean(DOM.sfxAutoDownload && DOM.sfxAutoDownload.checked);

      setToolButtonsBusy(true);
      const origText = DOM.sfxGenerateBtn.textContent;
      DOM.sfxGenerateBtn.textContent = '⏳ 音效生成中...';
      setToolStatus('⏳ 正在请求 ElevenLabs 生成 AI 音效...');

      try {
        const payload = { text: prompt, prompt_influence: influence };
        if (isCustomDur) payload.duration_seconds = customDur;
        if (loop) payload.loop = true;

        const resp = await fetch(`${API_BASE}/v1/sound-generation?output_format=mp3_44100_128`, {
          method: 'POST',
          headers: buildAuthHeaders(auth, { 'content-type': 'application/json' }),
          body: JSON.stringify(payload)
        });
        if (!resp.ok) throw new Error(await readResponseError(resp));
        const blob = await resp.blob();

        const prefix = `SFX_${sanitizeToolFilename(prompt, 'sound')}`;
        showToolAudioResult({ blob, title: `🔊 音效: ${prompt.slice(0, 28)}`, subfolder: 'SFX_音效', prefix, ext: 'mp3', accountName: auth.name });
        fetchQuota(auth);

        if (autoDl) {
          const saved = await saveToolAudioBlob(blob, 'SFX_音效', prefix, 'mp3');
          setToolStatus(`✅ 音效生成成功并已保存至 下载/${saved.finalPath}`, 'success');
        } else {
          setToolStatus(`✅ 音效生成成功（${auth.name}），可在下方试听或保存`, 'success');
        }
      } catch (err) {
        setToolStatus(`❌ 音效生成失败：${err.message}`, 'error');
      } finally {
        setToolButtonsBusy(false);
        DOM.sfxGenerateBtn.textContent = origText;
      }
    });
  }

  // 2. 音乐生成 (默认降级生成 BGM 音乐 + 付费模型兼容优化)
  function buildBgmPromptText(rawPrompt, forceInstrumental) {
    let text = String(rawPrompt || '').trim();
    if (!/(music|beat|song|melody|track|soundtrack|bgm|score|音乐|配乐|伴奏|曲|旋律)/i.test(text)) {
      text = `Background music track: ${text}`;
    }
    if (forceInstrumental && !/(instrumental|no vocals|without vocals|纯音乐|无人声|伴奏)/i.test(text)) {
      text = `${text}, instrumental background music, no vocals`;
    }
    return text;
  }

  async function requestBgmMusicWithCompatibility(auth, rawPrompt, isCustomDur, durSec, forceInstrumental) {
    const bgmText = buildBgmPromptText(rawPrompt, forceInstrumental);
    const targetDur = Math.min(30, Math.max(3, Number(durSec) || 22));
    const attempts = [];
    if (isCustomDur) {
      attempts.push({ text: bgmText, duration_seconds: targetDur, prompt_influence: 0.5, loop: true });
      if (targetDur > 22) {
        attempts.push({ text: bgmText, duration_seconds: 22, prompt_influence: 0.5, loop: true });
      }
      attempts.push({ text: bgmText, duration_seconds: Math.min(22, targetDur), prompt_influence: 0.5 });
    }
    attempts.push({ text: bgmText, prompt_influence: 0.5 });

    let lastResp = null;
    for (let i = 0; i < attempts.length; i++) {
      const resp = await fetch(`${API_BASE}/v1/sound-generation?output_format=mp3_44100_128`, {
        method: 'POST',
        headers: buildAuthHeaders(auth, { 'content-type': 'application/json' }),
        body: JSON.stringify(attempts[i])
      });
      if (resp.ok) return await resp.blob();
      lastResp = resp;
      if (resp.status !== 400 && resp.status !== 422) break;
    }
    throw new Error(await readResponseError(lastResp));
  }

  async function requestPaidMusicWithCompatibility(auth, prompt, modelId, isCustomDur, durSec, forceInstrumental) {
    const modelChain = [];
    [modelId, 'music_v1', 'music_v2', 'music_v2_5', 'auto'].forEach((m) => {
      if (m && !modelChain.includes(m)) modelChain.push(m);
    });

    let lastResp = null;
    for (let i = 0; i < modelChain.length; i++) {
      const candidateModel = modelChain[i];
      const payload = { prompt, force_instrumental: forceInstrumental };
      if (isCustomDur) payload.music_length_ms = Math.round(durSec * 1000);
      if (candidateModel && candidateModel !== 'auto') payload.model_id = candidateModel;

      const resp = await fetch(`${API_BASE}/v1/music?output_format=mp3_44100_128`, {
        method: 'POST',
        headers: buildAuthHeaders(auth, { 'content-type': 'application/json' }),
        body: JSON.stringify(payload)
      });
      if (resp.ok) {
        return { blob: await resp.blob(), usedModel: candidateModel };
      }
      lastResp = resp;
      if (resp.status !== 400 && resp.status !== 404 && resp.status !== 422) break;
    }
    throw new Error(await readResponseError(lastResp));
  }

  if (DOM.musicGenerateBtn) {
    DOM.musicGenerateBtn.addEventListener('click', async () => {
      if (toolTaskRunning) return;
      const auth = getActiveAuth();
      if (!auth) return setToolStatus('⚠️ 未检测到可用 Token，请先打开 ElevenLabs 网页自动授权', 'error');
      const prompt = DOM.musicPrompt ? DOM.musicPrompt.value.trim() : '';
      if (!prompt) return setToolStatus('⚠️ 请先输入音乐风格或描述提示词', 'error');

      const modelId = DOM.musicModel ? DOM.musicModel.value : 'bgm_default';
      const usePaidMusicApi = Boolean(modelId && modelId !== 'bgm_default');
      const isCustomDur = DOM.musicDurationMode && DOM.musicDurationMode.value === 'custom';
      const rawDurSec = DOM.musicDurationSec ? (parseInt(DOM.musicDurationSec.value, 10) || 22) : 22;
      const durSec = usePaidMusicApi
        ? Math.min(300, Math.max(3, rawDurSec))
        : Math.min(30, Math.max(3, rawDurSec));
      const forceInstrumental = Boolean(DOM.musicInstrumental && DOM.musicInstrumental.checked);
      const autoDl = Boolean(DOM.musicAutoDownload && DOM.musicAutoDownload.checked);

      setToolButtonsBusy(true);
      const origText = DOM.musicGenerateBtn.textContent;
      DOM.musicGenerateBtn.textContent = usePaidMusicApi
        ? '⏳ 付费模型音乐合成中 (约需10~40秒)...'
        : '⏳ 正在合成 BGM 配乐...';
      setToolStatus(usePaidMusicApi ? '⏳ 正在请求 ElevenLabs 付费音乐接口...' : '⏳ 正在通过默认 BGM 配乐引擎生成音乐...');

      try {
        let blob = null;
        let usedModeLabel = 'BGM 配乐模式';
        if (usePaidMusicApi) {
          const paidRes = await requestPaidMusicWithCompatibility(auth, prompt, modelId, isCustomDur, durSec, forceInstrumental);
          blob = paidRes.blob;
          usedModeLabel = `Eleven Music (${paidRes.usedModel === 'auto' ? '自动模型' : paidRes.usedModel})`;
        } else {
          blob = await requestBgmMusicWithCompatibility(auth, prompt, isCustomDur, durSec, forceInstrumental);
        }

        const prefix = `Music_${sanitizeToolFilename(prompt, 'track')}`;
        showToolAudioResult({ blob, title: `🎵 音乐 [${usedModeLabel}]: ${prompt.slice(0, 24)}`, subfolder: 'Music_音乐', prefix, ext: 'mp3', accountName: auth.name });
        fetchQuota(auth);

        if (autoDl) {
          const saved = await saveToolAudioBlob(blob, 'Music_音乐', prefix, 'mp3');
          setToolStatus(`✅ 音乐生成成功 [${usedModeLabel}] 并已保存至 下载/${saved.finalPath}`, 'success');
        } else {
          setToolStatus(`✅ 音乐生成成功 [${usedModeLabel}]（${auth.name}），可在下方试听或保存`, 'success');
        }
      } catch (err) {
        const extraHint = usePaidMusicApi && /free_users|permission|paid|subscription|402|403/i.test(err.message || '')
          ? '（当前网页账号可能为免费号，请切换回「免费 BGM 配乐模式」）'
          : '';
        setToolStatus(`❌ 音乐生成失败：${err.message}${extraHint}`, 'error');
      } finally {
        setToolButtonsBusy(false);
        DOM.musicGenerateBtn.textContent = origText;
      }
    });
  }

  // 3. 语音变声 (POST /v1/speech-to-speech/{voice_id})
  if (DOM.stsGenerateBtn) {
    DOM.stsGenerateBtn.addEventListener('click', async () => {
      if (toolTaskRunning) return;
      const auth = getActiveAuth();
      if (!auth) return setToolStatus('⚠️ 未检测到可用 Token，请先打开 ElevenLabs 网页自动授权', 'error');
      const file = DOM.stsAudioFile && DOM.stsAudioFile.files && DOM.stsAudioFile.files[0];
      if (!file) return setToolStatus('⚠️ 请先选择要变声的源音频文件', 'error');

      const customVoice = DOM.stsCustomVoiceId ? DOM.stsCustomVoiceId.value.trim() : '';
      const baseVoice = customVoice || (DOM.voiceSelect && DOM.voiceSelect.value);
      if (!baseVoice || baseVoice.includes('等待') || baseVoice.includes('失败')) {
        return setToolStatus('⚠️ 请在主界面选择目标声音，或填写目标 Voice ID', 'error');
      }

      const stsModel = DOM.stsModel ? DOM.stsModel.value : 'eleven_multilingual_sts_v2';
      const removeNoise = Boolean(DOM.stsRemoveNoise && DOM.stsRemoveNoise.checked);
      const autoDl = Boolean(DOM.stsAutoDownload && DOM.stsAutoDownload.checked);

      setToolButtonsBusy(true);
      const origText = DOM.stsGenerateBtn.textContent;
      DOM.stsGenerateBtn.textContent = '⏳ 正在转换音色...';
      setToolStatus('⏳ 正在上传源音频并执行语音变声...');

      try {
        const formData = new FormData();
        formData.append('audio', file, file.name || 'input.mp3');
        formData.append('model_id', stsModel);
        formData.append('remove_background_noise', String(removeNoise));
        formData.append('voice_settings', JSON.stringify(getVoiceSettings()));

        const resp = await fetch(`${API_BASE}/v1/speech-to-speech/${encodeURIComponent(baseVoice)}?output_format=mp3_44100_128`, {
          method: 'POST',
          headers: buildAuthHeaders(auth),
          body: formData
        });
        if (!resp.ok) throw new Error(await readResponseError(resp));
        const blob = await resp.blob();

        const baseName = file.name ? file.name.replace(/\.[^.]+$/, '') : 'sts';
        const prefix = `STS_${sanitizeToolFilename(baseName, 'voicechange')}`;
        showToolAudioResult({ blob, title: `🎭 变声: ${file.name}`, subfolder: 'STS_变声', prefix, ext: 'mp3', accountName: auth.name });
        fetchQuota(auth);

        if (autoDl) {
          const saved = await saveToolAudioBlob(blob, 'STS_变声', prefix, 'mp3');
          setToolStatus(`✅ 语音变声完成并已保存至 下载/${saved.finalPath}`, 'success');
        } else {
          setToolStatus(`✅ 语音变声完成（${auth.name}），可在下方试听或保存`, 'success');
        }
      } catch (err) {
        setToolStatus(`❌ 语音变声失败：${err.message}`, 'error');
      } finally {
        setToolButtonsBusy(false);
        DOM.stsGenerateBtn.textContent = origText;
      }
    });
  }

  // 4. 人声提取 / 降噪 (POST /v1/audio-isolation)
  if (DOM.isoGenerateBtn) {
    DOM.isoGenerateBtn.addEventListener('click', async () => {
      if (toolTaskRunning) return;
      const auth = getActiveAuth();
      if (!auth) return setToolStatus('⚠️ 未检测到可用 Token，请先打开 ElevenLabs 网页自动授权', 'error');
      const file = DOM.isoAudioFile && DOM.isoAudioFile.files && DOM.isoAudioFile.files[0];
      if (!file) return setToolStatus('⚠️ 请先选择要提取人声的音频文件', 'error');

      const autoDl = Boolean(DOM.isoAutoDownload && DOM.isoAutoDownload.checked);

      setToolButtonsBusy(true);
      const origText = DOM.isoGenerateBtn.textContent;
      DOM.isoGenerateBtn.textContent = '⏳ 正在分离背景音与提纯人声...';
      setToolStatus('⏳ 正在上传音频并提取纯净人声...');

      try {
        const formData = new FormData();
        formData.append('audio', file, file.name || 'audio.mp3');

        const resp = await fetch(`${API_BASE}/v1/audio-isolation`, {
          method: 'POST',
          headers: buildAuthHeaders(auth),
          body: formData
        });
        if (!resp.ok) throw new Error(await readResponseError(resp));
        const blob = await resp.blob();

        const baseName = file.name ? file.name.replace(/\.[^.]+$/, '') : 'vocal';
        const prefix = `Vocal_${sanitizeToolFilename(baseName, 'isolated')}`;
        showToolAudioResult({ blob, title: `🧹 纯净人声: ${file.name}`, subfolder: 'Vocal_人声提取', prefix, ext: 'mp3', accountName: auth.name });
        fetchQuota(auth);

        if (autoDl) {
          const saved = await saveToolAudioBlob(blob, 'Vocal_人声提取', prefix, 'mp3');
          setToolStatus(`✅ 人声提取成功并已保存至 下载/${saved.finalPath}`, 'success');
        } else {
          setToolStatus(`✅ 人声提取成功（${auth.name}），可在下方试听或保存`, 'success');
        }
      } catch (err) {
        setToolStatus(`❌ 人声提取失败：${err.message}`, 'error');
      } finally {
        setToolButtonsBusy(false);
        DOM.isoGenerateBtn.textContent = origText;
      }
    });
  }

  // 5. 语音转文字 (POST /v1/speech-to-text)
  if (DOM.sttGenerateBtn) {
    DOM.sttGenerateBtn.addEventListener('click', async () => {
      if (toolTaskRunning) return;
      const auth = getActiveAuth();
      if (!auth) return setToolStatus('⚠️ 未检测到可用 Token，请先打开 ElevenLabs 网页自动授权', 'error');
      const file = DOM.sttAudioFile && DOM.sttAudioFile.files && DOM.sttAudioFile.files[0];
      if (!file) return setToolStatus('⚠️ 请先选择要识别的音频或视频文件', 'error');

      const preferredModel = DOM.sttModel ? DOM.sttModel.value : 'scribe_v1';
      const tagEvents = Boolean(DOM.sttTagEvents && DOM.sttTagEvents.checked);
      const diarize = Boolean(DOM.sttDiarize && DOM.sttDiarize.checked);

      setToolButtonsBusy(true);
      const origText = DOM.sttGenerateBtn.textContent;
      DOM.sttGenerateBtn.textContent = '⏳ 正在识别语音文字...';
      setToolStatus('⏳ 正在通过 Scribe 识别音频文字...');

      try {
        const sendRequest = async (modelToUse) => {
          const formData = new FormData();
          formData.append('file', file, file.name || 'audio.mp3');
          formData.append('model_id', modelToUse);
          formData.append('tag_audio_events', String(tagEvents));
          formData.append('diarize', String(diarize));
          return fetch(`${API_BASE}/v1/speech-to-text`, {
            method: 'POST',
            headers: buildAuthHeaders(auth),
            body: formData
          });
        };

        let resp = await sendRequest(preferredModel);
        if (!resp.ok && (resp.status === 400 || resp.status === 422) && preferredModel !== 'scribe_v1') {
          resp = await sendRequest('scribe_v1');
        }
        if (!resp.ok) throw new Error(await readResponseError(resp));
        const data = await resp.json();

        let formattedText = String(data && data.text || '').trim();
        if (diarize && Array.isArray(data && data.words) && data.words.length > 0) {
          const lines = [];
          let currentSpeaker = null;
          let currentBuffer = '';
          for (const w of data.words) {
            const spk = w.speaker_id || w.speaker || '';
            if (spk && spk !== currentSpeaker) {
              if (currentBuffer.trim()) {
                lines.push(currentSpeaker ? `[${currentSpeaker}] ${currentBuffer.trim()}` : currentBuffer.trim());
              }
              currentSpeaker = spk;
              currentBuffer = w.text || '';
            } else {
              currentBuffer += w.text || '';
            }
          }
          if (currentBuffer.trim()) {
            lines.push(currentSpeaker ? `[${currentSpeaker}] ${currentBuffer.trim()}` : currentBuffer.trim());
          }
          if (lines.length > 1) formattedText = lines.join('\n');
        }

        if (DOM.sttOutputText) DOM.sttOutputText.value = formattedText;
        setToolStatus(`✅ 语音识别完成（共 ${formattedText.length} 字）`, 'success');
      } catch (err) {
        setToolStatus(`❌ 语音转文字失败：${err.message}`, 'error');
      } finally {
        setToolButtonsBusy(false);
        DOM.sttGenerateBtn.textContent = origText;
      }
    });
  }

  if (DOM.sttCopyBtn) {
    DOM.sttCopyBtn.addEventListener('click', async () => {
      const txt = DOM.sttOutputText ? DOM.sttOutputText.value.trim() : '';
      if (!txt) return setToolStatus('⚠️ 暂无可复制的识别文本', 'error');
      try {
        await navigator.clipboard.writeText(txt);
        setToolStatus('✅ 已复制识别文本到剪贴板', 'success');
      } catch (_) {
        setToolStatus('❌ 复制失败，请手动选中复制', 'error');
      }
    });
  }

  if (DOM.sttDownloadTxtBtn) {
    DOM.sttDownloadTxtBtn.addEventListener('click', async () => {
      const txt = DOM.sttOutputText ? DOM.sttOutputText.value.trim() : '';
      if (!txt) return setToolStatus('⚠️ 暂无可导出的识别文本', 'error');
      try {
        const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
        const saved = await saveToolAudioBlob(blob, 'STT_转文字', 'STT_转文字', 'txt');
        setToolStatus(`✅ 已导出识别文本至 下载/${saved.finalPath}`, 'success');
      } catch (err) {
        setToolStatus(`❌ 导出失败：${err.message}`, 'error');
      }
    });
  }

  if (DOM.sttSendToQueueBtn) {
    DOM.sttSendToQueueBtn.addEventListener('click', () => {
      const txt = DOM.sttOutputText ? DOM.sttOutputText.value.trim() : '';
      if (!txt) return setToolStatus('⚠️ 暂无可加入队列的识别文本', 'error');
      const segs = maybeAutoPrependTagToSegments(txt.split(/\r?\n+/).map(s => s.trim()).filter(Boolean));
      const textareas = DOM.listContainer.querySelectorAll('textarea');
      if (textareas.length === 1 && textareas[0].value.trim() === '') {
        DOM.listContainer.replaceChildren();
      }
      segs.forEach(s => addEmptyCard(s));
      updateStats();
      setToolStatus(`✅ 已将 ${segs.length} 段识别文本加入主界面文案列表`, 'success');
      showStatus(`📥 已从语音转文字导入 ${segs.length} 段文案`);
    });
  }
}

// ==========================================
// 🧹 声音清理与重名去重管理
// ==========================================
let voicePreviewAudio = null;

function setVoiceCleanupStatus(msg, type = 'normal') {
  if (!DOM.voiceCleanupStatus) return;
  DOM.voiceCleanupStatus.textContent = msg;
  DOM.voiceCleanupStatus.classList.remove('error', 'success');
  if (type === 'error') DOM.voiceCleanupStatus.classList.add('error');
  if (type === 'success') DOM.voiceCleanupStatus.classList.add('success');
}

function updateVoiceCleanupButtonCount() {
  if (!DOM.confirmDeleteVoicesBtn) return;
  const count = appState.selectedVoiceCleanupIds instanceof Set ? appState.selectedVoiceCleanupIds.size : 0;
  DOM.confirmDeleteVoicesBtn.textContent = `🧹 一键清理已勾选声音 (${count})`;
  DOM.confirmDeleteVoicesBtn.disabled = count === 0;
}

function selectDefaultDuplicateVoices() {
  const { duplicateExtraIds } = analyzeVoicesForCleanup();
  appState.selectedVoiceCleanupIds = new Set(duplicateExtraIds);
  updateVoiceCleanupButtonCount();
}

function openVoiceCleanupModal() {
  if (!DOM.voiceCleanupModal) return;
  selectDefaultDuplicateVoices();
  renderVoiceCleanupModal();
  DOM.voiceCleanupModal.classList.remove('hidden');
}

function closeVoiceCleanupModal() {
  if (voicePreviewAudio) {
    try { voicePreviewAudio.pause(); } catch (_) {}
    voicePreviewAudio = null;
  }
  if (DOM.voiceCleanupModal) DOM.voiceCleanupModal.classList.add('hidden');
}

function createVoiceCleanupRow(voice, options = {}) {
  const row = document.createElement('div');
  row.className = `voice-cleanup-item${options.isDuplicateExtra ? ' is-dup' : ''}`;

  const left = document.createElement('div');
  left.className = 'voice-cleanup-left';

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = appState.selectedVoiceCleanupIds.has(voice.voice_id);
  checkbox.addEventListener('change', () => {
    if (checkbox.checked) appState.selectedVoiceCleanupIds.add(voice.voice_id);
    else appState.selectedVoiceCleanupIds.delete(voice.voice_id);
    updateVoiceCleanupButtonCount();
  });

  const badge = document.createElement('span');
  if (options.isPrimaryOfDup) {
    badge.className = 'voice-cleanup-badge keep';
    badge.textContent = '✅ 保留主项';
  } else if (options.isDuplicateExtra) {
    badge.className = 'voice-cleanup-badge dup';
    badge.textContent = `⚠️ 重名副本 #${options.dupIndex}`;
  } else {
    badge.className = 'voice-cleanup-badge cat';
    const catMap = { generated: '设计/生成', cloned: '克隆', professional: '专业库' };
    badge.textContent = catMap[voice.category] || voice.category || '自定义';
  }

  const nameSpan = document.createElement('span');
  nameSpan.className = 'voice-cleanup-name';
  const shortId = String(voice.voice_id || '').slice(-6);
  nameSpan.textContent = `${voice.name} (ID: ...${shortId})`;
  nameSpan.title = `${voice.name} · Voice ID: ${voice.voice_id}`;

  left.appendChild(checkbox);
  left.appendChild(badge);
  left.appendChild(nameSpan);

  const actions = document.createElement('div');
  actions.className = 'voice-cleanup-actions';

  if (voice.preview_url && typeof Audio === 'function') {
    const playBtn = document.createElement('button');
    playBtn.type = 'button';
    playBtn.className = 'btn-outlined';
    playBtn.textContent = '🔊 试听';
    playBtn.addEventListener('click', () => {
      if (voicePreviewAudio) {
        try { voicePreviewAudio.pause(); } catch (_) {}
      }
      voicePreviewAudio = new Audio(voice.preview_url);
      voicePreviewAudio.play().catch(() => {});
    });
    actions.appendChild(playBtn);
  }

  const delOneBtn = document.createElement('button');
  delOneBtn.type = 'button';
  delOneBtn.className = 'btn-ghost';
  delOneBtn.textContent = '🗑️ 删除';
  delOneBtn.addEventListener('click', () => {
    executeVoiceCleanup([voice.voice_id]);
  });
  actions.appendChild(delOneBtn);

  row.appendChild(left);
  row.appendChild(actions);
  return row;
}

function renderVoiceCleanupModal() {
  if (!DOM.voiceCleanupList) return;
  const { visibleVoices, duplicateGroups, duplicateExtraIds, singleCustomVoices, hiddenCount } = analyzeVoicesForCleanup();
  const query = (DOM.voiceCleanupSearch ? DOM.voiceCleanupSearch.value : '').trim().toLowerCase();

  if (DOM.voiceCleanupSummary) {
    DOM.voiceCleanupSummary.textContent = `当前声音库共 ${visibleVoices.length} 个声音 · 发现 ${duplicateGroups.length} 组同名声音（共 ${duplicateExtraIds.length} 个多余副本）${hiddenCount > 0 ? ` · 已在本地隐藏 ${hiddenCount} 个` : ''}`;
  }
  if (DOM.restoreHiddenVoicesBtn) {
    DOM.restoreHiddenVoicesBtn.classList.toggle('hidden', hiddenCount === 0);
    DOM.restoreHiddenVoicesBtn.textContent = `♻️ 恢复已隐藏 (${hiddenCount})`;
  }

  DOM.voiceCleanupList.replaceChildren();
  let renderedCount = 0;

  for (const group of duplicateGroups) {
    const matchedGroup = group.filter(v => !query || String(v.name || '').toLowerCase().includes(query) || String(v.voice_id || '').toLowerCase().includes(query));
    if (matchedGroup.length === 0) continue;

    const title = document.createElement('div');
    title.className = 'voice-cleanup-group-title';
    title.textContent = `🔁 同名重复组：「${group[0].name}」（共 ${group.length} 个，默认保留第 1 个）`;
    DOM.voiceCleanupList.appendChild(title);

    group.forEach((voice, idx) => {
      if (query && !matchedGroup.includes(voice)) return;
      DOM.voiceCleanupList.appendChild(createVoiceCleanupRow(voice, {
        isPrimaryOfDup: idx === 0,
        isDuplicateExtra: idx > 0,
        dupIndex: idx + 1
      }));
      renderedCount++;
    });
  }

  const matchedSingles = singleCustomVoices.filter(v => !query || String(v.name || '').toLowerCase().includes(query) || String(v.voice_id || '').toLowerCase().includes(query));
  if (matchedSingles.length > 0) {
    const singleTitle = document.createElement('div');
    singleTitle.className = 'voice-cleanup-group-title normal';
    singleTitle.textContent = `📋 其他自定义 / 收藏声音（共 ${matchedSingles.length} 个，可手动勾选清理复制错的声音）`;
    DOM.voiceCleanupList.appendChild(singleTitle);

    for (const voice of matchedSingles) {
      DOM.voiceCleanupList.appendChild(createVoiceCleanupRow(voice, {
        isPrimaryOfDup: false,
        isDuplicateExtra: false
      }));
      renderedCount++;
    }
  }

  if (renderedCount === 0) {
    const empty = document.createElement('div');
    empty.className = 'voice-cleanup-group-title normal';
    empty.textContent = visibleVoices.length === 0
      ? '⚠️ 尚未加载到声音列表，请先确保已识别账号并点击刷新按钮。'
      : '🎉 没有匹配的重复或自定义声音。';
    DOM.voiceCleanupList.appendChild(empty);
  }

  updateVoiceCleanupButtonCount();
}

async function executeVoiceCleanup(targetIds) {
  const ids = Array.isArray(targetIds) ? targetIds.filter(Boolean) : [...appState.selectedVoiceCleanupIds];
  if (ids.length === 0) {
    setVoiceCleanupStatus('⚠️ 请先勾选需要清理的声音', 'error');
    return;
  }

  const auth = getActiveAuth();
  if (DOM.confirmDeleteVoicesBtn) DOM.confirmDeleteVoicesBtn.disabled = true;

  let cloudDeleted = 0;
  let localHidden = 0;
  const hiddenSet = new Set(Array.isArray(appState.hiddenVoiceIds) ? appState.hiddenVoiceIds : []);
  const cleanedSet = new Set();

  for (let i = 0; i < ids.length; i++) {
    const voiceId = ids[i];
    setVoiceCleanupStatus(`⏳ 正在清理声音 (${i + 1} / ${ids.length})...`);
    let deletedOnServer = false;

    if (auth) {
      try {
        const res = await fetch(`${API_BASE}/v1/voices/${voiceId}`, {
          method: 'DELETE',
          headers: buildAuthHeaders(auth)
        });
        if (res.ok || res.status === 404) {
          deletedOnServer = true;
          cloudDeleted++;
        }
      } catch (_) {}
    }

    if (!deletedOnServer) {
      hiddenSet.add(voiceId);
      localHidden++;
    }
    cleanedSet.add(voiceId);
    appState.selectedVoiceCleanupIds.delete(voiceId);
  }

  appState.hiddenVoiceIds = [...hiddenSet];
  appState.voicesList = (Array.isArray(appState.voicesList) ? appState.voicesList : []).filter(v => !cleanedSet.has(v.voice_id) || hiddenSet.has(v.voice_id));
  await chrome.storage.local.set({ hiddenVoiceIds: appState.hiddenVoiceIds });

  renderVoiceSelectOptions();
  renderVoiceCleanupModal();

  const summaryParts = [];
  if (cloudDeleted > 0) summaryParts.push(`云端彻底删除 ${cloudDeleted} 个`);
  if (localHidden > 0) summaryParts.push(`本地屏蔽隐藏 ${localHidden} 个`);
  const doneMsg = `✅ 清理完成：共处理 ${ids.length} 个声音（${summaryParts.join('，')}）`;
  setVoiceCleanupStatus(doneMsg, 'success');
  showStatus(doneMsg);
}

function initVoiceCleanup() {
  if (DOM.cleanVoicesBtn) {
    DOM.cleanVoicesBtn.addEventListener('click', openVoiceCleanupModal);
  }
  if (DOM.closeVoiceCleanupBtn) {
    DOM.closeVoiceCleanupBtn.addEventListener('click', closeVoiceCleanupModal);
  }
  if (DOM.cancelVoiceCleanupBtn) {
    DOM.cancelVoiceCleanupBtn.addEventListener('click', closeVoiceCleanupModal);
  }
  if (DOM.voiceCleanupModal) {
    DOM.voiceCleanupModal.addEventListener('click', (e) => {
      if (e.target === DOM.voiceCleanupModal) closeVoiceCleanupModal();
    });
  }
  if (DOM.voiceCleanupSearch) {
    DOM.voiceCleanupSearch.addEventListener('input', renderVoiceCleanupModal);
  }
  if (DOM.selectDuplicateVoicesBtn) {
    DOM.selectDuplicateVoicesBtn.addEventListener('click', () => {
      selectDefaultDuplicateVoices();
      renderVoiceCleanupModal();
      setVoiceCleanupStatus(`🎯 已自动勾选 ${appState.selectedVoiceCleanupIds.size} 个同名多余副本（每组保留第 1 个）`);
    });
  }
  if (DOM.clearVoiceSelectionBtn) {
    DOM.clearVoiceSelectionBtn.addEventListener('click', () => {
      appState.selectedVoiceCleanupIds.clear();
      renderVoiceCleanupModal();
      setVoiceCleanupStatus('已取消全部勾选');
    });
  }
  if (DOM.restoreHiddenVoicesBtn) {
    DOM.restoreHiddenVoicesBtn.addEventListener('click', async () => {
      appState.hiddenVoiceIds = [];
      await chrome.storage.local.set({ hiddenVoiceIds: [] });
      if (getActiveAuth()) {
        await fetchVoices(getActiveAuth());
      } else {
        renderVoiceSelectOptions();
      }
      selectDefaultDuplicateVoices();
      renderVoiceCleanupModal();
      setVoiceCleanupStatus('♻️ 已恢复所有本地隐藏的声音', 'success');
    });
  }
  if (DOM.dedupeVoiceSelectToggle) {
    DOM.dedupeVoiceSelectToggle.addEventListener('change', async () => {
      appState.dedupeVoiceSelect = Boolean(DOM.dedupeVoiceSelectToggle.checked);
      await chrome.storage.local.set({ dedupeVoiceSelect: appState.dedupeVoiceSelect });
      renderVoiceSelectOptions();
      setVoiceCleanupStatus(appState.dedupeVoiceSelect
        ? '✨ 已开启：主界面下拉框已自动合并隐藏同名重复声音'
        : '已关闭下拉框自动合并，同名声音将显示序号与尾号区分');
    });
  }
  if (DOM.confirmDeleteVoicesBtn) {
    DOM.confirmDeleteVoicesBtn.addEventListener('click', () => {
      executeVoiceCleanup([...appState.selectedVoiceCleanupIds]);
    });
  }
}

// ==========================================
// 🎛️ ElevenLabs 音频效果 (Audio Effects) 与 🔄 GitHub 自动检查更新
// ==========================================
const HELPER_GITHUB_REPO = 'golsaysea/ElevenLabs-Voice-Helper';
const HELPER_EXT_VERSION = '3.6.0';
const HELPER_MANIFEST_PATH = 'packages/elevenlabs-token-helper/manifest.json';
const HELPER_DEFAULT_ZIP = 'elevenlabs-token-helper-v3.6.0.zip';

function buildAudioEffectsPayload() {
  const envId = DOM.audioEffectEnv && DOM.audioEffectEnv.value ? String(DOM.audioEffectEnv.value).trim() : '';
  const filterId = DOM.audioEffectFilter && DOM.audioEffectFilter.value ? String(DOM.audioEffectFilter.value).trim() : '';
  const noiseId = DOM.audioEffectNoise && DOM.audioEffectNoise.value ? String(DOM.audioEffectNoise.value).trim() : '';
  if (!envId && !filterId && !noiseId) return null;
  const payload = {};
  if (envId) {
    payload.environment_id = envId;
    const rawSend = DOM.audioEffectSendLevel && DOM.audioEffectSendLevel.value !== '' ? Number(DOM.audioEffectSendLevel.value) : 1;
    const rawDist = DOM.audioEffectDistance && DOM.audioEffectDistance.value !== '' ? Number(DOM.audioEffectDistance.value) : 0.3;
    payload.send_level = Number.isFinite(rawSend) ? Number(rawSend.toFixed(2)) : 1;
    if (Number.isFinite(rawDist) && rawDist > 0) {
      payload.distance = Number(rawDist.toFixed(2));
    }
  }
  if (filterId) payload.filter_preset_id = filterId;
  if (noiseId) payload.background_noise_id = noiseId;
  return payload;
}

function updateAudioEffectsUI() {
  const envId = DOM.audioEffectEnv ? DOM.audioEffectEnv.value : '';
  const filterId = DOM.audioEffectFilter ? DOM.audioEffectFilter.value : '';
  const noiseId = DOM.audioEffectNoise ? DOM.audioEffectNoise.value : '';
  const sendVal = DOM.audioEffectSendLevel && DOM.audioEffectSendLevel.value !== '' ? Number(DOM.audioEffectSendLevel.value) : 1;
  const distVal = DOM.audioEffectDistance && DOM.audioEffectDistance.value !== '' ? Number(DOM.audioEffectDistance.value) : 0.3;
  if (DOM.valEffectSend) DOM.valEffectSend.textContent = (Number.isFinite(sendVal) ? sendVal : 1).toFixed(2);
  if (DOM.valEffectDistance) DOM.valEffectDistance.textContent = (Number.isFinite(distVal) ? distVal : 0.3).toFixed(2);
  if (DOM.clearAudioEffectEnvBtn && DOM.clearAudioEffectEnvBtn.style) {
    DOM.clearAudioEffectEnvBtn.style.visibility = envId ? 'visible' : 'hidden';
  }
  if (DOM.toggleMoreEffectsBtn) {
    const extraCount = (filterId ? 1 : 0) + (noiseId ? 1 : 0);
    const isOpen = DOM.moreAudioEffectsPanel && !DOM.moreAudioEffectsPanel.classList.contains('hidden');
    DOM.toggleMoreEffectsBtn.classList.toggle('active', extraCount > 0 || isOpen);
    DOM.toggleMoreEffectsBtn.textContent = extraCount > 0
      ? `🎛️ 已启用附加效果 (${extraCount}) ${isOpen ? '▲' : '▼'}`
      : (isOpen ? '▲ 收起更多效果' : '+ 添加效果');
  }
}

function saveAudioEffectsSettings() {
  updateAudioEffectsUI();
  for (const card of Array.from(DOM.listContainer.children || [])) {
    updateCardMeta(card);
  }
  chrome.storage.local.set({
    audioEffectsConfig: {
      environment_id: DOM.audioEffectEnv ? DOM.audioEffectEnv.value : '',
      filter_preset_id: DOM.audioEffectFilter ? DOM.audioEffectFilter.value : '',
      background_noise_id: DOM.audioEffectNoise ? DOM.audioEffectNoise.value : '',
      send_level: DOM.audioEffectSendLevel && DOM.audioEffectSendLevel.value !== '' ? Number(DOM.audioEffectSendLevel.value) : 1,
      distance: DOM.audioEffectDistance && DOM.audioEffectDistance.value !== '' ? Number(DOM.audioEffectDistance.value) : 0.3
    }
  });
}

function mergeCatalogOptions(selectEl, items, idField) {
  if (!selectEl || !Array.isArray(items)) return 0;
  const children = Array.isArray(selectEl.children) ? selectEl.children : (selectEl.options ? Array.from(selectEl.options) : []);
  const existing = new Set(children.map(o => o.value));
  let added = 0;
  for (const item of items) {
    const id = item && (item[idField] || item.id);
    if (!id || typeof id !== 'string' || existing.has(id)) continue;
    const opt = document.createElement('option');
    opt.value = id;
    opt.textContent = item.name ? `${item.name} (${id})` : id;
    selectEl.appendChild(opt);
    existing.add(id);
    added++;
  }
  return added;
}

async function refreshAudioEffectsCatalog() {
  const auth = getActiveAuth();
  if (!auth) return showStatus('⚠️ 未检测到可用 Token，请先打开 ElevenLabs 网页');
  if (DOM.refreshAudioEffectsBtn) DOM.refreshAudioEffectsBtn.disabled = true;
  try {
    const res = await fetch(`${API_BASE}/v1/audio-effects/catalog`, {
      headers: buildAuthHeaders(auth)
    });
    if (!res.ok) throw new Error(await readResponseError(res));
    const data = await res.json();
    const addedEnv = mergeCatalogOptions(DOM.audioEffectEnv, data.environments, 'environment_id');
    const addedFilter = mergeCatalogOptions(DOM.audioEffectFilter, data.filter_presets, 'filter_preset_id');
    const addedNoise = mergeCatalogOptions(DOM.audioEffectNoise, data.background_noises, 'background_noise_id');
    chrome.storage.local.set({ audioEffectsCatalogCache: { data, ts: Date.now() } });
    showStatus(`✅ 已同步官方音频效果库（新增 ${addedEnv + addedFilter + addedNoise} 项预设）`);
  } catch (err) {
    showStatus(`⚠️ 官方效果库同步提示：${err.message || '当前使用内置预设'}`);
  } finally {
    if (DOM.refreshAudioEffectsBtn) DOM.refreshAudioEffectsBtn.disabled = false;
  }
}

function getLocalHelperVersion() {
  try {
    if (typeof chrome !== 'undefined' && chrome.runtime && typeof chrome.runtime.getManifest === 'function') {
      const m = chrome.runtime.getManifest();
      if (m && m.version) return String(m.version).trim();
    }
  } catch (_) {}
  return appState.localVersionOverride || HELPER_EXT_VERSION;
}

function compareHelperVersions(v1, v2) {
  const p1 = String(v1 || '').replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
  const p2 = String(v2 || '').replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
  const len = Math.max(p1.length, p2.length, 3);
  for (let i = 0; i < len; i++) {
    const a = p1[i] || 0;
    const b = p2[i] || 0;
    if (a > b) return 1;
    if (a < b) return -1;
  }
  return 0;
}

function renderHelperUpdateBanner(info) {
  appState.latestUpdateInfo = info;
  if (!info || !info.hasUpdate) {
    if (DOM.githubUpdateBanner) DOM.githubUpdateBanner.classList.add('hidden');
    if (DOM.checkUpdateBtn) DOM.checkUpdateBtn.classList.remove('has-update');
    return;
  }
  if (DOM.checkUpdateBtn) {
    DOM.checkUpdateBtn.classList.add('has-update');
    DOM.checkUpdateBtn.title = `发现新版本 v${info.remoteVersion} (当前 v${info.localVersion})，点击查看或下载`;
  }
  if (DOM.githubUpdateText) {
    DOM.githubUpdateText.textContent = `🎉 发现新版本 v${info.remoteVersion} (当前 v${info.localVersion})`;
    DOM.githubUpdateText.title = info.notes || `GitHub 最新版本 v${info.remoteVersion}`;
  }
  if (DOM.githubUpdateBanner) DOM.githubUpdateBanner.classList.remove('hidden');
}

async function checkForGithubUpdate(manual = false) {
  const localVersion = getLocalHelperVersion();
  if (manual) showStatus(`🔄 正在连接 GitHub 检查更新 (当前 v${localVersion})...`);
  try {
    let remoteVersion = '';
    let releaseUrl = `https://github.com/${HELPER_GITHUB_REPO}/releases/latest`;
    let downloadUrl = '';
    let notes = '';

    try {
      const manifestRes = await fetch(`https://raw.githubusercontent.com/${HELPER_GITHUB_REPO}/main/${HELPER_MANIFEST_PATH}?t=${Date.now()}`);
      if (manifestRes && manifestRes.ok) {
        const manifestData = await manifestRes.json();
        if (manifestData && manifestData.version) {
          remoteVersion = String(manifestData.version).replace(/^v/i, '').trim();
        }
      }
    } catch (_) {}

    try {
      const relRes = await fetch(`https://api.github.com/repos/${HELPER_GITHUB_REPO}/releases/latest`, {
        headers: { Accept: 'application/vnd.github+json' }
      });
      if (relRes && relRes.ok) {
        const relData = await relRes.json();
        const tagVer = String(relData.tag_name || relData.name || '').replace(/^v/i, '').trim();
        if (tagVer && (!remoteVersion || compareHelperVersions(tagVer, remoteVersion) >= 0)) {
          remoteVersion = tagVer;
        }
        if (relData.html_url) releaseUrl = relData.html_url;
        if (relData.body) notes = String(relData.body).slice(0, 400);
        if (Array.isArray(relData.assets)) {
          const matchedAsset = relData.assets.find(a => a && typeof a.name === 'string' && a.name.includes('token-helper') && a.name.endsWith('.zip'))
            || relData.assets.find(a => a && typeof a.name === 'string' && a.name.endsWith('.zip'));
          if (matchedAsset && matchedAsset.browser_download_url) {
            downloadUrl = matchedAsset.browser_download_url;
          }
        }
      }
    } catch (_) {}

    if (!remoteVersion) {
      if (manual) showStatus('⚠️ 无法连接 GitHub 获取版本信息，请检查网络或稍后重试');
      return null;
    }

    if (!downloadUrl) {
      downloadUrl = `https://github.com/${HELPER_GITHUB_REPO}/releases/latest/download/elevenlabs-token-helper-v${remoteVersion}.zip`;
    }

    const hasUpdate = compareHelperVersions(remoteVersion, localVersion) > 0;
    const info = { hasUpdate, localVersion, remoteVersion, releaseUrl, downloadUrl, notes, checkedAt: Date.now() };
    chrome.storage.local.set({ githubUpdateCache: info });
    renderHelperUpdateBanner(info);

    if (manual) {
      if (hasUpdate) {
        showStatus(`🎉 发现新版本 v${remoteVersion}！请点击上方绿色「⬇️ 一键下载更新包」升级`);
      } else {
        showStatus(`✅ 当前已是最新版本 (v${localVersion})`);
      }
    }
    return info;
  } catch (err) {
    if (manual) showStatus(`⚠️ 检查更新失败：${err.message || '网络异常'}`);
    return null;
  }
}

function initAudioEffectsAndGithubUpdate() {
  if (DOM.audioEffectEnv) DOM.audioEffectEnv.addEventListener('change', saveAudioEffectsSettings);
  if (DOM.audioEffectFilter) DOM.audioEffectFilter.addEventListener('change', saveAudioEffectsSettings);
  if (DOM.audioEffectNoise) DOM.audioEffectNoise.addEventListener('change', saveAudioEffectsSettings);
  if (DOM.audioEffectSendLevel) DOM.audioEffectSendLevel.addEventListener('input', saveAudioEffectsSettings);
  if (DOM.audioEffectDistance) DOM.audioEffectDistance.addEventListener('input', saveAudioEffectsSettings);
  if (DOM.clearAudioEffectEnvBtn) {
    DOM.clearAudioEffectEnvBtn.addEventListener('click', () => {
      if (DOM.audioEffectEnv) DOM.audioEffectEnv.value = '';
      saveAudioEffectsSettings();
      showStatus('已移除空间混响效果');
    });
  }
  if (DOM.toggleMoreEffectsBtn && DOM.moreAudioEffectsPanel) {
    DOM.toggleMoreEffectsBtn.addEventListener('click', () => {
      DOM.moreAudioEffectsPanel.classList.toggle('hidden');
      updateAudioEffectsUI();
    });
  }
  if (DOM.resetAudioEffectsBtn) {
    DOM.resetAudioEffectsBtn.addEventListener('click', () => {
      if (DOM.audioEffectEnv) DOM.audioEffectEnv.value = '';
      if (DOM.audioEffectFilter) DOM.audioEffectFilter.value = '';
      if (DOM.audioEffectNoise) DOM.audioEffectNoise.value = '';
      if (DOM.audioEffectSendLevel) DOM.audioEffectSendLevel.value = '1';
      if (DOM.audioEffectDistance) DOM.audioEffectDistance.value = '0.3';
      saveAudioEffectsSettings();
      showStatus('已重置全部音频效果');
    });
  }
  if (DOM.refreshAudioEffectsBtn) {
    DOM.refreshAudioEffectsBtn.addEventListener('click', refreshAudioEffectsCatalog);
  }
  if (DOM.checkUpdateBtn) {
    DOM.checkUpdateBtn.addEventListener('click', () => checkForGithubUpdate(true));
  }
  if (DOM.dismissUpdateBtn && DOM.githubUpdateBanner) {
    DOM.dismissUpdateBtn.addEventListener('click', () => {
      DOM.githubUpdateBanner.classList.add('hidden');
      if (appState.latestUpdateInfo && appState.latestUpdateInfo.remoteVersion) {
        chrome.storage.local.set({ dismissedUpdateVersion: appState.latestUpdateInfo.remoteVersion });
      }
    });
  }
  if (DOM.openGithubReleaseBtn) {
    DOM.openGithubReleaseBtn.addEventListener('click', () => {
      const targetUrl = (appState.latestUpdateInfo && appState.latestUpdateInfo.releaseUrl) || `https://github.com/${HELPER_GITHUB_REPO}/releases/latest`;
      if (chrome.tabs && typeof chrome.tabs.create === 'function') {
        chrome.tabs.create({ url: targetUrl });
      }
    });
  }
  if (DOM.downloadUpdateBtn) {
    DOM.downloadUpdateBtn.addEventListener('click', async () => {
      const ver = (appState.latestUpdateInfo && appState.latestUpdateInfo.remoteVersion) || HELPER_EXT_VERSION;
      const targetUrl = (appState.latestUpdateInfo && appState.latestUpdateInfo.downloadUrl) || `https://github.com/${HELPER_GITHUB_REPO}/releases/latest/download/${HELPER_DEFAULT_ZIP}`;
      const filename = `ElevenLabs_Pro/插件更新包/elevenlabs-token-helper-v${ver}.zip`;
      try {
        await chrome.downloads.download({ url: targetUrl, filename, saveAs: false, conflictAction: 'uniquify' });
        showStatus(`⬇️ 正在下载更新包 v${ver}！下载完成后解压覆盖原插件文件夹，在扩展页面点刷新即可`);
      } catch (_) {
        if (chrome.tabs && typeof chrome.tabs.create === 'function') {
          chrome.tabs.create({ url: targetUrl });
        }
      }
    });
  }
  if (DOM.autoCheckUpdate) {
    DOM.autoCheckUpdate.addEventListener('change', () => {
      chrome.storage.local.set({ autoCheckGithubUpdate: Boolean(DOM.autoCheckUpdate.checked) });
      if (DOM.autoCheckUpdate.checked) checkForGithubUpdate(true);
    });
  }

  chrome.storage.local.get(['audioEffectsConfig', 'audioEffectsCatalogCache', 'autoCheckGithubUpdate', 'githubUpdateCache', 'dismissedUpdateVersion'], (res) => {
    if (res && res.audioEffectsCatalogCache && res.audioEffectsCatalogCache.data) {
      const d = res.audioEffectsCatalogCache.data;
      mergeCatalogOptions(DOM.audioEffectEnv, d.environments, 'environment_id');
      mergeCatalogOptions(DOM.audioEffectFilter, d.filter_presets, 'filter_preset_id');
      mergeCatalogOptions(DOM.audioEffectNoise, d.background_noises, 'background_noise_id');
    }
    if (res && res.audioEffectsConfig) {
      const cfg = res.audioEffectsConfig;
      if (DOM.audioEffectEnv && cfg.environment_id !== undefined) DOM.audioEffectEnv.value = cfg.environment_id;
      if (DOM.audioEffectFilter && cfg.filter_preset_id !== undefined) DOM.audioEffectFilter.value = cfg.filter_preset_id;
      if (DOM.audioEffectNoise && cfg.background_noise_id !== undefined) DOM.audioEffectNoise.value = cfg.background_noise_id;
      if (DOM.audioEffectSendLevel && cfg.send_level !== undefined) DOM.audioEffectSendLevel.value = String(cfg.send_level);
      if (DOM.audioEffectDistance && cfg.distance !== undefined) DOM.audioEffectDistance.value = String(cfg.distance);
      if ((cfg.filter_preset_id || cfg.background_noise_id) && DOM.moreAudioEffectsPanel) {
        DOM.moreAudioEffectsPanel.classList.remove('hidden');
      }
    }
    updateAudioEffectsUI();

    const autoCheck = res && res.autoCheckGithubUpdate !== undefined ? Boolean(res.autoCheckGithubUpdate) : true;
    if (DOM.autoCheckUpdate) DOM.autoCheckUpdate.checked = autoCheck;

    const hasRealExtensionRuntime = Boolean(typeof chrome !== 'undefined' && chrome.runtime && typeof chrome.runtime.getManifest === 'function');
    if (autoCheck && hasRealExtensionRuntime && typeof setTimeout === 'function') {
      const cached = res && res.githubUpdateCache;
      const localVer = getLocalHelperVersion();
      if (cached && cached.remoteVersion && (Date.now() - (cached.checkedAt || 0) < 1800000)) {
        const hasUpdate = compareHelperVersions(cached.remoteVersion, localVer) > 0;
        if (hasUpdate && res.dismissedUpdateVersion !== cached.remoteVersion) {
          renderHelperUpdateBanner({ ...cached, localVersion: localVer, hasUpdate: true });
        }
      } else {
        setTimeout(() => checkForGithubUpdate(false), 1200);
      }
    }
  });
}

// ==========================================
// 🏷️ 批量开头标签与 🎭 智能自动添加标签 (Auto-add Tags v3.5)
// ==========================================
let tagUndoSnapshot = null;

function normalizeBracketTag(rawTag) {
  const trimmed = String(rawTag || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    return trimmed;
  }
  const inner = trimmed.replace(/^\[+|\]+$/g, '').trim();
  return inner ? `[${inner}]` : '';
}

function savePrefixTagSettings() {
  chrome.storage.local.set({
    batchTagSettings: {
      prefixTag: DOM.prefixTagInput ? DOM.prefixTagInput.value : '',
      presetValue: DOM.prefixTagPresetSelect ? DOM.prefixTagPresetSelect.value : '',
      autoPrepend: Boolean(DOM.autoPrependTagToggle && DOM.autoPrependTagToggle.checked),
      autoTagStyle: DOM.autoTagStyleSelect ? DOM.autoTagStyleSelect.value : 'auto'
    }
  });
}

function saveTagUndoSnapshot() {
  const cards = Array.from(DOM.listContainer.children || []);
  tagUndoSnapshot = cards.map(c => (c.textarea ? c.textarea.value : ''));
  if (DOM.undoTagBtn) DOM.undoTagBtn.classList.remove('hidden');
}

function restoreTagUndoSnapshot() {
  if (!Array.isArray(tagUndoSnapshot)) return;
  const cards = Array.from(DOM.listContainer.children || []);
  if (cards.length === tagUndoSnapshot.length) {
    cards.forEach((c, idx) => {
      if (c.textarea) {
        c.textarea.value = tagUndoSnapshot[idx];
        c.previewCache = null;
      }
    });
  } else {
    DOM.listContainer.replaceChildren();
    tagUndoSnapshot.forEach(txt => addEmptyCard(txt));
  }
  tagUndoSnapshot = null;
  if (DOM.undoTagBtn) DOM.undoTagBtn.classList.add('hidden');
  updateStats();
  showStatus('↩️ 已撤销上一次标签操作，恢复原本文案');
}

function prependTagToText(rawText, normalizedTag) {
  const text = String(rawText || '').trim();
  if (!text || !normalizedTag) return text;
  const leadingMatch = text.match(/^(\[[^\]]{1,300}\])\s*([\s\S]*)$/);
  if (leadingMatch) {
    const existingFirstTag = leadingMatch[1].trim();
    const restBody = leadingMatch[2].trim();
    if (existingFirstTag.toLowerCase() === normalizedTag.toLowerCase()) {
      return `${normalizedTag}\n${restBody}`.trim();
    }
    if (existingFirstTag.length >= 28 && normalizedTag.length >= 28) {
      return `${normalizedTag}\n${restBody}`.trim();
    }
  }
  return `${normalizedTag}\n${text}`;
}

function maybeAutoPrependTagToSegments(segs) {
  if (!Array.isArray(segs) || segs.length === 0) return segs;
  if (!DOM.autoPrependTagToggle || !DOM.autoPrependTagToggle.checked) return segs;
  const tag = normalizeBracketTag(DOM.prefixTagInput ? DOM.prefixTagInput.value : '');
  if (!tag) return segs;
  return segs.map(s => prependTagToText(s, tag));
}

const HELPER_TAG_UNSUPPORTED_V2_MODELS = new Set([
  'eleven_multilingual_v2',
  'eleven_flash_v2_5',
  'eleven_flash_v2',
  'eleven_turbo_v2_5',
  'eleven_turbo_v2'
]);

function ensureHelperTagCompatibleModel(sampleText = '') {
  if (!DOM.modelSelect) return false;
  const isSinging = /\[[^\]]*\b(sing|singing|gospel|melodic|vibrato|sustained notes)\b/i.test(String(sampleText || ''));
  let switched = false;
  if (HELPER_TAG_UNSUPPORTED_V2_MODELS.has(DOM.modelSelect.value)) {
    DOM.modelSelect.value = 'eleven_v3';
    switched = true;
  }
  if (isSinging && DOM.v3StabilitySelect) {
    DOM.v3StabilitySelect.value = '0.30';
  }
  if (switched || isSinging) {
    saveGenerationSettingsFromUI();
  }
  return switched;
}

function applyPrefixTagToAllCards() {
  const rawInput = (DOM.prefixTagInput && DOM.prefixTagInput.value.trim()) || (DOM.prefixTagPresetSelect && DOM.prefixTagPresetSelect.value.trim()) || '';
  const normalizedTag = normalizeBracketTag(rawInput);
  if (!normalizedTag) {
    showStatus('⚠️ 请先在「🏷️ 开头标签」输入框中输入或选择要添加的标签');
    return 0;
  }
  if (DOM.prefixTagInput && DOM.prefixTagInput.value.trim() !== normalizedTag) {
    DOM.prefixTagInput.value = normalizedTag;
  }
  savePrefixTagSettings();
  const autoSwitched = ensureHelperTagCompatibleModel(normalizedTag);

  const cards = Array.from(DOM.listContainer.children || []);
  const validCards = cards.filter(c => c.textarea && c.textarea.value.trim().length > 0);
  if (validCards.length === 0) {
    if (cards.length > 0 && cards[0].textarea) {
      saveTagUndoSnapshot();
      cards[0].textarea.value = `${normalizedTag}\n`;
      cards[0].previewCache = null;
      updateStats();
      showStatus(`🏷️ 已在空卡片开头填入标签：${normalizedTag.slice(0, 36)}${normalizedTag.length > 36 ? '...' : ''}`);
      return 1;
    }
    showStatus('⚠️ 当前没有可添加标签的文案段落');
    return 0;
  }

  saveTagUndoSnapshot();
  let updatedCount = 0;
  validCards.forEach(c => {
    const nextVal = prependTagToText(c.textarea.value, normalizedTag);
    if (nextVal !== c.textarea.value) {
      c.textarea.value = nextVal;
      c.previewCache = null;
      updatedCount++;
    }
  });

  updateStats();
  const shortTag = normalizedTag.length > 42 ? `${normalizedTag.slice(0, 42)}...]` : normalizedTag;
  showStatus(`🏷️ 已批量在 ${validCards.length} 段文案开头应用标签：${shortTag}${autoSwitched ? '（已自动切换为 Eleven v3 模型）' : ''}`);
  return updatedCount;
}

function removePrefixTagFromAllCards() {
  const cards = Array.from(DOM.listContainer.children || []);
  const hasLeading = cards.some(c => c.textarea && /^\s*\[[^\]]{1,300}\]\s*/.test(c.textarea.value));
  if (!hasLeading) {
    showStatus('当前没有文案包含开头 [...] 标签');
    return 0;
  }
  saveTagUndoSnapshot();
  let changed = 0;
  cards.forEach(c => {
    if (!c.textarea) return;
    const cleaned = c.textarea.value.replace(/^(?:\s*\[[^\]]{1,300}\]\s*)+/, '').trim();
    if (cleaned !== c.textarea.value.trim()) {
      c.textarea.value = cleaned;
      c.previewCache = null;
      changed++;
    }
  });
  updateStats();
  showStatus(`🧹 已从 ${changed} 段文案开头移除 [...] 标签`);
  return changed;
}

function inferSentenceTag(sentence, idx, total, styleMode, isPrayerContext) {
  const s = sentence.trim();
  if (!s || /^\[[^\]]{1,300}\]/.test(s)) return '';

  if (styleMode === 'singing') {
    if (idx === 0) return '[Sing everything in a powerful, raspy, soulful female Gospel style with emotional vibrato and sustained notes. No speaking, singing only.]';
    if (/\b(amen|hallelujah|praise|glory)\b|阿门|哈利路亚/i.test(s)) return '[sustained notes, emotional vibrato]';
    if (idx === total - 1 && total > 1) return '[slows down, soulful sustained finish]';
    if (idx % 2 === 1) return '[emotional vibrato]';
    return '';
  }

  if (styleMode === 'prayer' || (styleMode === 'auto' && isPrayerContext)) {
    if (idx === 0) return '[reverent, warm and heartfelt]';
    if (/\b(forgive|mercy|temptation|deliver us|evil|pain|sorrow|sin|tears)\b|赦免|怜悯|救我们|脱离凶恶|痛苦|软弱|眼泪/i.test(s)) {
      return '[softly, pleading with deep emotion]';
    }
    if (/\b(bless|love|trust|family|loved ones|grace|peace|heal|miracle)\b|祝福|赐福|平安|医治|家人|所爱的人|恩典/i.test(s)) {
      return '[warmly, tender and comforting]';
    }
    if (/\b(put amen|share this|type amen|declare|believe)\b|打上阿门|分享这段|相信神/i.test(s)) {
      return '[uplifting, inspiring and encouraging]';
    }
    if (/^(put amen|amen|hallelujah)[.!?\s]*$/i.test(s) || /^(阿门|哈利路亚)[。！？!.\s]*$/.test(s)) {
      return '[short pause] [reverent, resolute]';
    }
    if (idx === total - 1 && total > 2) return '[slows down, reverent]';
    return '';
  }

  if (styleMode === 'energetic') {
    if (idx === 0) return '[excited, energetic and confident]';
    if (/[!！]$/.test(s)) return '[passionate, emphatic]';
    if (/[?？]$/.test(s)) return '[curious, engaging tone]';
    if (idx === total - 1 && total > 1) return '[uplifting, strong finish]';
    return '';
  }

  if (styleMode === 'gentle') {
    if (idx === 0) return '[softly, calm and soothing]';
    if (/\b(sigh|miss|night|quiet|dream|heart|alone)\b|夜|安静|心|想念|温柔|轻声|梦/i.test(s)) return '[sighs softly, tender]';
    if (idx === total - 1 && total > 1) return '[whispers, gentle fade]';
    return '';
  }

  if (styleMode === 'story') {
    if (idx === 0) return '[warm, expressive storytelling tone]';
    if (/\b(suddenly|however|but then|in that moment|nevertheless)\b|突然|然而|就在这时|没想到|刹那间/i.test(s)) return '[short pause] [dramatic, tense]';
    if (/[!！]$/.test(s)) return '[emotional, expressive]';
    if (/[?？]$/.test(s)) return '[thoughtful, questioning]';
    if (idx === total - 1 && total > 2) return '[slows down, reflective]';
    return '';
  }

  if (/\b(whisper|secret|quietly|hush)\b|悄悄|耳语|低声|秘密/i.test(s)) return '[whispers]';
  if (/\b(laugh|haha|funny|joy|smile)\b|哈哈|笑|喜悦|开心/i.test(s)) return '[chuckles WARMLY]';
  if (/\b(sad|cry|tears|heartbroken|grief|pain)\b|哭|泪|心碎|悲伤|难过/i.test(s)) return '[sighs softly, sorrowful]';
  if (/\b(suddenly|however|but|wait|listen)\b|突然|但是|然而|等等|听我说/i.test(s) && idx > 0) return '[short pause]';
  if (/[!！]$/.test(s)) return '[excited, expressive]';
  if (/[?？]$/.test(s)) return '[curious, expressive]';
  if (idx === 0) return '[warm, expressive]';
  if (idx === total - 1 && total > 2) return '[slows down, warm finish]';
  return '';
}

function autoAddTagsToText(rawText, styleMode = 'auto') {
  const text = String(rawText || '').trim();
  if (!text) return '';

  let leadingGlobalTags = '';
  let body = text;
  const globalMatch = text.match(/^(?:\[[^\]]{1,300}\]\s*)+/);
  if (globalMatch) {
    leadingGlobalTags = globalMatch[0].trim();
    body = text.slice(globalMatch[0].length).trim();
  }
  if (!body) return leadingGlobalTags;

  const cleanBody = body.replace(/\[[^\]]{1,80}\]\s*/g, '').replace(/\s{2,}/g, ' ').trim();
  const isPrayerContext = /\b(our father|heaven|hallowed|thy kingdom|trespasses|amen|lord|god|jesus|pray|prayer|bless|holy|spirit|gospel|faith)\b|天父|祷告|祈祷|阿门|主啊|上帝|耶稣|赐福|圣灵|福音|恩典/i.test(cleanBody);

  const sentences = cleanBody.match(/[^。！？!?；;\r\n]+(?:[。！？!?；;]+|\r?\n|$)/g) || [cleanBody];
  const finalParts = [];
  for (const chunk of sentences) {
    const subParts = chunk.split(/(?<=[.!?])\s+(?=[A-Z"'\u4e00-\u9fff])/);
    for (const sp of subParts) {
      if (sp && sp.trim()) finalParts.push(sp.trim());
    }
  }

  if (finalParts.length === 0) return text;

  let taggedCount = 0;
  const maxTags = Math.max(2, Math.min(6, Math.ceil(finalParts.length * 0.65)));
  const resultSentences = finalParts.map((sent, idx) => {
    if (taggedCount >= maxTags && idx !== finalParts.length - 1) return sent;
    const tag = inferSentenceTag(sent, idx, finalParts.length, styleMode, isPrayerContext);
    if (tag) {
      taggedCount++;
      return `${tag} ${sent}`;
    }
    return sent;
  });

  const joinedBody = resultSentences.join(' ');
  if (leadingGlobalTags) {
    if (styleMode === 'singing' && joinedBody.startsWith('[Sing everything')) {
      return `${leadingGlobalTags}\n${joinedBody.replace(/^\[[^\]]+\]\s*/, '')}`;
    }
    return `${leadingGlobalTags}\n${joinedBody}`;
  }
  return joinedBody;
}

function autoTagSingleCard(card) {
  if (!card || !card.textarea || !card.textarea.value.trim()) {
    showStatus('⚠️ 请先在卡片中输入文案后再自动加标签');
    return;
  }
  saveTagUndoSnapshot();
  const styleMode = DOM.autoTagStyleSelect && DOM.autoTagStyleSelect.value ? DOM.autoTagStyleSelect.value : 'auto';
  card.textarea.value = autoAddTagsToText(card.textarea.value, styleMode);
  const autoSwitched = ensureHelperTagCompatibleModel(card.textarea.value);
  card.previewCache = null;
  updateStats();
  showStatus(`🎭 已为当前段落智能添加表现力标签${autoSwitched ? '（已自动切换为 Eleven v3 模型）' : '（可点击「↩️ 撤销标签操作」还原）'}`);
}

function autoAddTagsToAllCards() {
  const cards = Array.from(DOM.listContainer.children || []);
  const validCards = cards.filter(c => c.textarea && c.textarea.value.trim().length > 0);
  if (validCards.length === 0) {
    showStatus('⚠️ 请先输入或粘贴文案后再使用「🎭 自动添加标签」');
    return 0;
  }

  saveTagUndoSnapshot();
  const styleMode = DOM.autoTagStyleSelect && DOM.autoTagStyleSelect.value ? DOM.autoTagStyleSelect.value : 'auto';
  const userPrefixRaw = (DOM.prefixTagInput && DOM.prefixTagInput.value.trim()) ? normalizeBracketTag(DOM.prefixTagInput.value) : '';
  const autoPrependChecked = Boolean(DOM.autoPrependTagToggle && DOM.autoPrependTagToggle.checked && userPrefixRaw);

  let count = 0;
  let combinedSample = '';
  validCards.forEach(c => {
    let nextText = c.textarea.value;
    if (autoPrependChecked) {
      nextText = prependTagToText(nextText, userPrefixRaw);
    }
    nextText = autoAddTagsToText(nextText, styleMode);
    combinedSample += '\n' + nextText;
    if (nextText !== c.textarea.value) {
      c.textarea.value = nextText;
      c.previewCache = null;
      count++;
    }
  });

  const autoSwitched = ensureHelperTagCompatibleModel(combinedSample);
  savePrefixTagSettings();
  updateStats();
  showStatus(`🎭 已为 ${validCards.length} 段文案智能添加表现力标签${autoSwitched ? '（已自动切换为 Eleven v3 模型）' : '（如不满意可点「↩️ 撤销标签操作」）'}`);
  return count;
}

function clearAllTagsFromAllCards() {
  const cards = Array.from(DOM.listContainer.children || []);
  const hasAnyTag = cards.some(c => c.textarea && /\[[^\]]{1,300}\]/.test(c.textarea.value));
  if (!hasAnyTag) {
    showStatus('当前文案中没有 [...] 标签');
    return 0;
  }
  saveTagUndoSnapshot();
  let changed = 0;
  cards.forEach(c => {
    if (!c.textarea) return;
    const cleaned = c.textarea.value
      .replace(/\[[^\]]{1,300}\]\s*/g, '')
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/^\s+|\s+$/g, '');
    if (cleaned !== c.textarea.value.trim()) {
      c.textarea.value = cleaned;
      c.previewCache = null;
      changed++;
    }
  });
  updateStats();
  showStatus(`🧹 已清除 ${changed} 段文案中的全部 [...] 标签`);
  return changed;
}

function initBatchTagControls() {
  if (DOM.prefixTagPresetSelect) {
    DOM.prefixTagPresetSelect.addEventListener('change', () => {
      if (DOM.prefixTagPresetSelect.value && DOM.prefixTagInput) {
        DOM.prefixTagInput.value = DOM.prefixTagPresetSelect.value;
      }
      savePrefixTagSettings();
    });
  }
  if (DOM.prefixTagInput) {
    DOM.prefixTagInput.addEventListener('input', savePrefixTagSettings);
    DOM.prefixTagInput.addEventListener('keydown', (e) => {
      if (e && e.key === 'Enter') {
        if (typeof e.preventDefault === 'function') e.preventDefault();
        applyPrefixTagToAllCards();
      }
    });
  }
  if (DOM.autoPrependTagToggle) {
    DOM.autoPrependTagToggle.addEventListener('change', savePrefixTagSettings);
  }
  if (DOM.autoTagStyleSelect) {
    DOM.autoTagStyleSelect.addEventListener('change', savePrefixTagSettings);
  }
  if (DOM.prependTagAllBtn) {
    DOM.prependTagAllBtn.addEventListener('click', applyPrefixTagToAllCards);
  }
  if (DOM.removePrefixTagAllBtn) {
    DOM.removePrefixTagAllBtn.addEventListener('click', removePrefixTagFromAllCards);
  }
  if (DOM.autoAddTagsAllBtn) {
    DOM.autoAddTagsAllBtn.addEventListener('click', autoAddTagsToAllCards);
  }
  if (DOM.clearAllTagsBtn) {
    DOM.clearAllTagsBtn.addEventListener('click', clearAllTagsFromAllCards);
  }
  if (DOM.undoTagBtn) {
    DOM.undoTagBtn.addEventListener('click', restoreTagUndoSnapshot);
  }

  chrome.storage.local.get(['batchTagSettings'], (res) => {
    if (res && res.batchTagSettings) {
      const s = res.batchTagSettings;
      if (DOM.prefixTagPresetSelect && s.presetValue !== undefined) DOM.prefixTagPresetSelect.value = s.presetValue;
      if (DOM.prefixTagInput && s.prefixTag !== undefined) DOM.prefixTagInput.value = s.prefixTag;
      if (DOM.autoPrependTagToggle && s.autoPrepend !== undefined) DOM.autoPrependTagToggle.checked = Boolean(s.autoPrepend);
      if (DOM.autoTagStyleSelect && s.autoTagStyle) DOM.autoTagStyleSelect.value = s.autoTagStyle;
    }
  });
}




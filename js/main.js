window.EchoGame = window.EchoGame || {};

(function () {
  const canvas = document.getElementById('sonar-canvas');
  const ctx = canvas.getContext('2d');

  // HUD elements
  const btnMenu = document.getElementById('btn-menu');
  const btnSectors = document.getElementById('btn-sectors');
  const sectorLabel = document.getElementById('sector-label');
  const levelIndicator = document.getElementById('level-indicator');
  const levelNameEl = document.getElementById('level-name');
  const scanPercentageEl = document.getElementById('scan-percentage');
  const scanBarFill = document.getElementById('scan-bar-fill');
  const timerDisplayEl = document.getElementById('timer-display');
  const pulseCounterEl = document.getElementById('pulse-counter');

  const btnDaily = document.getElementById('btn-daily');
  const dailyLabel = document.getElementById('daily-label');
  const btnAutoPulse = document.getElementById('btn-autopulse');
  const btnRadarCfg = document.getElementById('btn-radar-cfg');
  const radarSettingsPanel = document.getElementById('radar-settings');
  const radarIntervalInput = document.getElementById('radar-interval');
  const radarIntervalVal = document.getElementById('radar-interval-val');
  const radarPowerInput = document.getElementById('radar-power');
  const radarPowerVal = document.getElementById('radar-power-val');

  const btnMute = document.getElementById('btn-mute');
  const btnBeam = document.getElementById('btn-beam');
  const btnPulse = document.getElementById('btn-pulse');
  const chargeBar = document.getElementById('charge-bar');

  const wallControls = document.getElementById('wall-controls');
  const btnRotLeft = document.getElementById('btn-rot-left');
  const btnRotRight = document.getElementById('btn-rot-right');

  // Full-Screen Menu & Sub-Screens
  const mainMenu = document.getElementById('main-menu');
  const screenHome = document.getElementById('screen-home');
  const screenLevels = document.getElementById('screen-levels');
  const screenDaily = document.getElementById('screen-daily');
  const screenRecords = document.getElementById('screen-records');
  const screenAuth = document.getElementById('screen-auth');

  const navLevels = document.getElementById('nav-levels');
  const navDaily = document.getElementById('nav-daily');
  const navBlitz = document.getElementById('nav-blitz');
  const navEditor = document.getElementById('nav-editor');
  const navRecords = document.getElementById('nav-records');
  const btnResumeGame = document.getElementById('btn-resume-game');

  const hintBanner = document.getElementById('hint-banner');
  const hintText = document.getElementById('hint-text');
  const btnCloseHint = document.getElementById('btn-close-hint');

  const editorBar = document.getElementById('editor-bar');
  const editorTools = document.querySelectorAll('.ed-tool');
  const editorShapeSelect = document.getElementById('editor-shape');
  const btnEdClear = document.getElementById('btn-ed-clear');
  const btnEdShare = document.getElementById('btn-ed-share');
  const btnEdImport = document.getElementById('btn-ed-import');
  const btnEdTest = document.getElementById('btn-ed-test');
  const btnEdExit = document.getElementById('btn-ed-exit');
  const btnBackEditor = document.getElementById('btn-back-editor');
  const hudTop = document.querySelector('.hud-top');
  const hudBottom = document.querySelector('.hud-bottom');
  const backButtons = document.querySelectorAll('.btn-back-home');
  const langButtons = document.querySelectorAll('.lang-btn');
  const I18n = window.EchoGame.I18n;

  function applyTranslations() {
    const t = I18n.t;
    langButtons.forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-lang') === I18n.getLang());
    });

    // Title screen
    const titleSub = document.querySelector('.title-sub');
    if (titleSub) titleSub.textContent = t('subTitle');
    navLevels.textContent = t('levels');
    navDaily.textContent = t('daily');
    if (navBlitz) navBlitz.textContent = t('blitz');
    if (navEditor) navEditor.textContent = t('editor');
    navRecords.textContent = t('records');
    btnResumeGame.textContent = t('resume');
    backButtons.forEach(function (b) { b.textContent = t('back'); });

    // HUD buttons & labels
    btnMenu.textContent = t('menu');
    if (mode === 'campaign') sectorLabel.textContent = t('sector');
    const timeLbl = timerDisplayEl && timerDisplayEl.previousElementSibling;
    const pulseLbl = pulseCounterEl && pulseCounterEl.previousElementSibling;
    if (timeLbl) timeLbl.textContent = t('time');
    if (pulseLbl) pulseLbl.textContent = t('pulses');
    btnOpenAuth.textContent = t('signInRegister');
    btnLogout.textContent = t('logout');
    btnStartDaily.textContent = t('playDaily');
    btnRefreshRecords.textContent = t('refresh');
    btnReplay.textContent = t('replay');
    btnClearMenu.textContent = t('menu');
    btnRestart.textContent = t('mainMenu');
    btnVictoryDaily.textContent = t('playDaily');

    const levelsSub = document.querySelector('#screen-levels .hud-label');
    const levelsTitle = document.querySelector('#screen-levels .modal-title');
    if (levelsSub) levelsSub.textContent = t('campaignSectors');
    if (levelsTitle) levelsTitle.textContent = t('levelsTitle');

    const dailyDescEl = document.querySelector('#screen-daily .victory-desc');
    if (dailyDescEl) dailyDescEl.textContent = t('dailyDesc');
    const dailyStatLabels = document.querySelectorAll('#screen-daily .stat-box .hud-label');
    if (dailyStatLabels.length >= 3) {
      dailyStatLabels[0].textContent = t('status');
      dailyStatLabels[1].textContent = t('todayStars');
      dailyStatLabels[2].textContent = t('streak');
    }

    const recSub = document.querySelector('#screen-records .hud-label');
    const recTitle = document.querySelector('#screen-records .modal-title');
    if (recSub) recSub.textContent = t('recordsSub');
    if (recTitle) recTitle.textContent = t('records');
    const recFilterLbl = document.querySelector('label[for="records-filter"]');
    if (recFilterLbl) recFilterLbl.textContent = t('sectorFilter');

    const recCols = document.querySelectorAll('.records-table-head span');
    if (recCols.length >= 6) {
      recCols[1].textContent = t('colOperator');
      recCols[2].textContent = t('colSector');
      recCols[3].textContent = t('colTime');
      recCols[4].textContent = t('colPulses');
      recCols[5].textContent = t('colStars');
    }

    const authSub = document.querySelector('#screen-auth .hud-label');
    const authTitleEl = document.getElementById('auth-title');
    if (authSub) authSub.textContent = t('authSub');
    if (authTitleEl) authTitleEl.textContent = t('authTitle');
    authTabRegister.textContent = t('register');
    authTabLogin.textContent = t('signIn');
    const authLabels = document.querySelectorAll('#auth-form .hud-label');
    if (authLabels.length >= 2) {
      authLabels[0].textContent = t('usernameLabel');
      authLabels[1].textContent = t('passwordLabel');
    }
    btnAuthSubmit.textContent = authMode === 'register' ? t('createAccount') : t('signIn');

    // Top HUD & Radar panel
    const radarLabels = document.querySelectorAll('#radar-settings .hud-label');
    if (radarLabels.length >= 2) {
      radarLabels[0].textContent = t('interval');
      radarLabels[1].textContent = t('power');
    }
    btnAutoPulse.innerHTML = '<span class="status-dot"></span>' + t('radar');
    btnMute.textContent = window.EchoGame.Audio.isMuted() ? t('sfxOff') : t('sfxOn');
    btnBeam.textContent = beamMode ? t('modeBeam') : t('mode360');

    const pulseContent = document.querySelector('.pulse-btn-content');
    if (pulseContent) {
      pulseContent.innerHTML = t('emitPulse') + ' <span class="key-hint">' + t('holdSpace') + '</span>';
    }
    const hints = document.querySelectorAll('.hud-hints span');
    if (hints.length >= 3) {
      hints[0].textContent = t('hintMain');
      hints[2].textContent = t('hintSub');
    }

    const shapeHdr = document.querySelector('#shape-modal .hud-label');
    const shapeSub = document.querySelector('#shape-modal .shape-modal-sub');
    if (shapeHdr) shapeHdr.textContent = t('echoLocked');
    if (shapeSub) shapeSub.textContent = t('identifyTarget');

    const vSub = document.querySelector('#victory-modal .hud-label');
    const vTitle = document.querySelector('#victory-modal .victory-title');
    const vDesc = document.querySelector('#victory-modal .victory-desc');
    if (vSub) vSub.textContent = t('allMapped');
    if (vTitle) vTitle.textContent = t('victoryTitle');
    if (vDesc) vDesc.textContent = t('victoryDesc');

    updateAccountUI();
    updateDailyButtonUI();
    populateRecordsFilter();
    if (!screenLevels.classList.contains('hidden')) renderLevelsGrid();
    if (!screenDaily.classList.contains('hidden')) renderDailyScreen();
  }

  langButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      I18n.setLang(btn.getAttribute('data-lang'));
      applyTranslations();
    });
  });

  const accountStatus = document.getElementById('account-status');
  const btnOpenAuth = document.getElementById('btn-open-auth');
  const btnLogout = document.getElementById('btn-logout');

  const authTabRegister = document.getElementById('auth-tab-register');
  const authTabLogin = document.getElementById('auth-tab-login');
  const authForm = document.getElementById('auth-form');
  const authUsername = document.getElementById('auth-username');
  const authPassword = document.getElementById('auth-password');
  const authError = document.getElementById('auth-error');
  const btnAuthSubmit = document.getElementById('btn-auth-submit');

  const sectorGrid = document.getElementById('sector-grid');
  const sectorStats = document.getElementById('sector-stats');

  const menuDailyDate = document.getElementById('menu-daily-date');
  const menuDailyName = document.getElementById('menu-daily-name');
  const menuDailyStatus = document.getElementById('menu-daily-status');
  const menuDailyStars = document.getElementById('menu-daily-stars');
  const menuDailyStreak = document.getElementById('menu-daily-streak');
  const btnStartDaily = document.getElementById('btn-start-daily');

  const recordsFilter = document.getElementById('records-filter');
  const btnRefreshRecords = document.getElementById('btn-refresh-records');
  const recordsAuthHint = document.getElementById('records-auth-hint');
  const recordsList = document.getElementById('records-list');
  const achievementsHeader = document.getElementById('achievements-header');
  const achievementsGrid = document.getElementById('achievements-grid');
  const achievementToast = document.getElementById('achievement-toast');
  const achToastTitle = document.getElementById('ach-toast-title');
  const achToastDesc = document.getElementById('ach-toast-desc');

  // Modals
  const shapeModal = document.getElementById('shape-modal');
  const shapeOptions = document.getElementById('shape-options');
  const shapeFeedback = document.getElementById('shape-feedback');

  const clearModal = document.getElementById('clear-modal');
  const clearTag = document.getElementById('clear-tag');
  const clearTitle = document.getElementById('clear-title');
  const clearStars = document.getElementById('clear-stars');
  const clearDesc = document.getElementById('clear-desc');
  const clearRecordStatus = document.getElementById('clear-record-status');
  const btnClearMenu = document.getElementById('btn-clear-menu');
  const btnReplay = document.getElementById('btn-replay');
  const btnNextLevel = document.getElementById('btn-next-level');

  const victoryModal = document.getElementById('victory-modal');
  const btnRestart = document.getElementById('btn-restart');
  const btnVictoryDaily = document.getElementById('btn-victory-daily');

  // Local persistence + Auth token
  const STORAGE_KEY = 'crimson_echo_progress_v2';
  const AUTH_KEY = 'crimson_echo_auth_v1';
  let progress = loadProgress();
  let authState = loadAuth();
  let authMode = 'register'; // 'register' | 'login'
  let hasStartedSession = false;

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          stars: parsed.stars || {},
          bestTimes: parsed.bestTimes || {},
          bestPulses: parsed.bestPulses || {},
          bestBlitz: parsed.bestBlitz || 0,
          achievements: parsed.achievements || {},
          overdriveCount: parsed.overdriveCount || 0,
          lastLevel: typeof parsed.lastLevel === 'number' ? parsed.lastLevel : 0,
          dailyCompleted: parsed.dailyCompleted || {},
          dailyStreak: parsed.dailyStreak || 0,
          lastDailyDate: parsed.lastDailyDate || '',
          radarInterval: typeof parsed.radarInterval === 'number' ? parsed.radarInterval : 2.0,
          radarPower: typeof parsed.radarPower === 'number' ? parsed.radarPower : 0.58
        };
      }
    } catch (e) {}
    return {
      stars: {},
      bestTimes: {},
      bestPulses: {},
      bestBlitz: 0,
      achievements: {},
      overdriveCount: 0,
      lastLevel: 0,
      dailyCompleted: {},
      dailyStreak: 0,
      lastDailyDate: '',
      radarInterval: 2.0,
      radarPower: 0.58
    };
  }

  function saveProgress() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch (e) {}
  }

  function loadAuth() {
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { token: '', user: null };
  }

  function saveAuth() {
    try { localStorage.setItem(AUTH_KEY, JSON.stringify(authState)); } catch (e) {}
  }

  function isApiAvailable() {
    return window.location.protocol === 'http:' || window.location.protocol === 'https:';
  }

  function updateAccountUI() {
    const t = I18n.t;
    if (authState.user) {
      accountStatus.textContent = t('operator') + ': ' + authState.user.username.toUpperCase();
      btnOpenAuth.classList.add('hidden');
      btnLogout.classList.remove('hidden');
      recordsAuthHint.textContent = t('recordsHintAuth', { user: authState.user.username });
    } else {
      accountStatus.textContent = t('guest');
      btnOpenAuth.classList.remove('hidden');
      btnLogout.classList.add('hidden');
      recordsAuthHint.textContent = isApiAvailable() ? t('recordsHintGuest') : t('recordsHintOffline');
    }
  }

  async function verifySession() {
    if (!authState.token || !isApiAvailable()) {
      updateAccountUI();
      return;
    }
    try {
      const res = await fetch('/api/me', {
        headers: { 'Authorization': 'Bearer ' + authState.token }
      });
      if (res.ok) {
        const data = await res.json();
        authState.user = data.user;
        saveAuth();
      } else {
        authState = { token: '', user: null };
        saveAuth();
      }
    } catch (e) {}
    updateAccountUI();
  }

  async function submitRecordToDb(levelKey, levelName, timeMs, pulses, stars) {
    if (!isApiAvailable()) {
      return 'Offline mode — launch via npm run dev to save to leaderboard.';
    }
    if (!authState.token || !authState.user) {
      return 'Guest run — register/sign in from MENU to save your time to Records!';
    }
    try {
      const res = await fetch('/api/records', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + authState.token
        },
        body: JSON.stringify({
          levelKey: levelKey,
          levelName: levelName,
          timeMs: timeMs,
          pulses: pulses,
          stars: stars
        })
      });
      const data = await res.json();
      if (res.ok) {
        return data.improved
          ? 'NEW PERSONAL RECORD SAVED TO DATABASE!'
          : 'Run logged (previous personal best time was faster).';
      }
      return data.error || 'Could not save record.';
    } catch (e) {
      return 'Database unreachable.';
    }
  }

  function formatTime(ms) {
    return (ms / 1000).toFixed(2) + 's';
  }

  function populateRecordsFilter() {
    recordsFilter.innerHTML = '';
    const optAll = document.createElement('option');
    optAll.value = 'all';
    optAll.textContent = I18n.t('allSectorsOpt');
    recordsFilter.appendChild(optAll);

    const optBlitz = document.createElement('option');
    optBlitz.value = 'blitz';
    optBlitz.textContent = I18n.t('blitzOpt');
    recordsFilter.appendChild(optBlitz);

    const optDaily = document.createElement('option');
    optDaily.value = 'daily:' + window.EchoGame.getTodayDateKey();
    optDaily.textContent = I18n.t('todayDailyOpt') + ' (' + window.EchoGame.getTodayDateKey() + ')';
    recordsFilter.appendChild(optDaily);

    window.EchoGame.Levels.forEach(function (lvl) {
      const opt = document.createElement('option');
      opt.value = 'sector:' + lvl.id;
      opt.textContent = 'SECTOR ' + String(lvl.id).padStart(2, '0') + ' — ' + lvl.name;
      recordsFilter.appendChild(opt);
    });
  }

  const ACHIEVEMENTS = [
    { id: 'FIRST_ECHO', title: 'FIRST ECHO', desc: 'Complete your first sector' },
    { id: 'PERFECTIONIST', title: 'PERFECTIONIST', desc: 'Earn 3★ on 5 sectors' },
    { id: 'SPEEDRUNNER', title: 'SPEEDRUNNER', desc: 'Clear any sector under 5.0s' },
    { id: 'DAILY_AGENT', title: 'DAILY AGENT', desc: 'Complete a Daily Contract' },
    { id: 'BLITZ_HUNTER', title: 'BLITZ HUNTER', desc: 'Score 5+ points in Blitz 60s' },
    { id: 'ARCHITECT', title: 'ARCHITECT', desc: 'Test a custom level in Editor' },
    { id: 'OVERDRIVE_MASTER', title: 'OVERDRIVE', desc: 'Fire 10 Overdrive pulses' },
    { id: 'HALFWAY_THERE', title: 'VETERAN', desc: 'Clear 25 campaign sectors' }
  ];

  let achToastTimer = null;

  function unlockAchievement(id) {
    if (progress.achievements[id]) return;
    const def = ACHIEVEMENTS.find(function (a) { return a.id === id; });
    if (!def) return;
    progress.achievements[id] = Date.now();
    saveProgress();
    window.EchoGame.Audio.playAchievement();

    achToastTitle.textContent = def.title;
    achToastDesc.textContent = def.desc;
    achievementToast.classList.remove('hidden');
    if (achToastTimer) clearTimeout(achToastTimer);
    achToastTimer = setTimeout(function () {
      achievementToast.classList.add('hidden');
    }, 3600);
  }

  function renderAchievements() {
    let count = 0;
    achievementsGrid.innerHTML = '';
    ACHIEVEMENTS.forEach(function (a) {
      const unlocked = !!progress.achievements[a.id];
      if (unlocked) count++;
      const el = document.createElement('div');
      el.className = 'ach-badge' + (unlocked ? ' unlocked' : '');
      el.innerHTML =
        '<span class="ach-badge-title">' + (unlocked ? '★ ' : '· ') + a.title + '</span>' +
        '<span class="ach-badge-desc">' + a.desc + '</span>';
      achievementsGrid.appendChild(el);
    });
    achievementsHeader.textContent = 'ACHIEVEMENTS (' + count + ' / ' + ACHIEVEMENTS.length + ')';
  }

  function getLocalFallbackRecords(filterVal) {
    if (filterVal === 'blitz') {
      return progress.bestBlitz > 0
        ? [{ username: 'LOCAL BEST', score: progress.bestBlitz }]
        : [];
    }
    const rows = [];
    window.EchoGame.Levels.forEach(function (lvl) {
      const key = 'sector:' + lvl.id;
      if (filterVal !== 'all' && filterVal !== key) return;
      if (typeof progress.bestTimes[lvl.id] === 'number') {
        rows.push({
          username: authState.user ? authState.user.username : 'LOCAL',
          levelKey: key,
          levelName: 'S' + String(lvl.id).padStart(2, '0') + ' ' + lvl.name,
          timeMs: progress.bestTimes[lvl.id],
          pulses: progress.bestPulses[lvl.id] || 0,
          stars: progress.stars[lvl.id] || 1
        });
      }
    });
    rows.sort(function (a, b) { return a.timeMs - b.timeMs; });
    return rows;
  }

  async function fetchAndRenderRecords() {
    renderAchievements();
    recordsList.innerHTML = '<div class="record-row"><span></span><span>' + I18n.t('loadingDb') + '</span></div>';
    const filterVal = recordsFilter.value || 'all';
    const isBlitz = filterVal === 'blitz';
    let rows = [];

    if (isApiAvailable()) {
      try {
        const url = isBlitz ? '/api/blitz' : ('/api/records?level=' + encodeURIComponent(filterVal));
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          rows = data.records || [];
        } else {
          rows = getLocalFallbackRecords(filterVal);
        }
      } catch (e) {
        rows = getLocalFallbackRecords(filterVal);
      }
    } else {
      rows = getLocalFallbackRecords(filterVal);
    }

    recordsList.innerHTML = '';
    if (rows.length === 0) {
      recordsList.innerHTML = '<div class="record-row"><span>-</span><span>' + I18n.t('noRecords') + '</span><span></span><span>-</span><span>-</span><span>-</span></div>';
      return;
    }

    rows.forEach(function (r, idx) {
      const row = document.createElement('div');
      row.className = 'record-row';
      if (isBlitz) {
        row.innerHTML =
          '<span class="accent">#' + (idx + 1) + '</span>' +
          '<span>' + escapeHtml(r.username) + '</span>' +
          '<span>BLITZ 60s</span>' +
          '<span class="accent">' + r.score + ' PTS</span>' +
          '<span>-</span>' +
          '<span class="accent">★★★</span>';
      } else {
        row.innerHTML =
          '<span class="accent">#' + (idx + 1) + '</span>' +
          '<span>' + escapeHtml(r.username) + '</span>' +
          '<span>' + escapeHtml(r.levelName || r.levelKey) + '</span>' +
          '<span class="accent">' + formatTime(r.timeMs) + '</span>' +
          '<span>' + r.pulses + '</span>' +
          '<span class="accent">' + '★'.repeat(r.stars) + '☆'.repeat(3 - r.stars) + '</span>';
      }
      recordsList.appendChild(row);
    });
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  // --- GAME STATE ---
  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = window.devicePixelRatio || 1;

  let mode = 'campaign';
  let currentLevelIdx = Math.min(progress.lastLevel, window.EchoGame.Levels.length - 1);
  let activeLevel = null;

  let emitter = { x: 0, y: 0, pulseAnim: 0 };
  let walls = [];
  let resonators = [];
  let jammers = [];
  let portals = [];
  let amplifiers = [];
  let switches = [];
  let splitters = [];
  let decoySegments = [];
  let targetBase = { x: 0, y: 0, radius: 50, motion: null };
  let targetSegments = [];
  let currentTargetShape = 'circle';

  let blitzTimeLeft = 60.0;
  let blitzScore = 0;
  let screenFlash = 0;
  let hintTimer = 0;

  let particles = [];
  let impactGlows = [];
  let fxSparks = [];
  let shakeTime = 0;
  let shakeIntensity = 0;

  function spawnSparks(x, y, color, count) {
    const n = Math.min(count || 10, 40);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 140;
      fxSparks.push({
        x: x, y: y,
        vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
        alpha: 1.0,
        size: 1.4 + Math.random() * 1.8,
        color: color || '#e1278a'
      });
    }
    if (fxSparks.length > 260) fxSparks.splice(0, fxSparks.length - 260);
  }

  function triggerShake(intensity, duration) {
    shakeIntensity = Math.max(shakeIntensity, intensity || 4);
    shakeTime = Math.max(shakeTime, duration || 0.16);
  }

  let autoPulse = false;
  let autoPulseTimer = 0;
  let radarInterval = progress.radarInterval;
  let radarPower = progress.radarPower;
  let beamMode = false;
  let aimAngle = 0;

  let pulsesUsed = 0;
  let isCharging = false;
  let chargeLevel = 0;
  let levelElapsed = 0;
  let levelTimerActive = false;

  let hoveredWall = null;
  let selectedWall = null;
  let draggingState = null;
  let mousePos = { x: 0, y: 0 };
  let shapeModalUnlocked = false;
  let lastTime = performance.now();

  radarIntervalInput.value = String(radarInterval);
  radarIntervalVal.textContent = radarInterval.toFixed(1) + 's';
  radarPowerInput.value = String(Math.round(radarPower * 100));
  radarPowerVal.textContent = Math.round(radarPower * 100) + '%';

  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = window.devicePixelRatio || 1;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#0a0005';
    ctx.fillRect(0, 0, width, height);
  }

  function updateDailyButtonUI() {
    const today = window.EchoGame.getTodayDateKey();
    const doneToday = !!progress.dailyCompleted[today];
    btnDaily.classList.toggle('completed', doneToday);
    btnDaily.classList.toggle('active', mode === 'daily');
    dailyLabel.textContent = progress.dailyStreak > 0
      ? 'DAILY (' + progress.dailyStreak + 'd)'
      : 'DAILY';
  }

  function updateWallControlsUI() {
    if (selectedWall && !selectedWall.locked) wallControls.classList.remove('hidden');
    else wallControls.classList.add('hidden');
  }

  function loadLevelData(lvl) {
    activeLevel = lvl;
    levelElapsed = 0;
    levelTimerActive = true;
    pulsesUsed = 0;
    selectedWall = null;
    hoveredWall = null;
    draggingState = null;
    updateWallControlsUI();

    emitter = { x: lvl.emitter.x * width, y: lvl.emitter.y * height, pulseAnim: 0 };

    walls = lvl.walls.map(function (w) {
      const x1 = w.x1 * width, y1 = w.y1 * height, x2 = w.x2 * width, y2 = w.y2 * height;
      return {
        x1: x1, y1: y1, x2: x2, y2: y2,
        baseX1: x1, baseY1: y1, baseX2: x2, baseY2: y2,
        material: w.material,
        locked: !!w.locked,
        motion: w.motion || null,
        isDoor: !!w.isDoor,
        doorId: w.doorId || null,
        openTimer: 0
      };
    });

    resonators = (lvl.resonators || []).map(function (r) {
      return { x: r.x * width, y: r.y * height, radius: r.radius || 11, cooldown: 0, flash: 0 };
    });
    jammers = (lvl.jammers || []).map(function (j) {
      return { x: j.x * width, y: j.y * height, radius: j.radius || 48 };
    });
    portals = (lvl.portals || []).map(function (p) {
      return {
        x: p.x * width, y: p.y * height, radius: p.radius || 17,
        pairId: p.pairId || 'A', pairIndex: p.pairIndex || 0, color: p.color || '#c77dff',
        cooldown: 0, flash: 0
      };
    });
    amplifiers = (lvl.amplifiers || []).map(function (a) {
      return { x: a.x * width, y: a.y * height, radius: a.radius || 18, flash: 0 };
    });
    switches = (lvl.switches || []).map(function (sw) {
      return {
        x: sw.x * width, y: sw.y * height, radius: sw.radius || 12,
        doorId: sw.doorId || 'D1', duration: sw.duration || 5.0, activeTimer: 0
      };
    });
    splitters = (lvl.splitters || []).map(function (sp) {
      return { x: sp.x * width, y: sp.y * height, radius: sp.radius || 15, flash: 0 };
    });

    decoySegments = [];
    (lvl.decoys || []).forEach(function (dec) {
      const dSegs = window.EchoGame.buildTargetSegments(dec.shape, dec.x * width, dec.y * height, dec.radius || 46);
      for (let i = 0; i < dSegs.length; i++) decoySegments.push(dSegs[i]);
    });

    // Show tactical mechanic hint if defined
    if (lvl.hintKey) {
      hintText.textContent = I18n.t(lvl.hintKey);
      hintBanner.classList.remove('hidden');
      hintTimer = 9.0;
    } else {
      hintBanner.classList.add('hidden');
      hintTimer = 0;
    }

    btnBackEditor.classList.toggle('hidden', mode !== 'custom');

    currentTargetShape = lvl.target.shape;
    targetBase = {
      x: lvl.target.x * width,
      y: lvl.target.y * height,
      radius: lvl.target.radius,
      motion: lvl.target.motion || null
    };
    targetSegments = window.EchoGame.buildTargetSegments(
      currentTargetShape, targetBase.x, targetBase.y, targetBase.radius
    );

    particles = [];
    impactGlows = [];
    shapeModalUnlocked = false;
    shapeModal.classList.add('hidden');
    shapeModal.setAttribute('aria-hidden', 'true');
    clearModal.classList.add('hidden');
    clearModal.setAttribute('aria-hidden', 'true');
    shapeFeedback.textContent = '';

    if (lvl.isBlitz) {
      sectorLabel.textContent = 'BLITZ';
      levelIndicator.textContent = 'PTS: ' + blitzScore;
      levelNameEl.textContent = lvl.name;
    } else if (lvl.isCustom) {
      sectorLabel.textContent = 'CUSTOM';
      levelIndicator.textContent = 'TEST';
      levelNameEl.textContent = lvl.name;
    } else if (lvl.isDaily) {
      sectorLabel.textContent = 'DAILY';
      levelIndicator.textContent = lvl.dateKey.slice(5);
      levelNameEl.textContent = lvl.name;
    } else {
      sectorLabel.textContent = I18n.t('sector');
      levelIndicator.textContent =
        String(lvl.id).padStart(2, '0') + ' / ' + String(window.EchoGame.Levels.length).padStart(2, '0');
      levelNameEl.textContent = lvl.name;
    }

    timerDisplayEl.textContent = '00.0s';
    updatePulseCounterUI();
    updateScanHUD(0);
    updateDailyButtonUI();
    buildShapeOptions();

    triggerPulse(0.65, true);
  }

  function loadCampaignLevel(idx) {
    mode = 'campaign';
    hasStartedSession = true;
    currentLevelIdx = Math.max(0, Math.min(window.EchoGame.Levels.length - 1, idx));
    progress.lastLevel = currentLevelIdx;
    saveProgress();
    loadLevelData(window.EchoGame.Levels[currentLevelIdx]);
  }

  function loadDailyChallenge() {
    mode = 'daily';
    hasStartedSession = true;
    loadLevelData(window.EchoGame.getDailyLevel());
  }

  function startBlitzMode() {
    mode = 'blitz';
    hasStartedSession = true;
    blitzScore = 0;
    blitzTimeLeft = 60.0;
    loadLevelData(window.EchoGame.getBlitzLevel(1));
  }

  async function finishBlitzRun() {
    levelTimerActive = false;
    if (blitzScore > (progress.bestBlitz || 0)) {
      progress.bestBlitz = blitzScore;
      saveProgress();
    }
    if (blitzScore >= 5) unlockAchievement('BLITZ_HUNTER');
    shapeModal.classList.add('hidden');
    clearTag.textContent = I18n.t('blitzComplete');
    clearTitle.textContent = blitzScore + ' PTS';
    clearStars.textContent = blitzScore >= 8 ? '★★★' : (blitzScore >= 4 ? '★★☆' : '★☆☆');
    clearDesc.textContent = I18n.t('blitzScoreDesc', { score: blitzScore });
    btnNextLevel.textContent = I18n.t('replay');
    clearRecordStatus.textContent = 'Syncing Blitz score...';
    clearModal.classList.remove('hidden');
    clearModal.setAttribute('aria-hidden', 'false');

    if (isApiAvailable() && authState.token && blitzScore > 0) {
      try {
        const res = await fetch('/api/blitz', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + authState.token },
          body: JSON.stringify({ score: blitzScore })
        });
        const d = await res.json();
        clearRecordStatus.textContent = res.ok
          ? (d.improved ? 'NEW BLITZ HIGH SCORE SAVED!' : 'Blitz run logged.')
          : (d.error || 'Could not save Blitz score.');
      } catch (e) { clearRecordStatus.textContent = 'Database unreachable.'; }
    } else {
      clearRecordStatus.textContent = authState.user ? '' : I18n.t('recordsHintGuest');
    }
  }

  function openEditorMode() {
    closeMainMenu();
    window.EchoGame.Editor.setActive(true);
    hudTop.classList.add('hidden');
    hudBottom.classList.add('hidden');
    hintBanner.classList.add('hidden');
    btnBackEditor.classList.add('hidden');
    editorBar.classList.remove('hidden');
  }

  function closeEditorMode(goHome) {
    window.EchoGame.Editor.setActive(false);
    editorBar.classList.add('hidden');
    hudTop.classList.remove('hidden');
    hudBottom.classList.remove('hidden');
    if (goHome) showMenuScreen('home');
  }

  function updatePulseCounterUI() {
    const par = activeLevel ? activeLevel.parPulses : 8;
    pulseCounterEl.textContent = pulsesUsed + ' / ' + par;
  }

  function buildShapeOptions() {
    shapeOptions.innerHTML = '';
    const seed = activeLevel.isDaily ? ('D_' + activeLevel.dateKey) : ('L_' + activeLevel.id);
    const choiceKeys = window.EchoGame.getShapeChoices(currentTargetShape, seed);
    const shapes = window.EchoGame.Shapes;

    choiceKeys.forEach(function (key) {
      const shape = shapes[key];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'shape-btn';
      btn.innerHTML = shape.svg + '<span>' + shape.label + '</span>';
      btn.addEventListener('click', function () { handleShapeGuess(shape.id, btn); });
      shapeOptions.appendChild(btn);
    });
  }

  function calculateStars() {
    const par = activeLevel.parPulses || 8;
    if (pulsesUsed <= par) return 3;
    if (pulsesUsed <= par + 6) return 2;
    return 1;
  }

  async function handleShapeGuess(guessId, btnEl) {
    if (guessId === currentTargetShape) {
      window.EchoGame.Audio.playSuccess();
      shapeModal.classList.add('hidden');
      shapeModal.setAttribute('aria-hidden', 'true');

      if (mode === 'blitz') {
        blitzScore++;
        blitzTimeLeft = Math.min(99, blitzTimeLeft + 4.0);
        loadLevelData(window.EchoGame.getBlitzLevel(blitzScore + 1));
        return;
      }

      if (mode === 'custom') {
        levelTimerActive = false;
        clearTag.textContent = 'CUSTOM SECTOR VERIFIED';
        clearTitle.textContent = 'SOLVABLE!';
        clearStars.textContent = '★★★';
        clearDesc.textContent = 'Time: ' + formatTime(Math.round(levelElapsed * 1000)) + ' • Pulses: ' + pulsesUsed;
        clearRecordStatus.textContent = 'Use SHARE CODE in the editor to send this level to friends!';
        btnNextLevel.textContent = 'BACK TO EDITOR';
        clearModal.classList.remove('hidden');
        clearModal.setAttribute('aria-hidden', 'false');
        return;
      }

      levelTimerActive = false;
      const clearTimeMs = Math.round(levelElapsed * 1000);

      const stars = calculateStars();
      const starStr = '★'.repeat(stars) + '☆'.repeat(3 - stars);

      const levelKey = mode === 'daily' ? ('daily:' + activeLevel.dateKey) : ('sector:' + activeLevel.id);
      const levelDisplay = mode === 'daily'
        ? ('DAILY ' + activeLevel.dateKey)
        : ('S' + String(activeLevel.id).padStart(2, '0') + ' ' + activeLevel.name);

      clearRecordStatus.textContent = 'Syncing record...';

      if (mode === 'daily') {
        unlockAchievement('DAILY_AGENT');
        if (clearTimeMs < 5000) unlockAchievement('SPEEDRUNNER');
        spawnSparks(targetBase.x, targetBase.y, '#8ce0ff', 28);
        const today = window.EchoGame.getTodayDateKey();
        const prevDaily = progress.dailyCompleted[today] || 0;
        if (!prevDaily) {
          const yDate = new Date();
          yDate.setDate(yDate.getDate() - 1);
          const yKey = yDate.getFullYear() + '-' + String(yDate.getMonth() + 1).padStart(2, '0') + '-' + String(yDate.getDate()).padStart(2, '0');
          progress.dailyStreak = (progress.lastDailyDate === yKey) ? progress.dailyStreak + 1 : 1;
          progress.lastDailyDate = today;
        }
        if (stars > prevDaily) progress.dailyCompleted[today] = stars;
        saveProgress();
        updateDailyButtonUI();

        clearTag.textContent = 'DAILY CONTRACT COMPLETE';
        clearTitle.textContent = activeLevel.name;
        clearStars.textContent = starStr;
        clearDesc.textContent = 'Time: ' + formatTime(clearTimeMs) + ' • Pulses: ' + pulsesUsed + ' (Par ' + activeLevel.parPulses + ')';
        btnNextLevel.textContent = 'CAMPAIGN';
        clearModal.classList.remove('hidden');
        clearModal.setAttribute('aria-hidden', 'false');
      } else {
        const prevBest = progress.stars[activeLevel.id] || 0;
        if (stars > prevBest) progress.stars[activeLevel.id] = stars;
        const prevTime = progress.bestTimes[activeLevel.id];
        if (typeof prevTime !== 'number' || clearTimeMs < prevTime) {
          progress.bestTimes[activeLevel.id] = clearTimeMs;
        }
        const prevPulses = progress.bestPulses[activeLevel.id];
        if (typeof prevPulses !== 'number' || pulsesUsed < prevPulses) {
          progress.bestPulses[activeLevel.id] = pulsesUsed;
        }
        saveProgress();

        spawnSparks(targetBase.x, targetBase.y, '#e1278a', 32);
        unlockAchievement('FIRST_ECHO');
        if (clearTimeMs < 5000) unlockAchievement('SPEEDRUNNER');
        const clearedIds = Object.keys(progress.stars);
        if (clearedIds.length >= 25) unlockAchievement('HALFWAY_THERE');
        const threeStarCount = clearedIds.filter(function (k) { return progress.stars[k] >= 3; }).length;
        if (threeStarCount >= 5) unlockAchievement('PERFECTIONIST');

        if (currentLevelIdx + 1 >= window.EchoGame.Levels.length) {
          victoryModal.classList.remove('hidden');
          victoryModal.setAttribute('aria-hidden', 'false');
        } else {
          clearTag.textContent = 'SECTOR ' + String(activeLevel.id).padStart(2, '0') + ' MAPPED';
          clearTitle.textContent = activeLevel.name;
          clearStars.textContent = starStr;
          clearDesc.textContent = 'Time: ' + formatTime(clearTimeMs) + ' • Pulses: ' + pulsesUsed + ' (Par ' + activeLevel.parPulses + ')';
          btnNextLevel.textContent = 'NEXT SECTOR';
          clearModal.classList.remove('hidden');
          clearModal.setAttribute('aria-hidden', 'false');
        }
      }

      const statusMsg = await submitRecordToDb(levelKey, levelDisplay, clearTimeMs, pulsesUsed, stars);
      clearRecordStatus.textContent = statusMsg;
    } else {
      window.EchoGame.Audio.playError();
      triggerShake(6, 0.22);
      btnEl.classList.add('wrong');
      shapeFeedback.textContent = 'SIGNATURE MISMATCH — RE-EXAMINE CONTOUR';
      setTimeout(function () { btnEl.classList.remove('wrong'); }, 500);
    }
  }

  function triggerPulse(powerMult, isFree) {
    const power = typeof powerMult === 'number' ? powerMult : 1.0;
    const useBeam = beamMode && !isFree;
    const count = useBeam ? Math.round(160 + power * 100) : Math.round(300 + power * 180);
    const effectivePower = useBeam ? power * 1.38 : power;
    const speedMult = useBeam ? 1.18 : (power > 1.1 ? 1.12 : 1.0);
    const newParticles = window.EchoGame.Physics.createPulse(
      emitter.x, emitter.y, count, effectivePower, speedMult, 'pink',
      useBeam ? aimAngle : undefined,
      useBeam ? Math.PI * 0.28 : undefined
    );
    particles = particles.concat(newParticles);
    if (particles.length > window.EchoGame.Physics.MAX_PARTICLES) {
      particles.splice(0, particles.length - window.EchoGame.Physics.MAX_PARTICLES);
    }
    emitter.pulseAnim = Math.min(1.4, power);
    window.EchoGame.Audio.playPulse(power);

    if (!isFree) {
      pulsesUsed++;
      updatePulseCounterUI();
    }
  }

  function releaseChargePulse() {
    if (!isCharging) return;
    isCharging = false;
    const power = 0.95 + chargeLevel * 0.55;
    if (chargeLevel > 0.55) {
      screenFlash = 0.24;
      triggerShake(4.5, 0.16);
      spawnSparks(emitter.x, emitter.y, '#e1278a', 18);
      progress.overdriveCount = (progress.overdriveCount || 0) + 1;
      saveProgress();
      if (progress.overdriveCount >= 10) unlockAchievement('OVERDRIVE_MASTER');
    }
    chargeLevel = 0;
    chargeBar.style.width = '0%';
    triggerPulse(power, false);
  }

  function updateScanHUD(pct) {
    const rounded = Math.round(pct);
    scanPercentageEl.textContent = rounded + '%';
    scanBarFill.style.width = rounded + '%';

    if (rounded >= 75 && !shapeModalUnlocked) {
      shapeModalUnlocked = true;
      shapeModal.classList.remove('hidden');
      shapeModal.setAttribute('aria-hidden', 'false');
    }
  }

  // --- MENU NAVIGATION (Classic 3-Button Title Screen -> Sub-Screens) ---
  function showMenuScreen(screenName) {
    [screenHome, screenLevels, screenDaily, screenRecords, screenAuth].forEach(function (el) {
      el.classList.add('hidden');
    });

    if (screenName === 'home') {
      btnResumeGame.classList.toggle('hidden', !hasStartedSession);
      screenHome.classList.remove('hidden');
    } else if (screenName === 'levels') {
      renderLevelsGrid();
      screenLevels.classList.remove('hidden');
    } else if (screenName === 'daily') {
      renderDailyScreen();
      screenDaily.classList.remove('hidden');
    } else if (screenName === 'records') {
      screenRecords.classList.remove('hidden');
      fetchAndRenderRecords();
    } else if (screenName === 'auth') {
      authError.textContent = '';
      screenAuth.classList.remove('hidden');
    }

    mainMenu.classList.remove('hidden');
    mainMenu.setAttribute('aria-hidden', 'false');
  }

  function closeMainMenu() {
    mainMenu.classList.add('hidden');
    mainMenu.setAttribute('aria-hidden', 'true');
  }

  function renderLevelsGrid() {
    const levels = window.EchoGame.Levels;
    let clearedCount = 0;
    let totalStars = 0;
    levels.forEach(function (l) {
      if (progress.stars[l.id]) {
        clearedCount++;
        totalStars += progress.stars[l.id];
      }
    });

    sectorStats.innerHTML =
      '<span>CLEARED: ' + clearedCount + ' / ' + levels.length + '</span>' +
      '<span>STARS: ' + totalStars + ' / ' + (levels.length * 3) + ' ★</span>';

    sectorGrid.innerHTML = '';
    levels.forEach(function (lvl, idx) {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'sector-cell';
      const st = progress.stars[lvl.id] || 0;
      if (st > 0) cell.classList.add('done');
      if (hasStartedSession && mode === 'campaign' && idx === currentLevelIdx) cell.classList.add('current');

      cell.title = 'Sector ' + lvl.id + ' (' + lvl.tierName + ') — ' + lvl.name + ' [' + st + '/3 ★]';
      cell.innerHTML =
        '<span class="sector-num">' + String(lvl.id).padStart(2, '0') + '</span>' +
        '<span class="sector-stars">' + '★'.repeat(st) + '☆'.repeat(3 - st) + '</span>' +
        '<span class="sector-star-num">' + st + '/3</span>';

      cell.addEventListener('click', function () {
        closeMainMenu();
        loadCampaignLevel(idx);
      });
      sectorGrid.appendChild(cell);
    });
  }

  function renderDailyScreen() {
    const dailyLvl = window.EchoGame.getDailyLevel();
    const today = dailyLvl.dateKey;
    const todayStars = progress.dailyCompleted[today] || 0;
    menuDailyDate.textContent = 'DAILY CONTRACT // ' + today;
    menuDailyName.textContent = dailyLvl.name;
    menuDailyStatus.textContent = todayStars > 0 ? 'COMPLETED' : 'AVAILABLE';
    menuDailyStars.textContent = '★'.repeat(todayStars) + '☆'.repeat(3 - todayStars);
    menuDailyStreak.textContent = progress.dailyStreak + ' DAYS';
  }

  // Auth handlers
  function setAuthMode(m) {
    authMode = m;
    authTabRegister.classList.toggle('active', m === 'register');
    authTabLogin.classList.toggle('active', m === 'login');
    btnAuthSubmit.textContent = m === 'register' ? 'CREATE ACCOUNT' : 'SIGN IN';
    authError.textContent = '';
  }

  authTabRegister.addEventListener('click', function () { setAuthMode('register'); });
  authTabLogin.addEventListener('click', function () { setAuthMode('login'); });

  authForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (!isApiAvailable()) {
      authError.textContent = 'Run via "npm run dev" (http://localhost:3000) to register.';
      return;
    }
    authError.textContent = '';
    const endpoint = authMode === 'register' ? '/api/register' : '/api/login';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: authUsername.value.trim(),
          password: authPassword.value
        })
      });
      const data = await res.json();
      if (!res.ok) {
        authError.textContent = data.error || 'Authentication failed.';
        return;
      }
      authState = { token: data.token, user: data.user };
      saveAuth();
      authPassword.value = '';
      updateAccountUI();
      showMenuScreen('home');
    } catch (err) {
      authError.textContent = 'Server connection error.';
    }
  });

  btnOpenAuth.addEventListener('click', function () { showMenuScreen('auth'); });
  btnLogout.addEventListener('click', function () {
    authState = { token: '', user: null };
    saveAuth();
    updateAccountUI();
  });

  navLevels.addEventListener('click', function () { showMenuScreen('levels'); });
  navDaily.addEventListener('click', function () { showMenuScreen('daily'); });
  navBlitz.addEventListener('click', function () { closeMainMenu(); startBlitzMode(); });
  navEditor.addEventListener('click', openEditorMode);
  navRecords.addEventListener('click', function () { showMenuScreen('records'); });
  btnResumeGame.addEventListener('click', closeMainMenu);
  btnCloseHint.addEventListener('click', function () { hintBanner.classList.add('hidden'); });

  // Editor toolbar events
  editorTools.forEach(function (btn) {
    btn.addEventListener('click', function () {
      editorTools.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      window.EchoGame.Editor.setTool(btn.getAttribute('data-tool'));
    });
  });
  editorShapeSelect.addEventListener('change', function () {
    window.EchoGame.Editor.setTargetShape(editorShapeSelect.value);
  });
  btnEdClear.addEventListener('click', function () { window.EchoGame.Editor.resetLevel(); });
  btnEdShare.addEventListener('click', function () {
    const code = window.EchoGame.Editor.encodeLevel();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).catch(function () {});
    }
    window.prompt('Copy your shareable Crimson Echo level code:', code);
  });
  btnEdImport.addEventListener('click', function () {
    const code = window.prompt('Paste a Crimson Echo level code (CE1_...):');
    if (!code) return;
    try {
      window.EchoGame.Editor.decodeLevel(code);
      editorShapeSelect.value = window.EchoGame.Editor.getLevelData().target.shape;
    } catch (e) {
      window.alert('Invalid level code.');
    }
  });
  btnEdTest.addEventListener('click', function () {
    closeEditorMode(false);
    mode = 'custom';
    hasStartedSession = true;
    unlockAchievement('ARCHITECT');
    loadLevelData(window.EchoGame.Editor.getLevelData());
  });
  btnEdExit.addEventListener('click', function () { closeEditorMode(true); });
  btnBackEditor.addEventListener('click', openEditorMode);

  backButtons.forEach(function (btn) {
    btn.addEventListener('click', function () { showMenuScreen('home'); });
  });

  recordsFilter.addEventListener('change', fetchAndRenderRecords);
  btnRefreshRecords.addEventListener('click', fetchAndRenderRecords);

  // Geometry helpers
  function distToSegment(px, py, x1, y1, x2, y2) {
    const l2 = (x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1);
    if (l2 === 0) return Math.hypot(px - x1, py - y1);
    let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (x1 + t * (x2 - x1)), py - (y1 + t * (y2 - y1)));
  }

  function findHoveredWall(mx, my) {
    let best = null;
    let bestDist = 26;
    for (let i = 0; i < walls.length; i++) {
      const w = walls[i];
      const d = distToSegment(mx, my, w.x1, w.y1, w.x2, w.y2);
      if (d < bestDist) { bestDist = d; best = w; }
    }
    return best;
  }

  function rotateWallAroundCenter(wall, deltaAngle) {
    window.EchoGame.Audio.playWallRotate();
    const cx = (wall.x1 + wall.x2) * 0.5;
    const cy = (wall.y1 + wall.y2) * 0.5;
    const c = Math.cos(deltaAngle), s = Math.sin(deltaAngle);
    const dx1 = wall.x1 - cx, dy1 = wall.y1 - cy;
    wall.x1 = cx + dx1 * c - dy1 * s;
    wall.y1 = cy + dx1 * s + dy1 * c;
    const dx2 = wall.x2 - cx, dy2 = wall.y2 - cy;
    wall.x2 = cx + dx2 * c - dy2 * s;
    wall.y2 = cy + dx2 * s + dy2 * c;
  }

  function getPointerPos(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  canvas.addEventListener('pointerdown', function (e) {
    const pos = getPointerPos(e);
    mousePos = pos;

    if (window.EchoGame.Editor.isActive()) {
      window.EchoGame.Editor.handlePointerDown(pos.x, pos.y, width, height);
      return;
    }

    if (Math.hypot(pos.x - emitter.x, pos.y - emitter.y) <= 24) {
      isCharging = true;
      chargeLevel = 0;
      return;
    }

    const wall = findHoveredWall(pos.x, pos.y);
    if (wall && !wall.locked) {
      selectedWall = wall;
      updateWallControlsUI();
      window.EchoGame.Audio.playWallGrab();
      const d1 = Math.hypot(pos.x - wall.x1, pos.y - wall.y1);
      const d2 = Math.hypot(pos.x - wall.x2, pos.y - wall.y2);
      if (d1 < 24) draggingState = { wall: wall, mode: 'rotate1' };
      else if (d2 < 24) draggingState = { wall: wall, mode: 'rotate2' };
      else {
        const cx = (wall.x1 + wall.x2) * 0.5, cy = (wall.y1 + wall.y2) * 0.5;
        draggingState = { wall: wall, mode: 'move', offsetX: pos.x - cx, offsetY: pos.y - cy };
      }
      canvas.setPointerCapture(e.pointerId);
    } else {
      selectedWall = null;
      updateWallControlsUI();
    }
  });

  canvas.addEventListener('pointermove', function (e) {
    const pos = getPointerPos(e);
    mousePos = pos;
    if (window.EchoGame.Editor.isActive()) {
      window.EchoGame.Editor.handlePointerMove(pos.x, pos.y, width, height);
      return;
    }
    aimAngle = Math.atan2(pos.y - emitter.y, pos.x - emitter.x);

    if (draggingState) {
      const w = draggingState.wall;
      if (draggingState.mode === 'move') {
        const halfDx = (w.x2 - w.x1) * 0.5, halfDy = (w.y2 - w.y1) * 0.5;
        const newCx = Math.max(20, Math.min(width - 20, pos.x - draggingState.offsetX));
        const newCy = Math.max(20, Math.min(height - 20, pos.y - draggingState.offsetY));
        w.x1 = newCx - halfDx; w.y1 = newCy - halfDy;
        w.x2 = newCx + halfDx; w.y2 = newCy + halfDy;
      } else {
        const cx = (w.x1 + w.x2) * 0.5, cy = (w.y1 + w.y2) * 0.5;
        const halfLen = Math.hypot(w.x2 - w.x1, w.y2 - w.y1) * 0.5;
        let angle = Math.atan2(pos.y - cy, pos.x - cx);
        if (draggingState.mode === 'rotate1') angle += Math.PI;
        w.x1 = cx - Math.cos(angle) * halfLen; w.y1 = cy - Math.sin(angle) * halfLen;
        w.x2 = cx + Math.cos(angle) * halfLen; w.y2 = cy + Math.sin(angle) * halfLen;
      }
      return;
    }

    hoveredWall = findHoveredWall(pos.x, pos.y);
    if (hoveredWall && !hoveredWall.locked) canvas.style.cursor = 'grab';
    else if (Math.hypot(pos.x - emitter.x, pos.y - emitter.y) <= 24) canvas.style.cursor = 'pointer';
    else canvas.style.cursor = 'crosshair';
  });

  canvas.addEventListener('pointerup', function (e) {
    if (window.EchoGame.Editor.isActive()) {
      window.EchoGame.Editor.handlePointerUp();
      return;
    }
    if (isCharging) releaseChargePulse();
    if (draggingState) {
      draggingState = null;
      canvas.releasePointerCapture(e.pointerId);
    }
  });

  canvas.addEventListener('wheel', function (e) {
    const targetWall = (hoveredWall && !hoveredWall.locked) ? hoveredWall : selectedWall;
    if (targetWall && !targetWall.locked) {
      e.preventDefault();
      rotateWallAroundCenter(targetWall, e.deltaY > 0 ? 0.08 : -0.08);
    }
  }, { passive: false });

  function toggleBeamMode() {
    beamMode = !beamMode;
    btnBeam.textContent = beamMode ? 'MODE: BEAM' : 'MODE: 360°';
    btnBeam.classList.toggle('active', beamMode);
    btnBeam.setAttribute('aria-pressed', String(beamMode));
  }

  btnBeam.addEventListener('click', toggleBeamMode);

  window.addEventListener('keydown', function (e) {
    if (e.code === 'Escape') {
      if (mainMenu.classList.contains('hidden')) showMenuScreen('home');
      else if (hasStartedSession) closeMainMenu();
      return;
    }
    if (!mainMenu.classList.contains('hidden')) return;

    if (e.code === 'KeyB' && !e.repeat) { toggleBeamMode(); return; }
    if (e.code === 'Space' && !e.repeat) {
      e.preventDefault();
      isCharging = true;
      chargeLevel = 0;
    }
  });

  window.addEventListener('keyup', function (e) {
    if (e.code === 'Space' && mainMenu.classList.contains('hidden')) {
      e.preventDefault();
      releaseChargePulse();
    }
  });

  btnPulse.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    isCharging = true;
    chargeLevel = 0;
  });
  window.addEventListener('pointerup', function () {
    if (isCharging) releaseChargePulse();
  });

  btnRotLeft.addEventListener('click', function () {
    if (selectedWall && !selectedWall.locked) rotateWallAroundCenter(selectedWall, -Math.PI / 12);
  });
  btnRotRight.addEventListener('click', function () {
    if (selectedWall && !selectedWall.locked) rotateWallAroundCenter(selectedWall, Math.PI / 12);
  });

  // Radar toggle & live settings panel
  btnAutoPulse.addEventListener('click', function () {
    autoPulse = !autoPulse;
    autoPulseTimer = radarInterval;
    btnAutoPulse.classList.toggle('active', autoPulse);
    btnAutoPulse.setAttribute('aria-pressed', String(autoPulse));
    if (autoPulse) {
      radarSettingsPanel.classList.remove('hidden');
      btnRadarCfg.classList.add('active');
      btnRadarCfg.setAttribute('aria-expanded', 'true');
    }
  });

  btnRadarCfg.addEventListener('click', function () {
    const isHidden = radarSettingsPanel.classList.toggle('hidden');
    btnRadarCfg.classList.toggle('active', !isHidden);
    btnRadarCfg.setAttribute('aria-expanded', String(!isHidden));
  });

  radarIntervalInput.addEventListener('input', function () {
    radarInterval = parseFloat(radarIntervalInput.value) || 2.0;
    radarIntervalVal.textContent = radarInterval.toFixed(1) + 's';
    progress.radarInterval = radarInterval;
    saveProgress();
  });

  radarPowerInput.addEventListener('input', function () {
    const pct = parseInt(radarPowerInput.value, 10) || 58;
    radarPower = pct / 100;
    radarPowerVal.textContent = pct + '%';
    progress.radarPower = radarPower;
    saveProgress();
  });

  btnMute.addEventListener('click', function () {
    const isMuted = window.EchoGame.Audio.toggleMute();
    btnMute.textContent = isMuted ? 'SFX: OFF' : 'SFX: ON';
    btnMute.setAttribute('aria-pressed', String(isMuted));
  });

  btnMenu.addEventListener('click', function () { showMenuScreen('home'); });
  btnSectors.addEventListener('click', function () { showMenuScreen('levels'); });
  btnDaily.addEventListener('click', function () { closeMainMenu(); loadDailyChallenge(); });
  btnStartDaily.addEventListener('click', function () { closeMainMenu(); loadDailyChallenge(); });

  btnClearMenu.addEventListener('click', function () {
    clearModal.classList.add('hidden');
    clearModal.setAttribute('aria-hidden', 'true');
    showMenuScreen('home');
  });

  btnReplay.addEventListener('click', function () {
    if (mode === 'blitz') startBlitzMode();
    else if (mode === 'custom') loadLevelData(window.EchoGame.Editor.getLevelData());
    else if (mode === 'daily') loadDailyChallenge();
    else loadCampaignLevel(currentLevelIdx);
  });

  btnNextLevel.addEventListener('click', function () {
    if (mode === 'blitz') startBlitzMode();
    else if (mode === 'custom') { clearModal.classList.add('hidden'); openEditorMode(); }
    else if (mode === 'daily') loadCampaignLevel(currentLevelIdx);
    else loadCampaignLevel(currentLevelIdx + 1);
  });

  btnRestart.addEventListener('click', function () {
    victoryModal.classList.add('hidden');
    victoryModal.setAttribute('aria-hidden', 'true');
    showMenuScreen('home');
  });

  btnVictoryDaily.addEventListener('click', function () {
    victoryModal.classList.add('hidden');
    victoryModal.setAttribute('aria-hidden', 'true');
    loadDailyChallenge();
  });

  window.addEventListener('resize', function () {
    const prevW = width || 1;
    const prevH = height || 1;
    resizeCanvas();
    const sx = width / prevW;
    const sy = height / prevH;

    // Rescale active scene proportionally without resetting walls or timer (fixes Android address-bar resize!)
    if (activeLevel) {
      emitter.x *= sx; emitter.y *= sy;
      walls.forEach(function (w) {
        w.x1 *= sx; w.y1 *= sy; w.x2 *= sx; w.y2 *= sy;
        w.baseX1 *= sx; w.baseY1 *= sy; w.baseX2 *= sx; w.baseY2 *= sy;
      });
      [resonators, jammers, portals, amplifiers, switches, splitters].forEach(function (arr) {
        arr.forEach(function (o) { o.x *= sx; o.y *= sy; });
      });
      targetBase.x *= sx; targetBase.y *= sy;
      targetSegments.forEach(function (s) { s.x1 *= sx; s.y1 *= sy; s.x2 *= sx; s.y2 *= sy; });
      decoySegments.forEach(function (s) { s.x1 *= sx; s.y1 *= sy; s.x2 *= sx; s.y2 *= sy; });
    }
  });

  // Main Loop
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (window.EchoGame.Editor.isActive()) {
      window.EchoGame.Editor.draw(ctx, width, height, now);
      requestAnimationFrame(loop);
      return;
    }

    const menuOpen = !mainMenu.classList.contains('hidden');
    if (!menuOpen && levelTimerActive) {
      levelElapsed += dt;
      if (mode === 'blitz') {
        blitzTimeLeft = Math.max(0, blitzTimeLeft - dt);
        timerDisplayEl.textContent = blitzTimeLeft.toFixed(1) + 's';
        if (blitzTimeLeft <= 0) {
          finishBlitzRun();
        }
      } else {
        timerDisplayEl.textContent = levelElapsed.toFixed(1) + 's';
      }
    }

    if (hintTimer > 0) {
      hintTimer -= dt;
      if (hintTimer <= 0) hintBanner.classList.add('hidden');
    }

    if (isCharging) {
      chargeLevel = Math.min(1.0, chargeLevel + dt * 1.35);
      chargeBar.style.width = Math.round(chargeLevel * 100) + '%';
    }

    if (autoPulse && !menuOpen) {
      autoPulseTimer += dt;
      if (autoPulseTimer >= radarInterval) {
        autoPulseTimer = 0;
        triggerPulse(radarPower, true);
      }
    }

    window.EchoGame.Physics.updateDynamicWalls(walls, levelElapsed, width, height, dt);

    if (targetBase.motion) {
      const ox = Math.sin(levelElapsed * targetBase.motion.speed) * targetBase.motion.ampX * width;
      const oy = Math.cos(levelElapsed * targetBase.motion.speed * 0.85) * targetBase.motion.ampY * height;
      const fresh = window.EchoGame.buildTargetSegments(
        currentTargetShape, targetBase.x + ox, targetBase.y + oy, targetBase.radius
      );
      for (let i = 0; i < fresh.length && i < targetSegments.length; i++) {
        targetSegments[i].x1 = fresh[i].x1; targetSegments[i].y1 = fresh[i].y1;
        targetSegments[i].x2 = fresh[i].x2; targetSegments[i].y2 = fresh[i].y2;
      }
    }

    particles = window.EchoGame.Physics.stepParticles(
      particles, dt,
      {
        walls: walls, targetSegments: targetSegments, decoySegments: decoySegments,
        resonators: resonators, jammers: jammers, portals: portals,
        amplifiers: amplifiers, switches: switches, splitters: splitters
      },
      { width: width, height: height },
      impactGlows,
      {
        onTargetHit: function (energy) { window.EchoGame.Audio.playEcho(energy); },
        onDecoyHit: function () { window.EchoGame.Audio.playDecoyEcho(); },
        onWallHit: function (x, y, mat) {
          const col = mat === 'glass' ? '#8ce0ff' : (mat === 'wood' ? '#d49a6a' : '#e1278a');
          spawnSparks(x, y, col, 2);
        },
        onResonatorHit: function (x, y) { window.EchoGame.Audio.playResonator(); spawnSparks(x, y, '#8ce0ff', 10); },
        onPortalHit: function (x, y) { window.EchoGame.Audio.playPortal(); spawnSparks(x, y, '#c77dff', 12); triggerShake(2.5, 0.1); },
        onAmplifierHit: function (x, y) { window.EchoGame.Audio.playAmplifier(); spawnSparks(x, y, '#ffd166', 6); },
        onSplitterHit: function (x, y) { window.EchoGame.Audio.playSplitter(); spawnSparks(x, y, '#2dd4bf', 8); },
        onSwitchHit: function (x, y) { window.EchoGame.Audio.playSwitch(); spawnSparks(x, y, '#4ade80', 14); triggerShake(3.5, 0.14); }
      }
    );

    ctx.save();
    if (shakeTime > 0) {
      shakeTime = Math.max(0, shakeTime - dt);
      const sx = (Math.random() - 0.5) * 2 * shakeIntensity;
      const sy = (Math.random() - 0.5) * 2 * shakeIntensity;
      ctx.translate(sx, sy);
    }

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(10, 0, 5, 0.18)';
    ctx.fillRect(0, 0, width, height);

    // Subtle concentric tactical radar grid around emitter
    ctx.strokeStyle = 'rgba(225, 39, 138, 0.035)';
    ctx.lineWidth = 1;
    for (let gr = 120; gr <= 600; gr += 120) {
      ctx.beginPath();
      ctx.arc(emitter.x, emitter.y, gr, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (screenFlash > 0) {
      screenFlash = Math.max(0, screenFlash - dt * 1.4);
      ctx.fillStyle = 'rgba(225, 39, 138, ' + screenFlash + ')';
      ctx.fillRect(0, 0, width, height);
    }

    for (let j = 0; j < jammers.length; j++) window.EchoGame.drawJammer(ctx, jammers[j], now);
    for (let a = 0; a < amplifiers.length; a++) window.EchoGame.drawAmplifier(ctx, amplifiers[a], now);
    for (let sp = 0; sp < splitters.length; sp++) window.EchoGame.drawSplitter(ctx, splitters[sp], now);

    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const alpha = Math.min(1, p.energy * 0.9);
      if (p.colorType === 'cyan') ctx.strokeStyle = 'rgba(140, 224, 255, ' + alpha + ')';
      else if (p.colorType === 'violet') ctx.strokeStyle = 'rgba(199, 125, 255, ' + alpha + ')';
      else if (p.colorType === 'gold') ctx.strokeStyle = 'rgba(255, 209, 102, ' + alpha + ')';
      else if (p.colorType === 'teal') ctx.strokeStyle = 'rgba(45, 212, 191, ' + alpha + ')';
      else ctx.strokeStyle = 'rgba(225, 39, 138, ' + alpha + ')';
      ctx.lineWidth = p.colorType === 'gold' ? 2.0 : 1.6;
      ctx.beginPath();
      ctx.moveTo(p.px, p.py);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }

    // Decoy contour segments (dim grey-red, fade 2.5x faster than real target)
    const decoyFade = dt / 1.4;
    for (let d = 0; d < decoySegments.length; d++) {
      const seg = decoySegments[d];
      if (seg.litAlpha > 0) {
        seg.litAlpha = Math.max(0, seg.litAlpha - decoyFade);
        ctx.strokeStyle = 'rgba(150, 110, 120, ' + (seg.litAlpha * 0.65) + ')';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(seg.x1, seg.y1);
        ctx.lineTo(seg.x2, seg.y2);
        ctx.stroke();
      }
    }

    let litCount = 0;
    const fadeRate = dt / 3.8;
    for (let s = 0; s < targetSegments.length; s++) {
      const seg = targetSegments[s];
      if (seg.litAlpha > 0) {
        seg.litAlpha = Math.max(0, seg.litAlpha - fadeRate);
        if (seg.litAlpha > 0.05) litCount++;
        ctx.strokeStyle = 'rgba(225, 39, 138, ' + seg.litAlpha + ')';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(seg.x1, seg.y1);
        ctx.lineTo(seg.x2, seg.y2);
        ctx.stroke();
      }
    }

    for (let g = impactGlows.length - 1; g >= 0; g--) {
      const glow = impactGlows[g];
      glow.alpha -= dt * 1.4;
      if (glow.alpha <= 0) { impactGlows.splice(g, 1); continue; }
      ctx.fillStyle = 'rgba(225, 39, 138, ' + (glow.alpha * 0.65) + ')';
      ctx.beginPath();
      ctx.arc(glow.x, glow.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp interaction sparks
    for (let k = fxSparks.length - 1; k >= 0; k--) {
      const sp = fxSparks[k];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vx *= 0.94;
      sp.vy *= 0.94;
      sp.alpha -= dt * 2.3;
      if (sp.alpha <= 0) { fxSparks.splice(k, 1); continue; }
      ctx.globalAlpha = sp.alpha;
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    const scanPct = targetSegments.length > 0 ? (litCount / targetSegments.length) * 100 : 0;
    updateScanHUD(scanPct);

    ctx.globalCompositeOperation = 'source-over';
    for (let r = 0; r < resonators.length; r++) window.EchoGame.drawResonator(ctx, resonators[r], now);
    for (let pt = 0; pt < portals.length; pt++) window.EchoGame.drawPortal(ctx, portals[pt], now);
    for (let sw = 0; sw < switches.length; sw++) window.EchoGame.drawSwitch(ctx, switches[sw], walls, now);

    if (beamMode) {
      ctx.save();
      ctx.strokeStyle = 'rgba(225, 39, 138, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 6]);
      const spread = Math.PI * 0.14, rayLen = 85;
      ctx.beginPath();
      ctx.moveTo(emitter.x, emitter.y);
      ctx.lineTo(emitter.x + Math.cos(aimAngle - spread) * rayLen, emitter.y + Math.sin(aimAngle - spread) * rayLen);
      ctx.moveTo(emitter.x, emitter.y);
      ctx.lineTo(emitter.x + Math.cos(aimAngle + spread) * rayLen, emitter.y + Math.sin(aimAngle + spread) * rayLen);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    for (let w = 0; w < walls.length; w++) {
      const wall = walls[w];
      window.EchoGame.drawWall(ctx, wall, wall === hoveredWall, draggingState && draggingState.wall === wall, wall === selectedWall);
    }

    if (hoveredWall && !draggingState) {
      const mat = window.EchoGame.Materials[hoveredWall.material];
      const tag = hoveredWall.isDoor
        ? (hoveredWall.openTimer > 0 ? ' [DOOR OPEN]' : ' [BLAST DOOR]')
        : (hoveredWall.motion ? ' [KINETIC]' : (hoveredWall.locked ? ' [LOCKED]' : ''));
      const label = mat.name.toUpperCase() + tag;
      ctx.font = '10px Consolas, monospace';
      const tw = ctx.measureText(label).width;
      const lx = Math.min(width - tw - 16, mousePos.x + 14);
      const ly = Math.max(24, mousePos.y - 12);

      ctx.fillStyle = 'rgba(20, 0, 10, 0.88)';
      ctx.fillRect(lx - 6, ly - 11, tw + 12, 16);
      ctx.strokeStyle = 'rgba(225, 39, 138, 0.5)';
      ctx.lineWidth = 1;
      ctx.strokeRect(lx - 6, ly - 11, tw + 12, 16);
      ctx.fillStyle = '#f4e8ef';
      ctx.fillText(label, lx, ly);
    }

    emitter.pulseAnim = Math.max(0, emitter.pulseAnim - dt * 2.2);
    const glowRadius = 14 + Math.sin(now * 0.005) * 3 + emitter.pulseAnim * 12 + chargeLevel * 10;
    const grad = ctx.createRadialGradient(emitter.x, emitter.y, 2, emitter.x, emitter.y, glowRadius);
    grad.addColorStop(0, 'rgba(255, 42, 42, 0.95)');
    grad.addColorStop(0.45, 'rgba(255, 42, 42, 0.35)');
    grad.addColorStop(1, 'rgba(255, 42, 42, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(emitter.x, emitter.y, glowRadius, 0, Math.PI * 2);
    ctx.fill();

    if (isCharging && chargeLevel > 0.02) {
      ctx.strokeStyle = '#e1278a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(emitter.x, emitter.y, 13 + chargeLevel * 12, -Math.PI / 2, -Math.PI / 2 + chargeLevel * Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = '#ff2a2a';
    ctx.beginPath();
    ctx.arc(emitter.x, emitter.y, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    requestAnimationFrame(loop);
  }

  resizeCanvas();
  applyTranslations();
  verifySession();
  loadLevelData(window.EchoGame.Levels[currentLevelIdx]);
  levelTimerActive = false;
  showMenuScreen('home');
  requestAnimationFrame(loop);
})();

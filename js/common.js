/* ======================================================
   English Quest - common.js
   共通処理: LocalStorage管理・XP・レベル・ストリーク
   ====================================================== */

const Progress = (() => {
  // ===== Storage Keys =====
  const STORAGE_KEY    = 'els_progress';      // 完了ステップ・ニックネーム等
  const XP_KEY         = 'els_points';        // 総ポイント（数値）
  const LOGIN_KEY      = 'els_login_history'; // ログイン日付配列 ['2026-05-01', ...]
  const BADGES_KEY     = 'els_badges';        // 獲得バッジID配列
  const MISSION_KEY    = 'els_mission_log';   // ミッション完了ログ配列

  // XP rewards
  const XP_GRAMMAR     = 5;
  const XP_STEP        = 10;
  const XP_PART_BONUS  = 50;
  const XP_AUDIO_BONUS = 30;

  // Level thresholds
  const LEVELS = [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200];

  // ===== Low-level helpers =====
  function _get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  }

  function _set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  // ===== Main progress data (completed steps, nickname) =====
  function _loadProgress() {
    return _get(STORAGE_KEY, { nickname: '', completedSteps: {} });
  }

  function _saveProgress(data) {
    _set(STORAGE_KEY, data);
  }

  // ===== Points (XP) =====
  function getTotalXP() {
    return _get(XP_KEY, 0);
  }

  function _setTotalXP(value) {
    _set(XP_KEY, value);
  }

  function addXP(amount) {
    const oldXP = getTotalXP();
    const newXP = oldXP + amount;
    _setTotalXP(newXP);
    const leveledUp = getLevel(newXP) > getLevel(oldXP);
    _updateStreak();
    return { leveledUp, newLevel: getLevel(newXP) };
  }

  // ===== Login History & Streak =====
  function _getLoginHistory() {
    return _get(LOGIN_KEY, []);
  }

  function _updateStreak() {
    const today = new Date().toISOString().slice(0, 10);
    const history = _getLoginHistory();
    if (!history.includes(today)) {
      history.push(today);
      if (history.length > 90) history.shift(); // 最大90日分を保持
      _set(LOGIN_KEY, history);
    }
  }

  function getStreak() {
    const history = _getLoginHistory();
    if (history.length === 0) return 0;
    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    if (!history.includes(today) && !history.includes(yesterday)) return 0;

    // 末尾（今日）から連続日数を数える
    let streak = 0;
    let check = new Date();
    for (let i = 0; i < 365; i++) {
      const dateStr = check.toISOString().slice(0, 10);
      if (history.includes(dateStr)) {
        streak++;
        check = new Date(check.getTime() - 86400000);
      } else {
        break;
      }
    }
    return streak;
  }

  // ===== Badges =====
  function getBadges() {
    return _get(BADGES_KEY, []);
  }

  function awardBadge(badgeId) {
    const badges = getBadges();
    if (!badges.includes(badgeId)) {
      badges.push(badgeId);
      _set(BADGES_KEY, badges);
      return true; // 新規付与
    }
    return false;
  }

  // ===== Mission Log =====
  function getMissionLog() {
    return _get(MISSION_KEY, []);
  }

  function logMission(entry) {
    const log = getMissionLog();
    log.push({ ...entry, date: new Date().toISOString() });
    _set(MISSION_KEY, log);
  }

  // ===== Nickname =====
  function setNickname(name) {
    const d = _loadProgress();
    d.nickname = name;
    _saveProgress(d);
  }

  function getNickname() {
    return _loadProgress().nickname;
  }

  function isFirstVisit() {
    return !_loadProgress().nickname;
  }

  // ===== Step Completion =====
  function isStepCompleted(lessonId, partId, step) {
    const d = _loadProgress();
    return !!d.completedSteps[`${lessonId}/${partId}/${step}`];
  }

  function completeStep(lessonId, partId, step) {
    const d = _loadProgress();
    const key = `${lessonId}/${partId}/${step}`;
    if (d.completedSteps[key]) return { xpGained: 0, leveledUp: false };

    d.completedSteps[key] = Date.now();
    _saveProgress(d);

    let xpGained = step === 'grammar' ? XP_GRAMMAR : XP_STEP;

    const steps = ['grammar', 'reading', 'practice'];
    const partComplete = steps.every(s => d.completedSteps[`${lessonId}/${partId}/${s}`]);
    if (partComplete) {
      xpGained += XP_PART_BONUS;
      logMission({ type: 'part_complete', lessonId, partId });
    }

    const oldXP = getTotalXP();
    _setTotalXP(oldXP + xpGained);
    _updateStreak();

    const newLevel = getLevel(oldXP + xpGained);
    const leveledUp = newLevel > getLevel(oldXP);

    logMission({ type: 'step', lessonId, partId, step });

    return { xpGained, leveledUp, newLevel, partComplete };
  }

  function addAudioXP(lessonId, partId) {
    addXP(XP_AUDIO_BONUS);
    logMission({ type: 'audio', lessonId, partId });
    return XP_AUDIO_BONUS;
  }

  // ===== Level =====
  function getLevel(xp) {
    if (xp === undefined) xp = getTotalXP();
    for (let i = LEVELS.length - 1; i >= 0; i--) {
      if (xp >= LEVELS[i]) return i + 1;
    }
    return 1;
  }

  function getXPProgress() {
    const xp = getTotalXP();
    const level = getLevel(xp);
    const currentThreshold = LEVELS[level - 1] || 0;
    const nextThreshold = LEVELS[level] || LEVELS[LEVELS.length - 1] + 500;
    return Math.min(1, Math.max(0, (xp - currentThreshold) / (nextThreshold - currentThreshold)));
  }

  // ===== Lesson / Part Progress =====
  function getLessonProgress(lessonId, parts) {
    const d = _loadProgress();
    const steps = ['grammar', 'reading', 'practice'];
    const total = parts.length * steps.length;
    let completed = 0;
    parts.forEach(part => {
      steps.forEach(step => {
        if (d.completedSteps[`${lessonId}/${part.id}/${step}`]) completed++;
      });
    });
    return { completed, total, percent: total > 0 ? Math.round((completed / total) * 100) : 0 };
  }

  function getPartProgress(lessonId, partId) {
    const d = _loadProgress();
    const steps = ['grammar', 'reading', 'practice'];
    let completed = 0;
    steps.forEach(step => {
      if (d.completedSteps[`${lessonId}/${partId}/${step}`]) completed++;
    });
    return { completed, total: 3, percent: Math.round((completed / 3) * 100) };
  }

  function getOverallStats(lessons) {
    let totalSteps = 0, completedSteps = 0, completedLessons = 0;
    lessons.forEach(lesson => {
      const prog = getLessonProgress(lesson.id, lesson.parts);
      totalSteps += prog.total;
      completedSteps += prog.completed;
      if (prog.percent === 100) completedLessons++;
    });
    return { totalSteps, completedSteps, completedLessons, totalLessons: lessons.length };
  }

  // ===== Utilities =====
  function updateStreak() {
    _updateStreak();
  }

  // quiz.js等が Progress.getData().totalXP += xp と書いているケースへの後方互換
  function getData() {
    return {
      get totalXP() { return getTotalXP(); },
      set totalXP(v) { _setTotalXP(v); }
    };
  }

  function resetAll() {
    [STORAGE_KEY, XP_KEY, LOGIN_KEY, BADGES_KEY, MISSION_KEY].forEach(k => localStorage.removeItem(k));
  }

  return {
    isFirstVisit, setNickname, getNickname,
    isStepCompleted, completeStep, addAudioXP,
    addXP, getData, getTotalXP, getLevel, getXPProgress,
    getStreak, updateStreak, getBadges, awardBadge, getMissionLog, logMission,
    getLessonProgress, getPartProgress, getOverallStats,
    resetAll
  };
})();

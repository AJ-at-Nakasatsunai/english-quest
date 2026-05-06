/* ======================================================
   English Quest - components/daily-mission.js
   デイリーミッション機能
   ====================================================== */

const DailyMission = (() => {
  const STORAGE_KEY = 'els_daily_mission';
  const COMPLETE_BONUS = 30; // 全完了ボーナス合計

  // ミッション定義（今後ここに追加していく）
  const MISSIONS = [
    {
      id: 'watch_video',
      icon: '🎯',
      title: '文法解説動画を見る',
      desc: '今日の文法動画を1本視聴しよう！',
      xp: 10
    },
    {
      id: 'drill_5q',
      icon: '⚔️',
      title: 'ドリル問題5問を解く',
      desc: 'いずれかのLessonのドリルに挑戦しよう！',
      xp: 10
    },
    {
      id: 'submit_audio',
      icon: '🎤',
      title: '音読を録音して提出する',
      desc: '本文を読んで先生に提出しよう！',
      xp: 10
    }
  ];

  // ===== JST基準の今日の日付 =====
  function getTodayJST() {
    const now = new Date();
    const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
    return jst.toISOString().slice(0, 10); // 'YYYY-MM-DD'
  }

  // ===== LocalStorage =====
  function _loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch { return null; }
  }

  function _saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function getState() {
    const today = getTodayJST();
    const saved = _loadState();

    // 日付が変わっていたらリセット
    if (!saved || saved.date !== today) {
      const fresh = {
        date: today,
        completed: new Array(MISSIONS.length).fill(false),
        bonusGiven: false
      };
      _saveState(fresh);
      return fresh;
    }
    return saved;
  }

  function markComplete(index) {
    const state = getState();
    if (state.completed[index]) return false; // already done
    state.completed[index] = true;
    _saveState(state);

    // XP加算
    const currentXP = parseInt(localStorage.getItem('els_points') || '0', 10);
    localStorage.setItem('els_points', currentXP + MISSIONS[index].xp);

    return true;
  }

  function isAllComplete(state) {
    return state.completed.every(v => v === true);
  }

  function giveBonus(state) {
    if (state.bonusGiven) return false;
    state.bonusGiven = true;
    _saveState(state);

    // ボーナスXPは各ミッション分の合計なので追加付与なし
    // （各10ptで合計30ptは既に付与済み）
    return true;
  }

  // ===== UI描画 =====
  function renderCards() {
    const container = document.getElementById('mission-cards');
    if (!container) return;

    const state = getState();
    container.innerHTML = '';

    MISSIONS.forEach((mission, i) => {
      const done = state.completed[i];
      const card = document.createElement('div');
      card.className = `mission-card${done ? ' completed' : ''}`;
      card.id = `mission-card-${i}`;

      card.innerHTML = `
        <div class="mission-card-left">
          <div class="mission-icon">${mission.icon}</div>
        </div>
        <div class="mission-card-body">
          <div class="mission-title">${mission.title}</div>
          <div class="mission-desc">${mission.desc}</div>
        </div>
        <div class="mission-card-right">
          <div class="mission-xp">+${mission.xp} pt</div>
          ${done
            ? '<div class="mission-check">✅</div>'
            : `<button class="mission-btn" data-index="${i}" id="mission-btn-${i}">完了！</button>`
          }
        </div>
      `;

      container.appendChild(card);
    });

    // ボタンにイベントを付与
    container.querySelectorAll('.mission-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.index, 10);
        handleComplete(idx);
      });
    });

    updateProgressBar(state);
  }

  function handleComplete(index) {
    const btn = document.getElementById(`mission-btn-${index}`);
    if (btn) {
      btn.disabled = true;
      btn.textContent = '⏳';
    }

    setTimeout(() => {
      const success = markComplete(index);
      if (!success) return;

      // カードをグレーアウト
      const card = document.getElementById(`mission-card-${index}`);
      if (card) {
        card.classList.add('completing');
        setTimeout(() => {
          card.classList.remove('completing');
          card.classList.add('completed');
          card.querySelector('.mission-card-right').innerHTML = `
            <div class="mission-xp">+${MISSIONS[index].xp} pt</div>
            <div class="mission-check">✅</div>
          `;
        }, 400);
      }

      const state = getState();
      updateProgressBar(state);
      updateXPDisplay();

      // 全完了チェック
      if (isAllComplete(state)) {
        const isNew = giveBonus(state);
        if (isNew) {
          setTimeout(() => showCelebration(), 600);
        }
      }
    }, 300);
  }

  function updateProgressBar(state) {
    const count = state.completed.filter(v => v).length;
    const bar = document.getElementById('mission-progress-bar');
    const label = document.getElementById('mission-progress-label');
    if (bar) bar.style.width = `${(count / MISSIONS.length) * 100}%`;
    if (label) label.textContent = `${count} / ${MISSIONS.length} 完了`;
  }

  function updateXPDisplay() {
    const xp = parseInt(localStorage.getItem('els_points') || '0', 10);
    const el = document.getElementById('current-xp');
    if (el) el.textContent = `${xp} pt`;
  }

  // ===== 全完了演出 =====
  function showCelebration() {
    const overlay = document.getElementById('mission-celebration');
    if (!overlay) return;

    overlay.classList.remove('hidden');
    overlay.classList.add('show');
    launchCSSConfetti();

    // 3秒後に自動で閉じる
    setTimeout(() => {
      overlay.classList.add('hiding');
      setTimeout(() => {
        overlay.classList.remove('show', 'hiding');
        overlay.classList.add('hidden');
      }, 500);
    }, 3000);
  }

  function launchCSSConfetti() {
    const container = document.getElementById('confetti-container');
    if (!container) return;
    container.innerHTML = '';

    const colors = ['#3B82F6', '#F59E0B', '#10B981', '#EF4444', '#8B5CF6', '#EC4899', '#F0F9FF'];
    const shapes = ['square', 'circle', 'rect'];

    for (let i = 0; i < 80; i++) {
      const el = document.createElement('div');
      el.className = `confetti-piece ${shapes[Math.floor(Math.random() * shapes.length)]}`;
      el.style.left = Math.random() * 100 + 'vw';
      el.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      el.style.animationDelay = (Math.random() * 1.5).toFixed(2) + 's';
      el.style.animationDuration = (Math.random() * 2 + 2).toFixed(2) + 's';
      el.style.width = (Math.random() * 8 + 6) + 'px';
      el.style.height = (Math.random() * 8 + 6) + 'px';
      container.appendChild(el);
    }

    setTimeout(() => { container.innerHTML = ''; }, 4500);
  }

  // ===== 初期化 =====
  function init() {
    renderCards();
    updateXPDisplay();

    // 日付表示
    const dateEl = document.getElementById('mission-date');
    if (dateEl) {
      const today = new Date();
      dateEl.textContent = today.toLocaleDateString('ja-JP', {
        timeZone: 'Asia/Tokyo',
        year: 'numeric', month: 'long', day: 'numeric', weekday: 'short'
      });
    }

    // すでに全完了済みの場合
    const state = getState();
    if (isAllComplete(state)) {
      const allDoneMsg = document.getElementById('all-done-msg');
      if (allDoneMsg) allDoneMsg.classList.remove('hidden');
    }
  }

  document.addEventListener('DOMContentLoaded', init);

  return { init };
})();

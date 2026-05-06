/* ======================================================
   English Quest - components/app.js
   メインアプリケーション制御 (画面遷移・レッスン描画)
   ====================================================== */

const App = (() => {
  let lessonsData = [];
  let currentView = 'dashboard';

  // Elements
  const headerTitle = document.getElementById('header-title');
  const backBtn = document.getElementById('back-btn');
  const contentEl = document.getElementById('app-content');
  const streakCount = document.getElementById('streak-count');
  const levelBadge = document.getElementById('level-badge');
  const xpBar = document.getElementById('xp-bar');
  const xpText = document.getElementById('xp-text');
  const avatarLetter = document.getElementById('avatar-letter');

  async function init() {
    Progress.updateStreak();
    refreshHeaderStats();

    if (Progress.isFirstVisit()) {
      _showWelcomeModal();
    }

    try {
      lessonsData = await DataStore.loadLessons();
      renderDashboard();
    } catch (err) {
      contentEl.innerHTML = `<div class="empty-state">
        <div class="empty-state-icon">⚠️</div>
        <p>データの読み込みに失敗しました。</p>
      </div>`;
    }

    headerTitle.addEventListener('click', renderDashboard);
    backBtn.addEventListener('click', renderDashboard);
  }

  function _showWelcomeModal() {
    const modal = document.getElementById('welcome-modal');
    const input = document.getElementById('nickname-input');
    const btn = document.getElementById('start-btn');

    modal.classList.remove('hidden');
    input.addEventListener('input', () => {
      btn.disabled = input.value.trim().length === 0;
    });

    btn.addEventListener('click', () => {
      const name = input.value.trim();
      if (name) {
        Progress.setNickname(name);
        modal.classList.add('hidden');
        refreshHeaderStats();
        renderDashboard();
        Confetti.launch(2000);
      }
    });
  }

  function refreshHeaderStats() {
    streakCount.textContent = Progress.getStreak();
    levelBadge.textContent = `Lv.${Progress.getLevel()}`;
    xpBar.style.width = `${Progress.getXPProgress() * 100}%`;
    xpText.textContent = `${Progress.getTotalXP()} XP`;

    const name = Progress.getNickname();
    if (name) {
      avatarLetter.textContent = name.charAt(0).toUpperCase();
      document.getElementById('user-avatar').title = name;
    }
  }

  function showToast(msg) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 3000);
  }

  // ===== DASHBOARD VIEW =====
  function renderDashboard() {
    currentView = 'dashboard';
    backBtn.classList.add('hidden');
    headerTitle.textContent = 'English Quest';

    const name = Progress.getNickname() || '勇者';
    const stats = Progress.getOverallStats(lessonsData);

    let html = `
      <div class="dashboard-greeting">
        <h2 class="greeting-text">こんにちは、${name}！</h2>
        <p class="greeting-sub">今日の冒険をはじめよう！</p>
      </div>

      <div class="stats-row">
        <div class="stat-card">
          <div class="stat-value">${stats.completedSteps}</div>
          <div class="stat-label">クリアしたミッション</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${stats.completedLessons}/${stats.totalLessons}</div>
          <div class="stat-label">クリアしたステージ</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${Progress.getStreak()}</div>
          <div class="stat-label">連続学習日数 🔥</div>
        </div>
      </div>

      <div class="daily-mission-banner" style="margin-bottom: 28px; transition: var(--transition);">
        <a href="pages/daily-mission.html" style="display: flex; align-items: center; justify-content: space-between; background: linear-gradient(135deg, var(--success) 0%, var(--success-dark) 100%); color: white; padding: 16px 20px; border-radius: var(--radius-lg); text-decoration: none; box-shadow: var(--shadow-md);">
          <div style="display: flex; align-items: center; gap: 16px;">
            <div style="font-size: 36px; line-height: 1;">📋</div>
            <div>
              <div style="font-size: 18px; font-weight: 800; margin-bottom: 4px; font-family: var(--font-jp);">デイリーミッションに挑戦！</div>
              <div style="font-size: 13px; opacity: 0.9;">毎日3つのミッションをクリアして +30 pt ゲット✨</div>
            </div>
          </div>
          <div style="font-weight: 800; font-size: 24px;">→</div>
        </a>
      </div>

      <h3 class="section-title">🗺️ ステージを選ぶ</h3>
      <div class="lessons-grid">
    `;

    lessonsData.forEach(lesson => {
      const prog = Progress.getLessonProgress(lesson.id, lesson.parts);
      const isCompleted = prog.percent === 100 && prog.total > 0;

      html += `
        <div class="lesson-card ${isCompleted ? 'completed' : ''}" data-id="${lesson.id}">
          <div class="lesson-card-icon">${lesson.icon}</div>
          <h4 class="lesson-card-title">${lesson.title}</h4>

          <svg class="lesson-progress-ring" viewBox="0 0 36 36">
            <path class="ring-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            <path class="ring-fill" stroke-dasharray="${prog.percent}, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            <text x="18" y="20.35" class="ring-text">${prog.percent}%</text>
          </svg>

          <div class="lesson-stars">
            ${[...Array(3)].map((_, i) => `<span class="${isCompleted ? 'star-filled' : 'star-empty'}">⭐</span>`).join('')}
          </div>
        </div>
      `;
    });

    html += `</div>`;
    contentEl.innerHTML = html;

    document.querySelectorAll('.lesson-card').forEach(card => {
      card.addEventListener('click', () => {
        renderLesson(card.dataset.id);
      });
    });
  }

  // ===== LESSON VIEW =====
  function renderLesson(lessonId) {
    const lesson = DataStore.getLessonById(lessonId);
    if (!lesson) return renderDashboard();

    currentView = 'lesson';
    backBtn.classList.remove('hidden');
    headerTitle.textContent = lesson.title;

    const prog = Progress.getLessonProgress(lesson.id, lesson.parts);

    let html = `
      <div class="lesson-header">
        <div class="lesson-header-icon">${lesson.icon}</div>
        <h2 class="lesson-header-title">${lesson.title}</h2>
        <p class="lesson-header-sub">ミッションをクリアしてXPをゲットしよう！</p>

        <div class="lesson-overall-progress">
          <div class="lesson-overall-progress-bar" style="width: ${prog.percent}%"></div>
        </div>
      </div>

      <div class="parts-timeline">
    `;

    lesson.parts.forEach((part, index) => {
      const partProg = Progress.getPartProgress(lesson.id, part.id);
      const isPartCompleted = partProg.percent === 100;

      const gDone = Progress.isStepCompleted(lesson.id, part.id, 'grammar');
      const rDone = Progress.isStepCompleted(lesson.id, part.id, 'reading');
      const pDone = Progress.isStepCompleted(lesson.id, part.id, 'practice');

      let grammarHtml = '';
      if (part.grammarTopics && part.grammarTopics.length > 0) {
        grammarHtml = `<div class="grammar-topics-list">`;
        part.grammarTopics.forEach(topic => {
          if (topic.videoUrl) {
            grammarHtml += `<div class="grammar-topic-item"><a href="${topic.videoUrl}" target="_blank">📺 ${topic.title}</a></div>`;
          } else {
            grammarHtml += `<div class="grammar-topic-item">🔸 ${topic.title}</div>`;
          }
        });
        grammarHtml += `</div>`;
      } else {
        grammarHtml = `<div class="step-desc">※文法項目はありません</div>`;
      }

      html += `
        <div class="part-card">
          <div class="part-node ${isPartCompleted ? 'completed' : 'active'}">${index + 1}</div>
          <div class="part-content ${isPartCompleted ? 'completed' : ''}" id="part-${part.id}">
            <div class="part-title-row">
              <h3 class="part-title">${part.title}</h3>
              ${part.page ? `<span class="part-page-badge">p.${part.page}</span>` : ''}
            </div>
            <div class="part-stars">
              ${[...Array(3)].map((_, i) => `<span class="${i < (partProg.completed) ? 'star-filled' : 'star-empty'}">⭐</span>`).join('')}
            </div>

            <div class="step-list">
              <!-- Step 1: Grammar -->
              <div class="step-item ${gDone ? 'completed' : ''}" data-lesson="${lesson.id}" data-part="${part.id}" data-step="grammar">
                <div class="step-checkbox">✓</div>
                <div class="step-icon">🎯</div>
                <div class="step-info">
                  <div class="step-label">文法動画を見る</div>
                  ${grammarHtml}
                </div>
                <div class="step-xp">+5 XP</div>
              </div>

              <!-- Step 1.5: Drill -->
              <div class="step-item" style="border-left: 4px solid var(--secondary);" data-lesson="${lesson.id}" data-part="${part.id}" data-step="drill">
                <div class="step-checkbox" style="border:none; background:transparent;">⭐</div>
                <div class="step-icon">⚔️</div>
                <div class="step-info">
                  <div class="step-label">文法ドリルに挑戦</div>
                  <div class="step-desc" style="margin-top:4px;">
                    <button class="btn btn-secondary btn-drill" style="padding: 4px 10px; font-size:12px; background:var(--secondary-light); color:#fff; border:none;" data-lid="${lesson.id}" data-pid="${part.id}">挑戦する</button>
                  </div>
                </div>
                <div class="step-xp">1~15 XP</div>
              </div>

              <!-- Step 2: Reading -->
              <div class="step-item ${rDone ? 'completed' : ''}" data-lesson="${lesson.id}" data-part="${part.id}" data-step="reading">
                <div class="step-checkbox">✓</div>
                <div class="step-icon">📖</div>
                <div class="step-info">
                  <div class="step-label">教科書本文の音読練習をする</div>
                  ${part.textbookUrl ? `
                    <div style="margin-top:8px; display:flex; flex-direction:column; gap:8px;">
                      <a href="${part.textbookUrl}" target="_blank" class="step-desc" style="color:var(--primary); text-decoration:none; display:inline-block; font-weight:bold;">🔗 (1) 本文音声を聞く</a>
                      <a href="#" class="step-desc btn-practice-repeat" data-lid="${lesson.id}" data-pid="${part.id}" style="color:var(--secondary); text-decoration:none; display:inline-block; font-weight:bold;">🗣️ (2) リピートで練習する</a>
                      <a href="#" class="step-desc btn-practice-shadow" data-lid="${lesson.id}" data-pid="${part.id}" style="color:var(--warning-dark); text-decoration:none; display:inline-block; font-weight:bold;">👥 (3) シャドウイング / オーバーラッピング する</a>
                    </div>
                  ` : '<div class="step-desc">音読練習をしよう</div>'}
                </div>
                <div class="step-xp">+10 XP</div>
              </div>

              <!-- Step 3: Practice -->
              <div class="step-item ${pDone ? 'completed' : ''}" data-lesson="${lesson.id}" data-part="${part.id}" data-step="practice">
                <div class="step-checkbox">✓</div>
                <div class="step-icon">🎤</div>
                <div class="step-info">
                  <div class="step-label">音読チャレンジ</div>
                  <div class="step-desc" style="margin-top:4px;">
                    <button class="btn btn-secondary btn-audio" style="padding: 4px 10px; font-size:12px;" data-lid="${lesson.id}" data-pid="${part.id}" data-ltitle="${lesson.title}" data-ptitle="${part.title}">録音する</button>
                  </div>
                </div>
                <div class="step-xp">+10 XP</div>
              </div>
            </div>

            <div class="part-progress">
              <div class="part-progress-bar" style="width: ${partProg.percent}%"></div>
            </div>
          </div>
        </div>
      `;
    });

    html += `</div>`;
    contentEl.innerHTML = html;

    // Step click events (grammar / reading / practice)
    document.querySelectorAll('.step-item').forEach(item => {
      item.addEventListener('click', (e) => {
        if (e.target.tagName === 'A' || e.target.tagName === 'BUTTON' || item.dataset.step === 'drill') return;
        _handleStepComplete(item);
      });
    });

    // Drill button events
    document.querySelectorAll('.btn-drill').forEach(btn => {
      btn.addEventListener('click', () => {
        Quiz.startQuiz(btn.dataset.lid, btn.dataset.pid);
      });
    });

    // Practice button events
    document.querySelectorAll('.btn-practice-repeat').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        App.showToast('リピート練習を開始します 🗣️');
        AudioRecorder.playPracticeRepeat(btn.dataset.lid, btn.dataset.pid);
      });
    });

    document.querySelectorAll('.btn-practice-shadow').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        App.showToast('シャドウイング / オーバーラッピングを開始します 👥');
        AudioRecorder.playPracticeShadow(btn.dataset.lid, btn.dataset.pid);
      });
    });

    // Audio button events
    document.querySelectorAll('.btn-audio').forEach(btn => {
      btn.addEventListener('click', () => {
        AudioRecorder.openModal(btn.dataset.lid, btn.dataset.pid, btn.dataset.ltitle, btn.dataset.ptitle);
      });
    });
  }

  function _handleStepComplete(itemEl) {
    if (itemEl.classList.contains('completed')) return;

    const lessonId = itemEl.dataset.lesson;
    const partId = itemEl.dataset.part;
    const step = itemEl.dataset.step;

    const result = Progress.completeStep(lessonId, partId, step);

    if (result.xpGained > 0) {
      itemEl.classList.add('completed', 'just-completed');

      let msg = `+${result.xpGained} XP!`;
      if (result.partComplete) msg = `ミッションクリア！ +${result.xpGained} XP!`;
      showToast(msg);

      refreshHeaderStats();

      if (result.leveledUp) {
        setTimeout(() => {
          FeedbackSystem.show('levelup', { rankName: `Lv. ${result.newLevel}` });
        }, 300);
      } else if (result.partComplete) {
        FeedbackSystem.show('correct', { points: result.xpGained });
      }

      setTimeout(() => {
        if (currentView === 'lesson') renderLesson(lessonId);
      }, 1000); // UIの再描画を少し遅らせる（アニメーションと被らないように）
    }
  }

  return { init, showToast, refreshHeaderStats };
})();

// Start the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});

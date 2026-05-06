/* ======================================================
   English Quest - components/feedback-system.js
   フィードバックアニメーションシステム
   ====================================================== */

const FeedbackSystem = (() => {
  let audioCtx = null;
  let activeOverlay = null;
  let activeTimeout = null;

  // Web Audio API 初期化 (ユーザー操作時に必要)
  function initAudio() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  // --- Sound Generation ---
  function playBeep(freq, duration, type = 'sine') {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

    gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  }

  function playCorrectSound() {
    initAudio();
    playBeep(880, 0.2, 'sine'); // A5
    setTimeout(() => playBeep(1760, 0.4, 'sine'), 100); // A6
  }

  function playLevelUpSound() {
    initAudio();
    // Fanfare: C E G C
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, i) => {
      setTimeout(() => playBeep(freq, 0.3, 'triangle'), i * 150);
    });
  }

  // --- Overlay Management ---
  function clearCurrentFeedback() {
    if (activeTimeout) {
      clearTimeout(activeTimeout);
      activeTimeout = null;
    }
    if (activeOverlay && activeOverlay.parentNode) {
      activeOverlay.parentNode.removeChild(activeOverlay);
    }
    activeOverlay = null;
    document.body.classList.remove('fb-shake', 'fb-gold-flash');
  }

  function createOverlay(html, className) {
    clearCurrentFeedback();
    const overlay = document.createElement('div');
    overlay.className = `fb-overlay ${className}`;
    overlay.innerHTML = html;
    document.body.appendChild(overlay);
    activeOverlay = overlay;
    return overlay;
  }

  // --- Feedback Actions ---

  // ① 正解時
  function showCorrect(points = 10) {
    playCorrectSound();
    
    const pointsHtml = points ? `<div class="fb-points-fly">+${points}pt</div>` : '';
    
    const html = `
      <div class="fb-correct-container">
        <div class="fb-correct-text">✓ Excellent！</div>
        ${pointsHtml}
        <div class="fb-star star-1">✨</div>
        <div class="fb-star star-2">✨</div>
        <div class="fb-star star-3">✨</div>
        <div class="fb-star star-4">✨</div>
      </div>
    `;
    const overlay = createOverlay(html, 'fb-overlay-correct');

    activeTimeout = setTimeout(() => {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      activeOverlay = null;
    }, 2000);
  }

  // ② 不正解時
  function showIncorrect(message) {
    document.body.classList.add('fb-shake');
    
    const text = message || '💡 もう一度挑戦しよう！';
    const html = `
      <div class="fb-incorrect-container">
        <div class="fb-incorrect-text">${text}</div>
      </div>
    `;
    const overlay = createOverlay(html, 'fb-overlay-incorrect');

    activeTimeout = setTimeout(() => {
      document.body.classList.remove('fb-shake');
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      activeOverlay = null;
    }, 2500);
  }

  // ③ レベルアップ時
  function showLevelUp(rankName = 'Explorer') {
    playLevelUpSound();
    document.body.classList.add('fb-gold-flash');

    const html = `
      <div class="fb-levelup-banner">
        <div class="fb-levelup-title">Level Up！🎖️</div>
        <div class="fb-levelup-rank">${rankName} になりました！</div>
      </div>
    `;
    const overlay = createOverlay(html, 'fb-overlay-levelup');

    activeTimeout = setTimeout(() => {
      document.body.classList.remove('fb-gold-flash');
      if (overlay.parentNode) {
        overlay.classList.add('fb-fade-out');
        setTimeout(() => {
          if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        }, 500);
      }
      activeOverlay = null;
    }, 3500);
  }

  // 汎用呼び出し口
  function show(type, options = {}) {
    initAudio(); // ユーザー操作の直後に呼ばれる前提
    if (type === 'correct') {
      showCorrect(options.points || 10);
    } else if (type === 'incorrect') {
      showIncorrect(options.message);
    } else if (type === 'levelup') {
      showLevelUp(options.rankName || 'Explorer');
    }
  }

  return { show };
})();

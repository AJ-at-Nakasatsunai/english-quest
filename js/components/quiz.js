/* ======================================================
   English Quest - components/quiz.js
   文法ドリル機能 (レベル選択 → 5問出題 → 全問正解でXP付与)
   ====================================================== */

const Quiz = (() => {
  let currentQuestions = [];
  let currentIndex = 0;
  let currentLessonId = '';
  let currentPartId = '';
  const LEVEL_XP = { 1: 1, 2: 3, 3: 6, 4: 9, 5: 15 };
  let selectedLevel = 1;
  let correctCount = 0;

  const GRAMMAR_EXPLANATIONS = {
    "lesson-0-part1": "【語順のポイント】「主語 ＋ 助動詞（will/can/must等） ＋ 動詞の原形」の順番になります。be going to の後も動詞の原形を置きましょう。",
    "lesson-0-part2": "【語順のポイント】「There is/are ＋ 人・モノ ＋ 場所」の順番で、「（場所）に（人・モノ）がいる・ある」という意味を作ります。",
    "lesson-1-part1": "【語順のポイント】「動詞(give/show/buy) ＋ 人 ＋ モノ」の順番に並べるだけで、「（人）に（モノ）を〜する」という意味が作れます。誰に・何を の順番が重要です。",
    "lesson-1-part2": "【語順のポイント】「I think (that) ＋ 主語 ＋ 動詞」の順番です。that の後ろにもう一つ「主語＋動詞」の文を続けるのがポイントです。",
    "lesson-1-part3": "【語順のポイント】「I am glad (that) ＋ 主語 ＋ 動詞」の順番です。感情（glad）の後に、その理由となる文を丸ごとくっつけます。",
    "lesson-2-part1": "【語順のポイント】「主語 ＋ 動詞 〜, when ＋ 主語 ＋ 動詞」の順番で、whenの後ろの文が「〜する時」という条件を表します。",
    "lesson-2-part2": "【語順のポイント】「主語 ＋ 動詞 〜, if/because ＋ 主語 ＋ 動詞」の順番です。接続詞の後ろには必ず「主語＋動詞」の文が続きます。",
    "lesson-2-part3": "【語順のポイント】「主語 ＋ be動詞の過去形(was/were) ＋ 動詞のing形」の順番で、「〜していた」という過去の進行状況を表します。",
    "lesson-3-part1": "【語順のポイント】「want/need/try ＋ to ＋ 動詞の原形」の順番で、「〜したい」「〜する必要がある」「〜しようとする」という意味になります。",
    "lesson-3-part2": "【語順のポイント】「主語 ＋ 動詞 〜 ＋ to ＋ 動詞の原形」の順番で、後ろの to 〜 が「〜するために」という目的を表します。"
  };

  // when/if/because 節が前後どちらでも正解にする比較関数
  function isConjunctionAnswer(val, ans) {
    if (val === ans) return true;
    // カンマを除去して語句だけで比較
    const normalize = s => s.toLowerCase().replace(/,/g, '').replace(/\s+/g, ' ').trim();
    // 接続詞で文を分割して前後入れ替えパターンも正解とする
    const conjRe = /^(when|if|because)\s+(.+?)\s*,\s*(.+)$/i;
    const checkSwap = (a, b) => {
      const ma = normalize(a).match(conjRe);
      if (ma) {
        // 接続詞節が前の場合: [conj clause], [main] → [main] [conj] [clause]
        const alt = normalize(ma[3]) + ' ' + ma[1] + ' ' + ma[2];
        return normalize(b) === alt || normalize(b) === normalize(a);
      }
      // 接続詞が後ろの場合: [main] [conj] [clause]
      const mbParts = normalize(a).match(/^(.+?)\s+(when|if|because)\s+(.+)$/i);
      if (mbParts) {
        const alt = mbParts[2] + ' ' + mbParts[3] + ', ' + mbParts[1];
        return normalize(b) === normalize(alt) || normalize(b) === normalize(a);
      }
      return false;
    };
    return checkSwap(val, ans) || checkSwap(ans, val);
  }

  function getExplanationHtml() {
    const exp = GRAMMAR_EXPLANATIONS[currentPartId] || "文の語順や単語の形に注意して復習しましょう。";
    return `<div style="width:100%; margin-top:12px; background: #f8f9fa; padding: 12px; border-radius: 8px; font-size: 14px; color: #333; border-left: 4px solid var(--primary); text-align:left; line-height:1.5;">
              <strong>💡 ポイント:</strong><br>${exp}
            </div>`;
  }

  // Elements
  const modal = document.getElementById('quiz-modal');
  const closeBtn = document.getElementById('quiz-close-btn');
  const progressBar = document.getElementById('quiz-progress-bar');
  const statusText = document.getElementById('quiz-status');
  const questionText = document.getElementById('quiz-question');
  const interactiveArea = document.getElementById('quiz-interactive-area');
  const feedbackEl = document.getElementById('quiz-feedback');
  const feedbackIcon = document.getElementById('quiz-feedback-icon');
  const feedbackText = document.getElementById('quiz-feedback-text');
  const nextBtn = document.getElementById('quiz-next-btn');

  function init() {
    closeBtn.addEventListener('click', closeModal);
    // nextBtn のイベントは各レンダー関数内で onclick として設定（二重発火防止）
  }

  function startQuiz(lessonId, partId) {
    const key = partId; // e.g. "lesson-1-part1"
    if (!window.QuizData || !window.QuizData[key]) {
      App.showToast('準備中です🙇‍♂️ (Key: ' + key + ')');
      return;
    }

    currentLessonId = lessonId;
    currentPartId = partId;

    modal.classList.remove('hidden');
    renderLevelSelection(key);
  }

  function renderLevelSelection(key) {
    progressBar.style.width = '0%';
    statusText.textContent = 'レベル選択';
    questionText.textContent = '挑戦するレベルを選んでください';

    interactiveArea.innerHTML = '';
    feedbackEl.className = 'quiz-feedback hidden';
    nextBtn.disabled = true;
    nextBtn.textContent = 'チェック';
    nextBtn.onclick = null;

    const wrapper = document.createElement('div');
    wrapper.style.display = 'flex';
    wrapper.style.flexDirection = 'column';
    wrapper.style.gap = '10px';

    const levels = [
      { level: 1, desc: '選択式（2択）' },
      { level: 2, desc: '選択式（4択）' },
      { level: 3, desc: '単語並び替え' },
      { level: 4, desc: '穴埋めタイピング' },
      { level: 5, desc: '和文英訳タイピング' }
    ];

    levels.forEach(l => {
      const btn = document.createElement('button');
      btn.className = 'quiz-choice-btn';
      btn.innerHTML = `<strong>Level ${l.level}</strong>: ${l.desc} <span style="float:right; color:var(--primary);">+${LEVEL_XP[l.level]} XP</span>`;
      btn.style.textAlign = 'left';
      btn.addEventListener('click', () => {
        startLevel(key, l.level);
      });
      wrapper.appendChild(btn);
    });

    interactiveArea.appendChild(wrapper);
  }

  function startLevel(key, level) {
    const allQ = window.QuizData[key].filter(q => q.level === level);
    if (allQ.length === 0) {
      App.showToast('このレベルの問題はまだありません。');
      return;
    }

    currentQuestions = [...allQ].sort(() => 0.5 - Math.random()).slice(0, 5);
    selectedLevel = level;
    currentIndex = 0;
    correctCount = 0;

    renderQuestion();
  }

  function closeModal() {
    modal.classList.add('hidden');
    currentQuestions = [];
  }

  function renderQuestion() {
    const q = currentQuestions[currentIndex];

    const progress = (currentIndex / currentQuestions.length) * 100;
    progressBar.style.width = `${progress}%`;
    statusText.textContent = `Question ${currentIndex + 1} / ${currentQuestions.length} (Level ${q.level})`;

    questionText.textContent = q.question;
    interactiveArea.innerHTML = '';
    feedbackEl.className = 'quiz-feedback hidden';
    nextBtn.disabled = true;
    nextBtn.textContent = 'チェック';
    nextBtn.onclick = null;

    if (q.type === 'choice') {
      renderChoice(q);
    } else if (q.type === 'scramble') {
      renderScramble(q);
    } else if (q.type === 'fill') {
      renderFill(q);
    } else if (q.type === 'translate') {
      renderTranslate(q);
    }
  }

  function renderChoice(q) {
    const wrapper = document.createElement('div');
    wrapper.className = 'quiz-choices';

    // Level 1 = 2択、Level 2以上 = 4択
    let choices = q.choices.map((text, idx) => ({ text, isCorrect: idx === q.answer }));

    if (q.level === 1) {
      const correctChoice = choices.find(c => c.isCorrect);
      const incorrectChoices = choices.filter(c => !c.isCorrect).sort(() => 0.5 - Math.random());
      choices = [correctChoice, incorrectChoices[0]];
    }

    choices.sort(() => 0.5 - Math.random());

    choices.forEach((c, idx) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-choice-btn';
      btn.innerHTML = `<span class="choice-num">${idx + 1}</span> ${q.en_prefix} <span style="font-weight:900; color:var(--primary); margin:0 4px; text-decoration:underline;">${c.text}</span> ${q.en_suffix}`;

      btn.addEventListener('click', () => {
        wrapper.querySelectorAll('.quiz-choice-btn').forEach(b => b.disabled = true);

        if (c.isCorrect) {
          btn.classList.add('correct');
          showFeedback(true);
        } else {
          btn.classList.add('incorrect');
          wrapper.querySelectorAll('.quiz-choice-btn').forEach(b => {
            if (b.innerText.includes(choices.find(x => x.isCorrect).text)) {
              b.classList.add('correct');
            }
          });
          const expDiv = document.createElement('div');
          expDiv.innerHTML = getExplanationHtml();
          wrapper.appendChild(expDiv);
          showFeedback(false);
        }
      });
      wrapper.appendChild(btn);
    });

    interactiveArea.appendChild(wrapper);
  }

  function renderScramble(q) {
    const wrapper = document.createElement('div');

    const dropzone = document.createElement('div');
    dropzone.className = 'quiz-scramble-dropzone';

    const wordBank = document.createElement('div');
    wordBank.className = 'quiz-scramble-words';

    const words = [...q.words].sort(() => 0.5 - Math.random());

    words.forEach(w => {
      const btn = document.createElement('div');
      btn.className = 'scramble-word';
      btn.textContent = w;

      btn.addEventListener('click', () => {
        if (btn.parentElement === wordBank) {
          dropzone.appendChild(btn);
        } else {
          wordBank.appendChild(btn);
        }
        checkScrambleStatus(dropzone, wordBank);
      });

      wordBank.appendChild(btn);
    });

    wrapper.appendChild(dropzone);
    wrapper.appendChild(wordBank);
    interactiveArea.appendChild(wrapper);

    nextBtn.textContent = 'チェック';
    nextBtn.onclick = () => {
      const currentAns = Array.from(dropzone.children).map(c => c.textContent).join(' ').trim();
      const isCorrect = isConjunctionAnswer(currentAns, q.answer);

      if (isCorrect) {
        showFeedback(true);
      } else {
        dropzone.style.borderColor = 'var(--danger)';
        dropzone.innerHTML = `
          <div style="color:var(--secondary); font-weight:bold; width:100%; margin-bottom:8px;">✅ 正しい形を確認しよう</div>
          <div style="width:100%; font-size:16px;">正解: <strong>${q.answer}</strong></div>
          ${getExplanationHtml()}
        `;
        showFeedback(false);
      }
    };
  }

  function checkScrambleStatus(dropzone, wordBank) {
    nextBtn.disabled = wordBank.children.length !== 0;
  }

  function renderFill(q) {
    const wrapper = document.createElement('div');
    wrapper.className = 'quiz-input-wrapper';

    wrapper.innerHTML = `
      <span>${q.en_prefix}</span>
      <input type="text" class="quiz-input" id="quiz-input-field" autocomplete="off" placeholder="単語を入力...">
      <span>${q.en_suffix}</span>
    `;

    interactiveArea.appendChild(wrapper);

    const input = document.getElementById('quiz-input-field');
    input.focus();

    input.addEventListener('input', () => {
      nextBtn.disabled = input.value.trim().length === 0;
    });

    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && !nextBtn.disabled) nextBtn.click();
    });

    nextBtn.textContent = 'チェック';
    nextBtn.onclick = () => {
      if (input.disabled) return;
      input.disabled = true;
      const val = input.value.trim().replace(/\s+/g, ' ');
      const ans = q.answer.trim().replace(/\s+/g, ' ');

      if (isConjunctionAnswer(val, ans)) {
        input.style.borderColor = 'var(--success)';
        input.style.backgroundColor = '#f0faf4';
        showFeedback(true);
      } else {
        input.style.borderColor = 'var(--danger)';
        input.style.backgroundColor = '#fdf2f2';
        wrapper.innerHTML += `
          <div style="width:100%; margin-top:12px; color:var(--secondary); font-weight:bold; margin-bottom:8px;">✅ 正しい形を確認しよう</div>
          <div style="width:100%; font-size:14px; margin-bottom:8px;">正解: <strong>${q.answer}</strong></div>
          ${getExplanationHtml()}
        `;
        showFeedback(false);
      }
    };
  }

  function renderTranslate(q) {
    const wrapper = document.createElement('div');
    wrapper.className = 'quiz-input-wrapper';

    wrapper.innerHTML = `
      <textarea class="quiz-textarea" id="quiz-textarea-field" placeholder="英語で入力してください..."></textarea>
    `;

    interactiveArea.appendChild(wrapper);

    const input = document.getElementById('quiz-textarea-field');
    input.focus();

    input.addEventListener('input', () => {
      nextBtn.disabled = input.value.trim().length === 0;
    });

    nextBtn.textContent = 'チェック';
    nextBtn.onclick = () => {
      if (input.disabled) return;
      input.disabled = true;
      const val = input.value.trim().replace(/\s+/g, ' ');
      const ans = q.answer.trim().replace(/\s+/g, ' ');

      if (isConjunctionAnswer(val, ans)) {
        input.style.borderColor = 'var(--success)';
        input.style.backgroundColor = '#f0faf4';
        showFeedback(true);
      } else {
        input.style.borderColor = 'var(--danger)';
        input.style.backgroundColor = '#fdf2f2';
        wrapper.innerHTML += `
          <div style="width:100%; margin-top:12px; color:var(--secondary); font-weight:bold; margin-bottom:8px;">✅ 正しい形を確認しよう</div>
          <div style="width:100%; font-size:14px; margin-bottom:8px;">正解: <strong>${q.answer}</strong></div>
          ${getExplanationHtml()}
        `;
        showFeedback(false);
      }
    };
  }

  function showFeedback(isCorrect) {
    feedbackEl.classList.remove('hidden', 'correct', 'incorrect');
    nextBtn.disabled = false;
    nextBtn.textContent = '次へ';
    nextBtn.onclick = handleNext;

    if (isCorrect) {
      correctCount++;
      feedbackEl.classList.add('correct');
      feedbackIcon.textContent = '⭕';
      feedbackText.textContent = '正解！';
      FeedbackSystem.show('correct', { points: 0 }); // ポイント表示なしでリッチなフィードバック
    } else {
      feedbackEl.classList.add('incorrect');
      feedbackIcon.textContent = '💪';
      feedbackText.textContent = 'ナイストライ！';
      FeedbackSystem.show('incorrect'); // シェイク＆ヒント
    }
  }

  function handleNext() {
    currentIndex++;
    if (currentIndex < currentQuestions.length) {
      renderQuestion();
    } else {
      finishQuiz();
    }
  }

  function finishQuiz() {
    progressBar.style.width = '100%';
    statusText.textContent = 'Completed!';

    const isAllCorrect = correctCount === currentQuestions.length;
    const gainedXp = isAllCorrect ? LEVEL_XP[selectedLevel] : 0;

    if (isAllCorrect) {
      questionText.textContent = '🎉 全問正解！クリア！ 🎉';
      interactiveArea.innerHTML = `
        <div style="text-align:center; padding: 20px;">
          <p style="font-size:24px; color:var(--success); margin-bottom:12px;">+${gainedXp} XP 獲得！</p>
          <p style="color:var(--text-muted)">すばらしい！よくがんばりました！</p>
        </div>
      `;
      // XPを付与してヘッダーを更新
      Progress.addXP(gainedXp);
      FeedbackSystem.show('correct', { points: gainedXp }); // 全問正解のリッチなフィードバック
    } else {
      questionText.textContent = '🏁 ドリル終了 🏁';
      interactiveArea.innerHTML = `
        <div style="text-align:center; padding: 20px;">
          <p style="font-size:18px; margin-bottom:12px;">${correctCount}問正解でした！</p>
          <p style="color:var(--danger)">全問正解で XP をゲットできます。</p>
          <p style="color:var(--text-muted); margin-top:8px;">「閉じる」を押して、もう一度挑戦しよう！</p>
        </div>
      `;
    }

    feedbackEl.classList.add('hidden');

    nextBtn.textContent = '閉じる';
    nextBtn.onclick = () => {
      closeModal();
      if (typeof App !== 'undefined') {
        App.refreshHeaderStats();
      }
    };
  }

  document.addEventListener('DOMContentLoaded', init);

  return { startQuiz };
})();

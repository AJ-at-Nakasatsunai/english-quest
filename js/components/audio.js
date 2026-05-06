/* ======================================================
   English Quest - components/audio.js
   音読録音 & AIスコアリング & Google Drive 提出
   ====================================================== */

const AudioRecorder = (() => {
  let mediaRecorder = null;
  let audioChunks = [];
  let stream = null;
  let timerInterval = null;
  let startTime = 0;
  let analyser = null;
  let animFrameId = null;
  let currentBlob = null;

  let currentLessonId = '';
  let currentPartId = '';
  let currentLessonTitle = '';
  let currentPartTitle = '';
  
  let currentReadingText = '';
  let textWords = [];
  let recognition = null;
  let finalScore = 0;
  
  let allSessionsTranscript = '';
  let currentSessionTranscript = '';

  function openModal(lid, pid, lessonTitle, partTitle) {
    currentLessonId = lid;
    currentPartId = pid;
    currentLessonTitle = lessonTitle;
    currentPartTitle = partTitle;
    const label = `${lessonTitle} - ${partTitle}`;
    document.getElementById('audio-part-label').textContent = label;
    document.getElementById('audio-modal').classList.remove('hidden');
    
    // Fetch text from DataStore
    const lesson = DataStore.getLessonById(lid);
    if (lesson) {
      const part = lesson.parts.find(p => p.id === pid);
      currentReadingText = (part && part.readingText) ? part.readingText : "No text available for this part.";
    } else {
      currentReadingText = "No text available.";
    }

    _renderReadingText();
    _resetUI();
  }

  function closeModal() {
    stopRecording();
    _stopVisualization();
    window.speechSynthesis.cancel();
    if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
    document.getElementById('audio-modal').classList.add('hidden');
  }

  function _renderReadingText() {
    const box = document.getElementById('reading-text-box');
    const area = document.getElementById('audio-reading-area');
    
    if (currentReadingText.includes("No text available")) {
      area.classList.add('hidden');
      return;
    }
    
    area.classList.remove('hidden');
    box.innerHTML = '';
    textWords = [];
    finalScore = 0;
    
    const rawWords = currentReadingText.split(/\s+/);
    rawWords.forEach((rw, idx) => {
      const span = document.createElement('span');
      span.id = `audio-word-${idx}`;
      span.textContent = rw + ' ';
      box.appendChild(span);
      
      const clean = rw.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
      textWords.push({
        id: `audio-word-${idx}`,
        word: rw,
        cleanWord: clean,
        matched: false
      });
    });
  }

  function playModelAudio() {
    if (!currentReadingText || currentReadingText.includes("No text")) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(currentReadingText);
    utterance.lang = 'en-US';
    utterance.rate = 0.7; // 中学生が聞き取れるゆっくりなスピード
    window.speechSynthesis.speak(utterance);
  }

  function playPracticeRepeat(lid, pid) {
    const lesson = DataStore.getLessonById(lid);
    if (!lesson) return;
    const part = lesson.parts.find(p => p.id === pid);
    if (!part || !part.readingText) return;
    
    window.speechSynthesis.cancel();
    const text = part.readingText;
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    
    let index = 0;
    
    function speakNext() {
      if (index >= sentences.length) return;
      
      const sentence = sentences[index].trim();
      const utterance = new SpeechSynthesisUtterance(sentence);
      utterance.lang = 'en-US';
      utterance.rate = 0.7; // ゆっくり
      
      // リピート用のポーズ時間（読み上げにかかる時間と同等＋少し余裕を持たせる）
      // 1文字あたり約70msと仮定
      const estimatedDuration = sentence.length * 70; 
      
      utterance.onend = () => {
        index++;
        if (index < sentences.length) {
          setTimeout(speakNext, estimatedDuration + 500);
        }
      };
      
      window.speechSynthesis.speak(utterance);
    }
    
    speakNext();
  }

  function playPracticeShadow(lid, pid) {
    const lesson = DataStore.getLessonById(lid);
    if (!lesson) return;
    const part = lesson.parts.find(p => p.id === pid);
    if (!part || !part.readingText) return;
    
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(part.readingText);
    utterance.lang = 'en-US';
    utterance.rate = 0.85; // ナチュラルスピード（少し抑えめ）
    window.speechSynthesis.speak(utterance);
  }

  function initRecognition() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) return null;
    
    const rec = new SpeechRec();
    rec.lang = 'en-US';
    rec.continuous = true;
    rec.interimResults = true;
    
    rec.onresult = (event) => {
      currentSessionTranscript = '';
      for (let i = 0; i < event.results.length; ++i) {
        currentSessionTranscript += event.results[i][0].transcript + ' ';
      }
      _matchWords(allSessionsTranscript + currentSessionTranscript);
    };

    rec.onend = () => {
      allSessionsTranscript += currentSessionTranscript + ' ';
      currentSessionTranscript = '';
      // 録音中（mediaRecorderが稼働中）であれば、認識が止まっても再開させる
      if (mediaRecorder && mediaRecorder.state === 'recording') {
        try { rec.start(); } catch(e) {}
      }
    };

    rec.onerror = (event) => {
      console.warn('Speech recognition error:', event.error);
      // 'no-speech'などは無視して続行
    };

    return rec;
  }

  function _matchWords(transcript) {
    const spokenWords = transcript.split(/\s+/).map(w => w.replace(/[^a-zA-Z0-9]/g, '').toLowerCase()).filter(w => w);
    
    let searchStart = 0;
    spokenWords.forEach(sw => {
      for (let i = searchStart; i < Math.min(searchStart + 5, textWords.length); i++) {
        if (textWords[i].cleanWord === sw) {
          if (!textWords[i].matched) {
            textWords[i].matched = true;
            const span = document.getElementById(textWords[i].id);
            if (span) {
              span.style.color = 'var(--success)';
              span.style.fontWeight = 'bold';
              span.style.textShadow = '0 0 5px rgba(16, 185, 129, 0.3)';
            }
          }
          searchStart = i + 1;
          break;
        }
      }
    });
  }

  async function startRecording() {
    try {
      window.speechSynthesis.cancel(); // Stop model audio if playing

      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const audioCtx = new window.AudioContext();
      const source = audioCtx.createMediaStreamSource(stream);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      mediaRecorder = new MediaRecorder(stream);
      audioChunks = [];
      mediaRecorder.ondataavailable = e => { if (e.data.size > 0) audioChunks.push(e.data); };
      mediaRecorder.onstop = _onRecordingComplete;

      mediaRecorder.start();
      startTime = Date.now();
      _startTimer();
      _startVisualization();

      allSessionsTranscript = '';
      currentSessionTranscript = '';

      // Reset text matches
      textWords.forEach(tw => {
        tw.matched = false;
        const span = document.getElementById(tw.id);
        if (span) {
          span.style.color = '';
          span.style.fontWeight = 'normal';
          span.style.textShadow = 'none';
        }
      });

      recognition = initRecognition();
      if (recognition) {
        recognition.start();
      }

      document.getElementById('record-btn').classList.add('recording', 'hidden');
      document.getElementById('stop-btn').classList.remove('hidden');
      document.getElementById('audio-playback').classList.add('hidden');
      document.getElementById('audio-upload-status').textContent = '';
      document.getElementById('audio-hint-text').classList.remove('hidden');
    } catch (err) {
      alert('マイクへのアクセスが許可されていません。\nブラウザの設定でマイクを許可してください。');
    }
  }

  function stopRecording() {
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop();
    }
    if (recognition) {
      try { recognition.stop(); } catch(e){}
    }
    _stopTimer();
    _stopVisualization();
    if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
  }

  function _onRecordingComplete() {
    currentBlob = new Blob(audioChunks, { type: 'audio/webm' });
    const url = URL.createObjectURL(currentBlob);
    const player = document.getElementById('audio-player');
    player.src = url;

    document.getElementById('audio-playback').classList.remove('hidden');
    document.getElementById('stop-btn').classList.add('hidden');
    document.getElementById('record-btn').classList.remove('recording', 'hidden');
    document.getElementById('audio-submit-btn').disabled = false;

    // AI Score calculation
    const totalValid = textWords.filter(w => w.cleanWord.length > 0).length;
    if (totalValid > 0) {
      const matchedCount = textWords.filter(w => w.matched).length;
      finalScore = Math.round((matchedCount / totalValid) * 100);
      
      const status = document.getElementById('audio-upload-status');
      status.innerHTML = `<div style="margin-bottom:8px; padding:12px; background:var(--bg-card); border-radius:8px; border:2px solid var(--primary); display:inline-block;">🌟 AI流暢さスコア: <strong style="font-size:24px; color:var(--primary);">${finalScore}点</strong></div>`;
      
      if (finalScore >= 80) {
        FeedbackSystem.show('correct', { points: finalScore });
      } else if (finalScore < 50) {
        FeedbackSystem.show('incorrect', { message: '💡 お手本を聞いてもう一度挑戦しよう！' });
      }
    }
  }

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  async function submitRecording() {
    if (!currentBlob) return;

    const submitBtn = document.getElementById('audio-submit-btn');
    const statusText = document.getElementById('audio-upload-status');
    const hintText = document.getElementById('audio-hint-text');

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner" style="width:16px;height:16px;border-width:2px;margin-right:8px;"></span> 送信中...';
    
    // Preserve AI score if it exists, otherwise clear
    const scoreHtml = finalScore > 0 ? statusText.innerHTML : '';
    statusText.innerHTML = `${scoreHtml}<div style="color:var(--text-muted); margin-top:8px;">🚀 Google Driveへ送信しています...</div>`;
    hintText.classList.add('hidden');

    const payload = await _createPayload();

    try {
      const apiUrl = DataStore.getApiUrl();
      if (!apiUrl || apiUrl === '') {
        throw new Error('提出先のURLが設定されていません。\n先生に確認してください。');
      }

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (result.success) {
        _handleSuccess(statusText, submitBtn, scoreHtml);
      } else {
        throw new Error(result.error || '不明なエラーが発生しました');
      }

    } catch (err) {
      console.warn("Direct upload failed, attempting offline queue.", err);
      // Fallback to OfflineQueue
      if (window.OfflineQueue) {
        await window.OfflineQueue.saveTask(payload);
        statusText.innerHTML = `${scoreHtml}<div style="color:var(--warning-dark); margin-top:8px;">⚠️ オフラインのため一時保存しました。通信回復時に自動送信されます。</div>`;
        submitBtn.innerHTML = '📤 一時保存完了';
        App.showToast('音声を一時保存しました');
        setTimeout(closeModal, 3000);
      } else {
        statusText.innerHTML = `${scoreHtml}<div style="color:var(--danger); margin-top:8px;">❌ 送信エラー: ${err.message}</div>`;
        submitBtn.innerHTML = '📤 先生に提出する';
        submitBtn.disabled = false;
        hintText.classList.remove('hidden');
      }
    }
  }

  async function _createPayload() {
    const base64Audio = await blobToBase64(currentBlob);
    const nickname = Progress.getNickname() || '名無し';
    const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const safeName = nickname.replace(/[^a-zA-Z0-9\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]/g, '');
    const filename = `EnglishQuest_${safeName}_${timestamp}.webm`;

    return {
      id: Date.now().toString(),
      audioData: base64Audio,
      mimeType: 'audio/webm',
      filename: filename,
      nickname: nickname,
      lessonId: currentLessonTitle,
      partId: currentPartTitle,
      score: finalScore
    };
  }

  function _handleSuccess(statusText, submitBtn, scoreHtml) {
    statusText.innerHTML = `${scoreHtml}<div style="color:var(--success-dark); margin-top:8px;">✅ 提出が完了しました！</div>`;
    submitBtn.innerHTML = '提出完了';
    App.showToast('+30 XP! 🎤 音声を提出しました');
    
    // Add XP
    Progress.addXP(30);
    if (typeof App !== 'undefined') {
      App.refreshHeaderStats();
    }
    
    setTimeout(closeModal, 2000);
  }

  function _startTimer() {
    const timerEl = document.getElementById('audio-timer');
    timerInterval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const min = String(Math.floor(elapsed / 60)).padStart(2, '0');
      const sec = String(elapsed % 60).padStart(2, '0');
      timerEl.textContent = `${min}:${sec}`;
    }, 200);
  }

  function _stopTimer() {
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
  }

  function _startVisualization() {
    const canvas = document.getElementById('audio-canvas');
    const ctx = canvas.getContext('2d');
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    function draw() {
      animFrameId = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength) * 2;
      let x = 0;
      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 255;
        const barHeight = v * canvas.height * 0.9;
        const hue = 20 + (v * 30);
        ctx.fillStyle = `hsla(${hue}, 100%, 60%, ${0.6 + v * 0.4})`;
        ctx.fillRect(x, canvas.height - barHeight, barWidth - 1, barHeight);
        x += barWidth;
      }
    }
    draw();
  }

  function _stopVisualization() {
    if (animFrameId) { cancelAnimationFrame(animFrameId); animFrameId = null; }
  }

  function _resetUI() {
    document.getElementById('audio-timer').textContent = '00:00';
    document.getElementById('audio-playback').classList.add('hidden');
    document.getElementById('record-btn').classList.remove('recording', 'hidden');
    document.getElementById('stop-btn').classList.add('hidden');

    document.getElementById('audio-submit-btn').innerHTML = '📤 先生に提出する';
    document.getElementById('audio-submit-btn').disabled = false;
    document.getElementById('audio-upload-status').innerHTML = '';
    document.getElementById('audio-hint-text').classList.remove('hidden');

    currentBlob = null;
    finalScore = 0;
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('record-btn').addEventListener('click', startRecording);
    document.getElementById('stop-btn').addEventListener('click', stopRecording);
    document.getElementById('audio-close-btn').addEventListener('click', closeModal);
    document.getElementById('audio-retry-btn').addEventListener('click', () => {
      _resetUI();
      startRecording();
    });
    document.getElementById('audio-submit-btn').addEventListener('click', submitRecording);
    
    const modelBtn = document.getElementById('audio-model-btn');
    if (modelBtn) {
      modelBtn.addEventListener('click', playModelAudio);
    }
  });

  return { openModal, closeModal, startRecording, stopRecording, playPracticeRepeat, playPracticeShadow };
})();

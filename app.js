// Core game controller: typing state, visual keyboard, dual-hand highlight, particle canvas & progression

(function () {
  const { FINGERS, KEY_TO_FINGER, KEYBOARD_ROWS, STAGES, PRAISES } = window.TYPING_DATA;
  const STORAGE_KEY = 'kids_typing_progress_v1';
  const REDUCED_MOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ===== Lightweight High-DPI Particle & Confetti Engine =====
  class ParticleFX {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.particles = [];
      this.running = false;
      this.resize();
      window.addEventListener('resize', () => this.resize());
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.canvas.width = Math.floor(this.w * dpr);
      this.canvas.height = Math.floor(this.h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    burstAt(x, y, color, count = 10) {
      if (REDUCED_MOTION) return;
      const palette = [color, '#F59E0B', '#10B981', '#6366F1', '#F46B7D'];
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.4;
        const speed = 2.4 + Math.random() * 4.2;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          gravity: 0.16,
          size: 4 + Math.random() * 4.5,
          color: palette[i % palette.length],
          alpha: 1,
          decay: 0.024 + Math.random() * 0.016,
          shape: i % 2 === 0 ? 'circle' : 'star',
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.18
        });
      }
      this._kick();
    }

    celebrateStage() {
      if (REDUCED_MOTION) return;
      const colors = ['#4F46E5', '#10B981', '#F59E0B', '#F46B7D', '#3B82F6', '#A855F7', '#14B8A6'];
      const origins = [
        { x: this.w * 0.25, y: this.h * 0.65 },
        { x: this.w * 0.50, y: this.h * 0.55 },
        { x: this.w * 0.75, y: this.h * 0.65 }
      ];
      origins.forEach((o, idx) => {
        setTimeout(() => {
          for (let i = 0; i < 36; i++) {
            const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.35;
            const speed = 5.5 + Math.random() * 7.5;
            this.particles.push({
              x: o.x,
              y: o.y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 2.5,
              gravity: 0.19,
              size: 6 + Math.random() * 6,
              color: colors[Math.floor(Math.random() * colors.length)],
              alpha: 1,
              decay: 0.009 + Math.random() * 0.007,
              shape: i % 3 === 0 ? 'star' : 'confetti',
              rot: Math.random() * Math.PI * 2,
              vrot: (Math.random() - 0.5) * 0.24
            });
          }
          this._kick();
        }, idx * 140);
      });
    }

    _kick() {
      if (this.running) return;
      this.running = true;
      const tick = () => {
        this.ctx.clearRect(0, 0, this.w, this.h);
        for (let i = this.particles.length - 1; i >= 0; i--) {
          const p = this.particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += p.gravity;
          p.vx *= 0.985;
          p.rot += p.vrot;
          p.alpha -= p.decay;

          if (p.alpha <= 0) {
            this.particles.splice(i, 1);
            continue;
          }

          this.ctx.save();
          this.ctx.globalAlpha = Math.max(0, p.alpha);
          this.ctx.translate(p.x, p.y);
          this.ctx.rotate(p.rot);
          this.ctx.fillStyle = p.color;

          if (p.shape === 'circle') {
            this.ctx.beginPath();
            this.ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
            this.ctx.fill();
          } else if (p.shape === 'confetti') {
            this.ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
          } else {
            this._drawStar(p.size * 0.75);
          }
          this.ctx.restore();
        }

        if (this.particles.length > 0) {
          requestAnimationFrame(tick);
        } else {
          this.ctx.clearRect(0, 0, this.w, this.h);
          this.running = false;
        }
      };
      requestAnimationFrame(tick);
    }

    _drawStar(r) {
      const ctx = this.ctx;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    }
  }

  // ===== Progress Persistence =====
  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : { stars: {}, lastStage: 1 };
    } catch (_) {
      return { stars: {}, lastStage: 1 };
    }
  }

  function saveProgress(progress) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (_) {}
  }

  // ===== Main Game State =====
  const progress = loadProgress();
  const state = {
    stageIndex: Math.min(Math.max((progress.lastStage || 1) - 1, 0), STAGES.length - 1),
    wordIndex: 0,
    charIndex: 0,
    correctHits: 0,
    totalHits: 0,
    streak: 0,
    wordTransitioning: false,
    modalOpen: false,
    modalOpenedAt: 0,
    postureOpen: false,
    stageMenuOpen: false,
    hasInteracted: false
  };

  // DOM References
  const el = {
    stageBtn: document.getElementById('stage-btn'),
    stageBadgeNum: document.getElementById('stage-badge-num'),
    stageBadgeName: document.getElementById('stage-badge-name'),
    stagePopover: document.getElementById('stage-popover'),
    stageGrid: document.getElementById('stage-grid'),
    postureBtn: document.getElementById('posture-btn'),
    postureDrawer: document.getElementById('posture-drawer'),
    postureCollapseBtn: document.getElementById('posture-collapse-btn'),
    soundBtn: document.getElementById('sound-btn'),
    iconSoundOn: document.getElementById('icon-sound-on'),
    iconSoundOff: document.getElementById('icon-sound-off'),
    progressTrack: document.getElementById('progress-track'),
    wordEmoji: document.getElementById('word-emoji'),
    wordZh: document.getElementById('word-zh'),
    speakWordBtn: document.getElementById('speak-word-btn'),
    wordLetters: document.getElementById('word-letters'),
    floatFeedback: document.getElementById('float-feedback'),
    keyboardRows: document.getElementById('keyboard-rows'),
    activeFingerPill: document.getElementById('active-finger-pill'),
    activeFingerLabel: document.getElementById('active-finger-label'),
    clearOverlay: document.getElementById('clear-overlay'),
    clearStars: document.querySelectorAll('.big-star'),
    clearTitle: document.getElementById('clear-title'),
    clearPraise: document.getElementById('clear-praise'),
    clearWordCount: document.getElementById('clear-word-count'),
    clearAcc: document.getElementById('clear-acc'),
    nextStageBtn: document.getElementById('next-stage-btn'),
    replayStageBtn: document.getElementById('replay-stage-btn'),
    lightbox: document.getElementById('lightbox'),
    lightboxImg: document.getElementById('lightbox-img')
  };

  const fx = new ParticleFX(document.getElementById('fx-canvas'));
  const keycapMap = new Map();
  let feedbackTimer = null;

  // ===== Build Visual Keyboard =====
  function buildKeyboard() {
    el.keyboardRows.innerHTML = '';
    keycapMap.clear();

    KEYBOARD_ROWS.forEach((rowKeys, rowIdx) => {
      const rowDiv = document.createElement('div');
      rowDiv.className = `kb-row row-${rowIdx + 1}`;
      rowKeys.forEach(ch => {
        const fingerId = KEY_TO_FINGER[ch];
        const finger = FINGERS[fingerId];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'keycap';
        btn.dataset.key = ch;
        btn.textContent = ch;
        btn.setAttribute('aria-label', `按键 ${ch.toUpperCase()}`);
        if (finger) {
          btn.style.setProperty('--finger-color', finger.color);
        }
        if (rowIdx === 1) btn.classList.add('is-home-row');
        if (ch === 'f' || ch === 'j') btn.classList.add('home-bump');

        btn.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          handleCharacterInput(ch);
        });
        keycapMap.set(ch, btn);
        rowDiv.appendChild(btn);
      });
      el.keyboardRows.appendChild(rowDiv);
    });

    // Spacebar row
    const spaceRow = document.createElement('div');
    spaceRow.className = 'kb-row row-4';
    const spaceBtn = document.createElement('button');
    spaceBtn.type = 'button';
    spaceBtn.className = 'keycap spacebar';
    spaceBtn.dataset.key = ' ';
    spaceBtn.textContent = '空格 Space';
    spaceBtn.style.setProperty('--finger-color', FINGERS['thumb'].color);
    spaceBtn.setAttribute('aria-label', '空格键');
    spaceBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      handleCharacterInput(' ');
    });
    keycapMap.set(' ', spaceBtn);
    spaceRow.appendChild(spaceBtn);
    el.keyboardRows.appendChild(spaceRow);
  }

  // ===== Build Stage Selector Grid =====
  function renderStageMenu() {
    el.stageGrid.innerHTML = '';
    STAGES.forEach((stage, idx) => {
      const earned = progress.stars[stage.id] || 0;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `stage-tile${idx === state.stageIndex ? ' current' : ''}`;
      btn.innerHTML = `
        <span class="stage-tile-left">
          <span class="stage-tile-num">${stage.id}</span>
          <span class="stage-tile-meta">
            <span class="stage-tile-name">${stage.name}</span>
            <span class="stage-tile-tag">${stage.tag}</span>
          </span>
        </span>
        <span class="stage-tile-stars" aria-label="已获 ${earned} 颗星">
          ${[1, 2, 3].map(n => `
            <svg class="mini-star${n <= earned ? ' earned' : ''}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2.5l2.92 5.92 6.53.95-4.72 4.6 1.11 6.5L12 17.4l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.5z"/>
            </svg>
          `).join('')}
        </span>
      `;
      btn.addEventListener('click', () => {
        window.soundEngine.playSoftClick();
        toggleStageMenu(false);
        startStage(idx);
      });
      el.stageGrid.appendChild(btn);
    });
  }

  // ===== Stage & Word Rendering =====
  function currentStage() {
    return STAGES[state.stageIndex];
  }

  function currentWordObj() {
    return currentStage().words[state.wordIndex];
  }

  function startStage(stageIdx) {
    state.stageIndex = stageIdx;
    state.wordIndex = 0;
    state.charIndex = 0;
    state.correctHits = 0;
    state.totalHits = 0;
    state.streak = 0;
    state.wordTransitioning = false;
    closeClearModal();

    progress.lastStage = currentStage().id;
    saveProgress(progress);

    const stage = currentStage();
    el.stageBadgeNum.textContent = stage.id;
    el.stageBadgeName.textContent = `第 ${stage.id} 关 · ${stage.name}`;

    renderStageMenu();
    renderProgressDots();
    renderWord();
  }

  function renderProgressDots() {
    const words = currentStage().words;
    el.progressTrack.innerHTML = '';
    words.forEach((_, idx) => {
      const dot = document.createElement('span');
      dot.className = 'progress-dot';
      if (idx < state.wordIndex) dot.classList.add('done');
      else if (idx === state.wordIndex) dot.classList.add('active');
      el.progressTrack.appendChild(dot);
    });
  }

  function renderWord() {
    const wordObj = currentWordObj();
    el.wordEmoji.textContent = wordObj.icon;
    el.wordZh.textContent = wordObj.zh;
    el.speakWordBtn.classList.toggle('hidden', !wordObj.speak);

    el.wordLetters.classList.remove('word-success');
    el.wordLetters.innerHTML = '';

    [...wordObj.text].forEach((ch, idx) => {
      const span = document.createElement('span');
      span.className = 'letter-slot';
      if (ch === ' ') {
        span.classList.add('is-space');
      } else {
        span.textContent = ch;
      }
      span.dataset.idx = idx;
      el.wordLetters.appendChild(span);
    });

    updateActiveTarget();

    // Gently pronounce English word once the child has interacted
    if (state.hasInteracted && wordObj.speak) {
      setTimeout(() => {
        if (!state.modalOpen && currentWordObj() === wordObj) {
          window.soundEngine.speakWord(wordObj.text);
        }
      }, 120);
    }
  }

  function updateActiveTarget() {
    const word = currentWordObj().text;
    const targetChar = word[state.charIndex];
    const fingerId = KEY_TO_FINGER[targetChar] || 'thumb';
    const finger = FINGERS[fingerId];

    // Update letter slots
    const slots = el.wordLetters.querySelectorAll('.letter-slot');
    slots.forEach((slot, idx) => {
      slot.classList.remove('active', 'typed', 'wrong');
      if (idx < state.charIndex) {
        slot.classList.add('typed');
      } else if (idx === state.charIndex) {
        slot.classList.add('active');
        slot.style.setProperty('--active-color', finger.color);
        slot.style.setProperty('--active-soft', finger.soft);
      }
    });

    // Update keyboard highlight
    keycapMap.forEach((btn, key) => {
      btn.classList.toggle('target', key === targetChar);
    });

    // Update live dual-hand SVG finger indicator
    document.querySelectorAll('.finger-shape').forEach(shape => {
      const matches = shape.dataset.finger === fingerId || (fingerId === 'thumb' && shape.dataset.finger === 'thumb');
      shape.classList.toggle('active', matches);
      if (matches) {
        shape.style.setProperty('--active-finger-color', finger.color);
      }
    });

    el.activeFingerPill.style.setProperty('--active-color', finger.color);
    el.activeFingerPill.style.setProperty('--active-soft', finger.soft);
    el.activeFingerLabel.textContent = finger.label;
  }

  function showFloatFeedback(text) {
    clearTimeout(feedbackTimer);
    el.floatFeedback.textContent = text;
    el.floatFeedback.classList.add('show');
    feedbackTimer = setTimeout(() => {
      el.floatFeedback.classList.remove('show');
    }, 950);
  }

  // ===== Typing Input Handler =====
  function handleCharacterInput(ch) {
    if (state.modalOpen || state.wordTransitioning) return;
    if (state.stageMenuOpen) toggleStageMenu(false);
    state.hasInteracted = true;

    const wordObj = currentWordObj();
    const expected = wordObj.text[state.charIndex];
    if (!expected) return;

    state.totalHits += 1;

    const pressedBtn = keycapMap.get(ch);
    if (pressedBtn) {
      pressedBtn.classList.add('pressed');
      setTimeout(() => pressedBtn.classList.remove('pressed'), 120);
    }

    if (ch === expected) {
      state.correctHits += 1;
      state.streak += 1;

      const finger = FINGERS[KEY_TO_FINGER[ch] || 'thumb'];
      const slot = el.wordLetters.children[state.charIndex];
      if (slot) {
        const rect = slot.getBoundingClientRect();
        fx.burstAt(rect.left + rect.width / 2, rect.top + rect.height / 2, finger.color, 9);
      }

      window.soundEngine.playKeyHit(state.charIndex);
      state.charIndex += 1;

      if (state.charIndex >= wordObj.text.length) {
        // Word completed!
        state.wordTransitioning = true;
        // Mark last letter typed visually
        const slots = el.wordLetters.querySelectorAll('.letter-slot');
        slots.forEach(s => { s.classList.remove('active'); s.classList.add('typed'); });
        el.wordLetters.classList.add('word-success');
        window.soundEngine.playWordComplete();

        const wordRect = el.wordLetters.getBoundingClientRect();
        fx.burstAt(wordRect.left + wordRect.width / 2, wordRect.top + wordRect.height / 2, '#F59E0B', 18);

        if (state.streak >= 10 && state.streak % 5 === 0) {
          showFloatFeedback(`连击 ×${state.streak}`);
        } else {
          const shortWins = ['真棒！', '好稳！', '漂亮！', '厉害！'];
          showFloatFeedback(shortWins[state.wordIndex % shortWins.length]);
        }

        // Pronounce completed word gently if applicable
        if (wordObj.speak) {
          setTimeout(() => window.soundEngine.speakWord(wordObj.text), 240);
        }

        setTimeout(() => {
          state.wordIndex += 1;
          state.charIndex = 0;
          state.wordTransitioning = false;

          if (state.wordIndex >= currentStage().words.length) {
            completeStage();
          } else {
            renderProgressDots();
            renderWord();
          }
        }, 580);
      } else {
        updateActiveTarget();
      }
    } else {
      // Gentle playful miss feedback
      state.streak = 0;
      window.soundEngine.playMiss();

      const activeSlot = el.wordLetters.children[state.charIndex];
      if (activeSlot) {
        activeSlot.classList.remove('wrong');
        void activeSlot.offsetWidth; // restart animation
        activeSlot.classList.add('wrong');
        setTimeout(() => activeSlot.classList.remove('wrong'), 340);
      }
      if (pressedBtn && ch !== expected) {
        pressedBtn.classList.add('wrong-flash');
        setTimeout(() => pressedBtn.classList.remove('wrong-flash'), 240);
      }
    }
  }

  // ===== Stage Completion & Encouragement =====
  function completeStage() {
    const stage = currentStage();
    // Mark all dots done
    el.progressTrack.querySelectorAll('.progress-dot').forEach(dot => {
      dot.classList.remove('active');
      dot.classList.add('done');
    });

    const acc = state.totalHits > 0 ? Math.round((state.correctHits / state.totalHits) * 100) : 100;
    const starsEarned = acc >= 92 ? 3 : acc >= 78 ? 2 : 1;

    progress.stars[stage.id] = Math.max(progress.stars[stage.id] || 0, starsEarned);
    saveProgress(progress);
    renderStageMenu();

    el.clearTitle.textContent = `第 ${stage.id} 关 · 闯关成功！`;
    el.clearPraise.textContent = PRAISES[state.stageIndex] || '太棒了，继续加油！';
    el.clearWordCount.textContent = `完成 ${stage.words.length} 个词`;
    el.clearAcc.textContent = `准确度 ${acc}%`;

    const hasNext = state.stageIndex < STAGES.length - 1;
    el.nextStageBtn.textContent = hasNext ? '下一关 →' : '从第 1 关再玩';

    // Reset star animation states
    el.clearStars.forEach(s => s.classList.remove('show', 'earned'));

    state.modalOpen = true;
    state.modalOpenedAt = Date.now();
    el.clearOverlay.classList.add('open');
    el.clearOverlay.setAttribute('aria-hidden', 'false');

    window.soundEngine.playStageClear();
    fx.celebrateStage();

    // Pop stars in sequentially
    el.clearStars.forEach((starEl, i) => {
      setTimeout(() => {
        starEl.classList.add('show');
        if (i < starsEarned) starEl.classList.add('earned');
      }, 180 + i * 170);
    });
  }

  function closeClearModal() {
    state.modalOpen = false;
    el.clearOverlay.classList.remove('open');
    el.clearOverlay.setAttribute('aria-hidden', 'true');
  }

  // ===== Collapsible Hand Posture Guide & UI Toggles =====
  function togglePosture(force) {
    state.postureOpen = typeof force === 'boolean' ? force : !state.postureOpen;
    el.postureDrawer.classList.toggle('expanded', state.postureOpen);
    el.postureBtn.classList.toggle('active', state.postureOpen);
    el.postureBtn.setAttribute('aria-expanded', String(state.postureOpen));
    el.postureDrawer.setAttribute('aria-hidden', String(!state.postureOpen));
  }

  function toggleStageMenu(force) {
    state.stageMenuOpen = typeof force === 'boolean' ? force : !state.stageMenuOpen;
    el.stagePopover.classList.toggle('open', state.stageMenuOpen);
    el.stageBtn.classList.toggle('active', state.stageMenuOpen);
    el.stageBtn.setAttribute('aria-expanded', String(state.stageMenuOpen));
  }

  // ===== Event Listeners =====
  el.postureBtn.addEventListener('click', () => {
    window.soundEngine.playSoftClick();
    toggleStageMenu(false);
    togglePosture();
  });

  el.postureCollapseBtn.addEventListener('click', () => {
    window.soundEngine.playSoftClick();
    togglePosture(false);
  });

  el.stageBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    window.soundEngine.playSoftClick();
    toggleStageMenu();
  });

  document.addEventListener('click', (e) => {
    if (state.stageMenuOpen && !el.stagePopover.contains(e.target) && !el.stageBtn.contains(e.target)) {
      toggleStageMenu(false);
    }
  });

  el.soundBtn.addEventListener('click', () => {
    const next = !window.soundEngine.enabled;
    window.soundEngine.setEnabled(next);
    el.soundBtn.classList.toggle('muted', !next);
    el.iconSoundOn.style.display = next ? 'block' : 'none';
    el.iconSoundOff.style.display = next ? 'none' : 'block';
    el.soundBtn.setAttribute('aria-label', next ? '关闭声音' : '开启声音');
    if (next) window.soundEngine.playSoftClick();
  });

  el.speakWordBtn.addEventListener('click', () => {
    state.hasInteracted = true;
    window.soundEngine.speakWord(currentWordObj().text);
  });

  el.nextStageBtn.addEventListener('click', () => {
    window.soundEngine.playSoftClick();
    const nextIdx = state.stageIndex < STAGES.length - 1 ? state.stageIndex + 1 : 0;
    startStage(nextIdx);
  });

  el.replayStageBtn.addEventListener('click', () => {
    window.soundEngine.playSoftClick();
    startStage(state.stageIndex);
  });

  // Image zoom lightbox for close-up inspection of hand posture pictures
  document.querySelectorAll('.posture-img-wrap img').forEach(img => {
    img.addEventListener('click', () => {
      el.lightboxImg.src = img.src;
      el.lightboxImg.alt = img.alt;
      el.lightbox.classList.add('open');
      el.lightbox.setAttribute('aria-hidden', 'false');
    });
  });

  el.lightbox.addEventListener('click', () => {
    el.lightbox.classList.remove('open');
    el.lightbox.setAttribute('aria-hidden', 'true');
    el.lightboxImg.removeAttribute('src');
  });

  // Physical Keyboard Listener (IME-safe via e.code!)
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === 'Escape') {
      if (el.lightbox.classList.contains('open')) {
        el.lightbox.classList.remove('open');
        el.lightbox.setAttribute('aria-hidden', 'true');
        el.lightboxImg.removeAttribute('src');
        return;
      }
      if (state.stageMenuOpen) toggleStageMenu(false);
      if (state.postureOpen) togglePosture(false);
      return;
    }

    if (state.modalOpen) {
      if ((e.key === 'Enter' || e.code === 'Space') && Date.now() - state.modalOpenedAt > 650) {
        e.preventDefault();
        el.nextStageBtn.click();
      }
      return;
    }

    // Resolve letter using e.code so typing works even if Chinese IME or CapsLock is on!
    let ch = null;
    if (e.code && e.code.startsWith('Key') && e.code.length === 4) {
      ch = e.code.slice(3).toLowerCase();
    } else if (e.code === 'Space') {
      ch = ' ';
    } else if (e.code === 'Semicolon') {
      ch = ';';
    } else if (e.code === 'Comma') {
      ch = ',';
    } else if (e.code === 'Period') {
      ch = '.';
    } else if (e.key && e.key.length === 1 && /^[a-zA-Z ;,.]$/.test(e.key)) {
      ch = e.key.toLowerCase();
    }

    if (ch !== null) {
      e.preventDefault();
      handleCharacterInput(ch);
    }
  });

  // ===== Initialize =====
  buildKeyboard();
  startStage(state.stageIndex);
})();

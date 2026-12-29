/* ==========================================================================
   SOME LETTERS ♡ — HAPPY BIRTHDAY, KHYATI (10 JANUARY)
   SCRIPT.JS — PART 1: AMBIENT PIANO AUDIO & 5-STAGE ENVELOPE CHOREOGRAPHY
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  /* ------------------------------------------------------------------------
     1. CONTINUOUS AMBIENT PIANO AUDIO CONTROLLER
     ------------------------------------------------------------------------ */
  const bgMusic = document.getElementById('bg-music');
  const musicToggleBtn = document.getElementById('music-toggle');
  const musicLabel = document.getElementById('music-label');

  let isMusicPlaying = false;
  let userPausedMusic = false;
  let volumeFadeInterval = null;

  function fadeVolumeTo(targetVolume, durationMs = 700) {
    if (!bgMusic) return;
    clearInterval(volumeFadeInterval);
    const startVolume = bgMusic.volume;
    const steps = 20;
    const stepTime = durationMs / steps;
    const delta = (targetVolume - startVolume) / steps;
    let currentStep = 0;

    volumeFadeInterval = setInterval(() => {
      currentStep += 1;
      const nextVol = Math.min(1, Math.max(0, startVolume + delta * currentStep));
      bgMusic.volume = nextVol;

      if (currentStep >= steps) {
        bgMusic.volume = targetVolume;
        clearInterval(volumeFadeInterval);
        if (targetVolume === 0 && userPausedMusic) {
          bgMusic.pause();
        }
      }
    }, stepTime);
  }

  function updateMusicUI(playing) {
    isMusicPlaying = playing;
    if (playing) {
      musicToggleBtn.classList.add('is-playing');
      musicLabel.textContent = 'Piano Playing';
    } else {
      musicToggleBtn.classList.remove('is-playing');
      musicLabel.textContent = 'Play Piano';
    }
  }

  async function tryStartMusic() {
    if (!bgMusic || userPausedMusic || isMusicPlaying) return;
    try {
      bgMusic.volume = 0.05;
      await bgMusic.play();
      updateMusicUI(true);
      fadeVolumeTo(0.45, 1100);
    } catch (_) {
      // Browser autoplay policy waiting for first user gesture
      updateMusicUI(false);
    }
  }

  // Attempt immediate autoplay on load
  tryStartMusic();

  // Seamless start on first interaction anywhere if autoplay was blocked
  const unlockAudioOnFirstGesture = () => {
    if (!isMusicPlaying && !userPausedMusic) {
      tryStartMusic();
    }
    window.removeEventListener('pointerdown', unlockAudioOnFirstGesture);
    window.removeEventListener('keydown', unlockAudioOnFirstGesture);
  };

  window.addEventListener('pointerdown', unlockAudioOnFirstGesture, { passive: true });
  window.addEventListener('keydown', unlockAudioOnFirstGesture);

  musicToggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!bgMusic) return;

    if (isMusicPlaying) {
      userPausedMusic = true;
      updateMusicUI(false);
      fadeVolumeTo(0, 450);
    } else {
      userPausedMusic = false;
      bgMusic.volume = 0.05;
      bgMusic.play().then(() => {
        updateMusicUI(true);
        fadeVolumeTo(0.45, 650);
      }).catch(() => {});
    }
  });

  /* ------------------------------------------------------------------------
     2. 5-STAGE PHYSICAL ENVELOPE & LETTER READING CHOREOGRAPHY
     ------------------------------------------------------------------------ */
  const envelopes = Array.from(document.querySelectorAll('.envelope-wrapper'));
  const focusBackdrop = document.getElementById('focus-backdrop');
  const envelopeActions = document.getElementById('envelope-actions');
  const btnOpenLetter = document.getElementById('btn-open-letter');
  const btnPutBackEarly = document.getElementById('btn-put-back-early');
  const tableHint = document.getElementById('table-hint');

  const readerOverlay = document.getElementById('letter-reader-overlay');
  const stationeryScroll = document.getElementById('stationery-scroll-container');
  const readerTag = document.getElementById('reader-tag');
  const readerHeading = document.getElementById('reader-heading');
  const btnPutBackLetter = document.getElementById('btn-put-back-letter');

  const letterMeta = {
    '1': { tag: 'Letter 01', title: 'When you are sad' },
    '2': { tag: 'Letter 02', title: "When you can't sleep" },
    '3': { tag: 'Letter 03', title: 'When you miss me' },
    '4': { tag: 'Letter 04', title: 'When you need a smile' }
  };

  let activeEnvelope = null;
  let isAnimating = false;
  let currentStage = 'idle'; // 'idle' | 'lifted' | 'opening' | 'reading' | 'returning'

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  // Stage 2: Pick up selected envelope from the table
  async function liftEnvelope(envelopeEl) {
    if (isAnimating || currentStage !== 'idle') return;
    isAnimating = true;
    currentStage = 'lifted';
    activeEnvelope = envelopeEl;

    if (tableHint) {
      tableHint.classList.add('is-hidden');
    }

    // Dim the other three envelopes while keeping them in their exact spots
    envelopes.forEach((env) => {
      if (env !== envelopeEl) {
        env.classList.add('is-dimmed');
      }
    });

    focusBackdrop.classList.add('is-active');
    envelopeEl.classList.add('is-lifted');

    // Wait for physical lift transition to finish before revealing action buttons
    await wait(680);

    envelopeActions.classList.add('is-visible');
    envelopeActions.setAttribute('aria-hidden', 'false');
    isAnimating = false;
  }

  // Stage 3 & Stage 4: Break seal, rotate flap, slide out letter, unfold stationery
  async function openSelectedLetter() {
    if (isAnimating || currentStage !== 'lifted' || !activeEnvelope) return;
    isAnimating = true;
    currentStage = 'opening';

    // Hide Stage 2 buttons smoothly
    envelopeActions.classList.remove('is-visible');
    envelopeActions.setAttribute('aria-hidden', 'true');

    // Step 1: Wax seal disappears & top flap rotates around its hinge
    activeEnvelope.classList.add('is-opening');
    await wait(580);

    // Step 2: Letter paper emerges smoothly from inside pocket
    activeEnvelope.classList.add('is-slide-out');
    await wait(720);

    // Step 3: Populate and unfold full reading stationery
    const letterId = activeEnvelope.dataset.letter;
    const meta = letterMeta[letterId] || letterMeta['1'];

    readerTag.textContent = meta.tag;
    readerHeading.textContent = meta.title;

    document.querySelectorAll('.letter-body-content').forEach((block) => {
      block.hidden = true;
    });

    const targetContent = document.getElementById(`letter-content-${letterId}`);
    if (targetContent) {
      targetContent.hidden = false;
    }

    if (stationeryScroll) {
      stationeryScroll.scrollTop = 0;
    }

    readerOverlay.classList.add('is-open');
    readerOverlay.setAttribute('aria-hidden', 'false');

    await wait(450);
    currentStage = 'reading';
    isAnimating = false;
  }

  // Stage 5: Fold letter back, slide inside envelope, close flap, restore seal & tabletop spot
  async function putBackEnvelope() {
    if (isAnimating || !activeEnvelope) return;
    if (currentStage !== 'lifted' && currentStage !== 'reading') return;

    const wasReading = currentStage === 'reading';
    isAnimating = true;
    currentStage = 'returning';

    envelopeActions.classList.remove('is-visible');
    envelopeActions.setAttribute('aria-hidden', 'true');

    if (wasReading) {
      // 1. Close unfolded stationery view
      readerOverlay.classList.remove('is-open');
      readerOverlay.setAttribute('aria-hidden', 'true');
      await wait(460);

      // 2. Slide letter insert back inside the envelope pocket
      activeEnvelope.classList.remove('is-slide-out');
      await wait(620);

      // 3. Close top flap & restore wax seal
      activeEnvelope.classList.remove('is-opening');
      await wait(560);
    }

    // 4. Lower envelope gently back to its exact original position on the table
    activeEnvelope.classList.remove('is-lifted');
    focusBackdrop.classList.remove('is-active');

    await wait(680);

    // 5. Restore all four envelopes to normal interactive state
    envelopes.forEach((env) => {
      env.classList.remove('is-dimmed');
    });

    activeEnvelope = null;
    currentStage = 'idle';
    isAnimating = false;
  }

  // Attach click & keyboard handlers to each of the 4 envelopes
  envelopes.forEach((envelope) => {
    envelope.addEventListener('click', () => {
      if (currentStage === 'idle') {
        liftEnvelope(envelope);
      }
    });

    envelope.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && currentStage === 'idle') {
        e.preventDefault();
        liftEnvelope(envelope);
      }
    });
  });

  btnOpenLetter.addEventListener('click', openSelectedLetter);
  btnPutBackEarly.addEventListener('click', putBackEnvelope);
  btnPutBackLetter.addEventListener('click', putBackEnvelope);

  // Allow Escape key to put back an open/lifted envelope safely
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && (currentStage === 'lifted' || currentStage === 'reading')) {
      putBackEnvelope();
    }
  });

  /* ------------------------------------------------------------------------
     3. GRACEFUL ASSET FALLBACK HANDLING
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.polaroid-frame img').forEach((img) => {
    img.addEventListener('error', () => {
      img.style.display = 'none';
      const caption = img.nextElementSibling;
      if (caption) {
        caption.textContent = `${caption.textContent} (Photo memory ♡)`;
      }
    });
  });
});
/* ==========================================================================
   SOME LETTERS ♡ — HAPPY BIRTHDAY, KHYATI (10 JANUARY)
   SCRIPT.JS — PART 2: LUMINOUS CURSOR & TOUCH MAGIC ("HAPPY BIRTHDAY KHYATI")
   ========================================================================== */

(() => {
  const canvas = document.getElementById('magic-cursor-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  let width = 0;
  let height = 0;
  let dpr = 1;

  // Resize canvas crisply for Retina / high-DPI mobile & desktop screens
  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Pointer & Smooth Spring-Delayed Signature Coordinates
  const pointer = {
    x: width * 0.5,
    y: height * 0.35,
    active: false,
    alpha: 0
  };

  const signaturePos = {
    x: width * 0.5,
    y: height * 0.35
  };

  const particles = [];
  const MAX_PARTICLES = 75; // Kept lean for silky 60fps on mobile devices

  const palette = [
    { fill: '#ffe7a8', glow: 'rgba(255, 214, 120, 0.9)' }, // Warm antique gold
    { fill: '#fff6dc', glow: 'rgba(255, 240, 195, 0.9)' }, // Soft champagne
    { fill: '#ffb8ca', glow: 'rgba(244, 148, 174, 0.85)' } // Muted rose pink
  ];

  function spawnParticle(x, y, burst = false) {
    if (particles.length >= MAX_PARTICLES) {
      particles.shift();
    }

    const color = palette[Math.floor(Math.random() * palette.length)];
    const roll = Math.random();
    let kind = 'spark'; // 'spark' | 'star' | 'heart'
    if (roll > 0.84) {
      kind = 'heart';
    } else if (roll > 0.56) {
      kind = 'star';
    }

    const speedScale = burst ? 1.8 : 1;
    particles.push({
      x: x + (Math.random() - 0.5) * 14,
      y: y + (Math.random() - 0.5) * 14,
      vx: (Math.random() - 0.5) * 1.15 * speedScale,
      vy: (-0.35 - Math.random() * 0.95) * speedScale,
      size: kind === 'heart' ? 4.5 + Math.random() * 3.5 : 2 + Math.random() * 3,
      life: 1,
      decay: 0.016 + Math.random() * 0.016,
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.06,
      color,
      kind
    });
  }

  function handlePointerMove(clientX, clientY) {
    const dx = clientX - pointer.x;
    const dy = clientY - pointer.y;
    const dist = Math.hypot(dx, dy);

    pointer.x = clientX;
    pointer.y = clientY;
    pointer.active = true;

    const count = Math.min(3, Math.max(1, Math.floor(dist / 12)));
    for (let i = 0; i < count; i++) {
      spawnParticle(clientX, clientY, false);
    }
  }

  // Mouse Support
  window.addEventListener(
    'mousemove',
    (e) => {
      handlePointerMove(e.clientX, e.clientY);
    },
    { passive: true }
  );

  window.addEventListener(
    'mousedown',
    (e) => {
      handlePointerMove(e.clientX, e.clientY);
      for (let i = 0; i < 8; i++) {
        spawnParticle(e.clientX, e.clientY, true);
      }
    },
    { passive: true }
  );

  document.addEventListener('mouseleave', () => {
    pointer.active = false;
  });

  // Mobile Touch Support (Non-blocking passive listeners)
  window.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches && e.touches[0]) {
        const t = e.touches[0];
        pointer.x = t.clientX;
        pointer.y = t.clientY;
        signaturePos.x = t.clientX;
        signaturePos.y = t.clientY - 26;
        pointer.active = true;
        for (let i = 0; i < 7; i++) {
          spawnParticle(t.clientX, t.clientY, true);
        }
      }
    },
    { passive: true }
  );

  window.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches && e.touches[0]) {
        const t = e.touches[0];
        handlePointerMove(t.clientX, t.clientY);
      }
    },
    { passive: true }
  );

  window.addEventListener(
    'touchend',
    () => {
      pointer.active = false;
    },
    { passive: true }
  );

  // Draw 4-Point Twinkling Star
  function drawStar(x, y, r, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2;
      ctx.lineTo(Math.cos(angle) * r * 1.9, Math.sin(angle) * r * 1.9);
      const midAngle = angle + Math.PI / 4;
      ctx.lineTo(Math.cos(midAngle) * r * 0.45, Math.sin(midAngle) * r * 0.45);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Draw Tiny Luminous Heart
  function drawHeart(x, y, size, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation * 0.35);
    const s = size * 0.55;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.4);
    ctx.bezierCurveTo(0, -s * 0.4, -s * 1.2, -s * 0.4, -s * 1.2, s * 0.35);
    ctx.bezierCurveTo(-s * 1.2, s * 1.05, 0, s * 1.55, 0, s * 1.95);
    ctx.bezierCurveTo(0, s * 1.55, s * 1.2, s * 1.05, s * 1.2, s * 0.35);
    ctx.bezierCurveTo(s * 1.2, -s * 0.4, 0, -s * 0.4, 0, s * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

    // Draw Luminous Handwritten Signature: "HAPPY BIRTHDAY KHYATI"
  function drawCursorSignature() {
    if (pointer.alpha <= 0.01) return;

    const label = 'HAPPY BIRTHDAY KHYATI';
    const fontSize = width <= 768 ? 17 : 21;
    const isMobile = width <= 768;

    ctx.save();
    ctx.globalAlpha = pointer.alpha;
    ctx.font = `700 ${fontSize}px "Caveat", cursive`;
    ctx.textAlign = isMobile ? 'center' : 'left';
    ctx.textBaseline = 'middle';

    // Measure exact width so "HAPPY" is never clipped on the left edge
    const textWidth = ctx.measureText(label).width;
    const pad = 18;

    const offsetY = isMobile ? -34 : -22;
    const offsetX = isMobile ? 0 : 16;

    signaturePos.x += (pointer.x + offsetX - signaturePos.x) * 0.16;
    signaturePos.y += (pointer.y + offsetY - signaturePos.y) * 0.16;

    const minX = isMobile ? textWidth / 2 + pad : pad;
    const maxX = isMobile ? width - textWidth / 2 - pad : width - textWidth - pad - 14;

    const clampedX = Math.min(Math.max(minX, maxX), Math.max(minX, signaturePos.x));
    const clampedY = Math.min(height - 24, Math.max(28, signaturePos.y));

    // 1. Dark warm espresso outline so text stays legible over bright cream paper & sunlit areas
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(26, 14, 7, 0.88)';
    ctx.strokeText(label, clampedX, clampedY);

    // 2. Golden-rose bloom halo
    ctx.shadowColor = 'rgba(255, 206, 118, 0.95)';
    ctx.shadowBlur = 14;

    // 3. Warm gold-to-blush gradient fill
    const startX = isMobile ? clampedX - textWidth / 2 : clampedX;
    const grad = ctx.createLinearGradient(startX, clampedY - 8, startX + textWidth, clampedY + 8);
    grad.addColorStop(0, '#fff4cf');
    grad.addColorStop(0.55, '#ffd98e');
    grad.addColorStop(1, '#ffc2d1');

    ctx.fillStyle = grad;
    ctx.fillText(label, clampedX, clampedY);

    // Tiny decorative sparkle next to signature
    ctx.fillStyle = '#fff5d6';
    drawStar(startX + textWidth + 9, clampedY - 4, 2.6, performance.now() * 0.002);

    ctx.restore();
  }


  // Main Animation Loop
  function animate() {
    ctx.clearRect(0, 0, width, height);

    // Smooth fade in/out for signature
    const targetAlpha = pointer.active ? 0.96 : 0;
    pointer.alpha += (targetAlpha - pointer.alpha) * 0.08;

    // Update & render particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.spin;
      p.life -= p.decay;

      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color.fill;
      ctx.shadowColor = p.color.glow;
      ctx.shadowBlur = 10;

      if (p.kind === 'heart') {
        drawHeart(p.x, p.y, p.size, p.rotation);
      } else if (p.kind === 'star') {
        drawStar(p.x, p.y, p.size, p.rotation);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    drawCursorSignature();
    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
})();

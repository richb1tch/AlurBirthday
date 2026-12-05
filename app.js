(() => {
  const boxStage = document.getElementById('box-stage');
  const lidAssembly = document.getElementById('lid-assembly');
  const openTrigger = document.getElementById('open-box-trigger');
  const rewrapBtn = document.getElementById('rewrap-btn');
  const soundToggle = document.getElementById('sound-toggle');
  const ambientFx = document.getElementById('ambient-fx');

  const expBackdrop = document.getElementById('experience-backdrop');
  const expCard = expBackdrop.querySelector('.experience-card');
  const expTitle = document.getElementById('exp-title');
  const expSubtitle = document.getElementById('exp-subtitle');
  const expIcon = document.getElementById('exp-gift-icon');
  const expBody = document.getElementById('exp-body');
  const expClose = document.getElementById('exp-close');

  let isOpened = false;
  let isAnimating = false;
  let soundEnabled = true;
  let activeGiftEl = null;
  let cleanupExperience = null;
  let audioCtx = null;

  function ensureAudio() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, dur = 0.12, type = 'square', gainVal = 0.06, delay = 0) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(gainVal, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function playSparkleChime() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      playTone(f, 0.14, 'triangle', 0.07, idx * 0.07);
    });
  }

  function burstParticles(count = 20, originX = window.innerWidth / 2, originY = window.innerHeight / 2) {
    const sprites = [
      'assets/elements/03-colourful-confetti.png',
      'assets/elements/04-sparkles-and-stars.png',
      'assets/elements/05-decorative-hearts.png',
    ];
    for (let i = 0; i < count; i++) {
      const img = document.createElement('img');
      img.src = sprites[i % sprites.length];
      img.className = 'fx-particle';
      const size = 26 + Math.floor(Math.random() * 24);
      const angle = Math.random() * Math.PI * 2;
      const dist = 80 + Math.random() * 240;
      img.style.width = `${size}px`;
      img.style.left = `${originX - size / 2}px`;
      img.style.top = `${originY - size / 2}px`;
      img.style.setProperty('--tx', `${Math.round(Math.cos(angle) * dist)}px`);
      img.style.setProperty('--ty', `${Math.round(Math.sin(angle) * dist - 40)}px`);
      img.style.setProperty('--trot', `${Math.round((Math.random() - 0.5) * 260)}deg`);
      img.style.setProperty('--dur', `${(0.9 + Math.random() * 0.8).toFixed(2)}s`);
      ambientFx.appendChild(img);
      setTimeout(() => img.remove(), 1800);
    }
  }

  // Opening Sequence:
  // 1) Ribbon & bow untie and fly off
  // 2) Lid lifts and moves COMPLETELY OUT OF THE SCREEN
  // 3) Lid assembly is hidden/gone completely, leaving ONLY the open box + shredded paper + 12 clickable gifts
  function openGiftBox() {
    if (isOpened || isAnimating) return;
    isAnimating = true;
    playTone(392, 0.1, 'triangle', 0.07, 0);
    playTone(523.25, 0.12, 'triangle', 0.07, 0.1);

    boxStage.classList.remove('is-closed');
    boxStage.classList.add('is-opening');
    lidAssembly.classList.add('untying');

    setTimeout(() => {
      playTone(440, 0.16, 'sine', 0.05, 0);
      lidAssembly.classList.add('lid-leaving');
    }, 550);

    setTimeout(() => {
      lidAssembly.classList.add('is-gone');
      boxStage.classList.remove('is-opening');
      boxStage.classList.add('is-open');
      rewrapBtn.classList.remove('hidden');
      isOpened = true;
      isAnimating = false;
      playSparkleChime();
      burstParticles(26);
    }, 1420);
  }

  function rewrapBox() {
    if (isAnimating) return;
    closeGiftExperience();
    isOpened = false;
    boxStage.classList.remove('is-open', 'is-opening');
    boxStage.classList.add('is-closed');
    lidAssembly.classList.remove('is-gone', 'untying', 'lid-leaving');
    rewrapBtn.classList.add('hidden');
    playTone(330, 0.1, 'triangle', 0.05);
  }

  openTrigger.addEventListener('click', openGiftBox);
  rewrapBtn.addEventListener('click', rewrapBox);
  soundToggle.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundToggle.textContent = soundEnabled ? 'Sound: On' : 'Sound: Off';
    soundToggle.setAttribute('aria-pressed', String(soundEnabled));
  });

  // Gift experiences registry
  const EXPERIENCES = {
    'cassette-tape': {
      title: "Alu's Birthday Mixtape",
      subtitle: 'Press play to spin the cozy 16-bit cassette!',
      icon: 'assets/gifts/01-cassette-tape.png',
      render(container) {
        const tracks = [
          {
            name: 'Track A: Happy Birthday (16-Bit)',
            notes: [
              [392,0.22],[392,0.22],[440,0.44],[392,0.44],[523.25,0.44],[493.88,0.85],
              [392,0.22],[392,0.22],[440,0.44],[392,0.44],[587.33,0.44],[523.25,0.85],
              [392,0.22],[392,0.22],[783.99,0.44],[659.25,0.44],[523.25,0.44],[493.88,0.44],[440,0.65],
              [698.46,0.22],[698.46,0.22],[659.25,0.44],[523.25,0.44],[587.33,0.44],[523.25,0.9],
            ],
          },
          {
            name: 'Track B: Starlight Lullaby',
            notes: [
              [523.25,0.3],[659.25,0.3],[783.99,0.3],[659.25,0.3],
              [587.33,0.3],[698.46,0.3],[659.25,0.5],[523.25,0.5],
              [440,0.3],[523.25,0.3],[659.25,0.3],[587.33,0.5],
              [523.25,0.8],
            ],
          },
        ];
        let trackIdx = 0;
        let playing = false;
        let timer = null;
        let step = 0;

        container.innerHTML = `
          <div class="panel-box cassette-deck">
            <img id="cassette-visual" class="cassette-spin" src="assets/gifts/01-cassette-tape.png" alt="Spinning red cassette tape" />
            <div id="track-label" style="font-weight:700;">${tracks[0].name}</div>
            <div class="exp-actions">
              <button id="cass-play" class="pixel-btn pixel-btn-primary" type="button">Play Mixtape</button>
              <button id="cass-next" class="pixel-btn" type="button">Switch Side</button>
            </div>
          </div>
        `;
        const vis = container.querySelector('#cassette-visual');
        const label = container.querySelector('#track-label');
        const playBtn = container.querySelector('#cass-play');
        const nextBtn = container.querySelector('#cass-next');

        function stop() {
          playing = false;
          clearTimeout(timer);
          vis.classList.remove('playing');
          playBtn.textContent = 'Play Mixtape';
        }
        function tick() {
          if (!playing) return;
          const seq = tracks[trackIdx].notes;
          const [freq, dur] = seq[step % seq.length];
          playTone(freq, dur * 0.88, 'triangle', 0.07);
          step++;
          timer = setTimeout(tick, dur * 1000);
        }
        playBtn.addEventListener('click', () => {
          if (playing) stop();
          else {
            playing = true;
            vis.classList.add('playing');
            playBtn.textContent = 'Pause';
            tick();
          }
        });
        nextBtn.addEventListener('click', () => {
          trackIdx = (trackIdx + 1) % tracks.length;
          step = 0;
          label.textContent = tracks[trackIdx].name;
          if (playing) { clearTimeout(timer); tick(); }
        });
        return stop;
      },
    },

    'photo-album': {
      title: 'Cozy Memory Photo Album',
      subtitle: 'Flip through the pages of our photo album. Click any photo to view full size.',
      icon: 'assets/gifts/02-photo-album.png',
      render(container) {
        const CAPTION_STORAGE_KEY = 'aluka-album-captions-v1';
        const SUPPORTED_IMAGE_RE = /\.(jpe?g|png|webp|gif|bmp|avif)$/i;

        function loadSavedCaptions() {
          try {
            const raw = localStorage.getItem(CAPTION_STORAGE_KEY);
            return raw ? JSON.parse(raw) : {};
          } catch (_) {
            return {};
          }
        }

        function saveCaption(filename, text) {
          try {
            const all = loadSavedCaptions();
            if (text) all[filename] = text;
            else delete all[filename];
            localStorage.setItem(CAPTION_STORAGE_KEY, JSON.stringify(all));
          } catch (_) {
            // Ignore storage quota / privacy mode errors cleanly
          }
        }

        function loadManifestImages() {
          const normalize = (manifest) => {
            if (!manifest || !Array.isArray(manifest.images)) return [];
            const folder = (manifest.folder || 'assets/ourpictures').replace(/\/+$/, '');
            return manifest.images
              .filter((name) => typeof name === 'string' && SUPPORTED_IMAGE_RE.test(name))
              .map((name) => ({
                filename: name,
                src: `${folder}/${encodeURIComponent(name)}`,
              }));
          };

          if (window.location.protocol === 'file:' && window.OUR_PICTURES_MANIFEST) {
            return Promise.resolve(normalize(window.OUR_PICTURES_MANIFEST));
          }

          return fetch('assets/ourpictures/manifest.json', { cache: 'no-store' })
            .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Manifest fetch failed'))))
            .then((data) => normalize(data))
            .catch(() => normalize(window.OUR_PICTURES_MANIFEST));
        }

        container.innerHTML = `
          <div class="album-shell">
            <div class="album-book-cover">
              <div class="album-spread-stage">
                <div id="album-spread" class="album-spread">
                  <div class="album-empty-page" style="grid-column: 1 / -1;">Loading photographs...</div>
                </div>
              </div>
            </div>
            <div class="album-controls">
              <button id="alb-prev" class="pixel-btn" type="button">Prev Page</button>
              <div id="album-dots" class="album-spread-dots" aria-label="Album pages"></div>
              <button id="alb-next" class="pixel-btn pixel-btn-primary" type="button">Next Page</button>
            </div>
          </div>
        `;

        const spreadEl = container.querySelector('#album-spread');
        const stageEl = container.querySelector('.album-spread-stage');
        const dotsEl = container.querySelector('#album-dots');
        const prevBtn = container.querySelector('#alb-prev');
        const nextBtn = container.querySelector('#alb-next');

        let photos = [];
        let spreadIdx = 0;
        let isFlipping = false;
        let flipTimer = null;
        let activeLightbox = null;
        let destroyed = false;

        function totalSpreads() {
          return Math.max(1, Math.ceil(photos.length / 2));
        }

        function closeLightbox() {
          if (activeLightbox) {
            activeLightbox.remove();
            activeLightbox = null;
          }
        }

        function openLightbox(photoIndex) {
          const item = photos[photoIndex];
          if (!item) return;
          closeLightbox();
          const captions = loadSavedCaptions();
          const cap = captions[item.filename] || '';

          const lb = document.createElement('div');
          lb.className = 'album-lightbox';
          lb.setAttribute('role', 'dialog');
          lb.setAttribute('aria-modal', 'true');
          lb.setAttribute('aria-label', `Photograph ${photoIndex + 1} of ${photos.length}`);

          const frame = document.createElement('div');
          frame.className = 'album-lightbox-frame';
          const img = document.createElement('img');
          img.src = item.src;
          img.alt = cap || `Album photograph ${photoIndex + 1}`;
          frame.appendChild(img);

          const capEl = document.createElement('div');
          capEl.className = 'album-lightbox-caption';
          capEl.textContent = cap ? `${photoIndex + 1} / ${photos.length} — ${cap}` : `${photoIndex + 1} / ${photos.length}`;

          const closeBtn = document.createElement('button');
          closeBtn.type = 'button';
          closeBtn.className = 'pixel-btn';
          closeBtn.textContent = 'Back to Album';
          closeBtn.addEventListener('click', closeLightbox);

          lb.appendChild(frame);
          lb.appendChild(capEl);
          lb.appendChild(closeBtn);
          lb.addEventListener('click', (e) => {
            if (e.target === lb) closeLightbox();
          });

          document.body.appendChild(lb);
          activeLightbox = lb;
        }

        function buildPageEl(photoIndex, side) {
          const page = document.createElement('div');
          page.className = `album-page album-page-${side}`;

          if (photoIndex >= photos.length) {
            const empty = document.createElement('div');
            empty.className = 'album-empty-page';
            empty.textContent = 'End of album';
            page.appendChild(empty);
            return page;
          }

          const item = photos[photoIndex];
          const captions = loadSavedCaptions();

          const mount = document.createElement('div');
          mount.className = 'album-photo-mount';
          mount.tabIndex = 0;
          mount.setAttribute('role', 'button');
          mount.setAttribute('aria-label', `View photograph ${photoIndex + 1} of ${photos.length} full size`);

          ['tl', 'tr', 'bl', 'br'].forEach((corner) => {
            const c = document.createElement('span');
            c.className = `photo-corner ${corner}`;
            mount.appendChild(c);
          });

          const img = document.createElement('img');
          img.className = 'album-photo';
          img.src = item.src;
          img.alt = captions[item.filename] || `Album photograph ${photoIndex + 1}`;
          img.loading = 'eager';
          img.draggable = false;
          mount.appendChild(img);

          mount.addEventListener('click', () => openLightbox(photoIndex));
          mount.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openLightbox(photoIndex);
            }
          });

          const meta = document.createElement('div');
          meta.className = 'album-page-meta';

          const input = document.createElement('input');
          input.type = 'text';
          input.className = 'album-caption-input';
          input.placeholder = 'Write a caption...';
          input.value = captions[item.filename] || '';
          input.maxLength = 120;
          input.setAttribute('aria-label', `Caption for photograph ${photoIndex + 1}`);
          input.addEventListener('input', () => {
            saveCaption(item.filename, input.value);
            img.alt = input.value || `Album photograph ${photoIndex + 1}`;
          });

          const num = document.createElement('div');
          num.className = 'album-page-num';
          num.textContent = `Photo ${photoIndex + 1} of ${photos.length}`;

          meta.appendChild(input);
          meta.appendChild(num);

          page.appendChild(mount);
          page.appendChild(meta);
          return page;
        }

        function renderDots() {
          dotsEl.innerHTML = '';
          const total = totalSpreads();
          for (let s = 0; s < total; s++) {
            const p1 = s * 2 + 1;
            const p2 = Math.min(photos.length, s * 2 + 2);
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `album-dot-btn${s === spreadIdx ? ' is-active' : ''}`;
            btn.textContent = p1 === p2 ? `${p1}` : `${p1}–${p2}`;
            btn.setAttribute('aria-label', `Go to photos ${btn.textContent}`);
            btn.addEventListener('click', () => {
              if (s !== spreadIdx) goToSpread(s, s > spreadIdx ? 'next' : 'prev');
            });
            dotsEl.appendChild(btn);
          }
        }

        function renderSpread() {
          spreadEl.innerHTML = '';
          if (photos.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'album-empty-page';
            empty.style.gridColumn = '1 / -1';
            empty.textContent = 'No supported photographs found in assets/ourpictures/.';
            spreadEl.appendChild(empty);
            prevBtn.disabled = true;
            nextBtn.disabled = true;
            return;
          }

          const leftIdx = spreadIdx * 2;
          const rightIdx = spreadIdx * 2 + 1;
          spreadEl.appendChild(buildPageEl(leftIdx, 'left'));
          spreadEl.appendChild(buildPageEl(rightIdx, 'right'));
          renderDots();

          const total = totalSpreads();
          prevBtn.disabled = spreadIdx <= 0;
          nextBtn.disabled = spreadIdx >= total - 1;
        }

        function goToSpread(targetIdx, direction) {
          const total = totalSpreads();
          if (targetIdx < 0 || targetIdx >= total || targetIdx === spreadIdx || isFlipping) return;

          isFlipping = true;
          const outgoingPage = spreadEl.querySelector(direction === 'next' ? '.album-page-right' : '.album-page-left');
          const leaf = document.createElement('div');
          leaf.className = `album-flip-leaf ${direction === 'next' ? 'flip-next' : 'flip-prev'}`;
          if (outgoingPage) {
            const clone = outgoingPage.cloneNode(true);
            leaf.appendChild(clone);
          }

          spreadIdx = targetIdx;
          renderSpread();
          stageEl.appendChild(leaf);

          playTone(direction === 'next' ? 523.25 : 440, 0.08, 'triangle', 0.05);
          playTone(direction === 'next' ? 622.25 : 392, 0.09, 'sine', 0.03, 0.08);

          clearTimeout(flipTimer);
          flipTimer = setTimeout(() => {
            leaf.remove();
            isFlipping = false;
          }, 520);
        }

        prevBtn.addEventListener('click', () => goToSpread(spreadIdx - 1, 'prev'));
        nextBtn.addEventListener('click', () => goToSpread(spreadIdx + 1, 'next'));

        function onKeyDown(e) {
          if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
          if (activeLightbox) {
            if (e.key === 'Escape') {
              e.stopPropagation();
              closeLightbox();
            }
            return;
          }
          if (e.key === 'ArrowLeft') goToSpread(spreadIdx - 1, 'prev');
          if (e.key === 'ArrowRight') goToSpread(spreadIdx + 1, 'next');
        }
        window.addEventListener('keydown', onKeyDown, true);

        loadManifestImages().then((loaded) => {
          if (destroyed) return;
          photos = loaded;
          spreadIdx = 0;
          renderSpread();
        });

        return () => {
          destroyed = true;
          clearTimeout(flipTimer);
          closeLightbox();
          window.removeEventListener('keydown', onKeyDown, true);
        };
      },
    },

    'heart-envelope': {
      title: 'A Sealed Birthday Letter',
      subtitle: 'Break the red heart wax seal to read inside.',
      icon: 'assets/gifts/03-heart-envelope.png',
      render(container) {
        container.innerHTML = `
          <div id="env-closed" class="panel-box" style="text-align:center;">
            <p style="margin-top:0;">This cream envelope is sealed with a warm red heart.</p>
            <button id="break-seal" class="pixel-btn pixel-btn-primary" type="button">Open Wax Seal</button>
          </div>
          <div id="env-open" class="letter-paper hidden">
            <p style="margin-top:0;"><strong>Dear Alu,</strong></p>
            <p>Happy Birthday! This whole gift box was packed with tiny keepsakes, warm memories, and cozy surprises just to make you smile today.</p>
            <p>May this new year bring you gentle mornings, sweet adventures, music worth replaying, and every kind of happiness.</p>
            <p style="margin-bottom:0;"><strong>With lots of love &amp; birthday wishes!</strong></p>
          </div>
        `;
        container.querySelector('#break-seal').addEventListener('click', () => {
          playSparkleChime();
          container.querySelector('#env-closed').classList.add('hidden');
          container.querySelector('#env-open').classList.remove('hidden');
          burstParticles(16);
        });
      },
    },

    'notes-jar': {
      title: 'Jar of Little Notes',
      subtitle: 'Pull out a colourful folded note for a warm wish.',
      icon: 'assets/gifts/04-notes-jar.png',
      render(container) {
        const notes = [
          'May every day ahead feel as cozy as your favourite song on repeat.',
          'You deserve endless reasons to smile—today and all year long!',
          'Reminder: you make the world warmer just by being in it.',
          'Here is to slow mornings, sweet treats, and bright new memories.',
          'May your wishes glow brighter than birthday candles!',
          'Sending you a pocketful of stars, laughter, and calm.',
        ];
        let count = 0;
        container.innerHTML = `
          <div class="panel-box" style="display:flex; flex-direction:column; gap:12px; align-items:center;">
            <div id="note-display" class="note-slip" style="width:100%;">Click below to unfold a note from the jar!</div>
            <div class="exp-actions">
              <button id="pull-note" class="pixel-btn pixel-btn-primary" type="button">Pull a Note</button>
              <span id="note-counter" style="font-size:12px; font-weight:700;">Notes opened: 0</span>
            </div>
          </div>
        `;
        const disp = container.querySelector('#note-display');
        const ctr = container.querySelector('#note-counter');
        const colors = ['#fce078', '#f8b8c8', '#c8e6b8', '#b8e0f4', '#f8ecc8'];
        container.querySelector('#pull-note').addEventListener('click', () => {
          const msg = notes[count % notes.length];
          disp.style.background = colors[count % colors.length];
          disp.textContent = msg;
          count++;
          ctr.textContent = `Notes opened: ${count}`;
          playTone(587.33, 0.1, 'triangle', 0.06);
        });
      },
    },

    'retro-tv': {
      title: 'Mini Retro Television',
      subtitle: 'Tuned to a special video just for Alu.',
      icon: 'assets/gifts/05-retro-tv.png',
      render(container) {
        const VIDEO_SRC = 'assets/OurVideos/OurVideo.mp4';
        let destroyed = false;
        let staticRaf = null;
        let startupTimer = null;

        container.innerHTML = `
          <div class="tv-shell">
            <div class="tv-cabinet" id="tv-cabinet">
              <div class="tv-top-bar">
                <span class="tv-antennas"><span class="tv-power-led"></span> CH 01</span>
                <span class="tv-antennas">OUR VIDEO</span>
              </div>
              <div class="tv-bezel">
                <div class="tv-crt-screen" id="tv-crt-screen">
                  <video
                    id="tv-video"
                    class="tv-video"
                    playsinline
                    webkit-playsinline
                    preload="auto"
                  ></video>
                  <div class="tv-crt-scanlines" aria-hidden="true"></div>
                  <canvas id="tv-startup-cv" class="tv-startup-canvas" width="160" height="100"></canvas>
                  <div id="tv-loading" class="tv-loading-badge hidden">Loading video...</div>
                  <div id="tv-autoplay-overlay" class="tv-autoplay-overlay hidden">
                    <button id="tv-play-big" class="tv-play-big" type="button">Play our video &#9825;</button>
                  </div>
                </div>
              </div>
              <div class="tv-controls-bar">
                <div class="tv-controls-group">
                  <button id="tv-play-toggle" class="pixel-btn pixel-btn-primary" type="button">Play</button>
                  <div class="tv-vol-wrap">
                    <button id="tv-mute-btn" class="pixel-btn" type="button" aria-label="Toggle mute">Vol</button>
                    <input id="tv-vol-slider" class="tv-vol-slider" type="range" min="0" max="1" step="0.05" value="1" aria-label="Video volume" />
                  </div>
                </div>
                <button id="tv-fs-btn" class="pixel-btn" type="button">Fullscreen</button>
              </div>
            </div>
          </div>
        `;

        const cabinet = container.querySelector('#tv-cabinet');
        const screen = container.querySelector('#tv-crt-screen');
        const video = container.querySelector('#tv-video');
        const staticCv = container.querySelector('#tv-startup-cv');
        const staticCtx = staticCv.getContext('2d');
        const loadingBadge = container.querySelector('#tv-loading');
        const autoplayOverlay = container.querySelector('#tv-autoplay-overlay');
        const playBigBtn = container.querySelector('#tv-play-big');
        const playToggleBtn = container.querySelector('#tv-play-toggle');
        const muteBtn = container.querySelector('#tv-mute-btn');
        const volSlider = container.querySelector('#tv-vol-slider');
        const fsBtn = container.querySelector('#tv-fs-btn');

        // Brief retro CRT startup static snow animation
        let staticFrame = 0;
        function drawStatic() {
          if (destroyed) return;
          staticFrame++;
          const w = staticCv.width;
          const h = staticCv.height;
          staticCtx.fillStyle = '#140a16';
          staticCtx.fillRect(0, 0, w, h);

          if (staticFrame <= 4) {
            // CRT warm-up horizontal beam flash
            const beamH = Math.max(2, staticFrame * 4);
            staticCtx.fillStyle = '#f8ecc8';
            staticCtx.fillRect(0, Math.floor((h - beamH) / 2), w, beamH);
          } else {
            const shades = ['#2a1a2e', '#785a68', '#c8a878', '#f8ecc8', '#fce078'];
            for (let y = 0; y < h; y += 4) {
              for (let x = 0; x < w; x += 6) {
                staticCtx.fillStyle = shades[Math.floor(Math.random() * shades.length)];
                staticCtx.fillRect(x, y, 5, 3);
              }
            }
          }
          staticRaf = requestAnimationFrame(drawStatic);
        }
        drawStatic();

        function syncControls() {
          playToggleBtn.textContent = video.paused ? 'Play' : 'Pause';
          muteBtn.textContent = video.muted || video.volume === 0 ? 'Muted' : 'Vol';
          if (!video.muted) volSlider.value = String(video.volume);
        }

        function showAutoplayPrompt() {
          if (destroyed) return;
          autoplayOverlay.classList.remove('hidden');
          loadingBadge.classList.add('hidden');
          syncControls();
        }

        function startPlaybackWithSound() {
          if (destroyed) return;
          video.muted = false;
          if (video.volume === 0) video.volume = 1;
          autoplayOverlay.classList.add('hidden');
          const p = video.play();
          if (p && typeof p.then === 'function') {
            p.then(() => {
              syncControls();
            }).catch(() => {
              showAutoplayPrompt();
            });
          } else {
            syncControls();
          }
        }

        // Load video ONLY when TV is opened
        video.src = VIDEO_SRC;
        video.load();

        video.addEventListener('play', syncControls);
        video.addEventListener('pause', syncControls);
        video.addEventListener('ended', syncControls);
        video.addEventListener('volumechange', syncControls);
        video.addEventListener('waiting', () => {
          if (!destroyed && !video.paused) loadingBadge.classList.remove('hidden');
        });
        video.addEventListener('playing', () => {
          loadingBadge.classList.add('hidden');
          autoplayOverlay.classList.add('hidden');
          syncControls();
        });
        video.addEventListener('canplay', () => {
          loadingBadge.classList.add('hidden');
        });
        video.addEventListener('error', () => {
          loadingBadge.textContent = 'Could not load video';
          loadingBadge.classList.remove('hidden');
        });

        // Finish brief CRT startup animation (~700ms) then start video playback
        startupTimer = setTimeout(() => {
          if (destroyed) return;
          cancelAnimationFrame(staticRaf);
          staticCv.classList.add('is-fading');
          setTimeout(() => {
            if (!destroyed) staticCv.classList.add('hidden');
          }, 360);
          startPlaybackWithSound();
        }, 700);

        playBigBtn.addEventListener('click', startPlaybackWithSound);

        playToggleBtn.addEventListener('click', () => {
          if (video.paused) {
            startPlaybackWithSound();
          } else {
            video.pause();
          }
        });

        muteBtn.addEventListener('click', () => {
          if (video.muted || video.volume === 0) {
            video.muted = false;
            if (video.volume === 0) video.volume = 0.8;
          } else {
            video.muted = true;
          }
          syncControls();
        });

        volSlider.addEventListener('input', () => {
          const val = Number(volSlider.value);
          video.volume = val;
          video.muted = val === 0;
          syncControls();
        });

        fsBtn.addEventListener('click', () => {
          if (document.fullscreenElement) {
            document.exitFullscreen().catch(() => {});
          } else if (video.requestFullscreen) {
            video.requestFullscreen().catch(() => {
              if (screen.requestFullscreen) screen.requestFullscreen().catch(() => {});
            });
          } else if (typeof video.webkitEnterFullscreen === 'function') {
            // iOS Safari native video fullscreen
            video.webkitEnterFullscreen();
          } else if (cabinet.requestFullscreen) {
            cabinet.requestFullscreen().catch(() => {});
          }
        });

        syncControls();

        return () => {
          destroyed = true;
          clearTimeout(startupTimer);
          cancelAnimationFrame(staticRaf);
          video.pause();
          video.removeAttribute('src');
          video.load();
        };
      },
    },

    'birthday-cake': {
      title: 'Birthday Cake & Candles',
      subtitle: 'Make a birthday wish and blow out the candles!',
      icon: 'assets/gifts/06-birthday-cake.png',
      render(container) {
        let blown = false;
        container.innerHTML = `
          <div class="panel-box cake-stage">
            <div class="cake-preview-wrap">
              <img src="assets/gifts/06-birthday-cake.png" alt="Birthday cake" />
              <div id="cake-status" class="candle-smoke"></div>
            </div>
            <p id="cake-msg" style="margin:0; font-weight:700; text-align:center;">Four candles are glowing warmly on your cake!</p>
            <button id="blow-btn" class="pixel-btn pixel-btn-primary" type="button">Make a Wish &amp; Blow Out</button>
          </div>
        `;
        const btn = container.querySelector('#blow-btn');
        const msg = container.querySelector('#cake-msg');
        btn.addEventListener('click', () => {
          blown = !blown;
          if (blown) {
            msg.textContent = 'Wish made! Happy Birthday, Alu!';
            btn.textContent = 'Relight Candles';
            playSparkleChime();
            burstParticles(28);
          } else {
            msg.textContent = 'Candles relit for another wish!';
            btn.textContent = 'Make a Wish & Blow Out';
            playTone(523.25, 0.1, 'triangle', 0.05);
          }
        });
      },
    },

    'game-cartridge': {
      title: '16-Bit Starlight Catch',
      subtitle: 'Use Left/Right keys or buttons to catch falling stars!',
      icon: 'assets/gifts/07-game-cartridge.png',
      render(container) {
        let px = 140;
        let score = 0;
        let stars = [{ x: 80, y: 0, s: 1.7 }, { x: 220, y: -50, s: 2.0 }];
        let keys = { l: false, r: false };
        let raf = null;

        container.innerHTML = `
          <div class="panel-box" style="display:flex; flex-direction:column; align-items:center; gap:8px;">
            <div id="game-score" style="font-weight:700;">Stars Caught: 0</div>
            <canvas id="game-cv" class="pixel-canvas" width="300" height="160"></canvas>
            <div class="exp-actions">
              <button id="g-left" class="pixel-btn" type="button">Move Left</button>
              <button id="g-right" class="pixel-btn" type="button">Move Right</button>
            </div>
          </div>
        `;
        const cv = container.querySelector('#game-cv');
        const ctx = cv.getContext('2d');
        const scoreEl = container.querySelector('#game-score');

        function onKeyDown(e) {
          if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.l = true;
          if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.r = true;
        }
        function onKeyUp(e) {
          if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.l = false;
          if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.r = false;
        }
        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('keyup', onKeyUp);

        const leftBtn = container.querySelector('#g-left');
        const rightBtn = container.querySelector('#g-right');
        function bindHold(btn, dir) {
          const start = (e) => { e.preventDefault(); keys[dir] = true; };
          const stop = () => { keys[dir] = false; };
          btn.addEventListener('pointerdown', start);
          btn.addEventListener('pointerup', stop);
          btn.addEventListener('pointercancel', stop);
          btn.addEventListener('pointerleave', stop);
        }
        bindHold(leftBtn, 'l');
        bindHold(rightBtn, 'r');

        // Direct finger/mouse slide inside game canvas
        let draggingGame = false;
        function moveFromPointer(e) {
          const rect = cv.getBoundingClientRect();
          if (!rect.width) return;
          const relX = ((e.clientX - rect.left) / rect.width) * cv.width;
          px = Math.max(8, Math.min(264, relX - 14));
        }
        cv.addEventListener('pointerdown', (e) => {
          draggingGame = true;
          cv.setPointerCapture?.(e.pointerId);
          moveFromPointer(e);
        });
        cv.addEventListener('pointermove', (e) => {
          if (draggingGame) moveFromPointer(e);
        });
        cv.addEventListener('pointerup', () => { draggingGame = false; });
        cv.addEventListener('pointercancel', () => { draggingGame = false; });

        function loop() {
          if (keys.l) px = Math.max(8, px - 3.5);
          if (keys.r) px = Math.min(264, px + 3.5);

          ctx.fillStyle = '#1b1430'; ctx.fillRect(0, 0, 300, 160);
          // Cozy penguin catcher
          ctx.fillStyle = '#5c9ec8'; ctx.fillRect(px, 132, 28, 20);
          ctx.fillStyle = '#f8ecc8'; ctx.fillRect(px + 6, 136, 16, 12);
          ctx.fillStyle = '#f0b438'; ctx.fillRect(px + 11, 138, 6, 4);

          stars.forEach((st) => {
            st.y += st.s;
            ctx.fillStyle = '#fce078';
            ctx.fillRect(st.x - 4, st.y - 4, 8, 8);
            ctx.fillStyle = '#e85448';
            ctx.fillRect(st.x - 2, st.y - 2, 4, 4);
            if (st.y >= 130 && st.y <= 152 && st.x >= px - 6 && st.x <= px + 34) {
              score++;
              scoreEl.textContent = `Stars Caught: ${score}`;
              playTone(659.25 + (score % 5) * 60, 0.08, 'triangle', 0.05);
              st.y = -12;
              st.x = 16 + Math.random() * 268;
            } else if (st.y > 165) {
              st.y = -12;
              st.x = 16 + Math.random() * 268;
            }
          });
          raf = requestAnimationFrame(loop);
        }
        loop();
        return () => {
          cancelAnimationFrame(raf);
          window.removeEventListener('keydown', onKeyDown);
          window.removeEventListener('keyup', onKeyUp);
        };
      },
    },

    'plush-penguins': {
      title: 'Pip & Berry Plush Penguins',
      subtitle: 'Give the blue and pink plushies a cozy squeeze!',
      icon: 'assets/gifts/08-plush-penguins.png',
      render(container) {
        const lines = {
          blue: ['"Happy Birthday, Alu!" — Pip', '"You are our favourite human!" — Pip', '*cozy blue penguin squeak!*'],
          pink: ['"Sending warm penguin hugs!" — Berry', '"Yay, cake time!!" — Berry', '*happy pink flipper flap!*'],
        };
        let b = 0, p = 0;
        container.innerHTML = `
          <div class="panel-box" style="text-align:center;">
            <img src="assets/gifts/08-plush-penguins.png" alt="Blue and pink plush penguins" style="width:160px; margin:0 auto 10px;" />
            <div id="peng-msg" class="note-slip" style="margin-bottom:12px;">Click Pip or Berry to hear from them!</div>
            <div class="penguin-stage">
              <button id="boop-blue" class="penguin-btn" type="button">Hug Blue Pip</button>
              <button id="boop-pink" class="penguin-btn" type="button">Hug Pink Berry</button>
            </div>
          </div>
        `;
        const msg = container.querySelector('#peng-msg');
        container.querySelector('#boop-blue').addEventListener('click', () => {
          msg.style.background = '#c8e8fa';
          msg.textContent = lines.blue[b++ % lines.blue.length];
          playTone(660, 0.09, 'sine', 0.07);
          playTone(880, 0.1, 'sine', 0.06, 0.07);
          burstParticles(8);
        });
        container.querySelector('#boop-pink').addEventListener('click', () => {
          msg.style.background = '#f8c8d8';
          msg.textContent = lines.pink[p++ % lines.pink.length];
          playTone(740, 0.09, 'sine', 0.07);
          playTone(987, 0.1, 'sine', 0.06, 0.07);
          burstParticles(8);
        });
      },
    },

    'flower-bouquet': {
      title: 'Birthday Flower Bouquet',
      subtitle: 'Tap each bloom to see what it wishes for you.',
      icon: 'assets/gifts/09-flower-bouquet.png',
      render(container) {
        const blooms = [
          ['Red Rose', 'Warmth, courage & deep joy'],
          ['Pink Peony', 'Gentle days & sweet laughter'],
          ['Golden Sunflower', 'Bright sunshine wherever you go'],
          ['Cream Daisy', 'Peaceful moments & fresh starts'],
        ];
        container.innerHTML = `
          <div class="panel-box">
            <div id="bloom-msg" class="note-slip" style="margin-bottom:10px;">Tap a flower below!</div>
            <div class="flower-grid">
              ${blooms.map(([n, d], i) => `<button class="pixel-btn" data-bloom="${i}" type="button">${n}</button>`).join('')}
            </div>
          </div>
        `;
        const msg = container.querySelector('#bloom-msg');
        container.querySelectorAll('[data-bloom]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const [n, d] = blooms[Number(btn.dataset.bloom)];
            msg.textContent = `${n}: ${d}`;
            playTone(523.25 + Number(btn.dataset.bloom) * 65, 0.12, 'triangle', 0.06);
            burstParticles(10);
          });
        });
      },
    },

    'jewellery-box': {
      title: 'Little Velvet Jewellery Box',
      subtitle: 'A golden keepsake ring and pearl strand tucked inside.',
      icon: 'assets/gifts/10-jewellery-box.png',
      render(container) {
        container.innerHTML = `
          <div class="panel-box" style="text-align:center;">
            <img src="assets/gifts/10-jewellery-box.png" alt="Open jewellery box" style="width:140px; margin:0 auto 10px;" />
            <p id="jewel-text" style="margin:0 0 10px;">Inside the crimson velvet tray rests a tiny golden keepsake ring &amp; pearls.</p>
            <button id="sparkle-ring" class="pixel-btn pixel-btn-primary" type="button">Make It Sparkle</button>
          </div>
        `;
        container.querySelector('#sparkle-ring').addEventListener('click', () => {
          playSparkleChime();
          burstParticles(18);
          container.querySelector('#jewel-text').textContent = 'May you always treasure how special and loved you are, Alu!';
        });
      },
    },

    'star-keepsake': {
      title: 'Golden Star Keepsake',
      subtitle: 'Tap the star charm to charge up your birthday wish!',
      icon: 'assets/gifts/11-star-keepsake.png',
      render(container) {
        let charge = 0;
        container.innerHTML = `
          <div class="panel-box" style="text-align:center;">
            <img src="assets/gifts/11-star-keepsake.png" alt="Golden star keepsake" style="width:120px; margin:0 auto 10px;" />
            <div class="star-meter" style="margin-bottom:10px;"><div id="star-fill" class="star-meter-fill"></div></div>
            <p id="star-msg" style="margin:0 0 10px; font-weight:700;">Wish Power: 0%</p>
            <button id="charge-star" class="pixel-btn pixel-btn-primary" type="button">Charge Star Wish</button>
          </div>
        `;
        const fill = container.querySelector('#star-fill');
        const msg = container.querySelector('#star-msg');
        container.querySelector('#charge-star').addEventListener('click', () => {
          charge = Math.min(100, charge + 25);
          fill.style.width = `${charge}%`;
          if (charge < 100) {
            msg.textContent = `Wish Power: ${charge}% — keep tapping!`;
            playTone(440 + charge * 4, 0.1, 'triangle', 0.06);
          } else {
            msg.textContent = '100% Charged! Your brightest birthday wish is sealed in starlight!';
            playSparkleChime();
            burstParticles(24);
          }
        });
      },
    },

    'mystery-present': {
      title: 'Mini Mystery Present',
      subtitle: 'A tiny green parcel hidden inside the big box—unwrap it!',
      icon: 'assets/gifts/12-mystery-present.png',
      render(container) {
        let taps = 0;
        const stages = [
          'Untie the coral ribbon...',
          'Peel back the green polka-dot paper...',
          'Lift the tiny lid...',
        ];
        container.innerHTML = `
          <div class="panel-box" style="text-align:center;">
            <img id="myst-img" src="assets/gifts/12-mystery-present.png" alt="Mystery present" style="width:132px; margin:0 auto 10px;" />
            <p id="myst-msg" style="margin:0 0 10px; font-weight:700;">${stages[0]}</p>
            <button id="myst-btn" class="pixel-btn pixel-btn-primary" type="button">Unwrap (1/3)</button>
          </div>
        `;
        const msg = container.querySelector('#myst-msg');
        const btn = container.querySelector('#myst-btn');
        const img = container.querySelector('#myst-img');
        btn.addEventListener('click', () => {
          taps++;
          if (taps < 3) {
            msg.textContent = stages[taps];
            btn.textContent = `Unwrap (${taps + 1}/3)`;
            playTone(420 + taps * 90, 0.1, 'square', 0.05);
          } else {
            img.src = 'assets/elements/05-decorative-hearts.png';
            msg.textContent = 'Surprise! A burst of birthday love, confetti & golden luck for Alu!';
            btn.classList.add('hidden');
            playSparkleChime();
            burstParticles(32);
          }
        });
      },
    },
  };

  function openGiftExperience(giftEl) {
    if (!isOpened || activeGiftEl) return;
    const key = giftEl.dataset.gift;
    const cfg = EXPERIENCES[key];
    if (!cfg) return;

    activeGiftEl = giftEl;
    giftEl.classList.add('is-lifting');
    if (key !== 'retro-tv') {
      playTone(587.33, 0.1, 'triangle', 0.06);
    }

    setTimeout(() => {
      expCard.classList.toggle('is-album', key === 'photo-album');
      expCard.classList.toggle('is-tv', key === 'retro-tv');
      expIcon.src = cfg.icon;
      expTitle.textContent = cfg.title;
      expSubtitle.textContent = cfg.subtitle;
      expBody.innerHTML = '';
      cleanupExperience = cfg.render(expBody) || null;
      giftEl.classList.add('is-opened');
      expBackdrop.classList.remove('hidden');
    }, 340);
  }

  function closeGiftExperience() {
    if (cleanupExperience) {
      cleanupExperience();
      cleanupExperience = null;
    }
    expCard.classList.remove('is-album', 'is-tv');
    expBackdrop.classList.add('hidden');
    if (activeGiftEl) {
      activeGiftEl.classList.remove('is-lifting');
      activeGiftEl = null;
      playTone(392, 0.08, 'triangle', 0.05);
    }
  }

  document.querySelectorAll('.gift-item').forEach((btn) => {
    btn.addEventListener('click', () => openGiftExperience(btn));
  });

  expClose.addEventListener('click', closeGiftExperience);
  expBackdrop.addEventListener('click', (e) => {
    if (e.target === expBackdrop) closeGiftExperience();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !expBackdrop.classList.contains('hidden')) {
      closeGiftExperience();
    }
  });
})();


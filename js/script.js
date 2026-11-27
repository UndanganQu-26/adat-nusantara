document.addEventListener('DOMContentLoaded', () => {

  /* ========== LOADER — JAVANESE SCENE ========== */
  const loader = document.getElementById('loader');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Hanya tirai Gunungan dan foto Hero yang menahan loader.
     Ornamen panggung Jawa tidak memblokir; tiap gambar fade-in sendiri saat siap. */
  const gunungImages = loader ? Array.from(document.querySelectorAll('#loader .ls-curtain img')) : [];
  const heroImages = Array.from(document.querySelectorAll('.hero-photo img, #loader .ls-curtain img'));
  const stageImages = loader ? Array.from(document.querySelectorAll('#loader .hero-javanese img')) : [];
  const ASSET_GUARD = 9000;
  let loaderDone = false;
  let holdTimer = 0;
  let revealFrame = 0;
  let zoomTimer = 0;
  let hideTimer = 0;
  let removeTimer = 0;

  function removeLoaderNode() {
    if (loader && loader.parentNode) loader.remove();
  }

  function imageReady(img) {
    if (img.complete && img.naturalWidth > 0) return Promise.resolve();
    if (typeof img.decode === 'function') return img.decode().catch(() => {});
    return new Promise(resolve => {
      img.addEventListener('load', resolve, { once: true });
      img.addEventListener('error', resolve, { once: true });
    });
  }

  /* URL yang sama dipakai berkali-kali (Gunungan, Wayang); decode cukup sekali. */
  function uniqueImages(images) {
    const seen = new Set();
    return images.filter((img) => {
      const src = img.currentSrc || img.src;
      if (!src || seen.has(src)) return false;
      seen.add(src);
      return true;
    });
  }

  /* Ornamen muncul halus begitu file WebP-nya benar-benar siap dipakai. */
  function markStageImage(img) {
    const target = img.closest('.hj-reveal') || img.closest('.hj-joglo');
    if (target) target.classList.add('is-loaded');
  }

  function prepareStageImage(img) {
    /* Tidak memanggil decode() di sini: dekorasi tidak boleh merebut CPU/bandwidth
       dari tirai Gunungan dan foto Hero yang menentukan kecepatan loader. */
    img.addEventListener('load', () => markStageImage(img), { once: true });
    img.addEventListener('error', () => markStageImage(img), { once: true });
  }

  function loadStageImages() {
    /* Baru request 7 WebP dekorasi setelah aset kritis selesai. */
    stageImages.forEach(img => {
      const src = img.getAttribute('data-src');
      if (src && !img.getAttribute('src')) img.setAttribute('src', src);
    });
  }

  stageImages.forEach(prepareStageImage);

  /* Tirai hanya menunggu dua panel Gunungan. Gallery dan section bawah tidak ikut ditunggu. */
  function imagesReady(images, limit) {
    if (!images.length) return Promise.resolve();
    const ready = Promise.all(images.map(imageReady));
    const guard = new Promise(resolve => window.setTimeout(resolve, limit));
    return Promise.race([ready, guard]);
  }

  function hideLoader() {
    if (!loader || loaderDone) return;
    loaderDone = true;
    window.clearTimeout(holdTimer);
    window.cancelAnimationFrame(revealFrame);
    window.clearTimeout(zoomTimer);
    window.clearTimeout(hideTimer);

    /* Pastikan komposisi akhir aktif meski fase zoom belum sempat berjalan. */
    document.body.classList.add('loader-reveal', 'loader-zoom', 'loader-done');
    loader.classList.add('hidden');
    loader.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('loader-lock');
    removeTimer = window.setTimeout(removeLoaderNode, reducedMotion ? 0 : 850);
  }

  if (loader) {
    imagesReady(uniqueImages(gunungImages), ASSET_GUARD).then(() => {
      /* Aset kritis sudah masuk jalur; sekarang dekorasi boleh mulai download. */
      loadStageImages();
      loader.classList.add('assets-ready');

      if (reducedMotion) {
        imagesReady(uniqueImages(heroImages), ASSET_GUARD).then(() => {
          document.body.classList.add('loader-reveal', 'loader-zoom');
          hideLoader();
        });
        return;
      }

      /* Komposisi tertutup sempat dinikmati, lalu tirai membuka perlahan. */
      holdTimer = window.setTimeout(() => {
        revealFrame = window.requestAnimationFrame(() => {
          document.body.classList.add('loader-reveal');
          zoomTimer = window.setTimeout(() => {
            document.body.classList.add('loader-zoom');
          }, 1600);
          /* Komposisi Hero sudah siap sebelum tirai benar-benar hilang. */
          hideTimer = window.setTimeout(() => {
            imagesReady(uniqueImages(heroImages), ASSET_GUARD).then(hideLoader);
          }, 4200);
        });
      }, 180);
    });
  }

  /* ========== PERSONALIZE GUEST NAME (no DB needed) ========== */
  (function personalizeGuest() {
    const heroName = document.querySelector('.hero-name');
    if (!heroName) return;
    const q = new URLSearchParams(window.location.search);
    let guest = q.get('name');
    if (guest) {
      guest = guest.replace(/\+/g, ' ');
      heroName.textContent = decodeURIComponent(guest);
      heroName.style.display = 'block';
    }
  })();

  /* ========== PARTICLES ========== */
  if (typeof particlesJS !== 'undefined') {
    particlesJS('particles-js', {
      particles: {
        number: { value: 80, density: { enable: true, value_area: 800 } },
        color: { value: '#D4AF37' },
        shape: { type: 'circle' },
        opacity: { value: 0.3, random: true },
        size: { value: 3, random: true },
        line_linked: { enable: true, distance: 150, color: '#D4AF37', opacity: 0.1, width: 1 },
        move: { enable: true, speed: 1.5, direction: 'none', random: true, straight: false, out_mode: 'out' }
      },
      interactivity: {
        detect_on: 'canvas',
        events: { onhover: { enable: true, mode: 'repulse' }, onclick: { enable: true, mode: 'push' } },
        modes: { repulse: { distance: 100, duration: 0.4 }, push: { particles_nb: 4 } }
      },
      retina_detect: true
    });
  }

  /* ========== PETALS ========== */
  (function createPetals() {
    const container = document.getElementById('petals');
    if (!container) return;
    const petalCount = 22;
    for (let i = 0; i < petalCount; i++) {
      const petal = document.createElement('div');
      petal.className = 'petal';
      const size = 9 + Math.random() * 14;
      petal.style.width = size + 'px';
      petal.style.height = size + 'px';
      petal.style.left = Math.random() * 100 + '%';
      petal.style.animationDuration = (8 + Math.random() * 12) + 's';
      petal.style.animationDelay = Math.random() * 15 + 's';
      petal.style.background = ['#FFF8F0', '#F0D68A', '#D4AF37', '#C47A3A', '#F5E6C8'][Math.floor(Math.random() * 5)];
      container.appendChild(petal);
    }
  })();

  /* ========== HERO TICKER — idle drift + scroll-reactive speed ========== */
  (function heroTicker() {
    const hero = document.querySelector('.hero');
    const title = document.querySelector('.hero-title');
    const strips = [...document.querySelectorAll('.hero-ticker')];
    if (!hero || !title || !strips.length) return;

    const name = title.textContent.replace(/\s+/g, ' ').trim().toUpperCase();
    const label = 'THE WEDDING OF \u00A0\u00A0' + name;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const tracks = strips.map((strip, index) => {
      const track = strip.querySelector('.ticker-track');
      if (!track) return null;
      track.textContent = '';
      const group = document.createElement('div');
      group.className = 'ticker-group';
      for (let i = 0; i < 4; i++) {
        const item = document.createElement('span');
        item.className = 'ticker-item';
        item.textContent = label;
        group.appendChild(item);
      }
      track.appendChild(group);
      return { track, group, index, offset: 0, width: 0 };
    }).filter(Boolean);
    if (!tracks.length) return;

    function measure() {
      const vw = window.innerWidth;
      tracks.forEach(t => {
        const w = t.group.getBoundingClientRect().width;
        if (!w) return;
        const total = Math.max(2, Math.ceil((vw + w) / w));
        t.track.querySelectorAll('.ticker-group').forEach((g, i) => { if (i >= total) g.remove(); });
        while (t.track.children.length < total) t.track.appendChild(t.group.cloneNode(true));
        t.width = w;
      });
    }
    measure();

    function render() {
      tracks.forEach(t => {
        if (!t.width) return;
        const x = t.index === 0 ? -t.offset : -t.width + t.offset;
        t.track.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
      });
    }
    render();

    if (reduced) return;

    const BASE = 20, MAX = 280;
    let boost = 0, lastY = window.scrollY, lastT = 0;
    let visible = true, raf = 0;

    function frame(now) {
      if (!lastT) lastT = now;
      const dt = Math.min(Math.max((now - lastT) / 1000, 0), 1.5) || 0.016;
      lastT = now;
      const y = window.scrollY;
      const v = Math.abs(y - lastY) / dt;
      lastY = y;
      const target = Math.min(v * 0.22, MAX);
      boost += (target - boost) * Math.min(1, dt * (v > 2 ? 7 : 2));
      if (v < 2) boost *= Math.pow(0.05, dt);
      const speed = BASE + boost;
      tracks.forEach(t => {
        if (!t.width) return;
        t.offset = (t.offset + speed * dt) % t.width;
      });
      render();
      raf = (visible && !document.hidden) ? requestAnimationFrame(frame) : 0;
    }

    function start() {
      if (!raf && visible && !document.hidden) {
        lastT = 0; lastY = window.scrollY;
        raf = requestAnimationFrame(frame);
      }
    }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        visible = entries[0].isIntersecting;
        if (visible) start(); else stop();
      }, { threshold: 0 });
      io.observe(hero);
    }
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
    window.addEventListener('resize', measure, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure).catch(() => {});
    start();
  })();

  /* ========== FLOATING HEARTS ========== */
  (function createFloatingHearts() {
    const container = document.getElementById('floatingHearts');
    setInterval(() => {
      const heart = document.createElement('i');
      heart.className = 'fas fa-heart';
      const size = 10 + Math.random() * 15;
      heart.style.cssText = `
        position: fixed;
        bottom: -20px;
        left: ${Math.random() * 100}vw;
        font-size: ${size}px;
        color: rgba(139, 69, 19, 0.3);
        animation: heartFloat ${6 + Math.random() * 8}s linear forwards;
        pointer-events: none;
        z-index: 9998;
      `;
      container.appendChild(heart);
      setTimeout(() => heart.remove(), 14000);
    }, 800);
  })();

  /* inject heartFloat keyframes */
  (function injectHeartKeyframes() {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes heartFloat {
        0% { transform: translateY(0) rotate(0deg) scale(1); opacity: 0; }
        10% { opacity: 0.5; }
        90% { opacity: 0.5; }
        100% { transform: translateY(-100vh) rotate(360deg) scale(0.3); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  })();

  /* ========== REVEAL ON SCROLL ========== */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => {
    revealObserver.observe(el);
  });

  /* ========== COUNTDOWN ========== */
  function updateCountdown() {
    const weddingDate = new Date('January 1, 2027 08:00:00').getTime();
    const now = new Date().getTime();
    const diff = weddingDate - now;

    if (diff > 0) {
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      document.getElementById('days').textContent = String(days).padStart(2, '0');
      document.getElementById('hours').textContent = String(hours).padStart(2, '0');
      document.getElementById('minutes').textContent = String(minutes).padStart(2, '0');
      document.getElementById('seconds').textContent = String(seconds).padStart(2, '0');
    } else {
      document.querySelector('.countdown-grid').innerHTML = '<p style="color:var(--gold);font-size:24px;">Acara Sedang Berlangsung</p>';
    }
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ========== GALLERY MODAL ========== */
  const modal = document.getElementById('galleryModal');
  const modalImg = modal.querySelector('.modal-img');
  const modalClose = modal.querySelector('.modal-close');
  const modalPrev = modal.querySelector('.modal-prev');
  const modalNext = modal.querySelector('.modal-next');
  const modalContent = modal.querySelector('.modal-content');
  const galleryItems = Array.from(document.querySelectorAll('.gallery-panel'));
  let currentIndex = 0;

  // Ambil latar & caption langsung dari panel galeri, jadi modal selalu sinkron.
  const galleryData = galleryItems.map(item => {
    const media = item.querySelector('.gallery-panel__media');
    return {
      background: media ? (media.style.background || getComputedStyle(media).background) : '',
      caption: item.dataset.caption || ''
    };
  });

  function showSlide(index) {
    if (!galleryItems.length) return;
    currentIndex = (index + galleryItems.length) % galleryItems.length;
    const data = galleryData[currentIndex];
    modalImg.style.background = data.background;
    if (modalContent) modalContent.dataset.caption = data.caption;
  }

  function openModal(index) {
    showSlide(index);
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  function prevImage() {
    showSlide(currentIndex - 1);
  }

  function nextImage() {
    showSlide(currentIndex + 1);
  }

  modalClose.addEventListener('click', closeModal);
  modalPrev.addEventListener('click', prevImage);
  modalNext.addEventListener('click', nextImage);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('active')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft') prevImage();
    if (e.key === 'ArrowRight') nextImage();
  });

  /* ========== GALLERY — HORIZONTAL PHOTO ACCORDION ========== */
  (function galleryAccordion() {
    const accordion = document.getElementById('galleryAccordion');
    if (!accordion) return;
    const track = accordion.querySelector('.gallery-track');
    const panels = Array.from(accordion.querySelectorAll('.gallery-panel'));
    if (!track || !panels.length) return;

    const hoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const mobileQuery = window.matchMedia('(max-width: 768px), (hover: none) and (pointer: coarse)');
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    let activeIndex = panels.findIndex(panel => panel.classList.contains('is-active'));
    if (activeIndex < 0) activeIndex = 0;
    let hoverTimer = 0;
    let pendingHover = -1;
    let keyboardMode = false;
    let lastPointerType = 'mouse';

    // Rel galeri kini bisa melebihi layar di semua ukuran; panel aktif selalu digeser ke tampilan.
    function revealActive(instant) {
      const styles = getComputedStyle(accordion);
      const rail = parseFloat(styles.getPropertyValue('--panel-w')) ||
                   parseFloat(styles.getPropertyValue('--rail-w')) || 62;
      const gap = parseFloat(styles.getPropertyValue('--acc-gap')) || 6;
      const left = Math.max(0, activeIndex * (rail + gap) - 16);
      if (instant || reducedQuery.matches) track.scrollLeft = left;
      else track.scrollTo({ left, behavior: 'smooth' });
    }

    function setActive(index, options = {}) {
      index = (index + panels.length) % panels.length;
      activeIndex = index;
      panels.forEach((panel, i) => {
        const active = i === index;
        panel.classList.toggle('is-active', active);
        panel.setAttribute('aria-pressed', String(active));
        panel.tabIndex = active ? 0 : -1;
      });
      if (options.focus) panels[index].focus({ preventScroll: true });
      if (options.reveal) revealActive(options.instant);
    }

    // Hover-intent singkat agar perluasan panel tidak memicu pergantian berantai.
    function scheduleHover(index) {
      if (index === activeIndex) return;
      if (pendingHover === index && hoverTimer) return;
      clearTimeout(hoverTimer);
      pendingHover = index;
      hoverTimer = window.setTimeout(() => {
        hoverTimer = 0;
        if (pendingHover === index && index !== activeIndex) setActive(index);
      }, 70);
    }

    function cancelHover(index) {
      if (pendingHover !== index) return;
      clearTimeout(hoverTimer);
      hoverTimer = 0;
      pendingHover = -1;
    }

    panels.forEach((panel, index) => {
      panel.addEventListener('pointermove', (event) => {
        if (!hoverQuery.matches || event.pointerType === 'touch') return;
        scheduleHover(index);
      });
      panel.addEventListener('pointerleave', () => cancelHover(index));

      panel.addEventListener('focus', () => {
        if (keyboardMode) setActive(index);
      });

      panel.addEventListener('keydown', (event) => {
        if (modal.classList.contains('active')) return;
        const key = event.key;
        if (key !== 'ArrowRight' && key !== 'ArrowLeft' && key !== 'Home' && key !== 'End') return;
        event.preventDefault();
        keyboardMode = true;
        let next = index;
        if (key === 'ArrowRight') next = (index + 1) % panels.length;
        else if (key === 'ArrowLeft') next = (index - 1 + panels.length) % panels.length;
        else if (key === 'Home') next = 0;
        else next = panels.length - 1;
        setActive(next, { focus: true, reveal: true });
      });

      panel.addEventListener('click', (event) => {
        const wasActive = index === activeIndex;
        const touchTap = lastPointerType === 'touch' || lastPointerType === 'pen';
        setActive(index, { reveal: true });
        // Sentuhan: ketukan pertama memilih, ketukan berikutnya memperbesar.
        if (touchTap && event.detail > 0 && !wasActive) return;
        openModal(index);
      });
    });

    accordion.addEventListener('pointerdown', (event) => {
      lastPointerType = event.pointerType || 'mouse';
      keyboardMode = false;
    }, true);

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Tab') keyboardMode = true;
    });

    setActive(activeIndex, { reveal: true, instant: true });

    let resizeTimer = 0;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => revealActive(true), 160);
    });

    const onLayoutChange = () => revealActive(true);
    if (mobileQuery.addEventListener) mobileQuery.addEventListener('change', onLayoutChange);
    else if (mobileQuery.addListener) mobileQuery.addListener(onLayoutChange);
    
    // Arrow navigation buttons
    const galleryPrev = document.getElementById('galleryPrev');
    const galleryNext = document.getElementById('galleryNext');
    if (galleryPrev && galleryNext) {
      galleryNext.addEventListener('click', () => setActive((activeIndex + 1) % panels.length, { focus: true, reveal: true }));
      galleryPrev.addEventListener('click', () => setActive((activeIndex - 1 + panels.length) % panels.length, { focus: true, reveal: true }));
    }
  })();

  /* ========== LOVE STORY — CINEMATIC HORIZONTAL JOURNEY ========== */
  (function journeyPanorama() {
    const journey = document.getElementById('journey');
    if (!journey) return;
    const viewport = document.getElementById('journeyViewport');
    const track = document.getElementById('journeyTrack');
    const stops = Array.from(journey.querySelectorAll('.journey-stop'));
    const prevBtn = document.getElementById('journeyPrev');
    const nextBtn = document.getElementById('journeyNext');
    const bar = document.getElementById('journeyProgressBar');
    const ornament = journey.querySelector('.journey-ornament');
    if (!viewport || !track || !stops.length) return;

    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const scrollMode = () => (reducedQuery.matches ? 'instant' : 'smooth');

    viewport.querySelectorAll('img').forEach(img => { img.draggable = false; });

    function maxScroll() {
      return Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    }

    function stepSize() {
      return stops[0].getBoundingClientRect().width || viewport.clientWidth * 0.8;
    }

    function scrollStep(dir) {
      viewport.scrollBy({ left: dir * stepSize(), behavior: scrollMode() });
    }

    // Progress + edge states + subtle parallax depth.
    let raf = 0;
    function update() {
      raf = 0;
      const max = maxScroll();
      const left = viewport.scrollLeft;
      if (bar) bar.style.width = (max > 0 ? (left / max) * 100 : 0) + '%';
      if (prevBtn) prevBtn.setAttribute('aria-disabled', String(left <= 2));
      if (nextBtn) nextBtn.setAttribute('aria-disabled', String(left >= max - 2));

      if (reducedQuery.matches) return;
      const vp = viewport.getBoundingClientRect();
      const center = vp.left + vp.width / 2;
      stops.forEach(stop => {
        const r = stop.getBoundingClientRect();
        const rel = Math.max(-1.5, Math.min(1.5, (r.left + r.width / 2 - center) / vp.width));
        const photo = stop.querySelector('.journey-photo');
        const info = stop.querySelector('.journey-info');
        if (photo) photo.style.transform = 'translateX(' + (rel * -16).toFixed(1) + 'px)';
        if (info) info.style.transform = 'translateX(' + (rel * 8).toFixed(1) + 'px)';
      });
      if (ornament) ornament.style.transform = 'translateX(' + (-left * 0.12).toFixed(1) + 'px)';
    }

    function requestUpdate() {
      if (!raf) raf = requestAnimationFrame(update);
    }

    viewport.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);

    // Staggered reveal as milestones enter the horizontal viewport.
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      }, { root: viewport, threshold: 0.25 });
      stops.forEach(stop => io.observe(stop));
    } else {
      stops.forEach(stop => stop.classList.add('is-visible'));
    }

    // Navigation arrows.
    if (prevBtn) prevBtn.addEventListener('click', () => scrollStep(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => scrollStep(1));

    // Keyboard exploration.
    viewport.addEventListener('keydown', event => {
      const key = event.key;
      if (key === 'ArrowRight') { event.preventDefault(); scrollStep(1); }
      else if (key === 'ArrowLeft') { event.preventDefault(); scrollStep(-1); }
      else if (key === 'Home') { event.preventDefault(); viewport.scrollTo({ left: 0, behavior: scrollMode() }); }
      else if (key === 'End') { event.preventDefault(); viewport.scrollTo({ left: maxScroll(), behavior: scrollMode() }); }
    });

    // Mouse wheel explores horizontally; at the edges the page scrolls normally.
    viewport.addEventListener('wheel', event => {
      const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      const max = maxScroll();
      const atStart = viewport.scrollLeft <= 0;
      const atEnd = viewport.scrollLeft >= max - 1;
      if ((delta < 0 && atStart) || (delta > 0 && atEnd)) return;
      event.preventDefault();
      viewport.scrollBy({ left: delta, behavior: 'instant' });
    }, { passive: false });

    // Drag-to-scroll on desktop / pen (touch keeps native swipe).
    let dragging = false;
    let startX = 0;
    let startLeft = 0;
    viewport.addEventListener('pointerdown', event => {
      if (event.pointerType === 'touch') return;
      dragging = true;
      startX = event.clientX;
      startLeft = viewport.scrollLeft;
      viewport.classList.add('is-dragging');
      if (viewport.setPointerCapture) viewport.setPointerCapture(event.pointerId);
    });
    viewport.addEventListener('pointermove', event => {
      if (!dragging) return;
      viewport.scrollLeft = startLeft - (event.clientX - startX);
    });
    function endDrag() {
      if (!dragging) return;
      dragging = false;
      viewport.classList.remove('is-dragging');
    }
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);
    viewport.addEventListener('pointerleave', endDrag);

    update();
  })();

/* ========== RSVP FORM (WhatsApp) ========== */
  const rsvpForm = document.getElementById('rsvpForm');
  const rsvpSuccess = document.getElementById('rsvpSuccess');

  const WHATSAPP_NUMBER = '6281200000000'; // nomor pasangan, format 62 tanpa "+"

  rsvpForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = {
      name: document.getElementById('name').value,
      email: document.getElementById('email').value,
      phone: document.getElementById('phone').value,
      attendance: document.querySelector('input[name="attendance"]:checked').value,
      guests: document.getElementById('guests').value,
      message: document.getElementById('message').value
    };

    const attendanceText = formData.attendance === 'hadir' ? 'Hadir' : 'Tidak Hadir';
    const text =
      `Assalamu'alaikum / Halo!\n` +
      `RSVP Undangan Pernikahan\n` +
      `Nama: ${formData.name}\n` +
      `Kehadiran: ${attendanceText}\n` +
      `Jumlah Tamu: ${formData.guests}\n` +
      `No HP: ${formData.phone}\n` +
      `Doa/Ucapan: ${formData.message || '-'}`;

    window.open('https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text), '_blank');

    rsvpForm.style.display = 'none';
    rsvpSuccess.classList.add('active');
    rsvpForm.reset();

    setTimeout(() => {
      rsvpForm.style.display = 'grid';
      rsvpSuccess.classList.remove('active');
    }, 4000);
  });

  /* ========== MUSIC TOGGLE ========== */
  const musicBtn = document.getElementById("musicToggle");
  const audio = new Audio("assets/music.mp3");
  audio.loop = true;
  audio.volume = 0.3;
  let isMusicPlaying = false;

  function toggleMusic() {
    if (isMusicPlaying) {
      audio.pause();
      musicBtn.classList.add("paused");
    } else {
      audio.currentTime = 0; audio.play().catch(() => {});
      musicBtn.classList.remove("paused");
    }
    isMusicPlaying = !isMusicPlaying;
  }

  musicBtn.addEventListener("click", toggleMusic);

  /* ========== DRESS CODE TOOLTIP ========== */
  document.querySelectorAll('.dress-color').forEach(el => {
    el.addEventListener('click', () => {
      const color = el.getAttribute('title');
      navigator.clipboard.writeText(color).catch(() => {});
    });
  });

  /* ========== ENVELOPE ANIMATION ========== */
  const envelopeOverlay = document.getElementById('envelopeOverlay');
  const envelopeFront = document.getElementById('envelopeFront');
  const envelopeClose = document.getElementById('envelopeClose');
  const invitationCard = document.getElementById('invitationCard');
  const heroBtn = document.querySelector('.hero-btn');
  let isEnvelopeOpen = false;
  let autoCloseTimer = null;

  if (heroBtn) {
    heroBtn.addEventListener('click', (e) => {
      e.preventDefault();
      envelopeOverlay.classList.add('active');
      isEnvelopeOpen = true;
      document.body.style.overflow = 'hidden';
      setTimeout(() => {
        if (envelopeFront) envelopeFront.classList.add('open');
        autoCloseTimer = setTimeout(proceedToInvitation, 3000);
      }, 500);
    });
  }

  function proceedToInvitation() {
    closeEnvelope();
    setTimeout(() => {
      const target = document.querySelector('#rsvp');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 600);
  }

  function closeEnvelope() {
    if (autoCloseTimer) clearTimeout(autoCloseTimer);
    if (envelopeFront) envelopeFront.classList.remove('open');
    setTimeout(() => {
      envelopeOverlay.classList.remove('active');
      document.body.style.overflow = '';
      isEnvelopeOpen = false;
    }, 400);
  }

  if (envelopeClose) {
    envelopeClose.addEventListener('click', closeEnvelope);
  }

  if (invitationCard) {
    invitationCard.addEventListener('click', proceedToInvitation);
    invitationCard.style.cursor = 'pointer';
  }

  if (envelopeOverlay) {
    envelopeOverlay.addEventListener('click', (e) => {
      if (e.target === envelopeOverlay) closeEnvelope();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isEnvelopeOpen) closeEnvelope();
  });

  /* ========== HERITAGE MOTION — reveal + layered scroll parallax ==========
     CSS owns sway / float / breathe on the image itself.
     JS only reveals items and feeds a single --py per depth layer, so the
     two systems never fight over the same transform property.
  */
  (function heritageMotion() {
    const items = Array.from(document.querySelectorAll('[data-herit-reveal]'));
    const layers = Array.from(document.querySelectorAll('[data-parallax]'));
    if (!items.length && !layers.length) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced || !('IntersectionObserver' in window)) {
      items.forEach(el => el.classList.add('is-in'));
      if (reduced) return;
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.02, rootMargin: '0px 0px -40px 0px' });
      items.forEach(el => io.observe(el));
    }

    if (!layers.length) return;

    let ticking = false;
    function update() {
      ticking = false;
      const vh = window.innerHeight || 1;
      layers.forEach(layer => {
        const rect = layer.getBoundingClientRect();
        if (rect.bottom < -240 || rect.top > vh + 240) return;
        const center = rect.top + rect.height / 2;
        const norm = Math.max(-1, Math.min(1, (center - vh / 2) / (vh / 2)));
        const speed = parseFloat(layer.getAttribute('data-parallax')) || 0;
        layer.style.setProperty('--py', (norm * speed * 200).toFixed(1) + 'px');
      });
    }
    function request() {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(request).catch(() => {});
    request();
  })();

});

/* ========== COPY REKENING ========== */
const copyRek = document.getElementById('copyRek');
if (copyRek) {
  copyRek.addEventListener('click', () => {
    const rek = (document.querySelector('.rek') && document.querySelector('.rek').textContent.trim()) || '1234567890';
    navigator.clipboard.writeText(rek).then(() => {
      copyRek.textContent = 'Tersalin!';
      setTimeout(() => { copyRek.textContent = 'Salin No. Rekening'; }, 2000);
    }).catch(() => {});
  });
}
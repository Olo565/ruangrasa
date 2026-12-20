/* RuangRasa — Eksplorasi tabs, Self-Test wizard & safe PWA registration */
(function () {
  'use strict';

  // 1. Registrasi Service Worker aman (global, HTTPS / localhost)
  if ('serviceWorker' in navigator && (window.isSecureContext || location.hostname === 'localhost')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(function () {});
    });
  }

  // 2. Prompt Instalasi PWA (hanya muncul ketika browser mendukung)
  let deferredPrompt = null;
  const installItem = document.getElementById('pwa-install-menu-item');
  const installBtn = document.getElementById('pwa-install-btn');

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferredPrompt = event;
    if (installItem) { installItem.hidden = false; }
  });

  installBtn?.addEventListener('click', async function () {
    if (!deferredPrompt) { return; }
    deferredPrompt.prompt();
    try { await deferredPrompt.userChoice; } catch (_) {}
    deferredPrompt = null;
    if (installItem) { installItem.hidden = true; }
  });

  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    if (installItem) { installItem.hidden = true; }
  });

  // 3. Navigasi Tab Internal Eksplorasi
  const nav = document.getElementById('exp-nav');
  if (nav) {
    const tabs = Array.from(nav.querySelectorAll('[data-exp-tab]'));
    const panels = Array.from(document.querySelectorAll('[data-exp-panel]'));
    const jumpBtns = Array.from(document.querySelectorAll('[data-exp-jump]'));

    function activateTab(key, updateUrl) {
      tabs.forEach(function (btn) {
        const active = btn.dataset.expTab === key;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
        if (active) {
          btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
      });
      panels.forEach(function (panel) {
        panel.classList.toggle('is-active', panel.dataset.expPanel === key);
      });
      if (updateUrl && window.history && window.history.replaceState) {
        const url = new URL(window.location.href);
        if (key === 'ringkasan') {
          url.searchParams.delete('bagian');
        } else {
          url.searchParams.set('bagian', key);
        }
        window.history.replaceState({}, '', url.toString());
      }
    }

    tabs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activateTab(btn.dataset.expTab, true);
      });
    });

    jumpBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activateTab(btn.dataset.expJump, true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  // 4. Wizard Tes Pengenalan Diri (Step-by-step dengan progres)
  const testForm = document.getElementById('rr-self-test-form');
  if (testForm) {
    const steps = Array.from(testForm.querySelectorAll('.rr-test-step'));
    const total = steps.length;
    const prevBtn = document.getElementById('test-prev-btn');
    const nextBtn = document.getElementById('test-next-btn');
    const submitBtn = document.getElementById('test-submit-btn');
    const progressLabel = document.getElementById('test-progress-label');
    const answeredCountEl = document.getElementById('test-answered-count');
    const progressBar = document.getElementById('test-progress-bar');
    const durationInput = document.getElementById('test-duration-input');
    const modeHint = document.getElementById('test-mode-hint');
    const startedAt = Date.now();
    let current = 0;

    function countAnswered() {
      let count = 0;
      for (let i = 0; i < total; i++) {
        if (testForm.querySelector('input[name="answers[' + i + ']"]:checked')) {
          count++;
        }
      }
      return count;
    }

    function isStepAnswered(idx) {
      return Boolean(testForm.querySelector('input[name="answers[' + idx + ']"]:checked'));
    }

    function renderStep() {
      steps.forEach(function (s, idx) {
        s.classList.toggle('is-active', idx === current);
      });
      const answered = countAnswered();
      if (progressLabel) { progressLabel.textContent = 'Pertanyaan ' + (current + 1) + ' dari ' + total; }
      if (answeredCountEl) { answeredCountEl.textContent = answered + '/' + total + ' terjawab'; }
      if (progressBar) {
        const pct = Math.max(Math.round(((current + 1) / total) * 100), Math.round((answered / total) * 100));
        progressBar.style.width = pct + '%';
      }
      if (prevBtn) { prevBtn.disabled = current === 0; }
      const isLast = current === total - 1;
      if (nextBtn) { nextBtn.hidden = isLast; }
      if (submitBtn) { submitBtn.hidden = !isLast; }
      if (modeHint) {
        modeHint.textContent = isStepAnswered(current)
          ? (isLast ? 'Semua siap! Lihat hasil refleksimu.' : 'Tekan Berikutnya untuk lanjut')
          : 'Pilih jawaban untuk lanjut';
      }
    }

    testForm.addEventListener('change', function (e) {
      if (e.target && e.target.type === 'radio') {
        renderStep();
        if (current < total - 1) {
          window.setTimeout(function () {
            if (isStepAnswered(current) && current < total - 1) {
              current++;
              renderStep();
            }
          }, 220);
        }
      }
    });

    prevBtn?.addEventListener('click', function () {
      if (current > 0) {
        current--;
        renderStep();
      }
    });

    nextBtn?.addEventListener('click', function () {
      if (!isStepAnswered(current)) {
        if (modeHint) { modeHint.textContent = 'Pilih salah satu jawaban terlebih dahulu.'; }
        return;
      }
      if (current < total - 1) {
        current++;
        renderStep();
      }
    });

    testForm.addEventListener('submit', function (e) {
      if (countAnswered() < total) {
        e.preventDefault();
        for (let i = 0; i < total; i++) {
          if (!isStepAnswered(i)) {
            current = i;
            renderStep();
            break;
          }
        }
        return;
      }
      if (durationInput) {
        durationInput.value = String(Math.max(1, Math.round((Date.now() - startedAt) / 1000)));
      }
    });

    renderStep();
  }
})();

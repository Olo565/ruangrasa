/* RuangRasa — Eksplorasi tabs, Self-Test wizard & safe PWA registration (SPA/PJAX Safe) */
(function () {
  'use strict';

  // 1. Registrasi Service Worker aman (sekali saja)
  if ('serviceWorker' in navigator && (window.isSecureContext || location.hostname === 'localhost')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(function () {});
    });
  }

  // 2. Prompt Instalasi PWA
  let deferredPrompt = null;
  function bindInstallButton() {
    const installItem = document.getElementById('pwa-install-menu-item');
    const installBtn = document.getElementById('pwa-install-btn');
    if (deferredPrompt && installItem) { installItem.hidden = false; }
    if (installBtn && !installBtn.dataset.bound) {
      installBtn.dataset.bound = '1';
      installBtn.addEventListener('click', async function () {
        if (!deferredPrompt) { return; }
        deferredPrompt.prompt();
        try { await deferredPrompt.userChoice; } catch (_) {}
        deferredPrompt = null;
        if (installItem) { installItem.hidden = true; }
      });
    }
  }

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferredPrompt = event;
    const installItem = document.getElementById('pwa-install-menu-item');
    if (installItem) { installItem.hidden = false; }
  });

  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    const installItem = document.getElementById('pwa-install-menu-item');
    if (installItem) { installItem.hidden = true; }
  });

  let pageAbort = null;

  function initExplorationPage() {
    if (pageAbort) { pageAbort.abort(); }
    pageAbort = new AbortController();
    const sig = pageAbort.signal;

    document.querySelectorAll('[data-challenge-timer]').forEach(function (timer) {
      const startedAt = Number(timer.dataset.startedAt || 0);
      const required = Number(timer.dataset.requiredSeconds || 0);
      const finishButton = timer.parentElement?.querySelector('[data-challenge-finish]');
      const update = function () {
        const remaining = Math.max(0, Math.ceil(required - (Date.now() / 1000 - startedAt)));
        timer.textContent = remaining > 0
          ? 'Sesi napas berjalan. Tombol selesai tersedia dalam ' + Math.floor(remaining / 60) + ':' + String(remaining % 60).padStart(2, '0') + '. Kamu tidak perlu menahan napas.'
          : 'Durasi sesi tercapai. Selesaikan hanya jika kamu memang telah melakukan latihan.';
        if (finishButton) { finishButton.disabled = remaining > 0; }
        return remaining;
      };
      if (update() > 0) {
        const interval = window.setInterval(function () {
          if (update() <= 0) { window.clearInterval(interval); }
        }, 1000);
        sig.addEventListener('abort', function () { window.clearInterval(interval); }, { once: true });
      }
    });

    bindInstallButton();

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
          if (key === 'ringkasan') { url.searchParams.delete('bagian'); }
          else { url.searchParams.set('bagian', key); }
          window.history.replaceState({}, '', url.toString());
        }
      }

      tabs.forEach(function (btn) {
        btn.addEventListener('click', function () { activateTab(btn.dataset.expTab, true); }, { signal: sig });
      });

      jumpBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          activateTab(btn.dataset.expJump, true);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }, { signal: sig });
      });
    }

    // 4. Wizard Tes Pengenalan Diri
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
      const intro = document.getElementById('rr-test-intro');
      const beginBtn = document.getElementById('test-begin-btn');
      let startedAt = testForm.hidden ? null : Date.now();
      let submitted = false;
      let current = 0;

      beginBtn?.addEventListener('click', function () {
        if (intro) { intro.hidden = true; }
        testForm.hidden = false;
        startedAt = Date.now();
        renderStep();
        steps[0]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, { signal: sig });

      function countAnswered() {
        let count = 0;
        for (let i = 0; i < total; i++) {
          if (testForm.querySelector('input[name="answers[' + i + ']"]:checked')) { count++; }
        }
        return count;
      }

      function isStepAnswered(idx) {
        return Boolean(testForm.querySelector('input[name="answers[' + idx + ']"]:checked'));
      }

      function renderStep() {
        steps.forEach(function (s, idx) { s.classList.toggle('is-active', idx === current); });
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
              if (!sig.aborted && isStepAnswered(current) && current < total - 1) {
                current++;
                renderStep();
              }
            }, 220);
          }
        }
      }, { signal: sig });

      prevBtn?.addEventListener('click', function () {
        if (current > 0) { current--; renderStep(); }
      }, { signal: sig });

      nextBtn?.addEventListener('click', function () {
        if (!isStepAnswered(current)) {
          if (modeHint) { modeHint.textContent = 'Pilih salah satu jawaban terlebih dahulu.'; }
          return;
        }
        if (current < total - 1) { current++; renderStep(); }
      }, { signal: sig });

      testForm.addEventListener('submit', function (e) {
        if (countAnswered() < total) {
          e.preventDefault();
          for (let i = 0; i < total; i++) {
            if (!isStepAnswered(i)) { current = i; renderStep(); break; }
          }
          return;
        }
        if (!window.confirm('Kirim jawaban dan simpan hasil tes ini?')) {
          e.preventDefault();
          return;
        }
        submitted = true;
        if (durationInput) {
          durationInput.value = String(Math.max(1, Math.round((Date.now() - (startedAt || Date.now())) / 1000)));
        }
      }, { signal: sig });

      window.addEventListener('beforeunload', function (event) {
        if (!submitted && startedAt !== null && !testForm.hidden) {
          event.preventDefault();
          event.returnValue = '';
        }
      }, { signal: sig });

      renderStep();
    }
  }

  window.addEventListener('rr:page-loaded', initExplorationPage);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initExplorationPage);
  } else {
    initExplorationPage();
  }
})();

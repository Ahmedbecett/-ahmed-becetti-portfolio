/* Ahmed Becetti — "DIGITAL UNIVERSE" interaction layer.
   Robot voice (Web Speech API), light sound effects (Web Audio API) and a
   clear Sound ON/OFF toggle. No audio ever plays automatically: sound is
   fully opt-in via the toggle or an explicit robot tap. All motion/audio is
   paused under prefers-reduced-motion. No external dependencies. */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var lang = root.getAttribute('lang') || 'en';
  var ttsLang = lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-FR' : 'en-US';

  var SOUND_KEY = 'ab_universe_sound';
  var spokenWelcome = false;

  /* ---- Sound state (opt-in only, never autoplays) ---- */
  function soundEnabled() {
    try { return localStorage.getItem(SOUND_KEY) === '1'; } catch (e) { return false; }
  }
  function setSound(on) {
    try { localStorage.setItem(SOUND_KEY, on ? '1' : '0'); } catch (e) {}
    var btn = document.querySelector('.u-sound-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', String(on));
      btn.classList.toggle('is-on', on);
      btn.querySelector('.u-sound-label').textContent = on ? ON_TEXT : OFF_TEXT;
      btn.setAttribute('aria-label', on ? ON_TEXT : OFF_TEXT);
    }
    if (on && !spokenWelcome) { spokenWelcome = true; speakWelcome(true); }
  }

  /* ---- Web Audio: light interaction blips ---- */
  var audioCtx = null;
  function ensureCtx() {
    if (!soundEnabled()) return null;
    try {
      if (!audioCtx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        audioCtx = new AC();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch (e) { return null; }
  }
  function blip(freq, dur, type) {
    var ctx = ensureCtx();
    if (!ctx || reduce) return;
    try {
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);
    } catch (e) {}
  }
  function hoverSound() { blip(660, 0.06, 'triangle'); }
  function clickSound() { blip(880, 0.12, 'sine'); }

  /* ---- Robot voice (Web Speech API) ---- */
  function speakWelcome(force) {
    if (!soundEnabled() && !force) return;
    if (reduce && !force) return;
    try {
      if (!('speechSynthesis' in window)) return;
      var target = document.querySelector('[data-robot-speak] .u-robot-typed, [data-robot-speak]');
      var text = target && target.getAttribute('data-text');
      if (!text) text = 'Welcome to Ahmed Becetti\'s Digital Universe.';
      var u = new SpeechSynthesisUtterance(text);
      u.lang = ttsLang;
      u.rate = 0.98;
      u.pitch = 1;
      var voices = window.speechSynthesis.getVoices();
      var match = voices.filter(function (v) { return v.lang && v.lang.toLowerCase().slice(0, 2) === lang.toLowerCase().slice(0, 2); })[0];
      if (match) u.voice = match;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
      clickSound();
    } catch (e) {}
  }

  /* ---- Sound ON/OFF toggle button ---- */
  var ON_TEXT = 'Sound on', OFF_TEXT = 'Sound off';
  function buildToggle() {
    if (document.querySelector('.u-sound-toggle')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'u-sound-toggle' + (soundEnabled() ? ' is-on' : '');
    btn.setAttribute('aria-pressed', String(soundEnabled()));
    btn.setAttribute('aria-label', soundEnabled() ? ON_TEXT : OFF_TEXT);
    btn.title = soundEnabled() ? ON_TEXT : OFF_TEXT;
    btn.innerHTML =
      '<svg class="u-sound-icon" aria-hidden="true"><use href="#i-spark"></use></svg>' +
      '<span class="u-sound-label">' + (soundEnabled() ? ON_TEXT : OFF_TEXT) + '</span>';
    btn.addEventListener('click', function () {
      setSound(!soundEnabled());
    });
    document.body.appendChild(btn);
  }

  /* ---- Wire interactions (only when sound is opted in) ---- */
  function wireInteractions() {
    var hoverables = document.querySelectorAll('.u-app-card, .u-play, .u-social, .u-robot, .u-link');
    hoverables.forEach(function (el) {
      el.addEventListener('mouseenter', function () { if (soundEnabled()) hoverSound(); });
    });
    var play = document.querySelector('.u-play');
    if (play) play.addEventListener('click', function () { if (soundEnabled()) clickSound(); });

    var robot = document.querySelector('[data-robot-speak]');
    if (robot) {
      robot.addEventListener('click', function () {
        if (!soundEnabled()) { setSound(true); return; }
        speakWelcome(true);
      });
      robot.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); robot.click(); }
      });
    }
  }

  function boot() {
    buildToggle();
    wireInteractions();
    if (window.speechSynthesis) {
      var warm = function () { if (soundEnabled() && !spokenWelcome) { spokenWelcome = true; speakWelcome(true); } };
      window.speechSynthesis.onvoiceschanged = warm;
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

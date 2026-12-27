/* Ahmed Becetti — premium interaction layer.
   Injects the animated background, wires header scroll state, active nav
   link, mouse parallax, staggered reveal, counters and page fade-in.
   All motion is GPU-friendly and paused when the tab is hidden
   or when prefers-reduced-motion is set. Content and SEO markup untouched. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- 1. Animated background ---- */
  function injectBackground() {
    if (document.querySelector('.bg-fx')) return;
    var fx = document.createElement('div');
    fx.className = 'bg-fx';
    fx.setAttribute('aria-hidden', 'true');
    fx.innerHTML =
      '<div class="grid-lines"></div>' +
      '<div class="orb orb-1"></div>' +
      '<div class="orb orb-2"></div>' +
      '<div class="orb orb-3"></div>';
    if (!reduce) {
      var count = window.innerWidth < 760 ? 8 : 14;
      var html = '';
      for (var i = 0; i < count; i++) {
        var left = Math.random() * 100;
        var dur = 14 + Math.random() * 18;
        var delay = -Math.random() * 20;
        var size = 2 + Math.random() * 3;
        html += '<span class="particle" style="left:' + left + '%;bottom:-10px;' +
          'width:' + size + 'px;height:' + size + 'px;' +
          'animation-duration:' + dur + 's;animation-delay:' + delay + 's"></span>';
      }
      fx.insertAdjacentHTML('beforeend', html);
    }
    document.body.insertBefore(fx, document.body.firstChild);
  }

  /* ---- 2. Header scroll state ---- */
  function initHeader() {
    var header = document.querySelector('.site-header');
    if (!header) return;
    var onScroll = function () {
      if (window.scrollY > 12) header.classList.add('is-scrolled');
      else header.classList.remove('is-scrolled');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---- 3. Active nav link via section observation ---- */
  function initActiveNav() {
    var links = document.querySelectorAll('.nav-links a[href^="#"]');
    if (!links.length || !('IntersectionObserver' in window)) return;
    var map = {};
    links.forEach(function (link) {
      var id = link.getAttribute('href').slice(1);
      var sec = document.getElementById(id);
      if (sec) map[id] = link;
    });
    var ids = Object.keys(map);
    if (!ids.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          links.forEach(function (l) { l.classList.remove('is-active'); });
          var active = map[entry.target.id];
          if (active) active.classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    ids.forEach(function (id) { io.observe(document.getElementById(id)); });
  }

  /* ---- 4. Mouse parallax for orbs (desktop, non-touch) ---- */
  function initParallax() {
    if (reduce) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    var orbs = document.querySelectorAll('.bg-fx .orb');
    if (!orbs.length) return;
    var raf = null;
    var tx = 0, ty = 0, cx = 0, cy = 0;
    var onMove = function (e) {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
      if (raf) return;
      raf = requestAnimationFrame(function () {
        cx += (tx - cx) * 0.06;
        cy += (ty - cy) * 0.06;
        orbs.forEach(function (orb, i) {
          var depth = (i + 1) * 8;
          orb.style.transform = 'translate(' + (cx * depth) + 'px,' + (cy * depth) + 'px)';
        });
        raf = null;
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
  }

  /* ---- 5. Staggered reveal observer ---- */
  function initStaggerReveal() {
    var groups = document.querySelectorAll('.reveal[data-stagger]');
    if (!groups.length) return;
    if (!('IntersectionObserver' in window)) {
      groups.forEach(function (g) { g.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    groups.forEach(function (g) { io.observe(g); });
  }

  /* ---- 6. Counters ---- */
  function initCounters() {
    var counters = document.querySelectorAll('.counter[data-to]');
    if (!counters.length) return;
    if (reduce || !('IntersectionObserver' in window)) {
      counters.forEach(function (c) { c.textContent = c.getAttribute('data-to'); });
      return;
    }
    var animate = function (el) {
      var target = parseInt(el.getAttribute('data-to'), 10) || 0;
      var dur = 1400;
      var start = null;
      var step = function (ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(eased * target).toString();
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = target.toString();
      };
      requestAnimationFrame(step);
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animate(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (c) { io.observe(c); });
  }

  /* ---- 7. Welcome-robot typewriter (loops forever: type → delete → retype) ---- */
  function initRobotTypewriter() {
    var typed = document.querySelector('.robot-typed');
    if (!typed || reduce) return;
    var text = typed.getAttribute('data-text') || typed.textContent || 'Welcome';
    typed.textContent = '';
    typed.setAttribute('aria-label', text);
    var i = 0, dir = 1;
    var typeSpeed = 90, holdSpeed = 1500, deleteSpeed = 45;
    function tick() {
      if (dir === 1) {
        i++;
        typed.textContent = text.slice(0, i);
        if (i >= text.length) { dir = -1; return setTimeout(tick, holdSpeed); }
        setTimeout(tick, typeSpeed);
      } else {
        i--;
        typed.textContent = text.slice(0, Math.max(i, 0));
        if (i <= 0) { dir = 1; return setTimeout(tick, 400); }
        setTimeout(tick, deleteSpeed);
      }
    }
    tick();
  }

  /* ---- 8. Pause background motion when tab hidden ---- */
  function initPauseOnHidden() {
    var fx = document.querySelector('.bg-fx');
    if (!fx || reduce) return;
    document.addEventListener('visibilitychange', function () {
      fx.style.animationPlayState = document.hidden ? 'paused' : 'running';
      fx.querySelectorAll('.orb, .particle, .grid-lines').forEach(function (el) {
        el.style.animationPlayState = document.hidden ? 'paused' : 'running';
      });
    });
  }

  /* ---- 9. Page fade-in on load ---- */
  function initPageFade() {
    if (reduce) return;
    var main = document.querySelector('main') || document.body;
    main.classList.add('page-fade');
  }

  function boot() {
    injectBackground();
    initHeader();
    initActiveNav();
    initParallax();
    initStaggerReveal();
    initCounters();
    initRobotTypewriter();
    initPauseOnHidden();
    initPageFade();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

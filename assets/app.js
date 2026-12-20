(function () {
  'use strict';
  var doc = document.documentElement;
  var reduce = false;
  try {
    reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) { reduce = false; }

  /* ---------- шапка ---------- */
  var nav = document.getElementById('nav');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 24); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- мобильное меню ---------- */
  var burger = document.querySelector('.nav-burger');
  var links = document.getElementById('navLinks');
  if (burger && links) {
    var closeMenu = function () {
      links.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', 'Открыть меню');
    };
    burger.addEventListener('click', function () {
      var open = !links.classList.contains('open');
      links.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    });
    links.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* ---------- появление блоков при прокрутке ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- счётчики ---------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    if (reduce) { el.textContent = String(target); return; }
    var start = null;
    var dur = 1200;
    var step = function (now) {
      if (start === null) start = now;
      var p = Math.min(1, (now - start) / dur);
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  }
  if (counters.length) {
    if ('IntersectionObserver' in window) {
      var cIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            animateCount(en.target);
            cIO.unobserve(en.target);
          }
        });
      }, { threshold: 0.6 });
      counters.forEach(function (el) { cIO.observe(el); });
    } else {
      counters.forEach(animateCount);
    }
  }

  /* ---------- звёзды на фоне ---------- */
  var canvas = document.getElementById('stars');
  if (canvas && canvas.getContext && !reduce) {
    var ctx = canvas.getContext('2d');
    var stars = [];
    var w = 0, h = 0, dpr = 1;
    var resize = function () {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.width = Math.floor(window.innerWidth * dpr);
      h = canvas.height = Math.floor(window.innerHeight * dpr);
      var count = Math.min(110, Math.round((window.innerWidth * window.innerHeight) / 18000));
      stars = [];
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: (Math.random() * 1.5 + 0.4) * dpr,
          p: Math.random() * Math.PI * 2,
          s: 0.3 + Math.random() * 0.9
        });
      }
    };
    resize();
    window.addEventListener('resize', resize);
    var draw = function (now) {
      var t = now / 1000;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < stars.length; i++) {
        var st = stars[i];
        var a = 0.18 + 0.5 * (0.5 + 0.5 * Math.sin(t * st.s + st.p));
        ctx.fillStyle = 'rgba(214,228,255,' + a.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
      window.requestAnimationFrame(draw);
    };
    window.requestAnimationFrame(draw);
  }

  /* ---------- карусель экранов в телефоне ---------- */
  var phoneShots = Array.prototype.slice.call(document.querySelectorAll('.phone-screen .shot'));
  if (phoneShots.length > 1 && !reduce) {
    var si = 0;
    window.setInterval(function () {
      phoneShots[si].classList.remove('is-on');
      si = (si + 1) % phoneShots.length;
      phoneShots[si].classList.add('is-on');
    }, 3600);
  }

  /* ---------- лёгкий наклон телефона за курсором ---------- */
  var stage = document.getElementById('stage');
  var hero = document.querySelector('.hero');
  if (stage && hero && !reduce) {
    hero.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = stage.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      px = Math.max(-0.6, Math.min(0.6, px));
      py = Math.max(-0.6, Math.min(0.6, py));
      stage.style.setProperty('--ry', (px * 10).toFixed(2) + 'deg');
      stage.style.setProperty('--rx', (-py * 8).toFixed(2) + 'deg');
    });
    hero.addEventListener('pointerleave', function () {
      stage.style.setProperty('--ry', '0deg');
      stage.style.setProperty('--rx', '0deg');
    });
  }

  /* ---------- переключатель стилей значков ---------- */
  var demo = document.getElementById('styleDemo');
  var styleBtns = Array.prototype.slice.call(document.querySelectorAll('.style-btn'));
  var nameEl = document.getElementById('styleName');
  var noteEl = document.getElementById('styleNote');
  var STYLES = {
    standard: ['Обычные', 'Классические цветные значки приложений — как в iOS 18.'],
    dark: ['Тёмные', 'Графитовые значки для тёмных обоев.'],
    tinted: ['Тонированные', 'Один цвет на выбор — от синего до розового.'],
    mono: ['Чёрно-белые', 'Строгая монохромная сетка.'],
    liquid: ['Стеклянные', 'Эффект жидкого стекла iOS 26 с бликами.'],
    neon: ['Неон', 'Светящаяся неоновая кромка на тёмном фоне.'],
    gradient: ['Градиент', 'Яркие градиентные плитки.'],
    aurora: ['Аврора', 'Бирюзово-сиреневый перелив и светящаяся кромка.']
  };
  var order = ['standard', 'dark', 'tinted', 'mono', 'liquid', 'neon', 'gradient', 'aurora'];
  var curStyle = 'aurora';
  function setStyle(key) {
    if (!STYLES[key]) return;
    curStyle = key;
    if (demo) demo.setAttribute('data-style', key);
    styleBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-style') === key));
    });
    if (nameEl && STYLES[key]) nameEl.textContent = STYLES[key][0];
    if (noteEl && STYLES[key]) noteEl.textContent = STYLES[key][1];
  }
  if (demo && styleBtns.length) {
    setStyle('aurora');
    var touched = false;
    styleBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        touched = true;
        setStyle(b.getAttribute('data-style'));
      });
    });
    if (!reduce) {
      var styleSection = document.getElementById('styles');
      var styleVisible = false;
      if (styleSection && 'IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (en) { styleVisible = en.isIntersecting; });
        }, { threshold: 0.25 }).observe(styleSection);
      } else {
        styleVisible = true;
      }
      window.setInterval(function () {
        if (!styleVisible || touched) return;
        var idx = order.indexOf(curStyle);
        setStyle(order[(idx + 1) % order.length]);
      }, 3800);
    }
  }

  /* ---------- копирование SHA-256 ---------- */
  var copyBtn = document.getElementById('copyHash');
  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove('show'); }, 2200);
  }
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var shaEl = document.getElementById('sha');
      var text = shaEl ? shaEl.textContent.trim() : '';
      var done = function () { showToast('SHA-256 скопирован'); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
      } else {
        fallbackCopy(text, done);
      }
    });
  }
  function fallbackCopy(text, done) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-999px';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      ta.remove();
      if (ok) done(); else showToast('Не удалось скопировать');
    } catch (e) {
      showToast('Не удалось скопировать');
    }
  }

  /* ---------- аккордеон вопросов: открыт только один ---------- */
  var faqItems = Array.prototype.slice.call(document.querySelectorAll('.faq details'));
  faqItems.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (!d.open) return;
      faqItems.forEach(function (other) {
        if (other !== d && other.open) other.open = false;
      });
    });
  });

  /* ---------- подсветка активного пункта меню ---------- */
  var navAnchors = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
  var navSections = navAnchors.map(function (a) {
    return document.querySelector(a.getAttribute('href'));
  }).filter(Boolean);
  function spy() {
    var current = null;
    navSections.forEach(function (s) {
      if (s.getBoundingClientRect().top <= 130) current = s;
    });
    navAnchors.forEach(function (a) {
      a.classList.toggle('active', !!current && a.getAttribute('href') === '#' + current.id);
    });
  }
  if (navAnchors.length) {
    window.addEventListener('scroll', spy, { passive: true });
    spy();
  }

  /* ---------- копирование номера для MAX ---------- */
  var phoneBtn = document.getElementById('copyPhone');
  if (phoneBtn) {
    phoneBtn.addEventListener('click', function () {
      var num = phoneBtn.getAttribute('data-phone') || '+79771580607';
      var done = function () { showToast('Номер скопирован: +7 977 158-06-07'); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(num).then(done, function () { fallbackCopy(num, done); });
      } else {
        fallbackCopy(num, done);
      }
    });
  }

  /* ---------- год в подвале ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();

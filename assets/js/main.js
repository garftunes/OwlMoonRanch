(function(){
  "use strict";

  /* ============ PIXEL-ART OWL & MOON PRELOADER ============ */
  var canvas = document.getElementById('pixelCanvas');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    var W = canvas.width, H = canvas.height; // small native res, upscaled via CSS for pixelated look

    var stars = [];
    for (var i = 0; i < 16; i++) {
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H * 0.5,
        ph: Math.random() * Math.PI * 2,
        speed: 500 + Math.random() * 700
      });
    }

    function drawScene(t) {
      ctx.clearRect(0, 0, W, H);

      // night sky twinkle
      stars.forEach(function (s) {
        var a = 0.25 + 0.65 * Math.abs(Math.sin(t / s.speed + s.ph));
        ctx.fillStyle = 'rgba(245,239,225,' + a.toFixed(2) + ')';
        ctx.fillRect(Math.round(s.x), Math.round(s.y), 1, 1);
      });

      // moon
      ctx.fillStyle = '#F5EFE1';
      ctx.beginPath();
      ctx.arc(20, 16, 12, 0, Math.PI * 2);
      ctx.fill();

      // owl body + head silhouette (sits over the moon, like the ranch mark)
      ctx.fillStyle = '#1C1B17';
      ctx.beginPath();
      ctx.ellipse(20, 27, 7, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(20, 16.5, 5.8, 0, Math.PI * 2);
      ctx.fill();

      // ear tufts
      ctx.beginPath();
      ctx.moveTo(15.2, 13); ctx.lineTo(16.6, 7.5); ctx.lineTo(18.4, 12.6); ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(24.8, 13); ctx.lineTo(23.4, 7.5); ctx.lineTo(21.6, 12.6); ctx.closePath();
      ctx.fill();

      // wing shading lines
      ctx.strokeStyle = 'rgba(245,239,225,0.35)';
      ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.moveTo(15, 24); ctx.lineTo(15.5, 33); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(25, 24); ctx.lineTo(24.5, 33); ctx.stroke();

      // branch
      ctx.strokeStyle = '#4A3323';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(1, 35.5); ctx.lineTo(39, 32); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(29, 33.2); ctx.lineTo(37, 28.5); ctx.stroke();

      // blinking eyes
      var cycle = t % 3400;
      var closed = cycle > 3150;
      if (!closed) {
        ctx.fillStyle = '#F5EFE1';
        ctx.beginPath(); ctx.arc(17.4, 16, 1.05, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(22.6, 16, 1.05, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1C1B17';
        ctx.beginPath(); ctx.arc(17.4, 16, 0.4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(22.6, 16, 0.4, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.strokeStyle = '#1C1B17';
        ctx.lineWidth = 0.6;
        ctx.beginPath(); ctx.moveTo(16.4, 16); ctx.lineTo(18.4, 16); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(21.6, 16); ctx.lineTo(23.6, 16); ctx.stroke();
      }
    }

    if (reduceMotion) {
      drawScene(0);
    } else {
      (function loop(t) { drawScene(t); requestAnimationFrame(loop); })(0);
    }
  }

  var preloader = document.getElementById('preloader');
  var prePct = document.getElementById('prePct');
  var preBarFill = document.getElementById('preBarFill');

  function finishLoad() {
    if (!preloader) { document.body.classList.remove('loading'); return; }
    preloader.classList.add('hide');
    document.body.classList.remove('loading');
    setTimeout(function () { preloader.style.display = 'none'; }, 800);
  }

  var assetUrls = window.__OMR_PRELOAD_ASSETS__ || [];
  var total = assetUrls.length;
  var loaded = 0;
  var finished = false;

  function bump() {
    loaded++;
    var pct = total ? Math.min(100, Math.round((loaded / total) * 100)) : 100;
    if (prePct) prePct.textContent = pct + '%';
    if (preBarFill) preBarFill.style.width = pct + '%';
    if (loaded >= total && !finished) {
      finished = true;
      setTimeout(finishLoad, 350);
    }
  }

  if (total === 0) {
    finishLoad();
  } else {
    assetUrls.forEach(function (src) {
      var img = new Image();
      img.onload = bump;
      img.onerror = bump;
      img.src = src;
    });
  }
  // safety net in case an asset never fires load/error
  setTimeout(function () { if (!finished) { finished = true; finishLoad(); } }, 6000);

  /* ============ NAV ============ */
  var nav = document.getElementById('siteNav');
  function onNavScroll() {
    if (window.scrollY > 40) { nav.classList.add('scrolled'); }
    else { nav.classList.remove('scrolled'); }
  }
  if (nav) {
    window.addEventListener('scroll', onNavScroll, { passive: true });
    onNavScroll();
  }
  var navToggle = document.getElementById('navToggle');
  document.querySelectorAll('.nav-links a').forEach(function (a) {
    a.addEventListener('click', function () { if (navToggle) navToggle.checked = false; });
  });

  /* ============ HERO ZOOM-OUT ON SCROLL ============ */
  var heroBg = document.querySelector('.hero-bg');
  var heroContent = document.querySelector('.hero-content');
  var heroEl = document.querySelector('.hero');
  var ticking = false;

  function applyHeroScroll() {
    if (!heroBg || !heroEl) { ticking = false; return; }
    var vh = window.innerHeight;
    var y = window.scrollY;
    var p = Math.min(Math.max(y / (vh * 0.95), 0), 1); // 0 -> 1 over ~one viewport of scroll

    var scale = 1.18 - 0.18 * p;      // zooms out from 1.18 to 1.0
    heroBg.style.transform = 'scale(' + scale + ')';

    if (heroContent) {
      heroContent.style.opacity = String(1 - p * 1.15);
      heroContent.style.transform = 'translateY(' + (p * 46) + 'px) scale(' + (1 - p * 0.05) + ')';
    }
    ticking = false;
  }

  function onScrollHero() {
    if (!ticking) {
      requestAnimationFrame(applyHeroScroll);
      ticking = true;
    }
  }

  if (heroBg && !reduceMotion) {
    window.addEventListener('scroll', onScrollHero, { passive: true });
    applyHeroScroll();
  }

  /* ============ SCROLL REVEAL ============ */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); obs.unobserve(entry.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach(function (el) { obs.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }
})();

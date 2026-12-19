/* Washi Days — tiny vanilla JS: reveal, tear-off pad demo, paper sound */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll reveal
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add('in'); }); }

  // Video: hide frame fallback gracefully if missing
  var v = document.querySelector('.phone video');
  if (v) {
    v.addEventListener('error', function () { v.style.display = 'none'; }, true);
    var srcs = v.querySelectorAll('source');
    if (srcs.length) srcs[srcs.length - 1].addEventListener('error', function () { v.style.display = 'none'; });
    if (reduce) { v.removeAttribute('autoplay'); v.pause(); }
  }

  // ---- Tear-off pad ----
  var pad = document.getElementById('pad');
  if (!pad) return;
  var WD = ['日', '月', '火', '水', '木', '金', '土'];
  var WDEN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MOLD = ['睦月 Mutsuki', '如月 Kisaragi', '弥生 Yayoi', '卯月 Uzuki', '皐月 Satsuki', '水無月 Minazuki', '文月 Fumizuki', '葉月 Hazuki', '長月 Nagatsuki', '神無月 Kannazuki', '霜月 Shimotsuki', '師走 Shiwasu'];
  var ROKUYO = [['大安', 'Taian', 'Lucky all day'], ['赤口', 'Shakkō', 'Careful around noon'], ['先勝', 'Senshō', 'Good in the morning'],
    ['友引', 'Tomobiki', 'Share joy with friends'], ['先負', 'Senbu', 'Calm; better after noon'], ['仏滅', 'Butsumetsu', 'A quiet day']];
  var K = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  var N = 5, offset = 0, busy = false, soundOn = false, ctx = null;
  var base = new Date(); base.setHours(12, 0, 0, 0); // visitor's local today

  function lunar(d) { // lunar month/day via the browser's calendar data; null if unsupported
    try {
      var p = new Intl.DateTimeFormat('en-u-ca-chinese', { month: 'numeric', day: 'numeric' }).formatToParts(d), m, dd;
      p.forEach(function (x) { if (x.type === 'month') m = parseInt(x.value, 10); if (x.type === 'day') dd = parseInt(x.value, 10); });
      return (m && dd) ? { m: m, d: dd } : null;
    } catch (e) { return null; }
  }
  function build(i) {
    var d = new Date(base); d.setDate(base.getDate() + i);
    var wd = d.getDay(), l = lunar(d), r = l ? ROKUYO[(l.m + l.d) % 6] : null;
    var s = document.createElement('div');
    s.className = 'sheet' + (wd === 0 ? ' sun' : wd === 6 ? ' sat' : '');
    s.dataset.i = i;
    var mo = MOLD[d.getMonth()].split(' ');
    s.innerHTML = '<div class="mo"><b>' + (d.getMonth() + 1) + '月</b> ' + mo[0] + '</div>' +
      '<div class="num" aria-hidden="true">' + d.getDate() + '</div>' +
      '<div class="wd">' + WD[wd] + '曜日</div>' +
      '<div class="en">' + WDEN[wd] + ' · ' + d.toLocaleString('en', { month: 'long' }) + ' ' + d.getFullYear() + '</div>' +
      '<div class="foot">' + (r ? '<span class="hanko">' + r[0] + '</span><div><strong>' + r[1] + '</strong>' + r[2] + '</div><span class="lun">旧暦 ' + l.m + '/' + l.d + '</span>' : '<div>Old calendar details appear in the app.</div>') + '</div>';
    s.setAttribute('aria-label', WDEN[wd] + ' ' + d.getDate());
    return s;
  }
  function layout() {
    var list = pad.querySelectorAll('.sheet:not(.gone)');
    list.forEach(function (s, k) { s.dataset.pos = Math.min(k, 3); });
  }
  for (var k = 0; k < N; k++) pad.appendChild(build(offset + k));
  layout();
  var live = document.getElementById('pad-live');

  // paper sound: short band-passed noise burst, only after a user gesture and only when enabled
  function flick() {
    if (!soundOn) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      var dur = 0.32, n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), ch = buf.getChannelData(0);
      for (var i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n);
      var src = ctx.createBufferSource(); src.buffer = buf;
      var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.9;
      bp.frequency.setValueAtTime(1800, ctx.currentTime); bp.frequency.exponentialRampToValueAtTime(6200, ctx.currentTime + dur);
      var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 700;
      var g = ctx.createGain(); g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.5, ctx.currentTime + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      src.connect(bp); bp.connect(hp); hp.connect(g); g.connect(ctx.destination); src.start();
    } catch (e) { /* sound is optional */ }
  }
  function turn() {
    if (busy) return; busy = true;
    var top = pad.querySelector('.sheet:not(.gone)');
    flick();
    var i = +top.dataset.i;
    var next = build(i + N); pad.appendChild(next);
    top.classList.add('gone'); layout();
    var done = function () { if (top.parentNode) top.parentNode.removeChild(top); busy = false; layout(); };
    if (reduce) done(); else setTimeout(done, 800);
    if (live) live.textContent = pad.querySelector('.sheet:not(.gone)').getAttribute('aria-label');
  }
  // click / swipe up
  var y0 = null;
  pad.addEventListener('pointerdown', function (e) { y0 = e.clientY; });
  pad.addEventListener('pointerup', function (e) {
    if (y0 === null) return;
    var dy = e.clientY - y0; y0 = null;
    if (Math.abs(dy) < 8 || dy < -24) turn();
  });
  pad.addEventListener('pointercancel', function () { y0 = null; });
  pad.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); turn(); } });
  var b = document.getElementById('turn-btn'); if (b) b.addEventListener('click', turn);
  var t = document.getElementById('sound-btn');
  if (t) t.addEventListener('click', function () {
    soundOn = !soundOn; t.setAttribute('aria-pressed', soundOn);
    t.textContent = soundOn ? 'Sound: on' : 'Sound: off';
    if (soundOn) { var was = soundOn; flick(); }
  });
})();

/* =========================================================
   Vaishnavi's portfolio — vanilla JavaScript
   Sections: helpers · nav · progress · hero · reveal ·
   skills · cards · certificates · hobbies · contact
   ========================================================= */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Tiny sound (Web Audio, no files needed) ---------- */
  var audioCtx = null;
  function playNote(freq) {
    if (reduceMotion) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.12, audioCtx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.6);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(); osc.stop(audioCtx.currentTime + 0.65);
    } catch (e) { /* audio not available: ignore */ }
  }

  /* ---------- Mobile navigation ---------- */
  var toggle = $('#navToggle');
  var navEl = $('.nav nav');
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    navEl.classList.toggle('is-open', open);
  }
  toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
  $$('.nav__list a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Scroll progress + active section ---------- */
  var bar = $('#progressBar');
  var sections = $$('main .section');
  var links = $$('.nav__list a');
  var nowTrack = $('#nowTrack');
  var ticking = false;
  function onScroll() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + '%';
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  var secObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var id = en.target.id;
      links.forEach(function (a) {
        var on = a.getAttribute('href') === '#' + id;
        a.classList.toggle('is-active', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
      nowTrack.textContent = en.target.getAttribute('data-title');
    });
  }, { threshold: 0.5 });
  sections.forEach(function (s) { secObserver.observe(s); });

  /* ---------- Hero: split the title into letters ---------- */
  var idx = 0;
  $$('[data-split]').forEach(function (el) {
    var text = el.textContent;
    el.setAttribute('aria-label', text);
    el.textContent = '';
    text.split('').forEach(function (c) {
      var s = document.createElement('span');
      s.className = 'ch'; s.setAttribute('aria-hidden', 'true');
      s.style.setProperty('--i', idx++);
      s.textContent = c;
      el.appendChild(s);
    });
  });

  /* Floating objects play a note when clicked */
  $$('.floater, .channel').forEach(function (b) {
    b.addEventListener('click', function () {
      playNote(parseFloat(b.getAttribute('data-note')));
      if (b.classList.contains('floater')) {
        b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
      }
    });
  });

  /* ---------- Reveal on scroll ---------- */
  var revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('is-in'); revealObserver.unobserve(en.target); }
    });
  }, { threshold: 0.15 });
  $$('.reveal').forEach(function (el, i) {
    el.style.transitionDelay = (i % 3) * 80 + 'ms';
    revealObserver.observe(el);
  });

  /* ---------- Skills: build equaliser bars ---------- */
  $$('.channel').forEach(function (ch) {
    var level = parseInt(ch.getAttribute('data-level'), 10);
    var eq = $('.channel__eq', ch);
    for (var k = 0; k < 5; k++) {
      var i = document.createElement('i');
      i.style.height = (28 + k * 20) + 'px';
      i.style.setProperty('--k', k);
      if (k < level) i.className = 'on';
      eq.appendChild(i);
    }
    ch.addEventListener('click', function () {
      ch.classList.add('is-on');
      setTimeout(function () { ch.classList.remove('is-on'); }, 1500);
    });
  });

  /* ---------- Project cards: tap to flip on touch ---------- */
  $$('.pcard').forEach(function (card) {
    card.addEventListener('click', function (e) {
      if (e.target.closest('a')) return;
      card.classList.toggle('is-flipped');
    });
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.classList.toggle('is-flipped'); }
    });
  });

  /* ---------- Certificates lightbox ---------- */
  var modal = $('#modal');
  var modalImg = $('#modalImg');
  var modalCap = $('#modalCap');
  var lastFocus = null;
  function openModal(src, title, alt) {
    lastFocus = document.activeElement;
    modalImg.src = src; modalImg.alt = alt || title; modalCap.textContent = title;
    modal.hidden = false; document.body.style.overflow = 'hidden';
    $('#modalClose').focus();
  }
  function closeModal() {
    modal.hidden = true; modalImg.src = ''; document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  $$('.cert__thumb').forEach(function (b) {
    b.addEventListener('click', function () {
      openModal(b.getAttribute('data-full'), b.getAttribute('data-title'), $('img', b).alt);
    });
  });
  $('#modalClose').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

  /* ---------- Hobby: chessboard ---------- */
  var board = $('#chessboard');
  var pieces = ['♜', '♞', '♝', '♛', '♚', '♟'];
  for (var r = 0; r < 8; r++) {
    for (var c = 0; c < 8; c++) {
      var sq = document.createElement('button');
      sq.type = 'button';
      sq.className = (r + c) % 2 === 0 ? 'light' : 'dark';
      sq.setAttribute('aria-label', 'Square ' + 'abcdefgh'[c] + (8 - r));
      sq.addEventListener('click', function () {
        var cur = this.getAttribute('data-p');
        var next = cur === null ? 0 : parseInt(cur, 10) + 1;
        if (next >= pieces.length) { this.removeAttribute('data-p'); this.textContent = ''; }
        else { this.setAttribute('data-p', next); this.textContent = pieces[next]; }
      });
      board.appendChild(sq);
    }
  }

  /* ---------- Hobby: music visualiser ---------- */
  var player = $('.player');
  var playBtn = $('#playBtn');
  var bars = $('#playerBars');
  for (var b = 0; b < 16; b++) { var bi = document.createElement('i'); bi.style.setProperty('--k', b); bars.appendChild(bi); }
  playBtn.addEventListener('click', function () {
    var on = player.classList.toggle('is-playing');
    playBtn.setAttribute('aria-pressed', String(on));
    playBtn.textContent = on ? '❚❚' : '▶';
    playBtn.setAttribute('aria-label', on ? 'Pause visualiser' : 'Play visualiser');
  });

  /* ---------- Hobby: cricket ---------- */
  var pitch = $('#pitch');
  var ball = $('#ball');
  var msg = $('#pitchMsg');
  var results = ['Bowled! 🎯', 'Four! 🏏', 'Six! 🚀', 'Dot ball', 'Caught!'];
  var busy = false;
  pitch.addEventListener('click', function () {
    if (busy) return;
    busy = true; msg.textContent = 'Bowling...';
    ball.classList.remove('bowl'); void ball.offsetWidth; ball.classList.add('bowl');
    setTimeout(function () {
      msg.textContent = results[Math.floor(Math.random() * results.length)];
      ball.classList.remove('bowl'); busy = false;
    }, reduceMotion ? 50 : 950);
  });

  /* ---------- Hobby: film strip ---------- */
  var film = $('#film');
  film.addEventListener('click', function () { film.classList.toggle('is-rolling'); });
  film.addEventListener('keydown', function (e) { if (e.key === 'Enter') film.classList.toggle('is-rolling'); });

  /* ---------- Contact: copy email ---------- */
  var copyBtn = $('#copyEmail');
  var copyMsg = $('#copyMsg');
  copyBtn.addEventListener('click', function () {
    var email = copyBtn.getAttribute('data-email');
    function done(ok) { copyMsg.textContent = ok ? 'Email copied!' : 'Could not copy. Please copy it manually: ' + email; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(function () { done(true); }, function () { done(false); });
    } else { done(false); }
  });

  /* ---------- Custom cursor (desktop) ---------- */
  var cursor = $('.cursor');
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduceMotion) {
    window.addEventListener('mousemove', function (e) {
      cursor.style.transform = 'translate(' + (e.clientX - 9) + 'px,' + (e.clientY - 9) + 'px)';
    }, { passive: true });
    document.addEventListener('mouseover', function (e) {
      cursor.classList.toggle('is-active', !!e.target.closest('a, button, .pcard'));
    });
  }
})();

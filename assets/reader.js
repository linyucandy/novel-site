(function () {
  'use strict';

  var chapters = Array.prototype.slice.call(document.querySelectorAll('.chapter'));
  if (!chapters.length) return;

  var tocBox = document.getElementById('toc');
  var progress = document.querySelector('.progress');
  var article = document.getElementById('article');
  var themeBtn = document.getElementById('btn-theme');
  var tocBtn = document.getElementById('btn-toc');
  var tocEl = document.getElementById('toc');
  var fontBtns = document.querySelectorAll('[data-font]');
  var current = 0;
  var lastVol = '';

  // ---------- 目录 ----------
  var frag = document.createDocumentFragment();
  chapters.forEach(function (ch, i) {
    var vol = ch.dataset.vol || '';
    if (vol && vol !== lastVol) {
      var v = document.createElement('div');
      v.className = 'toc-vol';
      var s = document.createElement('span');
      s.textContent = vol;
      v.appendChild(s);
      frag.appendChild(v);
      lastVol = vol;
    }
    var a = document.createElement('a');
    a.href = '#' + ch.id;
    a.dataset.index = i;
    a.innerHTML = '<span class="num">' + (ch.dataset.num || '') + '</span><span>' + ch.dataset.title + '</span>';
    a.addEventListener('click', function (e) {
      e.preventDefault();
      show(i, true);
      if (window.innerWidth <= 1080) tocEl.classList.remove('open');
    });
    frag.appendChild(a);
  });
  tocBox.appendChild(frag);

  function tocLinks() {
    return Array.prototype.slice.call(tocBox.querySelectorAll('a'));
  }

  // ---------- 章节切换 ----------
  function show(i, push) {
    i = Math.max(0, Math.min(chapters.length - 1, i));
    chapters[current].classList.remove('active');
    chapters[i].classList.add('active');
    current = i;
    tocLinks().forEach(function (a) {
      a.classList.toggle('active', Number(a.dataset.index) === i);
    });
    var active = tocBox.querySelector('a.active');
    if (active) {
      var box = tocBox.getBoundingClientRect();
      var rect = active.getBoundingClientRect();
      if (rect.top < box.top + 40 || rect.bottom > box.bottom - 40) {
        active.scrollIntoView({ block: 'center' });
      }
    }
    if (push) {
      history.replaceState(null, '', '#' + chapters[i].id);
    }
    window.scrollTo({ top: 0, behavior: 'instant' in document.documentElement.style ? 'instant' : 'auto' });
    document.title = chapters[i].dataset.title + ' · 糖是凉的';
    updateProgress();
    // 翻页按钮
    var prev = document.querySelector('.pager.prev');
    var next = document.querySelector('.pager.next');
    if (prev) {
      prev.dataset.empty = i === 0 ? '1' : '0';
      if (i > 0) {
        prev.querySelector('strong').textContent = chapters[i - 1].dataset.title;
        prev.dataset.target = i - 1;
      }
    }
    if (next) {
      next.dataset.empty = i === chapters.length - 1 ? '1' : '0';
      if (i < chapters.length - 1) {
        next.querySelector('strong').textContent = chapters[i + 1].dataset.title;
        next.dataset.target = i + 1;
      }
    }
  }

  document.querySelectorAll('.pager').forEach(function (p) {
    p.addEventListener('click', function () {
      if (p.dataset.empty === '1') return;
      show(Number(p.dataset.target), true);
    });
  });

  // ---------- 阅读进度 ----------
  function updateProgress() {
    if (!progress) return;
    var el = chapters[current];
    var chMax = el.offsetHeight - window.innerHeight + 200;
    var pct = chMax > 0 ? (window.scrollY / chMax) * 100 : 100;
    progress.style.width = Math.max(0, Math.min(100, pct)) + '%';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });

  // ---------- 字号 ----------
  var size = Number(localStorage.getItem('tsl-font') || 18);
  function applyFont(s) {
    size = Math.max(15, Math.min(24, s));
    document.documentElement.style.setProperty('--read-size', size + 'px');
    localStorage.setItem('tsl-font', size);
  }
  applyFont(size);
  fontBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyFont(size + (btn.dataset.font === 'up' ? 1 : -1));
    });
  });

  // ---------- 主题 ----------
  var theme = localStorage.getItem('tsl-theme') || 'paper';
  function applyTheme(t) {
    theme = t;
    document.body.dataset.theme = t;
    if (themeBtn) themeBtn.textContent = t === 'night' ? '日间' : '夜间';
    localStorage.setItem('tsl-theme', t);
  }
  applyTheme(theme);
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      applyTheme(theme === 'night' ? 'paper' : 'night');
    });
  }

  // ---------- 目录开关 ----------
  if (tocBtn) {
    tocBtn.addEventListener('click', function () {
      tocEl.classList.toggle('open');
    });
    document.addEventListener('click', function (e) {
      if (window.innerWidth > 1080) return;
      if (!tocEl.contains(e.target) && e.target !== tocBtn && tocEl.classList.contains('open')) {
        tocEl.classList.remove('open');
      }
    });
  }

  // ---------- 键盘 ----------
  document.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') show(current + 1, true);
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') show(current - 1, true);
  });

  // ---------- 初始章节 ----------
  var start = 0;
  if (location.hash) {
    var idx = chapters.findIndex(function (c) { return '#' + c.id === location.hash; });
    if (idx >= 0) start = idx;
  } else {
    start = Number(localStorage.getItem('tsl-last') || 0) || 0;
  }
  chapters.forEach(function (ch, i) { ch.classList.toggle('active', i === start); });
  current = start;
  show(start, false);

  window.addEventListener('scroll', function () {
    localStorage.setItem('tsl-last', current);
  }, { passive: true });
})();

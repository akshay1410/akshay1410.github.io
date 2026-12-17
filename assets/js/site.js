(function () {
  var root = document.documentElement;

  // Theme toggle
  var toggle = document.getElementById('theme-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var current = root.getAttribute('data-theme') ||
        (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      var next = current === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  // Mobile menu
  var navToggle = document.getElementById('nav-toggle');
  var siteHeader = document.getElementById('site-header');
  if (navToggle && siteHeader) {
    var setNav = function (open) {
      siteHeader.classList.toggle('nav-open', open);
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    navToggle.addEventListener('click', function () {
      setNav(!siteHeader.classList.contains('nav-open'));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && siteHeader.classList.contains('nav-open')) {
        setNav(false);
        navToggle.focus();
      }
    });
    document.addEventListener('click', function (e) { if (!siteHeader.contains(e.target)) setNav(false); });
    var navLinks = siteHeader.querySelectorAll('.nav a');
    Array.prototype.forEach.call(navLinks, function (a) { a.addEventListener('click', function () { setNav(false); }); });
  }

  // Articles page: search and topic filter
  var list = document.getElementById('post-list');
  if (list) {
    var items = Array.prototype.slice.call(list.querySelectorAll('.post-item'));
    var input = document.getElementById('post-search');
    var chips = document.querySelectorAll('.filter-chips .chip');
    var empty = document.getElementById('no-results');
    var topic = 'all';

    var apply = function () {
      var q = (input.value || '').trim().toLowerCase();
      var shown = 0;
      items.forEach(function (li) {
        var topics = (li.getAttribute('data-topics') || '').split(' ');
        var okTopic = topic === 'all' || topics.indexOf(topic) !== -1;
        var okText = !q || (li.getAttribute('data-text') || '').indexOf(q) !== -1;
        var show = okTopic && okText;
        li.hidden = !show;
        if (show) shown++;
      });
      if (empty) empty.hidden = shown !== 0;
    };

    if (input) input.addEventListener('input', apply);
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        topic = chip.getAttribute('data-topic');
        chips.forEach(function (c) { c.classList.toggle('is-active', c === chip); });
        apply();
      });
    });
  }

  // Post page: copy link, view count, giscus theme sync
  var copyBtn = document.getElementById('copy-link');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var url = copyBtn.getAttribute('data-url');
      var done = function () {
        var old = copyBtn.textContent;
        copyBtn.textContent = 'Copied';
        setTimeout(function () { copyBtn.textContent = old; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done, function () { window.prompt('Copy this link', url); });
      } else {
        window.prompt('Copy this link', url);
      }
    });
  }

  var views = document.getElementById('views');
  var viewsLabel = document.getElementById('views-count');
  if (!views) { views = document.getElementById('page-views'); viewsLabel = views; }
  var gc = document.querySelector('script[data-goatcounter]');
  if (views && viewsLabel && gc && window.fetch) {
    var endpoint = gc.getAttribute('data-goatcounter').replace(/\/count$/, '');
    // GoatCounter stores paths without the trailing slash
    var path = location.pathname.replace(/\/$/, '') || '/';
    var show = function (n) {
      viewsLabel.textContent = n + (String(n) === '1' ? ' view' : ' views');
      views.hidden = false;
    };
    var load = function (attempt) {
      // GoatCounter answers 404 for a path with no recorded hits yet
      fetch(endpoint + '/counter/' + encodeURIComponent(path) + '.json?start=2020-01-01')
        .then(function (r) { return r.ok ? r.json() : (r.status === 404 ? { count: '0' } : null); })
        .then(function (d) {
          if (!d) return;
          if (d.count === '0' && attempt < 2) { setTimeout(function () { load(attempt + 1); }, 3000); return; }
          show(d.count);
        })
        .catch(function () {});
    };
    // Wait a moment so the visit that just loaded the page is counted first
    setTimeout(function () { load(0); }, 1500);
  }

  if (toggle) {
    toggle.addEventListener('click', function () {
      var frame = document.querySelector('iframe.giscus-frame');
      if (!frame) return;
      var theme = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      frame.contentWindow.postMessage({ giscus: { setConfig: { theme: theme } } }, 'https://giscus.app');
    });
  }

  // Post page: heading anchors, table of contents, reading progress
  var body = document.getElementById('post-body');
  if (body) {
    var headings = Array.prototype.slice.call(body.querySelectorAll('h2, section.control > h3'));

    headings.forEach(function (h, i) {
      if (!h.id) {
        h.id = (h.textContent || 'section').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section-' + i;
      }
      var a = document.createElement('a');
      a.className = 'anchor';
      a.href = '#' + h.id;
      a.setAttribute('aria-label', 'Link to this section');
      a.textContent = '#';
      h.appendChild(a);
    });

    var article = document.querySelector('.post-layout');
    if (article && headings.length > 1) {
      var aside = document.createElement('nav');
      aside.className = 'toc';
      aside.setAttribute('aria-label', 'On this page');
      var html = '<p>On this page</p><ul>';
      headings.forEach(function (h) {
        var label = h.textContent.replace(/#$/, '');
        html += '<li' + (h.tagName === 'H3' ? ' class="sub"' : '') + '><a href="#' + h.id + '">' + label.replace(/</g, '&lt;') + '</a></li>';
      });
      aside.innerHTML = html + '</ul>';
      article.appendChild(aside);

      if ('IntersectionObserver' in window) {
        var links = aside.querySelectorAll('a');
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              links.forEach(function (l) {
                l.classList.toggle('is-current', l.getAttribute('href') === '#' + entry.target.id);
              });
            }
          });
        }, { rootMargin: '-10% 0px -80% 0px' });
        headings.forEach(function (h) { io.observe(h); });
      }
    }

    var bar = document.getElementById('progress');
    if (bar) {
      var update = function () {
        var rect = body.getBoundingClientRect();
        var total = rect.height - window.innerHeight * 0.5;
        var done = Math.min(Math.max(-rect.top + window.innerHeight * 0.25, 0), total);
        bar.style.width = (total > 0 ? (done / total) * 100 : 0) + '%';
      };
      window.addEventListener('scroll', update, { passive: true });
      window.addEventListener('resize', update);
      update();
    }

    // Collapsible contents list for screens too narrow for the side rail
    if (headings.length > 2) {
      var det = document.createElement('details');
      det.className = 'toc-inline';
      var sum = document.createElement('summary');
      sum.textContent = 'On this page';
      det.appendChild(sum);
      var ul = document.createElement('ul');
      headings.forEach(function (h) {
        var li = document.createElement('li');
        if (h.tagName === 'H3') li.className = 'sub';
        var a = document.createElement('a');
        a.href = '#' + h.id;
        a.textContent = h.textContent.replace(/#$/, '');
        a.addEventListener('click', function () { det.open = false; });
        li.appendChild(a);
        ul.appendChild(li);
      });
      det.appendChild(ul);
      body.parentNode.insertBefore(det, body);
    }

    // Copy buttons on code blocks
    Array.prototype.forEach.call(body.querySelectorAll('pre'), function (pre) {
      if (pre.parentNode.classList.contains('code-wrap')) return;
      var wrap = document.createElement('div');
      wrap.className = 'code-wrap';
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'code-copy';
      btn.textContent = 'Copy';
      btn.setAttribute('aria-label', 'Copy code to clipboard');
      btn.addEventListener('click', function () {
        var text = pre.innerText;
        var done = function (ok) {
          btn.textContent = ok ? 'Copied' : 'Press Ctrl+C';
          setTimeout(function () { btn.textContent = 'Copy'; }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
        } else { done(false); }
      });
      wrap.appendChild(btn);
    });
  }

  // Hint on diagrams that scroll sideways on narrow screens
  var hintDiagrams = function () {
    Array.prototype.forEach.call(document.querySelectorAll('figure.diagram'), function (fig) {
      var hint = fig.querySelector('.scroll-hint');
      var overflow = fig.scrollWidth > fig.clientWidth + 4;
      if (overflow && !hint) {
        hint = document.createElement('p');
        hint.className = 'scroll-hint';
        hint.textContent = 'Scroll sideways to see the whole diagram.';
        fig.insertBefore(hint, fig.firstChild);
      } else if (!overflow && hint) {
        hint.remove();
      }
    });
  };
  hintDiagrams();
  window.addEventListener('resize', hintDiagrams);

  // Search palette: opens with "/" or Ctrl/Cmd+K, or the header button
  var palette = document.getElementById('palette');
  if (palette && typeof palette.showModal === 'function') {
    var pInput = document.getElementById('palette-input');
    var pList = document.getElementById('palette-results');
    var pEmpty = document.getElementById('palette-empty');
    var pClose = document.getElementById('palette-close');
    var pOpener = document.getElementById('search-toggle');
    var index = null;
    var loading = false;
    var active = -1;
    var shown = [];
    var returnTo = null;

    var load = function (cb) {
      if (index) return cb();
      if (loading) return;
      loading = true;
      fetch(palette.getAttribute('data-index'))
        .then(function (r) { return r.json(); })
        .then(function (data) {
          index = data.map(function (d) {
            return { d: d, t: d.t.toLowerCase(), s: (d.s || '').toLowerCase(), x: (d.x || '').toLowerCase() };
          });
          loading = false;
          cb();
        })
        .catch(function () { loading = false; pEmpty.textContent = 'Search is unavailable right now.'; pEmpty.hidden = false; });
    };

    var setActive = function (i) {
      var rows = pList.children;
      if (!rows.length) { active = -1; pInput.removeAttribute('aria-activedescendant'); return; }
      active = (i + rows.length) % rows.length;
      Array.prototype.forEach.call(rows, function (li, n) {
        var on = n === active;
        li.classList.toggle('is-active', on);
        li.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      pInput.setAttribute('aria-activedescendant', rows[active].id);
      rows[active].scrollIntoView({ block: 'nearest' });
    };

    var render = function () {
      var q = pInput.value.trim().toLowerCase();
      var terms = q.split(/\s+/).filter(Boolean);
      var hits = [];
      (index || []).forEach(function (e) {
        if (!terms.length) { if (e.d.k === 'Article' || e.d.k === 'Framework') hits.push({ e: e, score: 0 }); return; }
        var score = 0;
        for (var i = 0; i < terms.length; i++) {
          var term = terms[i];
          var s = (e.t.indexOf(term) !== -1 ? 10 : 0) + (e.s.indexOf(term) !== -1 ? 4 : 0) + (e.x.indexOf(term) !== -1 ? 1 : 0);
          if (!s) return;
          score += s;
        }
        hits.push({ e: e, score: score });
      });
      hits.sort(function (a, b) { return b.score - a.score; });
      shown = hits.slice(0, 8);
      pList.textContent = '';
      shown.forEach(function (h, n) {
        var li = document.createElement('li');
        li.id = 'palette-opt-' + n;
        li.setAttribute('role', 'option');
        var a = document.createElement('a');
        a.href = h.e.d.u;
        var kind = document.createElement('span');
        kind.className = 'palette-kind';
        kind.textContent = h.e.d.k;
        var title = document.createElement('span');
        title.className = 'palette-title';
        title.textContent = h.e.d.t;
        a.appendChild(kind);
        a.appendChild(title);
        if (h.e.d.s) {
          var sum = document.createElement('span');
          sum.className = 'palette-sum';
          sum.textContent = h.e.d.s;
          a.appendChild(sum);
        }
        li.appendChild(a);
        pList.appendChild(li);
      });
      pEmpty.textContent = 'No matches.';
      pEmpty.hidden = shown.length > 0;
      setActive(0);
    };

    var openPalette = function () {
      if (palette.open) return;
      returnTo = document.activeElement;
      palette.showModal();
      pInput.value = '';
      load(render);
      pInput.focus();
    };

    palette.addEventListener('close', function () {
      if (returnTo && returnTo.focus) returnTo.focus();
    });
    palette.addEventListener('click', function (e) { if (e.target === palette) palette.close(); });
    pClose.addEventListener('click', function () { palette.close(); });
    pInput.addEventListener('input', function () { if (index) render(); });
    pInput.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
      else if (e.key === 'Enter') {
        e.preventDefault();
        var a = pList.children[active] && pList.children[active].querySelector('a');
        if (a) window.location.href = a.href;
      }
    });
    if (pOpener) pOpener.addEventListener('click', openPalette);
    document.addEventListener('keydown', function (e) {
      var tag = (e.target && e.target.tagName) || '';
      var typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable);
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); openPalette(); }
      else if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); openPalette(); }
    });
    // A link to a page section in the same page should also close the dialog
    pList.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a');
      if (a && a.pathname === location.pathname) palette.close();
    });
  } else {
    var opener = document.getElementById('search-toggle');
    if (opener) opener.hidden = true;
  }
})();

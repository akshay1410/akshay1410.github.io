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
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setNav(false); });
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
  }
})();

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

  // Writing page: search and topic filter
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

  // Post page: heading anchors, table of contents, reading progress
  var body = document.getElementById('post-body');
  if (body) {
    var headings = Array.prototype.slice.call(body.querySelectorAll('h2'));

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
        html += '<li><a href="#' + h.id + '">' + label.replace(/</g, '&lt;') + '</a></li>';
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

---
layout: default
---
<section class="hero wrap">
  <div class="hero-copy">
    <p class="byline">
      {% if site.author.photo %}<img class="byline-photo" src="{{ site.author.photo | relative_url }}" alt="" width="44" height="44">{% endif %}
      <span><strong>{{ site.author.name }}</strong><br>{{ site.author.role }}</span>
    </p>
    <h1>Governing AI agents and the tools they use.</h1>
    <p class="lede">
      I work on how autonomous agents and the Model Context Protocol (MCP)
      can be controlled, audited and trusted inside real organisations.
      This is where I write the reasoning down.
    </p>
    <div class="actions">
      <a class="btn btn-primary" href="{{ '/start/' | relative_url }}">Start here</a>
      <a class="btn btn-secondary" href="{{ '/writing/' | relative_url }}">Read the articles</a>
    </div>
  </div>
  <figure class="hero-figure">
    {% include control-plane.html %}
    <figcaption>A governance layer between agents and the tools they call.</figcaption>
  </figure>
</section>

<section class="wrap section" aria-labelledby="start-with">
  <div class="section-head">
    <h2 id="start-with">Start with</h2>
  </div>
  <ol class="card-grid start-three">
    <li class="card">
      <span class="card-num">If you are new to this</span>
      <a class="card-title" href="{% post_url 2026-12-16-what-ai-governance-covers %}">What AI governance covers</a>
      <span class="card-sum">The three layers, the main reference documents, and what changes when a system can act.</span>
    </li>
    <li class="card">
      <span class="card-num">If you build or run agents</span>
      <a class="card-title" href="{% post_url 2026-12-16-the-control-map %}">The control map</a>
      <span class="card-sum">Five controls on the path of a tool call, and a checklist to run on any agent.</span>
    </li>
    <li class="card">
      <span class="card-num">If you want the reference</span>
      <a class="card-title" href="{{ '/framework/' | relative_url }}">The framework</a>
      <span class="card-sum">What to build, where it lives, how it fails and how to test it, with a worked example.</span>
    </li>
  </ol>
</section>

{% assign foundations = site.posts | where: "series", "foundations" | sort: "series_order" %}
{% if foundations.size > 0 %}
<section class="wrap section">
  <div class="section-head">
    <h2>Foundations</h2>
    <a href="{{ '/start/' | relative_url }}">Reading path &rarr;</a>
  </div>
  <p class="muted">{{ site.data.series.foundations.description }}</p>
  <ol class="card-grid">
    {% for post in foundations %}
    <li class="card">
      <span class="card-num">{% if post.series_order < 10 %}0{% endif %}{{ post.series_order }}</span>
      <a class="card-title" href="{{ post.url | relative_url }}">{{ post.title }}</a>
      <span class="card-sum">{{ post.summary }}</span>
    </li>
    {% endfor %}
  </ol>
</section>
{% endif %}

<section class="wrap section">
  <div class="section-head">
    <h2>Articles</h2>
    <a href="{{ '/writing/' | relative_url }}">All articles &rarr;</a>
  </div>

  {% assign latest = site.posts | where_exp: "p", "p.series == nil" %}
  {% if latest.size > 0 %}
    {% assign lead = latest | first %}
    <article class="feature">
      <p class="meta"><span class="tag">Latest</span> <time datetime="{{ lead.date | date_to_xmlschema }}">{{ lead.date | date: "%-d %B %Y" }}</time> <span aria-hidden="true">&middot;</span> {{ lead.content | strip_html | number_of_words | divided_by: 220 | plus: 1 }} min read</p>
      <h3><a href="{{ lead.url | relative_url }}">{{ lead.title }}</a></h3>
      {% if lead.summary %}<p>{{ lead.summary }}</p>{% endif %}
    </article>
    {% if latest.size > 1 %}
    <ul class="post-list">
      {% for post in latest offset:1 limit:4 %}
      <li class="post-item">
        <p class="meta"><time datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: "%-d %B %Y" }}</time></p>
        <h3><a href="{{ post.url | relative_url }}">{{ post.title }}</a></h3>
      </li>
      {% endfor %}
    </ul>
    {% endif %}
  {% else %}
    <p class="muted">First articles are in preparation. Planned:</p>
    <ol class="plan">
      {% for item in site.data.upcoming limit:3 %}
      <li>
        <span class="plan-title">{{ item.title }}</span>
        <span class="plan-sum">{{ item.summary }}</span>
      </li>
      {% endfor %}
    </ol>
  {% endif %}
</section>

<section class="wrap section">
  <div class="section-head">
    <h2>Topics</h2>
    <a href="{{ '/topics/' | relative_url }}">All topics &rarr;</a>
  </div>
  <ul class="topic-rows">
    {% for t in site.data.topics %}
    <li>
      <a class="topic-name" href="{{ '/topics/' | relative_url }}#{{ t.slug }}">{{ t.title }}</a>
      <span class="topic-desc">{{ t.description }}</span>
    </li>
    {% endfor %}
  </ul>
</section>

<section class="wrap section">
  <div class="callout">
    <div>
      <h2>A working model</h2>
      <p>
        Five questions that every agent deployment should be able to answer:
        who is acting, may this call run, must a person confirm it, what can
        it reach if it misbehaves, and what evidence remains.
      </p>
    </div>
    <a class="btn btn-secondary" href="{{ '/framework/' | relative_url }}">Read the framework</a>
  </div>
</section>


<div class="wrap">
  {% include subscribe.html %}
</div>

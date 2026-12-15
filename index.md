---
layout: default
---
<section class="hero wrap">
  <div class="hero-copy">
    <p class="kicker">AI governance</p>
    <h1>Governing AI agents and the tools they use.</h1>
    <p class="lede">
      I work on how autonomous agents and the Model Context Protocol (MCP)
      can be controlled, audited and trusted inside real organisations.
      This is where I write the reasoning down.
    </p>
    <div class="actions">
      <a class="btn btn-primary" href="{{ '/writing/' | relative_url }}">Read the articles</a>
      <a class="btn btn-secondary" href="{{ '/framework/' | relative_url }}">The framework</a>
    </div>
  </div>
  <figure class="hero-figure">
    {% include control-plane.html %}
    <figcaption>A governance layer between agents and the tools they call.</figcaption>
  </figure>
</section>

<section class="wrap section">
  <div class="section-head">
    <h2>Articles</h2>
    <a href="{{ '/writing/' | relative_url }}">All articles &rarr;</a>
  </div>

  {% if site.posts.size > 0 %}
    {% assign lead = site.posts | first %}
    <article class="feature">
      <p class="meta"><time datetime="{{ lead.date | date_to_xmlschema }}">{{ lead.date | date: "%-d %B %Y" }}</time></p>
      <h3><a href="{{ lead.url | relative_url }}">{{ lead.title }}</a></h3>
      {% if lead.summary %}<p>{{ lead.summary }}</p>{% endif %}
    </article>
    {% if site.posts.size > 1 %}
    <ul class="post-list">
      {% for post in site.posts offset:1 limit:4 %}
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
        who is acting, what may it do, which rules apply, when does a human
        step in, and what evidence remains.
      </p>
    </div>
    <a class="btn btn-secondary" href="{{ '/framework/' | relative_url }}">Read the framework</a>
  </div>
</section>

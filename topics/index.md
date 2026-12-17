---
layout: default
title: Topics
permalink: /topics/
---
<div class="wrap wrap-mid">
  <header class="page-header">
    <h1>Topics</h1>
    <p class="lede">The problems I work on and write about.</p>
  </header>

  {% for t in site.data.topics %}
  <section class="topic" id="{{ t.slug }}">
    <h2>{{ t.title }}</h2>
    {% assign tposts = site.posts | where_exp: "p", "p.topics contains t.slug" %}
    <p class="meta">{{ tposts.size }} article{% if tposts.size != 1 %}s{% endif %}</p>
    <p>{{ t.description }}</p>
    {% if tposts.size > 0 %}
      <ul class="post-list compact">
        {% for p in tposts %}
        <li class="post-item">
          <h3><a href="{{ p.url | relative_url }}">{{ p.title }}</a></h3>
          <p class="meta">{{ p.date | date: "%-d %B %Y" }}</p>
        </li>
        {% endfor %}
      </ul>
    {% else %}
      {% assign planned = site.data.upcoming | where: "topic", t.slug %}
      {% if planned.size > 0 %}
      <p class="muted small">In preparation:</p>
      <ul class="plain-list">
        {% for item in planned %}<li>{{ item.title }}</li>{% endfor %}
      </ul>
      {% endif %}
    {% endif %}
  </section>
  {% endfor %}
</div>

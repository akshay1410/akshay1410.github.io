---
layout: default
title: Articles
permalink: /writing/
---
<div class="wrap wrap-mid">
  <header class="page-header">
    <h1>Articles</h1>
    <p class="lede">Articles on governing AI agents and the infrastructure they depend on.</p>
  </header>

  {% if site.posts.size > 0 %}
  <div class="filters" id="filters">
    <label class="sr-only" for="post-search">Search articles</label>
    <input id="post-search" class="search" type="search" placeholder="Search articles" autocomplete="off">
    <div class="filter-chips" role="group" aria-label="Filter by topic">
      <button type="button" class="chip is-active" data-topic="all">All</button>
      {% for t in site.data.topics %}
      <button type="button" class="chip" data-topic="{{ t.slug }}">{{ t.title }}</button>
      {% endfor %}
    </div>
  </div>

  {% assign series_posts = site.posts | where_exp: "p", "p.series" | sort: "series_order" %}
  {% assign other_posts = site.posts | where_exp: "p", "p.series == nil" %}
  {% assign ordered_posts = series_posts | concat: other_posts %}
  <ul class="post-list" id="post-list">
    {% for post in ordered_posts %}
    <li class="post-item" data-topics="{{ post.topics | join: ' ' }}" data-text="{{ post.title | append: ' ' | append: post.summary | downcase | escape }}">
      <p class="meta">
        {% if post.series %}<span class="meta-series">Foundations, part {{ post.series_order }}</span> <span aria-hidden="true">&middot;</span> {% endif %}<time datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: "%-d %B %Y" }}</time>
        <span aria-hidden="true">&middot;</span> {{ post.content | strip_html | number_of_words | divided_by: 220 | plus: 1 }} min read
      </p>
      <h3><a href="{{ post.url | relative_url }}">{{ post.title }}</a></h3>
      {% if post.summary %}<p>{{ post.summary }}</p>{% endif %}
    </li>
    {% endfor %}
  </ul>
  <p class="muted" id="no-results" hidden>No articles match.</p>

  {% else %}
  <p class="muted">The first articles are in preparation. Planned:</p>
  <ol class="plan">
    {% for item in site.data.upcoming %}
    {% assign tp = site.data.topics | where: "slug", item.topic | first %}
    <li>
      <span class="plan-title">{{ item.title }}</span>
      <span class="plan-sum">{{ item.summary }}</span>
      <span class="plan-topic">{{ tp.title }}</span>
    </li>
    {% endfor %}
  </ol>
  <p class="muted">Follow on <a href="{{ site.linkedin_url }}">LinkedIn</a> or subscribe to the <a href="{{ '/feed.xml' | relative_url }}">RSS feed</a> to see them as they land.</p>
  {% endif %}
</div>

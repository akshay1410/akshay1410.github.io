---
layout: default
title: Start here
permalink: /start/
---
<div class="wrap wrap-mid">
  <header class="page-header">
    <h1>Start here</h1>
    <p class="lede">A reading path for governing AI agents and the tools they use. It starts from what a language model is and ends with a map of the controls that matter. No prior knowledge is assumed.</p>
  </header>

  <section class="start-block">
    <h2>Foundations</h2>
    <p class="muted">{{ site.data.series.foundations.description }}</p>
    {% assign foundations = site.posts | where: "series", "foundations" | sort: "series_order" %}
    <ol class="start-list">
      {% for post in foundations %}
      <li>
        <a class="start-title" href="{{ post.url | relative_url }}">{{ post.title }}</a>
        <span class="start-sum">{{ post.summary }}</span>
        <span class="start-meta">{{ post.content | strip_html | number_of_words | divided_by: 220 | plus: 1 }} min read</span>
      </li>
      {% endfor %}
    </ol>
  </section>

  <section class="start-block">
    <h2>Going deeper</h2>
    <p class="muted">Essays on one problem at a time. Start with the first if you already work with agents.</p>
    <ul class="start-list plain">
      {% assign deep = site.posts | where_exp: "p", "p.series == nil" %}
      {% for post in deep %}
      <li>
        <a class="start-title" href="{{ post.url | relative_url }}">{{ post.title }}</a>
        <span class="start-sum">{{ post.summary }}</span>
      </li>
      {% endfor %}
    </ul>
  </section>

  <section class="start-block">
    <h2>Planned</h2>
    <p class="muted">Articles in preparation, in the order I expect to publish them. Topics and order may change.</p>
    <ol class="plan">
      {% for item in site.data.upcoming %}
      <li>
        <span class="plan-title">{{ item.title }}</span>
        <span class="plan-sum">{{ item.summary }}</span>
        <span class="plan-topic">Phase {{ item.phase }}</span>
      </li>
      {% endfor %}
    </ol>
    <p class="muted">Follow on <a href="{{ site.linkedin_url }}">LinkedIn</a> or subscribe to the <a href="{{ '/feed.xml' | relative_url }}">RSS feed</a> to see them as they land.</p>
  </section>

  <section class="start-block">
    <h2>How I write these</h2>
    <p>Every claim is tied to a primary source listed at the end of the article, with the date it was read. Where something is my own recommendation, I say so. Where a specification is silent or still a draft, I say that as well. Nothing here describes any employer's systems. If something is wrong or out of date, please tell me on <a href="{{ site.linkedin_url }}">LinkedIn</a>.</p>
  </section>
</div>

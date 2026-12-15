---
layout: default
title: Writing
permalink: /writing/
---
<header class="page-header">
  <h1>Writing</h1>
  <p class="lede">Essays on governing AI agents and the infrastructure they depend on.</p>
</header>

{% if site.posts.size > 0 %}
<ul class="post-list">
  {% for post in site.posts %}
  <li class="post-item">
    <p class="eyebrow">{{ post.date | date: "%-d %B %Y" }}</p>
    <h3><a href="{{ post.url | relative_url }}">{{ post.title }}</a></h3>
    {% if post.summary %}<p>{{ post.summary }}</p>{% endif %}
  </li>
  {% endfor %}
</ul>
{% else %}
<p class="empty">The first essays are in preparation.</p>
{% endif %}

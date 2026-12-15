---
layout: default
title: About
permalink: /about/
---
<div class="wrap wrap-narrow">
  <header class="page-header about-head">
    {% if site.author.photo %}
    <img class="portrait" src="{{ site.author.photo | relative_url }}" alt="Portrait of {{ site.author.name }}" width="120" height="120">
    {% endif %}
    <div>
      <h1>{{ site.author.name }}</h1>
      <p class="lede">AI governance specialist, writing about agents and MCP.</p>
    </div>
  </header>

  <div class="prose">
    <p>
      My specialty is AI governance: the policies, controls and engineering practices
      that let organisations deploy AI systems, and increasingly AI agents, with accountability.
    </p>
    <p>
      My current focus is agent and MCP governance. As agents gain access to tools, data and
      other systems, questions of identity, authorization, auditability and oversight move from
      theory to day-to-day engineering work. This site is where I write those ideas down in a
      form practitioners can use.
    </p>

    <h2>What I write about</h2>
    <ul>
      {% for t in site.data.topics %}
      <li><a href="{{ '/topics/' | relative_url }}#{{ t.slug }}">{{ t.title }}</a>: {{ t.description }}</li>
      {% endfor %}
    </ul>

    <h2>Elsewhere</h2>
    <ul>
      <li><a href="{{ site.linkedin_url }}">LinkedIn</a>: shorter versions of these essays, and the best place to reach me</li>
      <li><a href="{{ site.github_url }}">GitHub</a></li>
      <li><a href="{{ '/feed.xml' | relative_url }}">RSS feed</a></li>
    </ul>

    <p class="muted small">Opinions here are my own and do not represent any employer.</p>
  </div>
</div>

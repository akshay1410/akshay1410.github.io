---
layout: default
---
<section class="hero">
  <p class="eyebrow">AI Governance</p>
  <h1>Governing agents and the tools they use.</h1>
  <p class="lede">
    I work on AI governance, with a focus on how autonomous agents and the
    Model Context Protocol (MCP) can be controlled, audited and trusted in
    real organisations.
  </p>
  <div class="hero-links">
    <a href="{{ '/writing/' | relative_url }}">Read the writing</a>
    <a href="{{ '/about/' | relative_url }}">About</a>
    <a href="{{ site.linkedin_url }}">LinkedIn</a>
  </div>
</section>

<h2 class="section-title">Focus areas</h2>
<div class="focus-grid">
  <div class="focus-item">
    <h3>Agent governance</h3>
    <p>Identity, delegation, least privilege and human oversight for autonomous agents.</p>
  </div>
  <div class="focus-item">
    <h3>MCP governance</h3>
    <p>Authorization, server catalogs and gateway patterns for agent tool access.</p>
  </div>
  <div class="focus-item">
    <h3>Auditability</h3>
    <p>Traceability from user intent to tool call, and evidence that stands up to review.</p>
  </div>
  <div class="focus-item">
    <h3>Standards and regulation</h3>
    <p>Mapping technical controls to the EU AI Act, NIST AI RMF and ISO/IEC 42001.</p>
  </div>
</div>

<h2 class="section-title">Recent writing</h2>
{% if site.posts.size > 0 %}
<ul class="post-list">
  {% for post in site.posts limit:5 %}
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

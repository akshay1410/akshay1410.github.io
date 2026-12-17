---
layout: default
title: About
permalink: /about/
---
<div class="wrap wrap-narrow">
  <header class="page-header about-head">
    {% if site.author.photo %}
    <img class="portrait" src="{{ site.author.photo | relative_url }}" alt="Portrait of {{ site.author.name }}" width="144" height="144">
    {% endif %}
    <div>
      <h1>{{ site.author.name }}</h1>
      <p class="role">{{ site.author.role }}</p>
      <p class="lede">Agentic identity, AI platforms and products. Writing about governing agents and MCP.</p>
    </div>
  </header>

  <div class="prose">
    <p>
      I am a Principal Engineer working on agentic identity and on AI platforms and products. My focus is the point where
      large language models stop being a demo and become something an organisation has to
      run, secure and answer for.
    </p>
    <p>
      That covers two connected problems. The first is productisation: turning LLM capabilities
      into platforms and products that real teams can build on, with sensible defaults, clear
      ownership and a path from prototype to production. The second is governance: once these
      systems act on their own, calling tools, reading data and touching other systems, someone
      has to be able to say who acted, with what authority, and what happened.
    </p>

    <h2>Where I specialise</h2>
    <ul>
      <li><strong>Agentic identity.</strong> How an agent proves who it is, how it acts on behalf of a person, and how a service tells the user, the agent and the application apart.</li>
      <li><strong>AI platforms and products.</strong> The shared layers that let teams use LLMs safely: access to models and tools, policy, limits and observability.</li>
      <li><strong>LLMs and productisation.</strong> Moving from a working prototype to a product with the reliability, cost control and accountability that production needs.</li>
      <li><strong>Agent and MCP governance.</strong> Authorization, server catalogs, gateways and audit for agents that use tools through the Model Context Protocol.</li>
    </ul>

    <h2>Why I write this down</h2>
    <p>
      Most guidance on AI governance is written at policy level, and most engineering guidance
      ignores governance. The useful material sits between them: which token carries which
      identity, where a policy is enforced, what gets logged. I write essays that stay at that
      level, cite their sources, and say plainly what is settled and what is still a draft.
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

    <h2>How this site works</h2>
    <ul>
      <li><strong>Sourcing.</strong> Claims about standards, specifications and products link to the primary document. Where I could not verify something, I leave it out or say so.</li>
      <li><strong>Status.</strong> The framework and the articles are working views, not settled doctrine. Each says what is established and what is a draft.</li>
      <li><strong>Views.</strong> Opinions here are my own. Nothing here describes the internal systems, plans or policies of any employer.</li>
      <li><strong>Corrections.</strong> If something is wrong, tell me on <a href="{{ site.linkedin_url }}">LinkedIn</a> or in a <a href="{{ site.github_url }}/akshay1410.github.io/issues">GitHub issue</a>, and I will fix it and note the change.</li>
      <li><strong>Measurement.</strong> Page views are counted with <a href="https://www.goatcounter.com/">GoatCounter</a>, which sets no cookies and does not track individuals.</li>
      <li><strong>Machine-readable.</strong> A plain-text index for language models is at <a href="{{ '/llms.txt' | relative_url }}">/llms.txt</a>.</li>
    </ul>

    <p class="muted small">Opinions here are my own and do not represent any employer.</p>
  </div>
</div>

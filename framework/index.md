---
layout: default
title: Framework
permalink: /framework/
---
<div class="wrap wrap-mid">
  <header class="page-header">
    <h1>A control plane for agents</h1>
    <p class="lede">
      The model I use to reason about agent and MCP deployments. It is a checklist
      of questions, not a product, and each one maps to something you can build and test.
    </p>
  </header>

  <figure class="framework-figure">
    {% include control-plane.html %}
  </figure>

  <ol class="layers">
    <li>
      <h2>Identity</h2>
      <p class="layer-q">Who is acting, and on whose behalf?</p>
      <p>Every call carries a user, an agent and a service. Governance starts by keeping all three distinguishable, so that delegated authority is never confused with the agent's own.</p>
    </li>
    <li>
      <h2>Authorization</h2>
      <p class="layer-q">What may it do, and with which tool?</p>
      <p>Permissions are scoped to a task and a tool, not granted to an agent wholesale. Least privilege is the default, and broader access is an explicit, expiring decision.</p>
    </li>
    <li>
      <h2>Policy</h2>
      <p class="layer-q">Which rules apply at the moment of the call?</p>
      <p>Rules about data classes, destinations and actions are evaluated when a tool is invoked, using context the agent cannot rewrite. Policy that lives only in a prompt is a suggestion.</p>
    </li>
    <li>
      <h2>Oversight</h2>
      <p class="layer-q">When must a human step in?</p>
      <p>Approval is reserved for actions whose consequences justify it: irreversible, costly or externally visible. The design question is where to place the interruption, not whether to have one.</p>
    </li>
    <li>
      <h2>Audit</h2>
      <p class="layer-q">What evidence remains?</p>
      <p>Each decision is recorded with enough context to reconstruct the outcome from user intent to tool call. If an action cannot be reconstructed, it cannot be defended.</p>
    </li>
  </ol>

  <p class="muted">Mapping these layers to the EU AI Act, NIST AI RMF and ISO/IEC 42001 is covered in <a href="{{ '/topics/' | relative_url }}#standards">Standards and regulation</a>.</p>
</div>

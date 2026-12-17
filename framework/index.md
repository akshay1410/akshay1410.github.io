---
layout: default
title: Framework
permalink: /framework/
last_reviewed: 2026-12-17
description: Five controls for governing AI agents and MCP tool access, what to build for each, how each one fails and how to test it, and how they relate to NIST AI RMF, ISO/IEC 42001, the EU AI Act, OWASP, MITRE ATLAS, MAESTRO and Google SAIF.
---
<div class="progress" id="progress" aria-hidden="true"></div>
<div class="wrap wrap-wide" markdown="1">
<article class="post-layout wide framework" markdown="1">

<header class="post-head">
  <h1>A framework for governing agents</h1>
  <p class="lede">Five controls on the path of every tool call. For each one: the question it answers, what to build, where it lives, how it fails and how to test it. Then how it relates to the published frameworks and standards.</p>
  <p class="meta framework-reviewed">Last reviewed <time datetime="{{ page.last_reviewed | date: '%Y-%m-%d' }}">{{ page.last_reviewed | date: "%-d %B %Y" }}</time>. Revised as the standards change.</p>
</header>

<div class="prose post-col" id="post-body" markdown="1">

## How to read this page

This is a checklist, not a product and not a standard. The five controls are my own organisation of what the specifications and guidance describe, and the [control map article]({% post_url 2026-12-16-the-control-map %}) walks through them as an essay. This page is the working version: more detail per control, a worked example, a maturity scale, and a guide to the published frameworks you will be asked about.

Terms used below: a **control** is a mechanism that prevents, limits or records an action. An **enforcement point** is the component that actually applies a rule, such as a gateway or a tool server. **Least privilege** means giving a component only the access its task needs.

<figure class="diagram">
{% include diagrams/control-map.svg %}
<figcaption>The five controls on the path of a tool call, with the question each one answers.</figcaption>
</figure>

<h2 id="controls">The five controls</h2>

<section class="control" id="identity" markdown="1">

### 1. Identity

<p class="q">Who is acting, and on whose behalf?</p>

A tool call involves three parties. A **person** asked, an **agent** chose what to do, and a **service** received the call. If the receiving service can see only one of them, it cannot make a good decision, and nobody can reconstruct what happened afterwards.

**What to build**

- A separate identity for each agent, not a shared service account.
- A way to carry the person through the call, so the service sees both the person and the agent. OAuth token exchange is the standard mechanism, and the [essay on who is acting]({% post_url 2026-12-15-who-is-acting-user-agent-service %}) explains it step by step.
- Tokens that name the service they are for, checked by that service. The article on [authentication and authorisation]({% post_url 2026-12-16-authentication-and-authorisation-for-tools %}) covers the audience check.

<div class="facets" markdown="1">

**Where it lives** The identity provider, the token service and the gateway.

**How it fails** A shared service account hides the person. A forwarded user token hides the agent. A token accepted by many services can be replayed at any of them.

**How to test it** Take one tool call and look only at the receiving service's own log. Can you name the person, the agent and the client application? If not, the control is not in place.

</div>

<div class="related" markdown="1">

**Related** RFC 8693 defines token exchange and an actor claim for delegation. The MAESTRO threat model lists agent impersonation and agent identity attacks among the threats to the agent ecosystem.

</div>

</section>

<section class="control" id="authorisation" markdown="1">

### 2. Authorisation

<p class="q">May this call run, with these arguments, for this person?</p>

Authorisation answers what an identity may do. For agents the important part is the arguments. A tool called `refund.create` may be fine for one amount and not for another, and a scope in a token cannot express that. The decision has to be made by code that evaluates a rule, outside the model, at the moment of the call.

**What to build**

- Permissions scoped to a task and a tool, not granted to an agent wholesale.
- Rules that look at the arguments, such as an amount limit or an allowed destination.
- Default deny for tools the rule set does not mention.
- Elevated access that is explicit and expires.

<div class="facets" markdown="1">

**Where it lives** The tool server, a gateway in front of it, or a policy engine either of them calls. The article on [how an agent calls a tool]({% post_url 2026-12-16-how-an-agent-calls-a-tool %}) shows where the arguments appear.

**How it fails** The check sits inside one framework and other clients bypass it. Scopes are broad because narrow ones were inconvenient. A rule exists only in the prompt, where it is a request and not a control. The article comparing [frameworks by control points]({% post_url 2026-12-16-agent-frameworks-compared-by-control-points %}) lists where checks can and cannot be bypassed.

**How to test it** Send a call with arguments just over the limit, by a path that skips the agent framework, straight to the tool server or gateway. It should be refused.

</div>

<div class="related" markdown="1">

**Related** OWASP lists Excessive Agency (LLM06) in its Top 10 for LLM Applications. The MAESTRO model lists agent tool misuse as a threat. Google's SAIF names rogue actions among the AI risks it maps.

</div>

</section>

<section class="control" id="approval" markdown="1">

### 3. Human approval

<p class="q">Must a person confirm this?</p>

Some actions should not run on the agent's judgement alone: those that cannot be undone, send data outside the organisation, or move money. For these a person sees the action and its arguments and decides. The design question is where to place the interruption, not whether to have one.

**What to build**

- A classification of actions by consequence, such as read, reversible write and irreversible.
- An approval step for the risky classes that shows the tool and its arguments, not only a description.
- Approver identity and time recorded with the decision.
- A default of deny when nobody answers.

<div class="facets" markdown="1">

**Where it lives** The agent runtime, and in some designs the gateway. If the approval is enforced only by the agent, a compromised agent can skip it. Enforcement outside the agent is stronger.

**How it fails** Prompts so frequent that people click through. Prompts that hide the arguments. An agent asked to confirm with itself.

**How to test it** Trigger an action in the approval class. It should block until a person approves, show the arguments, and leave the approval in the record.

</div>

<div class="related" markdown="1">

**Related** The MCP specification page on Tools says there should always be a human in the loop with the ability to deny tool invocations. For high-risk systems, Article 14 of the EU AI Act requires that they can be effectively overseen by people, including being able to decide not to use the output, to override it, and to intervene or stop the system. The Article also asks that overseers stay aware of automation bias, the tendency to over-rely on a system's output.

</div>

</section>

<section class="control" id="containment" markdown="1">

### 4. Containment

<p class="q">What can it reach if it misbehaves?</p>

Assume that prompt injection will sometimes work, as the article on [what can go wrong]({% post_url 2026-12-16-what-can-go-wrong-with-agents %}) explains, and limit the damage. Containment does not try to stop the manipulation. It makes the manipulation matter less.

**What to build**

- Narrow tools, each with one purpose, instead of one tool that can do anything.
- Credentials that are least-privilege and short-lived, issued for the task.
- Sandboxes for code the agent writes or runs, and limits on outbound network access.
- Hard budgets on steps, tokens, spend and call rate.
- Separation of the three things that are dangerous together: private data, untrusted input and a way out.

<div class="facets" markdown="1">

**Where it lives** The runtime, the platform, the network and the gateway.

**How it fails** An agent holding broad credentials because narrowing them took effort. No cap on loops. A single tool that can read private data and also send it outside.

**How to test it** Assume the agent has been manipulated and list what it could reach. Then try to make it loop, and check that the budget stops it.

</div>

<div class="related" markdown="1">

**Related** OWASP lists Unbounded Consumption (LLM10). MAESTRO describes lateral movement and resource hijacking at the deployment and infrastructure layer, and suggests rate limiting for task-oriented agents.

</div>

</section>

<section class="control" id="evidence" markdown="1">

### 5. Evidence

<p class="q">What happened, and for whom?</p>

Evidence is the record that lets you investigate an incident and answer an auditor. It also tells you whether the other four controls work. For each action it should say who asked, what was asked, why it was allowed, what happened, and how the records join up.

**What to build**

- A record at each place that knows something: the agent side, the enforcement point and the tool.
- A correlation identifier shared by all of them.
- Summaries and references for sensitive content, not the content itself.
- A write-once store that the agent's own credentials cannot change.

<div class="facets" markdown="1">

**Where it lives** Logs, traces and an audit store, written by the component that made each decision. The article on [what to record for every agent action]({% post_url 2026-12-16-what-to-record-for-every-agent-action %}) lists the fields.

**How it fails** Logs that name the tool but not the arguments, or the service account but not the person. Sampled traces that drop the action you are asked about. Logs that store secrets.

**How to test it** Pick an action from last week and answer the five questions from the records alone. The first attempt usually shows what is missing.

</div>

<div class="related" markdown="1">

**Related** Article 12 of the EU AI Act asks for automatic recording of events for high-risk systems. The OpenTelemetry GenAI conventions define shared names for the fields of generative AI traces. MAESTRO lists data leakage through observability tools as a threat, which is the reason to keep content out of the record.

</div>

</section>

<h2 id="example">A worked example</h2>

An illustrative support agent that can issue refunds. The numbers and names are invented for the example.

| Control | Question | What is in place |
| --- | --- | --- |
| Identity | Who is acting? | Amara uses the helpdesk app. The agent has its own identity and its calls carry a delegated token naming both. The refund service accepts only tokens meant for it. |
| Authorisation | May it run? | A rule at the gateway allows `refund.create` for support staff up to 100 euros. Anything else is denied unless another rule applies. |
| Human approval | Must a person confirm? | Refunds over 100 euros wait for a team lead. The approval screen shows the order, the amount and the customer. No answer means deny. |
| Containment | What can it reach? | The agent can call the refund tool and read the order, nothing in payments. It has a cap of 20 refund calls a day and no outbound network except the helpdesk API. |
| Evidence | What happened? | Three joined records per action in a write-once store, with amounts kept as bands and full arguments stored separately under restricted access. |

None of this depends on the model behaving. If it is manipulated, the rule, the approval and the cap still hold, and the record shows what it tried.

<h2 id="maturity">A maturity scale</h2>

A way to place yourself and decide what to do next. It is my own scale and not a standard. Most organisations are at different levels for different controls, which is normal.

| Control | Starting | Working | Strong |
| --- | --- | --- | --- |
| Identity | Shared service account | Per-agent identity, person carried through | Delegated tokens checked by every service, identities reviewed regularly |
| Authorisation | Scopes only | Per-tool rules that read arguments, at a gateway | Rules versioned and tested, enforced on every path, default deny |
| Human approval | The model is asked to confirm | An approval step in the runtime for risky actions | Enforced outside the agent, shows arguments, recorded and tested |
| Containment | Broad credentials | Narrow tools and budgets | Sandboxes and egress limits, tested by simulated attacks |
| Evidence | Application logs | Three joined records per action | Write-once store, reconstruction test run on a schedule |

Start with identity and evidence. Every other control needs them: a rule cannot decide on a person it cannot see, and you cannot tell whether a rule works without a record.

<h2 id="frameworks">Frameworks and standards</h2>

You will be asked about these, and they do different jobs. Treat them as complements. The three groups are governance and management, security risk catalogues and threat modelling, and technical specifications.

### Governance and management

| Document | What it is | Use it for | Force |
| --- | --- | --- | --- |
| NIST AI Risk Management Framework (AI RMF 1.0) | A voluntary framework published in 2023, organised around four functions: Govern, Map, Measure and Manage. NIST also publishes a profile for generative AI. | Organising the programme: who owns what, how risk is identified and managed. | Voluntary |
| ISO/IEC 42001:2023 | A standard for an AI management system, covering establishing, implementing, maintaining and improving it. | Showing that you have a working process for AI, which an auditor can certify. | Voluntary, certifiable |
| EU AI Act (Regulation (EU) 2024/1689) | A regulation that sets obligations by risk category and by role. Article 12 covers record-keeping and Article 14 covers human oversight, for high-risk systems. | Knowing what you must be able to show if a system is in scope. | Law, within its scope |

My mapping, not an official one: Govern is where ownership and policy are set. The five controls on this page are what you implement under Manage, and the tests under each control are a starting point for Measure. NIST notes that a draft update of the framework is out for public comment, so check which version your organisation follows. The Act applies in stages, and scope questions are for legal counsel.

### Security risk catalogues and threat modelling

| Document | What it is | Use it for |
| --- | --- | --- |
| OWASP Top 10 for LLM Applications 2025 | Ten risks for applications built on large language models. Prompt Injection (LLM01), Excessive Agency (LLM06) and Unbounded Consumption (LLM10) bear most directly on the controls here. | A shared vocabulary for risks, and a check that each has a control. |
| OWASP Top 10 for Agentic Applications for 2026 | A peer-reviewed list of the most critical security risks for autonomous, agentic systems, published in December 2025 with input from more than 100 practitioners. | The agent-specific counterpart to the list above. |
| MITRE ATLAS | A knowledge base of adversary tactics and techniques against AI-enabled systems. It can be filtered for agentic AI. | Writing realistic attack scenarios to test the controls against. |
| CSA MAESTRO | A threat modelling framework for agentic AI, published on the Cloud Security Alliance blog in February 2025. It uses a seven-layer reference architecture: foundation models, data operations, agent frameworks, deployment and infrastructure, evaluation and observability, security and compliance, and the agent ecosystem. | Deciding at which layer each threat arises and where each control has to sit. |
| Google SAIF | The Secure AI Framework. It organises risk across four component areas (data, infrastructure, model and application), shares a risk map with the Coalition for Secure AI, and has material focused on agents. | Locating a risk in the development and deployment path. |

### Technical specifications

| Document | What it defines | Where it appears here |
| --- | --- | --- |
| Model Context Protocol, Tools | How servers expose tools to a model, and the human-in-the-loop expectation for invoking them. | Human approval. See [what MCP is and what it leaves to you]({% post_url 2026-12-16-what-mcp-is-and-what-it-leaves-to-you %}). |
| RFC 8693, OAuth 2.0 Token Exchange | How one token is exchanged for another, including an actor claim for delegation. | Identity |
| OpenTelemetry GenAI semantic conventions | Agreed names for the fields of traces about generative AI. | Evidence |

<h2 id="fit">How they fit together</h2>

1. **Governance sets what must be true.** NIST, ISO and the Act say who is accountable, which risks matter and what you must be able to show.
2. **Threat models say what can go wrong.** Use OWASP, ATLAS, MAESTRO and SAIF to list the ways your agent could be misused, layer by layer.
3. **The five controls make it so.** Each threat should land on at least one control, and each control should have an owner and a test.
4. **Testing checks the controls.** Turn the ATLAS and OWASP scenarios into tests and run them.
5. **Evidence feeds back.** The records show whether controls held, and they give management something concrete to review.

If a threat has no control, or a control has no test, that is the next piece of work.

<h2 id="limits">What this framework does not cover</h2>

It is about authority, limits and evidence for agents that call tools. It does not cover the quality or bias of a model, how it was trained, the safety evaluation of its outputs, or data protection law in general. Those are real parts of AI governance, and the [article on what AI governance covers]({% post_url 2026-12-16-what-ai-governance-covers %}) places them next to this work.

## What you can control here

- Pick one agent. Fill in the worked example table for it, using real names.
- Place each control on the maturity scale and write down the first step up for the lowest.
- Choose one threat from OWASP or ATLAS, and write the test that shows which control stops it.
- Give each of the five controls a named owner.

## Sources

- NIST, Artificial Intelligence Risk Management Framework: <https://www.nist.gov/itl/ai-risk-management-framework>
- ISO/IEC 42001:2023, Information technology, Artificial intelligence, Management system: <https://www.iso.org/standard/81230.html>
- EU AI Act, Article 12 Record-keeping: <https://artificialintelligenceact.eu/article/12/>
- EU AI Act, Article 14 Human oversight: <https://artificialintelligenceact.eu/article/14/>
- OWASP, Top 10 for LLM Applications 2025: <https://genai.owasp.org/llm-top-10/>
- OWASP, Top 10 for Agentic Applications for 2026: <https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/>
- MITRE ATLAS: <https://atlas.mitre.org/>
- Cloud Security Alliance, Agentic AI Threat Modeling Framework: MAESTRO: <https://cloudsecurityalliance.org/blog/2025/02/06/agentic-ai-threat-modeling-framework-maestro>
- Google, Secure AI Framework: <https://saif.google/secure-ai-framework>
- Model Context Protocol, Tools: <https://modelcontextprotocol.io/specification/latest/server/tools>
- RFC 8693, OAuth 2.0 Token Exchange: <https://www.rfc-editor.org/rfc/rfc8693>
- OpenTelemetry GenAI semantic conventions: <https://github.com/open-telemetry/semantic-conventions-genai>

The text is my own explanation, with nothing copied from these sources. The five controls, the worked example, the maturity scale and the mapping to the frameworks are my own and are not part of any of them. I could not retrieve the ISO page automatically, so the statement about ISO/IEC 42001 rests on its published title and the description in the [governance article]({% post_url 2026-12-16-what-ai-governance-covers %}). This is not legal advice. Read on 16 December 2026.

</div>

</article>
</div>

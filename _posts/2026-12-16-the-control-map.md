---
layout: post
title: "The control map: where governance actually sits"
date: 2026-12-16 09:10:00 +0000
summary: "Five controls on the path of a tool call: identity, authorisation, human approval, containment and evidence. What each answers, where it lives, and a checklist to run on any agent."
topics: [foundations, agent-governance, auditability]
series: foundations
series_order: 10
image: /assets/images/og-post.png
takeaways:
  - Agent governance comes down to five controls on the path of a tool call. Identity, authorisation, human approval, containment and evidence.
  - Controls that depend on the model behaving are requests. Controls that do not are the ones that hold.
  - Start with identity and evidence, because every other control needs them.
  - Each control can live in several places. Where you put it decides what it protects against.
---

The earlier articles in this series covered what a model is, how agents call tools, how frameworks and MCP connect them, what the model remembers, how credentials work and what can go wrong. This one pulls them into a single picture, so that any agent can be reviewed against it.

It is a synthesis. The five controls and their order are my own organisation of what the sources describe, and I mark which parts are specification and which are my recommendation.

Terms used below: a **control** is a mechanism that prevents, limits or records an action. **Containment** is limiting what a system can reach if it misbehaves. **Evidence** is a record good enough to reconstruct and defend what happened. A **gateway** is a service placed in front of tools that applies checks to every call passing through.

## Five controls

<figure class="diagram">
{% include diagrams/control-map.svg %}
<figcaption>Five controls on the path of a tool call, with the question each answers.</figcaption>
</figure>

### 1. Identity

*Who is acting?* A person asked, an agent chose, a service received. Each should be proven and carried through the call, so the service sees all three and the log records all three. Without this, every later control has nothing to decide on. See the [essay on who is acting]({% post_url 2026-12-15-who-is-acting-user-agent-service %}) and the article on [authentication and authorisation]({% post_url 2026-12-16-authentication-and-authorisation-for-tools %}).

*Usually lives in:* the identity provider and signed tokens.

*Common failure:* a shared service account that hides the person, or a forwarded user token that hides the agent.

### 2. Authorisation

*May this call run, with these arguments, for this person?* The decision has to be made outside the model, by code that evaluates a rule. The scope in a token is an input and not the whole answer. The arguments matter, as the article on [how an agent calls a tool]({% post_url 2026-12-16-how-an-agent-calls-a-tool %}) shows.

*Usually lives in:* the tool server, a gateway in front of it, or a policy engine they call.

*Common failure:* a check inside one framework that other clients, or other code paths, do not go through. The article on [frameworks]({% post_url 2026-12-16-agent-frameworks-compared-by-control-points %}) lists examples.

### 3. Human approval

*Must a person confirm this?* For actions that cannot be undone, send data out, or move money, a person sees the action and its arguments and decides. The MCP specification says there should always be a human able to deny tool invocations.

*Usually lives in:* the agent runtime, and sometimes the gateway.

*Common failure:* approval prompts so frequent that people click through, or prompts that do not show the arguments.

### 4. Containment

*What can it reach if it misbehaves?* Assume prompt injection will sometimes work, as the article on [what can go wrong]({% post_url 2026-12-16-what-can-go-wrong-with-agents %}) explains, and limit the damage. Narrow tools, least-privilege credentials, sandboxes, network limits and hard budgets on steps, spend and rate all belong here.

*Usually lives in:* the runtime, the platform and the network.

*Common failure:* an agent holding broad credentials because narrowing them was inconvenient.

### 5. Evidence

*What happened, and for whom?* For each call: the person, the agent, the service, the tool, the arguments, the decision taken and why, and the outcome. Evidence is what lets you investigate an incident and answer an auditor, and it also tells you whether the other four controls work.

*Usually lives in:* logs, traces and an audit store, written by the component that made the decision.

*Common failure:* logs that name the tool but not the arguments, or the service account but not the person.

## Where to start

This is my recommendation, not a standard. Begin with **identity and evidence**, because they are cheap, they enable the others, and an incident without them cannot be explained. Add **authorisation** for the tools that read sensitive data or change state. Add **containment** by narrowing credentials and setting limits. Add **human approval** for the small set of actions where a mistake cannot be reversed.

## Where the model is, and is not, a control

Notice what is missing from the list. The system prompt, a "be careful" instruction and a safety classifier are not on it. They help, and they can lower the rate of mistakes. They are requests to a probabilistic component, and the five controls are what hold when the request is ignored.

## A checklist for any agent

1. Who is the accountable owner?
2. What tools can it reach, and which of those change state or send data out?
3. For each call, does the receiving system know the person, the agent and the service?
4. Where is the decision to run a call made, and is it outside the model?
5. Which actions need a person, and what does that person see?
6. What are the hard limits on steps, spend and rate?
7. Does it have private data, untrusted input and a way out, all at once?
8. What record would let you reconstruct yesterday's decision?

If an answer is unknown, that is the work to do next.

## What comes next

The articles so far are the foundation. The next ones go deep on single topics: how gateways in front of MCP servers differ, how to write rules for tool calls in a policy language, how to limit rates and budgets, how to host agents, and what to record for every action. The [Start here page]({{ '/start/' | relative_url }}) lists the whole plan and will be updated as each piece is published.

## What you can control here

- Run the checklist on one real agent this week and write down the unknowns.
- Assign each of the five controls an owner.
- Decide where each control lives, and whether a second layer is needed for the actions that matter.

## Sources

This article synthesises the earlier articles in the series, and the sources listed in each of them. The MCP statement on human approval is from the Model Context Protocol specification, Tools: <https://modelcontextprotocol.io/specification/latest/server/tools>

The text is my own explanation, with nothing copied from these sources. The five-control model is my own and is not drawn from a standard. Read on 16 December 2026.

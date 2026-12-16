---
layout: post
title: "Models, workflows and agents: where the risk starts"
permalink: /writing/2026/12/models-workflows-and-agents/
date: 2026-12-16 00:03:00 +0000
summary: "A single model call, a fixed workflow and an agent are three different kinds of system. The difference is who decides the next step, and that is where governance risk begins."
topics: [foundations, agent-governance]
series: foundations
series_order: 3
image: /assets/images/og-post.png
takeaways:
  - The useful distinction is who decides the next step. In a workflow your code does. In an agent the model does.
  - "Assistant" is a product word, not a technical category. Ask whether the system can act and who chooses its steps.
  - A fixed workflow can be reviewed in advance. An agent cannot, so you govern its boundaries instead of its path.
  - Choosing a workflow where a workflow is enough is itself a governance control, and often the cheapest one.
---

A support team asks for an AI feature that helps with refunds. One person pictures a tool that drafts a reply. Another pictures one that checks the order and issues the refund. A third pictures one that works out the whole case alone. All three describe it as "an AI assistant", and they will need very different controls.

This article separates three kinds of system and explains why risk starts where a system can act. It is based on Anthropic's published guidance on building agents, listed at the end. The terms come from that guidance, and other authors draw the lines a little differently.

Terms used below: a **model call** is one request to a language model and its answer. A **workflow** is a system where a language model and tools are connected through paths that your code defines in advance. An **agent** is a system where the model decides its own steps and which tools to use. A **tool** is a function the system can call to do something outside the model, such as looking up an order.

## Three kinds of system

<figure class="diagram">
{% include diagrams/model-workflow-agent.svg %}
<figcaption>The line between workflow and agent is who decides the next step.</figcaption>
</figure>

**A model call** takes input and returns text. It cannot do anything except produce words. A person decides what to do with them.

**A workflow** is a fixed sequence your code controls. For example: classify the request, look up the order, draft a reply, send it for approval. A model does work at some steps, but the steps and their order are written down. Anthropic describes workflows as systems where models and tools are orchestrated through predefined code paths.

**An agent** is different in one respect. The model decides what to do next. It looks at the situation, picks a tool, sees the result, and picks again. Anthropic describes agents as systems where the model dynamically directs its own process and tool use. In practice, an agent is a model using tools in a loop, with feedback from the environment on each turn, until it decides it is finished or hits a limit you set.

The word **assistant** does not fit this scheme. It usually means a product that talks to a user. Behind it can be a plain model call, a workflow or an agent. When someone says "assistant", ask the two questions in the diagram: can it act, and who chooses the steps?

## The same feature, three ways

| | Model call | Workflow | Agent |
| --- | --- | --- | --- |
| What happens | Drafts a refund reply for a person to send | Classifies the case, looks up the order, drafts a reply, a person approves, the system sends it | Given a goal, searches orders, reads policy, decides whether to refund, and does it |
| Who picks the next step | Nobody | Your code | The model |
| Can it act | No | Yes, in the steps you wrote | Yes, in ways that differ each run |
| What you can review in advance | Prompt and output | The whole path | The tools and limits, not the path |
| Typical failure | Wrong or harmful text | A bug in one step | An unexpected sequence of valid actions |

The first column is mostly a content problem. The second is a software problem you already know how to test. The third is new, because it can reach a harmful outcome using only actions it was individually allowed to take.

## Autonomy is a dial

The three kinds are points on a range. A workflow can contain a step where a model makes a small choice. An agent can be fenced in so tightly that it has only two tools and must ask a person before using either.

Anthropic's guidance is blunt about the trade-offs. It recommends finding the simplest solution that works and adding complexity only when it clearly improves results. Agentic systems usually trade speed and cost for the ability to handle open-ended tasks, and errors can compound over many steps. The same guidance says agents need stopping conditions, such as a maximum number of iterations, and suitable guardrails and testing.

For governance, that advice translates directly. Giving a system less freedom than it could have is a legitimate control. If a fixed workflow handles the refund case, there is no need to let a model choose its own steps.

## Why risk starts at action

A model call that produces a bad answer wastes someone's time. The harm is limited by the fact that a person reads it before anything happens.

Once the system can call tools, the person is no longer in that position. The tool call is the point at which words become effects: a record changes, a message goes out, money moves. Three things follow, and they come up again throughout this series.

- **Authority.** The action needs to be allowed for the person on whose behalf it happens. The live essay on [who is acting]({% post_url 2026-12-15-who-is-acting-user-agent-service %}) covers how to carry that.
- **Irreversibility.** Some actions cannot be undone, so the check has to come before them.
- **Compounding.** An agent chooses its next step based on the outcome of the previous one, so one early mistake can shape everything after.

## How governance changes with autonomy

| System | What to govern |
| --- | --- |
| Model call | Inputs, outputs, data shared with the provider |
| Workflow | Each step as software, plus the access each step needs |
| Agent | The set of tools, the permissions behind them, the limits on loops and spending, and which actions need a person |

For a workflow you review the path. For an agent you cannot, so you control the boundaries of what it can reach and record what it did.

## What you can control here

- Classify each AI system you run by who decides its next step and whether it can act.
- Prefer the lowest level of autonomy that does the job.
- For agents, set explicit limits: the tools available, the maximum number of steps, and which actions need a person to confirm.
- Treat a move from workflow to agent as a change that needs fresh review, not as an upgrade.

The next article, [How an agent calls a tool]({% post_url 2026-12-16-how-an-agent-calls-a-tool %}), follows one tool call step by step and shows the exact point where code, not the model, decides whether an action runs.

## Sources

- Anthropic, Building effective agents (19 December 2024): <https://www.anthropic.com/engineering/building-effective-agents>

The text is my own explanation, with nothing copied from the source. The definitions follow Anthropic's, and the page itself notes that some tooling has changed since it was written. The refund scenario and the table are my illustration. Read on 16 December 2026.

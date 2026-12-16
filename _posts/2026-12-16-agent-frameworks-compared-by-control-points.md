---
layout: post
title: "How agent frameworks differ, compared by where you can intervene"
date: 2026-12-16 00:05:00 +0000
summary: "LangGraph, the OpenAI Agents SDK, the Claude Agent SDK and Google ADK all run an agent loop. For governance, the useful comparison is where each lets you check, approve or block, and where the gaps are."
topics: [foundations, agent-governance, agent-security]
series: foundations
series_order: 5
image: /assets/images/og-post.png
takeaways:
  - All four frameworks give you a point before a tool runs, but they name it differently and behave differently at the edges.
  - The sharp edges matter more than the feature lists. Some tools bypass guardrails, some approvals are skipped by allow rules, and some pauses re-run code.
  - In-process controls are only as strong as the code that sets them. Enforcement outside the framework, in a gateway or the tool server, does not depend on it.
  - This is a sample of four frameworks by one criterion. It is not a ranking, and the documentation changes quickly.
---

Teams pick an agent framework for its developer experience, model support or ecosystem. Governance rarely enters the decision, but it should, because each framework decides where in the agent loop you are allowed to step in. If the hook you need is missing, or exists but does not cover your case, the rule you thought you had does not exist.

This article compares four frameworks by one criterion: where they let you check, approve, edit or block an action. It is based on each project's own documentation, listed at the end. It is not a ranking, and I have not run benchmarks. The documentation was read on 16 December 2026, and these projects change often.

Terms used below: an **agent framework** is a library that runs the agent loop for you, so you do not write the tool-calling code by hand. A **guardrail** is a check on input, output or a tool call. A **hook** or **callback** is your code that the framework calls at a defined point. An **approval** is a pause for a person to confirm.

## Where the points are

<figure class="diagram">
{% include diagrams/framework-control-points.svg %}
<figcaption>The same loop in every framework. They differ in which points they expose and how they behave there.</figcaption>
</figure>

Anthropic's guidance on building agents warns that frameworks add layers of abstraction that can obscure the prompts and responses beneath them, and recommends understanding what is under the hood. For governance that is a practical point. You need to know what the framework does at each point, not only that a feature with a reassuring name exists.

## Four frameworks, one question

| Framework | Before a tool runs | Pause for a person | Checks on input and output |
| --- | --- | --- | --- |
| LangGraph | Code in the node or tool, with `interrupt()` for approval | `interrupt()` pauses the graph and resumes with a decision | Your own nodes |
| OpenAI Agents SDK | Tool input guardrails on function tools | Separate human-in-the-loop approvals | Input and output guardrails |
| Claude Agent SDK | Hooks, deny rules, ask rules, permission mode, allow rules, then `canUseTool` | `canUseTool` callback | Hooks |
| Google ADK | `before_tool_callback` | Not examined here | `before_model_callback`, `after_tool_callback` |

### LangGraph

LangGraph's `interrupt()` pauses a graph at a chosen point, saves its state through a checkpointer and waits. The caller resumes it, with the same thread identifier, by passing a decision back. The documentation shows putting the interrupt inside a tool so a person can approve, edit or cancel the call.

Two details matter. When a graph resumes, the node that was interrupted runs again from its start, so any side effect before the interrupt must be safe to repeat. And the documentation advises re-checking permissions after a long pause, because the world may have changed while the request waited.

### OpenAI Agents SDK

The SDK offers three kinds of guardrail: on input, on output, and on tool calls. Input guardrails run for the first agent in a run by default, and output guardrails run for the agent that produces the final answer. Tool guardrails wrap function tool calls, before and after, and can skip the call, replace its output or raise a tripwire that stops the run.

Three limits are stated in the documentation. By default an input guardrail runs in parallel with the agent, so when its tripwire fires the agent may already have consumed tokens and run tools; a blocking mode exists. Tool guardrails apply to function tools, and hosted tools and built-in execution tools do not go through that pipeline. And human-in-the-loop approval is a separate mechanism from guardrails.

### Claude Agent SDK

The permission model is a fixed order. A tool request passes through hooks, then deny rules, then ask rules, then the permission mode, then allow rules, and finally a `canUseTool` callback you provide. A deny rule applies even in the mode that skips permission checks, and so does a hook that denies.

The documented catch: a call approved at an earlier step, by an allow rule or by a permissive mode, never reaches `canUseTool`. A check placed only there is silently skipped for those calls. To check approved calls as well, the documentation points to a pre-tool-use hook, which runs for them too.

### Google ADK

ADK uses callbacks. `before_tool_callback` can inspect arguments, and if it returns a result instead of nothing, the tool is skipped and that result is used. `after_tool_callback` can replace what the tool returned, and `before_model_callback` can inspect or replace the model request, which is how ADK documents input guardrails.

## What the comparison shows

1. **A point before the tool runs exists everywhere.** That is good, but "guardrail", "hook", "callback" and "permission" are not the same thing. The behaviour on a match, a miss and an error differs between them.
2. **The edges decide whether a control holds.** Hosted tools bypass tool guardrails in one SDK. Allow rules skip the callback in another. A pause re-runs code in a third. Each is documented, and each is exactly the case someone forgets.
3. **In-process controls trust the process.** They run inside the same application as the agent code. They hold if the code that configures them is reviewed and the agent cannot change it. They do not protect you from a framework bug, a misconfiguration, or another application that calls the same tools directly.
4. **Choice of framework does not decide governance.** Where enforcement sits does.

Point 3 is the reason the later articles in this series look at gateways and policy engines. A check at the tool server or at a gateway in front of it applies to every agent that reaches the tool, whatever framework it uses.

## Questions to ask of any agent built on a framework

- Where exactly does the check before a tool call run, and who owns that code?
- Is there a mode that skips checks? If so, what still applies in it?
- Which tools, such as hosted or built-in ones, are outside the check?
- If a person approves, what do they see, and what happens if the context changes while they wait?
- What happens when the check itself fails or times out? Does the call proceed?

## What you can control here

- Write down, for each agent, where its pre-tool check is and who maintains it.
- Test the control on the unusual paths: hosted tools, permissive modes, resumed runs.
- Keep a second line of enforcement outside the framework for actions that matter.
- Pin framework versions and re-read the documentation when you upgrade.

The next article, [What MCP is, and what it leaves to you]({% post_url 2026-12-16-what-mcp-is-and-what-it-leaves-to-you %}), moves from how agents run to how they reach tools in a standard way.

## Sources

- LangGraph, Interrupts: <https://docs.langchain.com/oss/python/langgraph/interrupts>
- OpenAI Agents SDK, Guardrails: <https://openai.github.io/openai-agents-python/guardrails/>
- Claude Agent SDK, Configure permissions: <https://code.claude.com/docs/en/agent-sdk/permissions>
- Google Agent Development Kit, Callbacks: <https://adk.dev/callbacks/>
- Anthropic, Building effective agents (19 December 2024): <https://www.anthropic.com/engineering/building-effective-agents>

The text is my own explanation, with nothing copied from these sources. The table is a simplification of each project's documentation, and I did not test the behaviours described. Check the current documentation for the versions you run.

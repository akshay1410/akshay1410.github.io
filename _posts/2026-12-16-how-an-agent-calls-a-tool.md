---
layout: post
title: "How an agent calls a tool"
date: 2026-12-16 00:04:00 +0000
summary: "The model never runs a tool. It asks, and your code decides. One tool call followed step by step, with the exact point where policy can intercept it."
topics: [foundations, agent-governance, agent-security]
series: foundations
series_order: 4
image: /assets/images/og-post.png
takeaways:
  - The model does not execute tools. It returns a structured request, and the application decides whether to run it.
  - Three separate decisions exist in every tool call. The model decides what to ask for, your code decides whether to run it, and the tool decides how.
  - The tool name is not enough to judge a call. Governance needs the arguments too.
  - The gap between "the model asked" and "the code ran" is where validation, authorisation, approval and logging belong.
---

An agent is asked to refund order 1042 if it arrived late. It looks up the order, sees the delivery date, and refunds 39.00. From the outside it looks like the model did all of that. It did not. The model produced two short requests, and the application behind it carried them out.

This article follows that one task step by step. It is based on Anthropic's tool use documentation and on the guidance for building agents, both listed at the end. Other providers use the same pattern under names such as function calling, with differences in detail.

Terms used below: a **tool** is a function the application offers to the model, described by a name, a description and the inputs it accepts. A **tool call** is the model's request to use one. The **agent loop** is the application code that repeats model calls and tool runs until the task is done.

## The sequence

<figure class="diagram">
{% include diagrams/tool-call-sequence.svg %}
<figcaption>One task, step by step. Solid arrows are requests, dashed arrows are responses.</figcaption>
</figure>

1. **The user gives a task.** "Refund order 1042 if it was late."
2. **The application calls the model.** The request holds the instructions, the conversation so far, and a list of tools the model may ask for. Each tool is described by a name, a plain-language description and a schema for its inputs.
3. **The model answers with a tool request.** It does not do the lookup. It replies with something like the example below, and the provider marks the response as stopping because a tool was requested. In Anthropic's API that signal is a `stop_reason` of `tool_use`.
4. **The application decides, then runs the tool.** Its own code reads the request, and if it chooses to, it calls the real function.
5. **The tool returns a result.** A delivery date, a record, a confirmation or an error.
6. **The application adds the result to the history** and calls the model again. In Anthropic's API the result goes back in a `tool_result` block.
7. **The model decides what to do next.** It may ask for another tool, such as `issue_refund`, or give a final answer.
8. **The loop ends** when the model answers instead of asking for a tool, or when a limit is reached.

An illustrative request from the model, with made-up values:

```json
{
  "type": "tool_use",
  "id": "call_1",
  "name": "issue_refund",
  "input": {
    "order_id": "1042",
    "amount": "39.00"
  }
}
```

That is all the model produces. It is a piece of structured text saying "I would like to use `issue_refund` with these values".

## Three decisions, three places for control

| Decision | Made by | What can go wrong | What belongs here |
| --- | --- | --- | --- |
| Which tool to ask for, and with what arguments | The model | A wrong choice, or one steered by hostile text it read | Clear tool descriptions, narrow tools, few tools |
| Whether to run it | Your application code | Running whatever the model asked for | Validation, authorisation, approval, limits |
| How the work is done | The tool | Doing more than the caller was allowed to ask | Checks inside the tool and the system behind it |

The model's choice is the one you cannot control directly. The middle row is the one you can, and it is the point shown in the diagram where "your code decides". Anthropic's documentation describes client tools exactly this way: they run in your application, and your code sends back the result. Policy that must hold regardless of the model belongs there or further down, never only in the prompt.

One exception to keep in mind: some tools are run by the provider, not by your application. Anthropic calls these server tools, and they execute on the provider's infrastructure, so you have no step 4 of your own to hook. When you choose such a tool, you are accepting the provider's controls instead of yours.

## The arguments matter

A log line that says `issue_refund was called` tells you very little. Refunding 39.00 and refunding 3,900.00 are the same tool. Whether the call was acceptable depends on the arguments, on who the agent was acting for, and on what that person is allowed to do.

That has a practical consequence. A tool that accepts free-form input, such as "run this query" or "send this email to anyone", pushes every decision back to the model. A narrow tool, such as "refund an order the current user placed, up to a stated limit", lets the code in step 4 do real checking. Designing narrow tools is one of the cheapest controls available.

## The loop is a risk in itself

The loop repeats until the model stops asking. Anthropic's guidance describes stopping conditions such as a maximum number of iterations as the way to keep an agent in bounds. Without one, a confused agent can keep calling tools, and the cost of that is time, money and side effects. Many providers also let a model ask for several tools at once, which multiplies calls per turn.

Each pass also lets the model react to tool output. If a tool result contains text that looks like an instruction, the model may follow it. That is the route for indirect prompt injection, covered in the ninth article.

## What the code in step 4 should do

This is a sketch of the checks I would put between "the model asked" and "the tool ran". It is my own recommendation, not part of any specification.

1. **Validate the request.** Does the tool exist, and do the arguments match its schema and sensible ranges?
2. **Authorise it for this person.** Is the user the agent is acting for allowed to do this, with these arguments?
3. **Decide whether a person must confirm.** Refunds above a limit, deletions and external messages are common candidates.
4. **Run it with the narrowest credentials that work.** Not the agent's broadest access.
5. **Record it.** Who asked, which agent, which tool, which arguments, what happened.
6. **Treat the result as untrusted** before passing it back to the model.

## What you can control here

- Make the application, not the prompt, decide whether each tool call runs.
- Prefer narrow tools with typed inputs over general ones.
- Cap the number of loop iterations and the spend per task.
- Log tool name, arguments and outcome for every call.

The next article, [How agent frameworks differ]({% post_url 2026-12-16-agent-frameworks-compared-by-control-points %}), compares four popular frameworks by where each one lets you put those checks.

## Sources

- Anthropic, Tool use with Claude, overview: <https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview>
- Anthropic, Building effective agents (19 December 2024): <https://www.anthropic.com/engineering/building-effective-agents>

The text is my own explanation, with nothing copied from these sources. Field names refer to Anthropic's API as documented on 16 December 2026, and other providers differ. The refund scenario and the example request are illustrative.

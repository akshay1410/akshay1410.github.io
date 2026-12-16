---
layout: post
title: "What to record for every agent action"
date: 2026-12-16 00:11:00 +0000
summary: "The fields that let you reconstruct who asked, what ran, why it was allowed and what happened, and how to log them without storing what you should not."
topics: [auditability, agent-governance]
image: /assets/images/og-post.png
takeaways:
  - Keep three kinds of record apart. A conversation log, telemetry and an audit record answer different questions and need different handling.
  - An audit record has to answer five questions. Who asked, what was asked, why it was allowed, what happened, and which records belong together.
  - Standard tracing for AI systems names the agent, the tool and the call. It has no field for the person or for the policy decision, so you add those.
  - Content such as arguments and results is sensitive. Log a summary and a reference, and keep the full text under separate access control.
---

Six weeks after an agent changed a customer's refund, someone asks two questions. Who made that change, and why was it allowed? If the only record is a chat transcript and one log line saying a tool was called, the honest answer is that nobody can say.

This article describes what an agent system should write down for every action, so those questions have answers. It is based on the OpenTelemetry conventions for generative AI, the OWASP guidance on sensitive data, and Article 12 of the EU AI Act, all listed at the end. The grouping of fields and the advice on where to write them are my own, and I mark them as such.

Terms used below: an **audit record** is a durable account of one action, kept so that it can be reviewed later. **Telemetry** is the traces and metrics engineers use to see how a system performs. A **correlation identifier** is a value stamped on every record about one action so they can be joined. **Redaction** means removing or masking parts of data before it is stored.

## Three kinds of record, kept apart

Teams often say "we have logs" and mean three different things. They answer different questions, so they should not be mixed.

| Kind | Question it answers | Who reads it | Main risk |
| --- | --- | --- | --- |
| Conversation log | What was said? | Developers, quality reviewers | Holds personal data and secrets that users typed |
| Telemetry | How did the system behave? | Engineers on call | Often sampled, so a given action may be missing |
| Audit record | What was done, and why was it allowed? | Security, risk, auditors, incident response | Incomplete if nobody decided what to write |

In my view the audit record should be written for every action that has an effect, not a sample of them. A sampled trace can drop the one action you are later asked about. The audit record is also the only one of the three designed to be read by someone who was not there.

## One action, three places that know something

An agent action is not known in one place. The agent knows who asked and in which conversation. The component that enforces rules knows which rule applied and what it decided. The tool knows whether the work succeeded. Each writes the part it knows.

<figure class="diagram">
{% include diagrams/audit-record-flow.svg %}
<figcaption>Three records for one action, joined by a correlation identifier and kept in a store the agent cannot edit.</figcaption>
</figure>

The middle record is the one most often missing. The decision is made at a gateway or inside a tool server, the tool then runs, and nobody wrote down which rule let it through. Months later you can see that a refund happened and cannot say whether a rule allowed it, a person approved it, or a misconfiguration let it by.

## The fields, group by group

### Who asked

- **The person.** The user the agent acts for, as a stable identifier. This is the field auditors ask for first.
- **The agent.** Which agent, and which version or configuration of it. Two versions of the same agent can behave very differently.
- **The client.** The application the person used, so you can tell a support console from a script.
- **The delegation chain.** If the agent was acting for a person, who delegated to whom. The [essay on who is acting]({% post_url 2026-12-15-who-is-acting-user-agent-service %}) covers how to carry this in a token. OAuth token exchange (RFC 8693) defines an actor claim for this purpose.

### What was asked

- **The tool and the call.** The tool name and the identifier the model or provider gave the call.
- **The arguments.** What the agent asked the tool to do. This is where harm happens, as the article on [how an agent calls a tool]({% post_url 2026-12-16-how-an-agent-calls-a-tool %}) shows, but it is also where sensitive data sits. The section on content below covers how to keep it safely.
- **The target.** The record, account or resource the action touches, as an identifier you can look up.
- **A risk class.** A label you assign per tool, such as read, write or irreversible. It lets you find the actions that matter without reading all of them.

### Why it was allowed

- **The rule.** Which rule or policy evaluated the call, and its version. Without the version you cannot know what the rule said on the day.
- **The effect.** Allow, deny or ask. Record denials too. A run of denied calls is often the first sign of a manipulated agent.
- **The approval.** If a person had to approve, who, when, and through what channel. The control map article calls this human approval and explains when to require it.

### What happened

- **Status.** Success, or the type of error. A failed call and a refused call are different facts.
- **Timing.** When it started and how long it took.
- **The result.** Not usually the full result. A size, a summary or a reference is enough in most cases.
- **The side effect.** Whether the change actually took place. A tool can return success and the downstream system can still reject the work, so record what you confirmed.

### How the records join

- **A correlation identifier** on every record about one action.
- **The conversation identifier**, so you can find the surrounding discussion if you are allowed to.
- **A timestamp from a synchronised clock.** Records from three systems only make a timeline if their clocks agree.

## What standard tracing gives you, and what it does not

The OpenTelemetry project publishes semantic conventions for generative AI, which are agreed names for the fields of a trace. They define a span for tool execution, with the operation name `execute_tool`. The convention says the span name should be the operation followed by the tool name. Its required attributes are the operation name and the tool name. Four more are conditionally required: the agent name, the conversation identifier and the tool call identifier when they exist, and an error type if the call failed. The arguments and the result are opt-in.

<figure class="diagram">
{% include diagrams/audit-field-coverage.svg %}
<figcaption>Where the OpenTelemetry tool span helps, and the fields an audit record needs on top of it.</figcaption>
</figure>

Two points follow. First, the attributes listed for the tool span contain no field for the person and none for a policy decision. That is not a flaw. Tracing is built to describe system behaviour, and the decision and the person are governance facts. You add them yourself, under a name prefix of your own, rather than inventing names inside the `gen_ai` group.

Second, the conventions are marked as being in development, and names may change. Pin the version you use and plan to revisit it. The conventions also say that application developers are encouraged to follow the tool span convention for tools their own code calls, and to add the instrumentation by hand where automatic tools do not cover a call.

Using the standard names for the fields that exist has a practical benefit. Tools that read traces will understand them, and your records will line up with other systems.

## Logging without storing what you should not

The arguments and the results of a tool call are the most useful content and the most dangerous. They can hold names, account numbers, medical details, or credentials the agent passed along.

The OpenTelemetry conventions are cautious here, and the position is a good default. Arguments and results are opt-in attributes, and the conventions warn that they may contain sensitive information. For model instructions, inputs and outputs, they say instrumentation should not capture them by default. They describe three patterns:

1. **Do not record the content.** This is the default.
2. **Record it on the span.** This suits environments where volume is small and privacy rules do not get in the way, for example before production.
3. **Store it externally and record a reference on the span.** The conventions recommend this for production where volume or sensitivity is a concern, because the stored content can have its own access controls.

My recommendation for audit records follows the third pattern.

- **Keep a summary in the record.** For a refund, an amount band and a currency, not the customer's card details. Decide the allowed fields per tool.
- **Keep the full arguments and result in a separate store**, referenced from the record, with access limited to the few people who need it and a retention period set by your policy.
- **Never write secrets.** Tokens, passwords and keys must not appear in any record. OWASP lists sensitive information disclosure as a risk in its Top 10 for LLM applications, and a log that holds secrets is one more place for it to occur.
- **Treat the records as data that needs protection.** An audit record that names a person can itself be personal data. Who can read it, how long it is kept and how it is deleted are decisions to make deliberately.

## An example record

This is one action, assembled from the three records, for a refund that needed approval. It is illustrative and not a standard. The names are mine.

{% raw %}
```json
{
  "time": "2026-12-16T10:42:07Z",
  "correlation_id": "act-7f3a91",
  "conversation_id": "conv-2c8e40",
  "tool_call_id": "call-0d17b2",
  "person": "user:amara",
  "agent": "support-agent",
  "agent_version": "3",
  "client": "helpdesk-web",
  "tool": "refund.create",
  "risk_class": "irreversible",
  "target": "order:48213",
  "arguments_summary": {"amount_band": "100-500", "currency": "EUR"},
  "arguments_ref": "vault://audit/args/9d2e",
  "decision": {"effect": "ask", "rule": "refunds-over-100", "rule_version": "14"},
  "approval": {"by": "user:lee", "at": "2026-12-16T10:43:55Z", "channel": "approvals-ui"},
  "outcome": {"status": "ok", "duration_ms": 412, "confirmed_downstream": true, "result_ref": "vault://audit/res/51ab"}
}
```
{% endraw %}

Read it as a reviewer would. Amara asked the support agent. The agent chose a refund for order 48213. A rule that asks for approval above a threshold applied, version 14. Lee approved, and the refund was confirmed downstream. Every question from the start of this article has an answer, and no card number is in the record.

## Where to write each part

The principle is to write each fact where it is known and where it cannot be skipped.

- **The decision record belongs at the enforcement point.** It is the only place that knows which rule applied, and a record written elsewhere can disagree with what really happened. The article on [the control map]({% post_url 2026-12-16-the-control-map %}) discusses why enforcement should sit outside the model.
- **The request record belongs where the agent runs**, because that is where the conversation and the delegation are known.
- **The outcome record belongs at the tool**, which alone knows whether the work was done.
- **The correlation identifier has to travel.** Pass it from the agent through the enforcement point to the tool, in a header or a request field, so all three can stamp it.

## Keeping the record trustworthy

A record that its subject can edit is not evidence. These points are my recommendations, and they are inexpensive compared with the cost of a record nobody believes.

- **Write once.** Send records to a store that accepts appends and not edits, and that the agent's own credentials cannot change.
- **Separate duties.** The people who operate the agent should not be the only people who can alter its audit trail.
- **Decide what happens when the write fails.** For actions with a risk class of irreversible, a sensible default is to refuse the action if the audit record cannot be written. For low-risk reads, you may accept a gap and alert.
- **Test it.** Pick an action from last week and try to answer the five questions from the records alone. The first attempt usually shows what is missing.

## Regulation, briefly

Article 12 of the EU AI Act, on record-keeping, says that high-risk AI systems shall technically allow for the automatic recording of events over the lifetime of the system. It says the logging has to make traceability possible at a level suited to the system's purpose, with events relevant to identifying risk situations, to monitoring after the system is on the market, and to monitoring its operation. For one category of high-risk systems it lists minimum items, such as the period of each use.

Whether a given agent is a high-risk system is a separate question that depends on its use, and the dates when the obligations apply have been subject to change. This is not legal advice. The point for engineers is that the record described here is the kind of capability the Article asks for, and designing it in is far easier than adding it later.

## A checklist

1. Can you tell, for any action, which person it was for?
2. Can you tell which agent, and which version of it, acted?
3. Do you record the rule and its version, not only the result?
4. Are denials and approvals recorded as well as successes?
5. Is there one identifier that joins the records from different systems?
6. Are arguments and results kept as a summary and a reference, with the full text under separate access control?
7. Is the store write-once, and out of the agent's reach?
8. Have you reconstructed a real action from the records alone?

## What you can control here

- Pick one agent and one tool with a real effect. Write down the five questions and the field that answers each.
- Add the missing fields in your own name prefix, next to the standard ones.
- Decide per tool which argument fields are safe to keep in the record.
- Run the reconstruction test and write down what you could not answer.

## What comes next

The next articles go deeper on single topics, including how gateways in front of MCP servers differ and how to write rules for tool calls. The [Start here page]({{ '/start/' | relative_url }}) lists the reading order and what is planned.

## Sources

- OpenTelemetry GenAI semantic conventions, execute tool span (status: development): <https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/registry/spans/gen_ai.execute_tool.md>
- OpenTelemetry GenAI semantic conventions, capturing instructions, inputs and outputs: <https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/README.md>
- OWASP, Top 10 for LLM Applications 2025 (LLM02 Sensitive Information Disclosure): <https://genai.owasp.org/llm-top-10/>
- RFC 8693, OAuth 2.0 Token Exchange: <https://www.rfc-editor.org/rfc/rfc8693>
- EU AI Act, Article 12 Record-keeping (text as published on the AI Act Explorer): <https://artificialintelligenceact.eu/article/12/>

The text is my own explanation, with nothing copied from these sources. The grouping of fields, the example record and the advice on storage and failure handling are my own and are not drawn from a standard. The OpenTelemetry conventions are in development and may change. Read on 16 December 2026.

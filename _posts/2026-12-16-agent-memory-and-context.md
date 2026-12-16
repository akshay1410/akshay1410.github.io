---
layout: post
title: "Agent memory and context: what the model sees, keeps and leaks"
date: 2026-12-16 09:07:00 +0000
summary: "A model remembers nothing between calls. What looks like memory is the application replaying history, storing notes or retrieving documents, and each of those has its own exposure."
topics: [foundations, agent-governance, agent-security]
series: foundations
series_order: 7
image: /assets/images/og-post.png
takeaways:
  - The model sees only what is in its context window for the current call. Memory is something the application builds around it.
  - There are three kinds of memory with different risks. In-conversation history, session storage, and long-term memory or retrieval.
  - Anything in the context window can influence the agent's next action, including text from tool results and stored notes.
  - Four questions apply to every store. What is kept, who can read it, how long, and what can write to it.
---

A user tells an agent in March that they prefer invoices sent as PDFs. In June, a different conversation starts and the agent sends a PDF without being asked. It seems to remember. Behind the scenes, some part of the application stored a note and put it back in front of the model. That is useful, and every step of it is a place where information can leak or be tampered with.

This article explains the kinds of memory an agent uses, and what to ask of each. It is based on vendor documentation and the OWASP list of risks for LLM applications, both listed at the end. The part about what happens when a stored note is written by untrusted text is my own analysis, and I mark it as such.

Terms used below: the **context window** is everything the model can read in one call. **History** is the earlier messages of the conversation. A **session** is one continuing interaction, often with a stored identifier. A **vector store** is a database that finds documents similar in meaning to a query, which is how retrieval often works.

## What the model sees

The model reads one thing on each call: the context window. It holds the instructions, the history, any retrieved documents, and the results of earlier tool calls. Nothing outside the window exists for the model on that call.

<figure class="diagram">
{% include diagrams/agent-memory.svg %}
<figcaption>Five sources flow into the context window. Each has its own exposure.</figcaption>
</figure>

Because the model is stateless, the application has to decide what goes in. Anthropic's tool use example shows an application appending messages and sending the whole list again. OpenAI's Agents SDK documents sessions with several storage backends, including SQL databases, Redis and an encrypted session type, which shows that persistence is a choice the application makes. Anthropic documents a memory tool that stores and retrieves information in files the developer controls, and it is a client-side tool, so the application runs it and owns the storage.

## Three kinds of memory

| Kind | What it is | Lifetime | Typical exposure |
| --- | --- | --- | --- |
| In-conversation history | Messages sent again on each call | One conversation | Secrets typed by the user stay in every later request |
| Session storage | The conversation saved so it can continue | Hours to months | Data persists longer than the user expects |
| Long-term memory and retrieval | Notes or documents stored and looked up later | Indefinite | Poisoning, leakage between users, stale or wrong facts |

The window also fills up. When history grows too long the application trims or summarises it, and what is dropped or rewritten is a design decision that changes what the agent knows.

## Why this is a governance problem

**Everything in the window can steer the next action.** The model does not distinguish between instructions from the operator and text that arrived inside a tool result or a stored note. OWASP's list for LLM applications names the relevant risks: sensitive information disclosure, data and model poisoning, vector and embedding weaknesses, and system prompt leakage. All four are about what gets into the window or is exposed from it.

**Memory can be written by untrusted text.** This is my own reading of how these parts fit together, not a quotation. If an agent saves a note based on something it read in an email, a hostile email can write a note that the agent trusts months later, in a different conversation, with different tools available. The effect outlasts the attack.

**Memory can cross a boundary.** If long-term notes or a vector store are shared across users, one user's information can surface in another's answer. Per-user separation has to be built, because a shared index does not enforce it.

**Memory is personal data.** Stored history and notes often contain names, preferences, and sometimes secrets. Retention, deletion and access rules that apply to other personal data apply here too, and legal counsel can say which.

## Four questions for every store

1. **What is kept?** The full text, a summary, extracted facts? Does it include credentials or other secrets?
2. **Who can read it?** Only this user? Other users, operators, other agents, the model provider?
3. **How long does it live,** and how is it deleted when it should be?
4. **What can write to it?** Only the user, or also anything the agent reads along the way?

If you cannot answer the fourth question, you cannot say how a bad note would get in.

## What you can control here

- Keep credentials out of the context. A token in the prompt can be repeated by the model. Give tools their credentials through the application instead.
- Separate memory by user and by purpose, and enforce that in code at retrieval time.
- Record where each stored item came from, and be careful about letting the agent save text from untrusted sources.
- Set retention limits and deletion paths before launch.
- Log what is read from and written to memory.

The next article, [Authentication and authorisation for tools]({% post_url 2026-12-16-authentication-and-authorisation-for-tools %}), covers how a tool decides who is calling and what that caller may do.

## Sources

- Anthropic, Tool use with Claude, overview (client tools, memory tool): <https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview>
- OpenAI Agents SDK, Sessions: <https://openai.github.io/openai-agents-python/sessions/>
- OWASP, Top 10 for LLM Applications 2025 (LLM02, LLM04, LLM07, LLM08): <https://genai.owasp.org/llm-top-10/>

The text is my own explanation, with nothing copied from these sources. Product features change often, so check current documentation. Read on 16 December 2026.

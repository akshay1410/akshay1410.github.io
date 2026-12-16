---
layout: post
title: "What AI governance covers, and why agents change it"
date: 2026-12-16 00:01:00 +0000
summary: "AI governance is the set of decisions, rules and evidence that say who may build and run AI systems, for what, and how you know. A plain map of its three layers, the main reference documents, and what changes when the system can act."
topics: [foundations, agent-governance, standards]
series: foundations
series_order: 1
image: /assets/images/og-post.png
takeaways:
  - AI governance is three layers working together. The organisation decides, standards and law set what must be shown, and technical controls make the decisions real.
  - NIST AI RMF, ISO/IEC 42001 and the EU AI Act each do a different job. One is guidance, one is a certifiable management standard, one is law.
  - A chatbot is mostly a content problem. An agent is an action problem, so the question moves from "is the answer acceptable" to "was the action authorised".
  - Every AI system should have an owner, a statement of what it can do, and evidence of what it did.
---

A company approves an AI assistant for its support team. Six months later the head of risk asks three questions. Who approved this, and on what basis? What is it able to do today? How do we know it has behaved? If nobody can answer, the company has an AI system but no AI governance.

This is the first article in a series that builds up from the basics to the controls that matter for agents and for the Model Context Protocol (MCP). It defines the field in plain terms, names the main reference documents, and explains why systems that can act need more than systems that only answer. It is based on the primary documents listed at the end. It is not legal advice.

Terms used below: an **AI system** is any product that uses a machine-learning model to produce outputs such as text, decisions or actions. **Governance** is the set of decisions, rules, roles and evidence that determine how something is used. An **agent** is an AI system that decides for itself which steps and tools to use. The next two articles define these more carefully.

## A working definition

On this site, AI governance means being able to answer four questions about any AI system, with evidence rather than assurance:

- **Who is accountable for it?** A named owner, not a team alias.
- **What is it allowed to do?** Its purpose, its data, and its actions.
- **What limits apply?** What it cannot do, and what a person must confirm.
- **What happened?** A record good enough to reconstruct a decision later.

That is a definition I use for this series, not a quotation from a standard. The standards below frame the same ground in their own words.

## Three layers

<figure class="diagram">
{% include diagrams/governance-layers.svg %}
<figcaption>Three layers of AI governance, with the usual owner of each.</figcaption>
</figure>

**1. Organisation.** Leadership decides which uses of AI are acceptable, how much risk is tolerable, who approves a new use case, and who is accountable when something goes wrong. This layer produces policies and roles. On its own it produces documents.

**2. Standards and law.** External documents say what an organisation must or should be able to show. They differ a lot in force, and the next section sorts them out.

**3. Technical controls.** The mechanisms that make the first two layers real: identity, authorisation, limits, logging, testing and human approval. A policy that says "the assistant must not issue refunds above a limit" means nothing until a system refuses the refund.

Most governance failures happen between the layers. The policy exists and the control does not, or the control exists and nobody can show it to an auditor.

## The three reference points

These are the documents you will hear named most often. They do different jobs, so they should not be treated as alternatives to one another.

| Document | What it is | Force |
| --- | --- | --- |
| NIST AI Risk Management Framework (AI RMF 1.0) | A framework of practices organised around four functions: Govern, Map, Measure and Manage | Voluntary guidance |
| ISO/IEC 42001 | A standard for an AI management system: requirements for establishing, implementing, maintaining and improving it | Voluntary, and an organisation can be certified against it |
| EU AI Act (Regulation (EU) 2024/1689) | A regulation that sets obligations by risk category of the AI system | Law, for systems within its scope |

A few points that are easy to miss:

- The NIST framework is about managing AI risk across its life cycle. "Govern" is one of its four functions, and it is meant to run through the other three.
- ISO/IEC 42001 is a management system standard. It asks whether you have a working process for AI, in the same way other management standards ask about quality or security. It does not rate a particular model.
- The EU AI Act is risk-based. What an organisation must do depends on the category its system falls into and on its role, for example whether it builds or deploys the system. Provisions apply in stages, so check what applies to you and from when. Questions about scope are for legal counsel.

None of these documents tells you how to configure a gateway or what to log for a tool call. That gap is where engineering work sits, and it is the reason this site exists.

## What agents change

Early AI governance concentrated on what a system says: accuracy, bias, privacy of training data, harmful content. That focus fits a chatbot, where the output is text and a person decides what to do with it.

An agent adds action. It can look up a record, send a message, change a setting or spend money, and it chooses which of those to do while it works. Four things follow.

- **Authority becomes the question.** The risk is no longer only a wrong answer. It is a call that was not authorised, made on a person's behalf.
- **Side effects are real.** A wrong sentence can be corrected. A sent email or a changed record may not be reversible.
- **Responsibility spreads.** One request can involve a person, an agent, a model provider and several tool providers. "Who did this" has no single answer unless you record it.
- **The path is not known in advance.** For a fixed program you can review the code. For an agent you can only review what it is allowed to reach.

The last point shapes everything else in this series. If you cannot predict what an agent will do, then governance has to live in what it can do, and in what you can see afterwards.

## Three questions to ask of any AI system

1. **What can it do?** List the tools, data and actions it can reach. If nobody can produce the list, it is longer than anyone thinks.
2. **On whose authority?** For each action, which person or role is it acting for, and how does the receiving system know?
3. **What is the evidence?** If someone asks next month what it did and why, what record answers them?

These work as a first review for any AI system, whether it is a chatbot or an agent. The deeper articles in the series spend most of their time on the second and third.

## What you can control here

- Keep an inventory of AI systems in use, each with a named owner.
- Record for each one what it can do, not only what it is for.
- Decide which of the three reference points apply to you, and ask legal counsel where scope is unclear.
- Treat the technical controls as the place where policy is either enforced or not. If a rule cannot be tested, treat it as a wish.

The next article, [How language models are used in products]({% post_url 2026-12-16-how-llms-are-used-in-products %}), explains what a model is and what it is not, which is the starting point for deciding where controls can sit.

## Sources

- NIST, Artificial Intelligence Risk Management Framework (AI RMF 1.0): <https://www.nist.gov/itl/ai-risk-management-framework>
- ISO/IEC 42001:2023, Information technology, Artificial intelligence, Management system: <https://www.iso.org/standard/81230.html>
- Regulation (EU) 2024/1689 (Artificial Intelligence Act), EUR-Lex: <https://eur-lex.europa.eu/eli/reg/2024/1689/oj>

The text is my own explanation, with nothing copied from these sources. I summarised the documents at framing level and did not review them clause by clause. Application dates and scope under the EU AI Act change over time, so check the current text and take legal advice before relying on any of it. Read on 16 December 2026.

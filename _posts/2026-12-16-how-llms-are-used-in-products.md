---
layout: post
title: "How language models are used in products"
date: 2026-12-16 00:02:00 +0000
summary: "A language model is a function that predicts text. Everything else in an AI product, including memory, tools and rules, is built around it by the application. Why that matters for where controls can go."
topics: [foundations, agent-governance]
series: foundations
series_order: 2
image: /assets/images/og-post.png
takeaways:
  - A language model takes input and returns text. It remembers nothing between calls and cannot run anything itself.
  - The application around the model supplies the memory, the tools and the rules. That application is ordinary code, so it is where controls can be enforced.
  - Instructions in a prompt are requests to the model, not controls. A control is code outside the model that holds whatever the model says.
  - Treat model output as untrusted input to the next system, in the same way you would treat text typed by a stranger.
---

Someone opens a chat window, asks a question about their order, and gets a helpful reply that mentions their name and last purchase. It feels like one intelligent thing that knows them. It is not. It is a small number of separate parts, and knowing which part does what is the first step towards knowing where a rule can be enforced.

This article explains how products are built around language models, in plain terms. It is based on the vendor and security documents listed at the end. The details differ between providers, and I describe the common pattern rather than any one product.

Terms used below: a **language model** (or LLM, large language model) is a program trained on large amounts of text to predict what text should come next. A **prompt** is the input the model receives. The **context window** is the amount of input a model can read in one call. A **token** is the unit a model reads and writes, roughly a word or part of a word. An **API** is the interface through which an application calls the model.

## What a model does

A model takes input and produces output, one call at a time. The input is text, and often images or other content. The output is text, which may be a structured request such as "call this tool with these values". The model does not look anything up, does not run code, and does not change anything in the world. Anything beyond producing output is done by the application that called it.

Two properties matter most for governance.

**It is stateless.** The model keeps nothing from one call to the next. Common chat APIs work by having the application hold the conversation and send the whole list of messages again with each request. Anthropic's tool use documentation shows this directly: the application appends the model's reply and the tool result to the message list and sends it back. When a product seems to remember you, the application is doing the remembering. The seventh article, on memory, covers what that means.

**It is probabilistic.** The output is produced by sampling, so the same request can produce different answers, and a small change in wording can change the result. You can observe and shape its behaviour. You cannot guarantee it.

## What the application does

<figure class="diagram">
{% include diagrams/llm-in-product.svg %}
<figcaption>The application is deterministic code. The model is a probabilistic component it calls.</figcaption>
</figure>

For every call, the application decides:

- **The instructions.** A system prompt sets the role, tone and rules, such as "you are a support assistant for this company".
- **The history.** Which earlier messages are included, in what order, and what is left out.
- **The extra information.** For example documents retrieved from a company knowledge base and pasted into the prompt. This pattern is commonly called retrieval-augmented generation (RAG).
- **The tools.** Which functions the model may ask to use. Article 4 explains how that works.
- **What happens to the output.** Whether it is shown to a user, parsed, sent to another system, or acted on.

All of this is ordinary software. It can be tested, versioned and reviewed. That is useful, because it means the application is where you can enforce rules in a way that does not depend on how the model feels today.

## A request is not a control

The most common mistake in AI products is writing a rule in the prompt and treating it as a control.

A line such as "never reveal customer email addresses" in the system prompt is a request. The model will usually follow it. It might not, especially if other text in its context pushes the other way. OWASP lists this class of problem as prompt injection in its Top 10 for LLM applications, and lists system prompt leakage separately, with the statement that the system prompt should not be considered a secret, nor used as a security control.

A control is something outside the model that holds regardless of what the model says. For the email example, a control would be that the application never gives the model the email addresses unless the user is allowed to see them. If the model never receives them, it cannot reveal them.

A useful test for any rule: if the model ignored this rule completely, what would still stop the harm? If the answer is nothing, the rule is a request.

## Output is untrusted input

What the model returns is generated text. Passed to the next system without checking, it can cause damage. OWASP calls this improper output handling: model output used in a browser, a shell, a database query or another service without validation can produce injection and similar flaws, just as unchecked user input would.

The practical rule is to treat model output the way you would treat text typed by an anonymous user. Validate structure, check values against what the current user is allowed to do, and never let it run as code or commands without a control in between. This rule becomes central once the model can ask for tools, because a tool request is output that someone is about to act on.

## Common product patterns

Most AI products combine a few patterns, each with a different risk profile.

| Pattern | What it does | Main concern |
| --- | --- | --- |
| Chat | Answers in conversation | Content, data in the prompt |
| Retrieval (RAG) | Adds company documents to the prompt | What is retrieved, for whom, and whether the documents can carry instructions |
| Structured extraction | Turns text into fields | Validating output before use |
| Tool use | Lets the model ask for actions | Authority and side effects |
| Agents | Repeats the above in a loop | All of the above, compounded |

## What you can control here

- Put every enforceable rule in application code or in the systems the application calls, not only in the prompt.
- Decide what the model is given. Data it never receives cannot be leaked by it.
- Validate model output before anything acts on it.
- Log what was sent to the model and what came back, within your privacy limits, so a result can be explained later.

The next article, [Models, workflows and agents]({% post_url 2026-12-16-models-workflows-and-agents %}), separates three kinds of system that are often called by the same name and carry very different risk.

## Sources

- Anthropic, Tool use with Claude, overview: <https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview>
- OWASP, Top 10 for LLM Applications 2025 (LLM01 Prompt Injection, LLM05 Improper Output Handling, LLM07 System Prompt Leakage): <https://genai.owasp.org/llm-top-10/>

The text is my own explanation, with nothing copied from these sources. Providers change their products often, so check current documentation for specifics. Read on 16 December 2026.

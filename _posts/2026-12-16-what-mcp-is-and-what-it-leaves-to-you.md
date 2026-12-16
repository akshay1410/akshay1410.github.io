---
layout: post
title: "What MCP is, and what it leaves to you"
date: 2026-12-16 00:06:00 +0000
summary: "The Model Context Protocol standardises how an AI application finds and calls tools. It also leaves the hard governance questions, such as who may call what, to whoever implements it."
topics: [foundations, mcp-governance]
series: foundations
series_order: 6
image: /assets/images/og-post.png
takeaways:
  - MCP is a standard message format between an AI application and the servers that offer tools, data and prompts. It is not a policy system.
  - The specification sets obligations for implementers, such as validating input and rate limiting. It does not supply the mechanism, so each of those is your work.
  - Local servers over stdio run with the user's own privileges. Remote servers over HTTP need authorization.
  - The latest revision is stateless. Older tutorials describe a handshake and sessions that no longer apply.
---

Before MCP, connecting an agent to a tool meant writing a connector for that one pair. Ten applications and ten tools made a hundred connectors. The Model Context Protocol (MCP) replaces that with a shared format, so a tool server written once can be used by any application that speaks the protocol. That is a real gain, and it is also why governance has to be explicit: the protocol connects things, and decides almost nothing about what they may do.

This article explains how MCP is put together and, just as important, what it leaves undefined. It is based on the specification revision dated 2026-07-28, which was the latest when I read it. The pages are listed at the end.

Terms used below: **JSON-RPC** is a simple message format for calling remote functions. A **host** is the AI application the user runs. A **client** is the part of the host that holds a connection to one server. A **server** is a program that exposes capabilities. **Stdio** is a way of talking to a program running on the same machine through its input and output streams.

## The three roles

<figure class="diagram">
{% include diagrams/mcp-architecture.svg %}
<figcaption>One host, one client per server, and servers that are local or remote.</figcaption>
</figure>

- **The host** is the application the user works in, such as an assistant or an editor. It contains the agent loop and the model. It decides which servers to connect to and carries the responsibility for user consent and security policy.
- **A client** lives inside the host and keeps a connection to exactly one server. A host with three servers has three clients.
- **A server** exposes capabilities. It may run on the user's machine or somewhere else.

The specification adds two design principles worth remembering. Servers should be simple to build and should not be able to read the whole conversation. And servers should not be able to see into one another, so a compromised server cannot reach what another one holds. The host sees everything and is therefore the party that has to enforce the boundaries.

## What a server offers

A server can expose three kinds of thing.

- **Tools** are functions the model can ask to call. The specification calls them model-controlled, meaning the model decides when to use them. A client asks a server what it has with `tools/list` and uses one with `tools/call`.
- **Resources** are data the application can read, such as files or records.
- **Prompts** are reusable templates a user can choose.

Most governance work centres on tools, because tools are where actions happen. A tool carries a name, a description and an input schema, and the model sees all of it. The set of tools a server shows can differ by caller: the specification allows the list to depend on the authorization presented with the request. That makes discovery a control point as well as invocation.

## How they talk

MCP defines two transports.

- **Stdio.** The client starts the server as a program on the same machine and exchanges messages through its input and output. The server runs with the user's own privileges. Installing a local server is therefore much like installing any program that can read your files and use your credentials.
- **Streamable HTTP.** The client sends each message as an HTTP request to a single address of the server. The reply is either a plain response or a stream of events. This is the transport for remote servers, and it is where authentication and authorization apply.

The specification describes an authorization framework for HTTP, built on OAuth. A local stdio server is a different case, because it already runs as the user. The eighth article covers authentication and authorization in detail, and the [live essay on who is acting]({% post_url 2026-12-15-who-is-acting-user-agent-service %}) covers how to carry the person, the agent and the service through it.

## A recent change worth knowing

Revision 2026-07-28 is stateless. Each request carries the protocol version and the client's capabilities in its own metadata, and a client can ask a server what it supports with a discovery request. There is no initialisation handshake and no session to hold on to. Earlier revisions worked differently, so older articles and libraries may describe a session that this revision does not have. When you read an MCP tutorial, check which revision it targets.

One related feature to know: a server can ask the user a question in the middle of a request, in a flow the specification calls elicitation, and in this revision it does so by returning an "input required" result rather than holding a connection open.

## What MCP leaves undefined

This is the central point for governance. The specification states obligations in several places, and it supplies no mechanism for any of them.

| What the specification says | What is left to you |
| --- | --- |
| Servers MUST validate tool inputs, implement access controls, rate limit tool calls and sanitise tool outputs | How, with what rules, and who owns them |
| There SHOULD always be a human in the loop with the ability to deny tool invocations | What triggers a confirmation, and what the person sees |
| Clients SHOULD confirm sensitive operations, show inputs before calling, validate results, set timeouts and log tool usage for audit | The policy, the user interface and the log store |
| Tool annotations are untrusted unless they come from a trusted server | Who is trusted, and how that is decided and revoked |

Three further things sit outside the protocol altogether:

- **Which tools a given person may use.** MCP can carry a token, but the rules that decide are yours.
- **Who the agent is.** The protocol identifies the client and the server. As the live essay explains, standards do not yet say how to identify an individual agent.
- **What counts as acceptable.** Whether an agent may send an email, spend money or delete a file is organisational policy.

None of this is a flaw. A protocol that carried every policy would be tied to one organisation's rules. But "we use MCP" does not mean "access is controlled". It means the connection format is standard.

## Questions to ask when you adopt an MCP server

- Does it run locally or remotely, and with whose privileges?
- Who wrote it, and who maintains it? Its tool descriptions go straight into the model's context.
- What can each tool do, with what arguments, and could a narrower tool do the job?
- What authorization does it require, and does it check the token is meant for it?
- Can its tool list change after you approve it, and would you notice?

## What you can control here

- Keep an inventory of the servers each host may connect to, and who approved each.
- Prefer remote servers with proper authorization for anything touching shared data.
- Treat tool names and descriptions from servers you do not control as untrusted input.
- Log every `tools/call` with the person, the agent, the server, the tool and the arguments.

The next article, [Agent memory and context]({% post_url 2026-12-16-agent-memory-and-context %}), looks at what the model sees on each step, and what an agent keeps between steps and between sessions.

## Sources

- Model Context Protocol specification, Architecture (latest): <https://modelcontextprotocol.io/specification/latest/architecture>
- Model Context Protocol specification, Transports: <https://modelcontextprotocol.io/specification/latest/basic/transports>
- Model Context Protocol specification, Tools: <https://modelcontextprotocol.io/specification/latest/server/tools>
- Model Context Protocol, Security best practices: <https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices>

The text is my own explanation, with nothing copied from these sources. The specification changes between revisions, so check the one your tools implement. Read on 16 December 2026.

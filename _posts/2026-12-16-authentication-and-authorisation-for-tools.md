---
layout: post
title: "Authentication and authorisation for tools, in plain terms"
date: 2026-12-16 09:08:00 +0000
summary: "Three checks sit behind every tool call: who is this, what may they do, and is this token meant for me. How OAuth answers them, and where agents make each one go wrong."
topics: [foundations, agent-identity, mcp-governance]
series: foundations
series_order: 8
image: /assets/images/og-post.png
takeaways:
  - Authentication says who is calling. Authorisation says what they may do. Audience says which service a token is for. All three are needed.
  - A user's token proves the person. It does not say which agent is using it, and an agent using a shared service account hides the person.
  - Narrow scopes, short lifetimes and a token valid for one service limit the damage from a mistake or a theft.
  - Never put credentials in the model's context. Tools should get credentials from the application, not from the prompt.
---

Every tool an agent can reach must answer three questions on every call. Who is asking? Are they allowed to do this? And was this credential issued for me, or was it lifted from somewhere else? Agents make each of these harder, because there are more parties involved and the software acting is not the person who logged in.

This article explains how OAuth, the standard behind most tool authorisation, answers the three questions, and where agents go wrong. It is based on the OAuth specifications and the MCP authorization specification listed at the end. The identity side, carrying the person and the agent together, is covered in depth in the [essay on who is acting]({% post_url 2026-12-15-who-is-acting-user-agent-service %}).

Terms used below: **authentication** is proving who someone or something is. **Authorisation** is deciding what they may do. An **identity provider** is the login system, for example the one behind a company's single sign-on. An **access token** is a signed credential presented to a service. A **scope** is a named permission carried in a token, such as `incidents:read`. The **audience** of a token is the service it is intended for.

## Three checks

<figure class="diagram">
{% include diagrams/authn-authz-audience.svg %}
<figcaption>The three checks behind every tool call, and the way each fails for agents.</figcaption>
</figure>

**Authentication** happens when a person signs in at the identity provider. The result is a signed statement of who they are. It does not say what they may do.

**Authorisation** is the decision, made by the service receiving the call, about whether this caller may do this thing. Scopes in the token are an input, and so are roles, ownership of the record, and any policy the service applies.

**Audience** is the check people forget. A service should accept a token only if it names that service. Otherwise a token issued for service A can be presented at service B, which may accept it and act. The standard tool for this is the resource indicator in RFC 8707, which lets a client say which service the token is for when it asks for one.

## How a token is obtained

OAuth 2.0 (RFC 6749) defines several ways to get a token. Two matter here.

- **Authorization code with PKCE.** A person signs in and consents, and the client receives a token that carries that person's authority. PKCE (RFC 7636) protects the exchange from interception. This is the flow for acting on behalf of a person.
- **Client credentials.** The client authenticates as itself, with no person involved, and receives a token for the client. This is the flow for machine-to-machine access.

OAuth 2.1 is an IETF draft that consolidates current best practice, including PKCE and the removal of older flows. RFC 9700 records the current security best practice for OAuth 2.0 itself. The MCP authorization specification builds on OAuth 2.1 for HTTP servers.

Agents are where the flows get confused. A shared agent that uses client credentials is easy to build, and it produces a token for the application. The person disappears, and the service must grant the agent the union of what everyone might need. A flow where the person signs in produces a token for the person, but then the service cannot tell the person's click from the agent's call.

## Scopes and least privilege

A scope is a coarse label. A token with `tracker:write` can write anything the service lets that scope write. Three habits keep scopes useful.

- **Name scopes after actions,** such as `incidents:read` and not `all`.
- **Ask for the minimum** for the task at hand, per call or per session.
- **Do not treat scopes as the whole decision.** A scope says the caller may use a kind of action. It does not say they may use it on this record, with this value, now. That is policy, and the later articles cover it.

Short lifetimes help as well. A token valid for minutes is much less useful when copied.

## Why a user's token is not an agent's identity

If the agent simply forwards the user's token, the service sees the user. That can look right, and it hides two things: that software, not the person, made the call, and which software. If an agent is compromised or manipulated, the logs show the person did it.

If the agent uses its own credentials, the service sees the agent, and the person is gone. The agent now needs permissions broad enough for everyone it serves, which is the opposite of least privilege.

The standard answer is a delegated token that names both, defined by RFC 8693. It is explained step by step in the live essay, so I do not repeat it here. The practical point is that identity for agents needs three names, not one, and MCP's authorization specification adds that a server must not pass a token it received on to another service.

## Common mistakes

- **A shared API key** held by the agent. It identifies nothing and cannot be scoped to the person.
- **A long-lived token** stored in configuration. A copy is valid for as long as it lasts.
- **One broad scope** because splitting them was inconvenient.
- **A user identifier in the request body** that the service trusts. It is a claim made by the caller. A signed token is evidence.
- **Credentials in the prompt.** A key placed in the model's context can be repeated by the model, written to logs, or extracted by prompt injection. Tools should receive credentials from the application, outside the context.

## What you can control here

- Decide, for each tool, whether it acts for a person, for the agent, or for both, and write it down.
- Have each service check signature, audience and scope on every call.
- Issue short-lived tokens, narrow in scope and in audience.
- Keep credentials out of prompts, memory and logs.

The next article, [What can go wrong with agents]({% post_url 2026-12-16-what-can-go-wrong-with-agents %}), turns to the risks these controls are meant to contain.

## Sources

- RFC 6749, The OAuth 2.0 Authorization Framework: <https://www.rfc-editor.org/rfc/rfc6749>
- RFC 7636, Proof Key for Code Exchange (PKCE): <https://www.rfc-editor.org/rfc/rfc7636>
- RFC 8693, OAuth 2.0 Token Exchange: <https://www.rfc-editor.org/rfc/rfc8693>
- RFC 8707, Resource Indicators for OAuth 2.0: <https://www.rfc-editor.org/rfc/rfc8707.html>
- RFC 9700, Best Current Practice for OAuth 2.0 Security: <https://www.rfc-editor.org/rfc/rfc9700>
- The OAuth 2.1 Authorization Framework, IETF Internet-Draft: <https://datatracker.ietf.org/doc/draft-ietf-oauth-v2-1/>
- Model Context Protocol, Authorization: <https://modelcontextprotocol.io/specification/latest/basic/authorization>

The text is my own explanation, with nothing copied from these sources. The recommendations on scopes and credentials are my own practice, not requirements of a specification. OAuth 2.1 is a draft and may change. Read on 16 December 2026.

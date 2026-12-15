---
layout: post
title: "Who is acting? One tool call, three identities"
summary: "Every agent tool call involves a user, an agent and a service. Standards for carrying all three exist or are close, and one part is still undefined."
topics: [agent-identity, mcp-governance]
takeaways:
  - A tool call has three parties, and a log or token that names only one of them cannot answer who did what.
  - OAuth Token Exchange (RFC 8693) already defines delegation, where the acting party is named separately from the user.
  - MCP requires tokens to be bound to the server they are for and forbids passing other tokens through.
  - ID-JAG lets the organisation's identity provider decide which agent may reach which MCP server, with no per-server consent screens.
  - The draft leaves the actor part of ID-JAG undefined. That is where agent governance still has to make its own decisions.
---

An agent reads a ticket, queries a database and posts a summary to a chat channel. Ask afterwards who did that, and you get three defensible answers: the person who asked, the agent that decided, or the service account the call finally ran under. Most systems record one of the three, and often not the one an auditor needs.

This post sets out what the standards say about carrying all three, which parts are settled and which are not. It is based on the specifications and vendor documentation listed at the end. I have not benchmarked any product for it.

## Three parties, not one

- **The user** is the person on whose behalf the work is done. Their permissions are the ceiling.
- **The agent** is the software that chose to make the call. It is the part that behaves differently from a conventional application, because its choices are not fixed in code.
- **The service** is the system that receives the call and has to decide whether to honour it.

Traditional access control collapses these into one. A script runs as a service account, the service sees the account, and the person is a line in a ticket. With a human-driven application that was tolerable, because the human clicked the button. With an agent, the person never saw the call.

Two failure modes follow. If the agent uses its own broad credential, the service cannot tell whose authority is being exercised, so least privilege per user is lost. If the agent forwards the user's own token, the service sees the person but not the agent, and the token may be accepted by servers it was never meant for.

## What OAuth already defines: delegation

OAuth 2.0 Token Exchange ([RFC 8693](https://www.rfc-editor.org/rfc/rfc8693)) distinguishes two things it calls impersonation and delegation. In impersonation, the new token makes the acting party indistinguishable from the user. In delegation, the acting party stays identifiable: the token carries the user as its subject and names the actor separately in an `act` claim.

That is the precise meaning of what product documentation often calls "on behalf of" (OBO). The word is also used for vendor-specific flows, so it is worth asking which one is meant. The standard version gives a service the thing it needs: a subject and an actor, both in the token and both signed by someone it trusts.

## Binding tokens to the server they are for

Delegation only helps if a token cannot be replayed somewhere else. The MCP authorization specification handles this in three ways ([MCP authorization](https://modelcontextprotocol.io/specification/draft/basic/authorization)):

- Clients must send a `resource` parameter ([RFC 8707](https://www.rfc-editor.org/rfc/rfc8707.html)) naming the MCP server the token is for, in both authorization and token requests.
- MCP servers must check that a token was issued for them as the intended audience.
- MCP servers must not accept or pass on any other tokens. This is the rule against token passthrough: a server that forwards the token it received to some upstream API has become a confused deputy.

The same page specifies OAuth 2.1 as the base, which is still an IETF draft, and requires servers to publish Protected Resource Metadata ([RFC 9728](https://www.rfc-editor.org/rfc/rfc9728)) so a client can discover which authorization server to use.

## The consent problem, and ID-JAG

The standard MCP flow asks each user to authorise each client against each server. For a consumer that is the right model. In an organisation it means every employee approves every server, security cannot apply one policy, and leaving the company means revoking access one server at a time.

The Identity Assertion JWT Authorization Grant (ID-JAG) is an IETF OAuth working group draft that moves that decision to the identity provider the organisation already uses for single sign-on ([draft-ietf-oauth-identity-assertion-authz-grant-06](https://datatracker.ietf.org/doc/draft-ietf-oauth-identity-assertion-authz-grant/)). The ecosystem name for the pattern is Cross-App Access. The flow has four steps:

1. The user signs in to the client through the identity provider and the client receives an identity assertion, typically an OpenID Connect ID token.
2. The client sends a Token Exchange request to the identity provider, with `requested_token_type` set to `urn:ietf:params:oauth:token-type:id-jag`, the target `audience` (the resource server's authorization server) and, recommended, the `resource`. The provider evaluates its policy and returns a signed JWT, the ID-JAG.
3. The client presents the ID-JAG to the target authorization server using the JWT bearer grant ([RFC 7523](https://www.rfc-editor.org/rfc/rfc7523)) and gets an ordinary access token. The user sees no redirect.
4. The client calls the resource server with that access token.

The ID-JAG is a typed JWT (`oauth-id-jag+jwt`). Its required claims include the issuer, the subject (the user), the audience (the target authorization server), the `client_id` of the client that will act, an expiry and a unique ID. It can also carry `resource`, `scope` and structured `authorization_details`. The draft's examples use a lifetime of five minutes.

The target authorization server keeps its own control. It validates the grant against the issuers it trusts and applies local policy to decide whether to honour it and what token to issue. The identity provider decides whether the client may reach that server at all, and it can refuse before any token exists.

For MCP, this is specified as the Enterprise-Managed Authorization extension, identified as `io.modelcontextprotocol/enterprise-managed-authorization` ([MCP extension documentation](https://modelcontextprotocol.io/extensions/auth/enterprise-managed-authorization)). Its stated benefits are central policy, single sign-on, enforcement before a token is issued, and revocation at the identity provider. The documentation also lists vendors with public support, with each one's own status label, and notes that implementations track different draft revisions. The draft is an Internet-Draft, not an RFC. Anyone adopting it should check which revision their products implement.

## Where the standard stops

This is the part that matters for governance. An ID-JAG conveys claims about three subjects: the user (`sub`), the client (`client_id`) and, optionally, an actor (`act`). The Token Exchange request may include an `actor_token`. But the draft states that it defines no normative processing for `actor_token`, nor whether an `act` claim appears in the issued grant. It leaves that to future profiles, and warns that a client could try to combine a valid subject token with an unrelated or less-trusted actor token to overstate the actor's authority. It also notes that the client identity is not a substitute for actor identity.

In practice, that means the user and the client are covered today. Whether the client is one application or many agents sharing it, whether each agent has its own identity, and how that appears downstream are decisions you still make yourself. If every agent in your organisation uses one registered client, the service learns the person and the application, and not which agent.

## Checks to run against any design

These are my own conclusions from the sources above and from working on agent identity, not requirements from any specification.

- **Is the person proven or merely named?** A requester name supplied in a request body or header is a claim by the caller. Only a signed token makes it evidence.
- **Is the agent distinguishable from the application?** If two agents run under one client ID, no log can tell them apart.
- **Is the token bound to one server?** Check the audience on the token the server actually receives, and check the server rejects tokens issued for others.
- **Is the lifetime short and renewal cheap?** A long-lived shared key is the opposite of a five-minute grant.
- **Can the identity provider say no, and does it keep a record?** The draft recommends that identity providers record the audience, resource, scope and client of each exchange. That record is audit evidence you get without building it.
- **Does anything pass a token through?** Gateways and proxies are the usual place where one slips in.

## What I would do first

Settle the identity model before choosing gateways or writing policy, because every later control keys off it. Write down, for one real tool call, which identifier stands for the user, the agent and the service, where each is signed, and where each appears in the log. If any of the three is missing, that is the first gap to close.

The next posts in this series look at gateways in front of MCP servers, policy languages such as Cedar, and rate limiting.

## Sources

- RFC 8693, OAuth 2.0 Token Exchange: <https://www.rfc-editor.org/rfc/rfc8693>
- RFC 8707, Resource Indicators for OAuth 2.0: <https://www.rfc-editor.org/rfc/rfc8707.html>
- RFC 9728, OAuth 2.0 Protected Resource Metadata: <https://www.rfc-editor.org/rfc/rfc9728>
- RFC 7523, JWT Profile for OAuth 2.0 Client Authentication and Authorization Grants: <https://www.rfc-editor.org/rfc/rfc7523>
- Identity Assertion JWT Authorization Grant, IETF Internet-Draft, revision 06 (October 2026): <https://datatracker.ietf.org/doc/draft-ietf-oauth-identity-assertion-authz-grant/>
- Model Context Protocol, Authorization (draft specification): <https://modelcontextprotocol.io/specification/draft/basic/authorization>
- Model Context Protocol, Enterprise-Managed Authorization extension: <https://modelcontextprotocol.io/extensions/auth/enterprise-managed-authorization>

All quotations are paraphrased. Specifications were read on 15 December 2026, and drafts change, so check the current revision before relying on any detail here.

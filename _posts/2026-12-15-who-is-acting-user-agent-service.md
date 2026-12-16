---
layout: post
title: "The agent made the call. Whose name is on it?"
summary: "When an AI agent uses a tool, three parties are involved and most systems record only one. How to carry all three, step by step, and the part the standards have not settled yet."
topics: [agent-identity, mcp-governance]
image: /assets/images/og-post.png
takeaways:
  - Every agent tool call involves a person, an agent and a service. A log that names only one of them cannot say who did what.
  - Sharing one API key hides the person. Forwarding the person's token hides the agent. A delegated token carries both.
  - OAuth Token Exchange (RFC 8693) already defines delegated tokens. MCP requires them to be bound to one server.
  - ID-JAG lets the company login system approve which agent may reach which MCP server, with no per-server consent screens.
  - The ID-JAG draft does not yet say how to identify the individual agent. That decision is still yours.
---

Priya asks an AI assistant to summarise this week's open incidents and post the summary in the team channel. The assistant reads the incident tracker, then posts to chat. Two weeks later, someone asks who accessed the incident data.

There are three honest answers. Priya asked for it. The assistant decided which records to read. And the tracker only ever saw a service account called something like `svc-ai-assistant`. If your logs hold only the third answer, you cannot tell whether Priya was allowed to see those incidents, or which of your agents did the reading.

This post explains how to carry all three through a tool call, what the standards say about it, and where they stop. It is based on the specifications and vendor documentation listed at the end. I have not benchmarked any product for it.

Terms used below: an **identity provider** (IdP) is the company login system, such as the one behind single sign-on. A **token** is a signed message that says who someone is and what they may do. The **audience** of a token is the one service it is meant for. An **MCP server** is the service that exposes tools to an agent through the Model Context Protocol.

## Three parties in every tool call

<figure class="diagram">
{% include diagrams/three-parties.svg %}
<figcaption>The three parties in an agent tool call.</figcaption>
</figure>

- **The user** is the person on whose behalf the work is done. Their permissions are the ceiling.
- **The agent** is the software that chose to make the call. It is the part that behaves differently from a conventional application, because its choices are not fixed in code.
- **The service** is the system that receives the call and has to decide whether to honour it.

Traditional access control collapses these into one. A script runs as a service account, the service sees the account, and the person is a line in a ticket. With a human-driven application that was tolerable, because the human clicked the button. With an agent, the person never saw the call.

## Three ways to wire it, and what each one loses

Back to Priya's assistant calling the incident tracker. There are three common designs.

<figure class="diagram">
{% include diagrams/three-designs.svg %}
<figcaption>What the tracker can see under each design.</figcaption>
</figure>

**1. A shared key or service account.** The assistant holds one credential for the tracker. The tracker sees `svc-ai-assistant` and nothing else. It cannot apply Priya's permissions, so the assistant either has access to everything Priya's whole team can see, or to nothing. The person is lost.

**2. Forwarding Priya's own token.** The assistant passes along the token Priya received when she logged in. The tracker sees Priya, and her permissions apply. But it cannot tell Priya clicking a button from an agent acting for her, and the same token may now work at other services it was never meant for. The agent is lost, and the token is too widely usable.

**3. A delegated token.** A trusted issuer creates a new, short-lived token just for this tracker. It says whose authority is being used and who is using it. An illustrative example, with made-up values:

```json
{
  "iss": "https://login.example.com",
  "sub": "priya",
  "aud": "https://tracker-mcp.example.com",
  "scope": "incidents:read",
  "exp": 1797332400,
  "act": { "sub": "agent:incident-summariser" }
}
```

`sub` is the person, `aud` is the one service the token works for, and `act` is the agent. The tracker can now check Priya's rights, confirm the token was meant for it, and log both names. The `sub` and `act` shape is what RFC 8693 defines, described in the next section. Which system issues the token depends on the flow. In the ID-JAG flow below, the tracker's own authorization server issues it. The ID-JAG draft does not yet say how `act` gets filled in, which is the gap discussed later.

## The standard fix: delegated tokens

OAuth 2.0 Token Exchange ([RFC 8693](https://www.rfc-editor.org/rfc/rfc8693)) distinguishes two things it calls impersonation and delegation. In impersonation, the new token makes the acting party indistinguishable from the user. In delegation, the acting party stays identifiable: the token carries the user as its subject and names the actor separately in an `act` claim.

The closest standard idea to what product documentation calls "on behalf of" (OBO) is delegation. Be careful with the term, because some vendors use OBO for their own flows that differ in detail, so check which one is meant. The standard version gives a service what it needs: a subject and an actor, both in the token and both signed by someone it trusts.

## Making a token work for one server only

Delegation only helps if a token cannot be replayed somewhere else. The MCP authorization specification handles this in three ways ([MCP authorization](https://modelcontextprotocol.io/specification/draft/basic/authorization)):

- Clients must send a `resource` parameter ([RFC 8707](https://www.rfc-editor.org/rfc/rfc8707.html)) naming the MCP server the token is for, in both authorization and token requests.
- MCP servers must check that a token was issued for them as the intended audience.
- MCP servers must not accept or pass on any other tokens. This is the rule against token passthrough: a server that forwards the token it received to some upstream API has become a confused deputy.

The same page specifies OAuth 2.1 as the base, which is still an IETF draft, and requires servers to publish Protected Resource Metadata ([RFC 9728](https://www.rfc-editor.org/rfc/rfc9728)) so a client can discover which authorization server to use.

## Skipping the consent pop-ups: ID-JAG

The standard MCP flow asks each user to authorise each client against each server. For a consumer that is the right model. In an organisation it means every employee approves every server, security cannot apply one policy, and leaving the company means revoking access one server at a time.

In plain terms, the Identity Assertion JWT Authorization Grant (ID-JAG) lets the company login system issue a short-lived approval saying "this person, using this application, may get a token for that server". The employee is not asked again, and security decides centrally. It is an IETF OAuth working group draft ([draft-ietf-oauth-identity-assertion-authz-grant-06](https://datatracker.ietf.org/doc/draft-ietf-oauth-identity-assertion-authz-grant/)). The ecosystem name for the pattern is Cross-App Access. The flow has four steps:

1. The user signs in to the client through the identity provider and the client receives an identity assertion, typically an OpenID Connect ID token.
2. The client sends a Token Exchange request to the identity provider, with `requested_token_type` set to `urn:ietf:params:oauth:token-type:id-jag`, the target `audience` (the resource server's authorization server) and, recommended, the `resource`. The provider evaluates its policy and returns a signed JWT, the ID-JAG.
3. The client presents the ID-JAG to the target authorization server using the JWT bearer grant ([RFC 7523](https://www.rfc-editor.org/rfc/rfc7523)) and gets an ordinary access token. The user sees no redirect.
4. The client calls the resource server with that access token.

<figure class="diagram">
{% include diagrams/id-jag-flow.svg %}
<figcaption>The ID-JAG flow. Solid arrows are requests, dashed arrows are responses.</figcaption>
</figure>

The ID-JAG is a typed JWT (`oauth-id-jag+jwt`). Its required claims include the issuer, the subject (the user), the audience (the target authorization server), the `client_id` of the client that will act, an expiry and a unique ID. It can also carry `resource`, `scope` and structured `authorization_details`. The draft's examples use a lifetime of five minutes.

The target authorization server keeps its own control. It validates the grant against the issuers it trusts and applies local policy to decide whether to honour it and what token to issue. The identity provider decides whether the client may reach that server at all, and it can refuse before any token exists.

For MCP, this is specified as the Enterprise-Managed Authorization extension, identified as `io.modelcontextprotocol/enterprise-managed-authorization` ([MCP extension documentation](https://modelcontextprotocol.io/extensions/auth/enterprise-managed-authorization)). Its stated benefits are central policy, single sign-on, enforcement before a token is issued, and revocation at the identity provider. The documentation also lists vendors with public support, with each one's own status label, and notes that implementations track different draft revisions. The draft is an Internet-Draft, not an RFC. Anyone adopting it should check which revision their products implement.

## The gap: which agent, exactly?

This is the part that matters for governance. An ID-JAG conveys claims about three subjects: the user (`sub`), the client (`client_id`) and, optionally, an actor (`act`). The Token Exchange request may include an `actor_token`. But the draft states that it defines no normative processing for `actor_token`, nor whether an `act` claim appears in the issued grant. It leaves that to future profiles, and warns that a client could try to combine a valid subject token with an unrelated or less-trusted actor token to overstate the actor's authority. It also notes that the client identity is not a substitute for actor identity.

In practice, that means the user and the client are covered today. Whether the client is one application or many agents sharing it, whether each agent has its own identity, and how that appears downstream are decisions you still make yourself. If every agent in your organisation uses one registered client, the service learns the person and the application, and not which agent.

## How to build it, step by step

This is the practical sequence I would follow. It combines the standards above and goes beyond them where they are silent.

1. **Register each agent as its own identity** at the login system, not just the application that hosts it. This is the part the draft does not define, so it is a design choice.
2. **Have the agent obtain a token per server.** It asks the login system for a token for one named MCP server (the `resource`), carrying the person's login and the agent's identity. With ID-JAG and Enterprise-Managed Authorization, the login system applies company policy at this step and can say no.
3. **Make the server check three things:** the signature, that the audience is itself, and that the scopes cover the tool being called.
4. **Apply the person's permissions, not the agent's.** The agent's own rights should only ever narrow what the person can do.
5. **Log the triple on every call:** person (`sub`), agent (`act`) and service (`aud`), plus the tool name and a request ID. For Priya's call, one log line could look like this:

   ```json
   {"person": "priya", "agent": "incident-summariser", "service": "tracker-mcp", "tool": "list_incidents", "request_id": "7f3a"}
   ```

6. **Keep tokens short-lived,** minutes rather than days, so that revoking someone at the login system takes effect quickly.

## Questions to ask of any design

These are my own conclusions from the sources above and from working on agent identity, not requirements from any specification.

- **Is the person proven or merely named?** A requester name supplied in a request body or header is a claim by the caller. Only a signed token makes it evidence.
- **Is the agent distinguishable from the application?** If two agents run under one client ID, no log can tell them apart.
- **Does anything pass a token through?** Gateways and proxies are the usual place where one slips in. The server should only ever accept tokens issued for itself.
- **Can the identity provider say no, and does it keep a record?** The draft recommends that identity providers record the audience, resource, scope and client of each exchange. That record is audit evidence you get without building it.

## What I would do first

Settle the identity model before choosing gateways or writing policy, because every later control keys off it. Write down, for one real tool call, which identifier stands for the user, the agent and the service, where each is signed, and where each appears in the log. If any of the three is missing, that is the first gap to close.

New to the terms in this essay? The [Start here]({{ '/start/' | relative_url }}) page lists ten short foundation articles that build up to it. The next deep posts look at gateways in front of MCP servers, policy languages such as Cedar, and rate limiting. If you have wired agent identity through a real system, I would like to hear which part was hardest. Reply on LinkedIn.

## Sources

- RFC 8693, OAuth 2.0 Token Exchange: <https://www.rfc-editor.org/rfc/rfc8693>
- RFC 8707, Resource Indicators for OAuth 2.0: <https://www.rfc-editor.org/rfc/rfc8707.html>
- RFC 9728, OAuth 2.0 Protected Resource Metadata: <https://www.rfc-editor.org/rfc/rfc9728>
- RFC 7523, JWT Profile for OAuth 2.0 Client Authentication and Authorization Grants: <https://www.rfc-editor.org/rfc/rfc7523>
- Identity Assertion JWT Authorization Grant, IETF Internet-Draft, revision 06 (October 2026): <https://datatracker.ietf.org/doc/draft-ietf-oauth-identity-assertion-authz-grant/>
- Model Context Protocol, Authorization (draft specification): <https://modelcontextprotocol.io/specification/draft/basic/authorization>
- Model Context Protocol, Enterprise-Managed Authorization extension: <https://modelcontextprotocol.io/extensions/auth/enterprise-managed-authorization>

The text is my own explanation, with nothing copied from these sources. Specifications were read on 15 December 2026, and drafts change, so check the current revision before relying on any detail here.

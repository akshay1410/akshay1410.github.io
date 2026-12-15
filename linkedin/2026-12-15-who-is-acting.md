POST

When an AI agent calls a tool, three parties are involved: the person, the agent and the service.

Most logs record only the last one, something like svc-ai-assistant.

I wrote a short guide, with diagrams, on how to carry all three through a call:
- a shared key hides the person
- forwarding the user's token hides the agent
- delegated tokens (RFC 8693) and ID-JAG keep both
- the gap: the draft does not yet say how to tell individual agents apart

Sources are cited and drafts are labelled as drafts.

Whose name is on your agent's tool calls?

#AIGovernance #MCP #AgentSecurity

FIRST COMMENT

Full essay: https://akshay1410.github.io/writing/2026/12/who-is-acting-user-agent-service/

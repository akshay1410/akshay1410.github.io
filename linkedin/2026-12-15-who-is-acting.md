An agent reads a ticket, queries a database and posts to a channel.

Who did that? The person who asked, the agent that decided, or the service account the call ran under.

Most logs record one of the three.

What the standards say:
- RFC 8693 already separates the user (sub) from the acting party (act).
- MCP requires tokens bound to one server (RFC 8707 resource) and forbids token passthrough.
- ID-JAG (IETF draft) lets the company IdP decide which client reaches which MCP server, with no per-server consent screens.
- The gap: the draft defines no processing for the actor. Telling agents apart is still your design decision.

One check to run: for one real tool call, write down which identifier stands for the user, the agent and the service, where each is signed, and where each appears in the log.

Full essay with sources: https://akshay1410.github.io/writing/2026/12/who-is-acting-user-agent-service/

#AIGovernance #MCP #OAuth #AgentSecurity

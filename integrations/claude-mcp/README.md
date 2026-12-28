# Claude MCP setup

Airline Baggage, Change & Cancellation Policy Checker is a remote Streamable HTTP MCP server. No API key is needed for the free tier (10 calls/day per IP across both tools, then $0.005 USDC per call via x402 on Base).

Endpoint: `https://airlines.northstarventurestudio.com/mcp`

## Claude Code

```bash
claude mcp add --transport http airlines-oracle https://airlines.northstarventurestudio.com/mcp
claude mcp list
```

## Claude Desktop

Add to `claude_desktop_config.json` (Settings, Developer, Edit Config). Claude Desktop connects to remote servers through `mcp-remote`:

```json
{
  "mcpServers": {
    "airlines-oracle": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://airlines.northstarventurestudio.com/mcp"
      ]
    }
  }
}
```

Restart Claude Desktop after saving.

## Tools

- `check_airline_policy` — `{"airline":"UA","fare_class":"basic_economy","checked_bags":1,"carry_on":true,"route_type":"domestic_us"}`
- `compare_airline_true_cost` — `{"flights":[{"airline":"WN","fare_class":"basic_economy","base_fare_usd":120},{"airline":"DL","fare_class":"main_cabin","base_fare_usd":150}],"checked_bags":1,"carry_on":true}`

Ask, for example: "Which of these flights is cheaper once I add one checked bag, and can I change the ticket?"

Each result includes an Ed25519-signed receipt. Verify it with [`../verify-receipt`](../verify-receipt/README.md).

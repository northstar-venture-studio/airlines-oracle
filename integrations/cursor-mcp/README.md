# Cursor MCP setup

Endpoint (Streamable HTTP, no API key for the free tier): `https://airlines.northstarventurestudio.com/mcp`

## Add the server

Add to `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` (global). A copy is in [`mcp.snippet.json`](mcp.snippet.json).

```json
{
  "mcpServers": {
    "airlines-oracle": {
      "url": "https://airlines.northstarventurestudio.com/mcp"
    }
  }
}
```

Then open Cursor Settings, MCP, and confirm `airlines-oracle` shows its two tools.

## Optional rule

Copy [`airlines.mdc`](airlines.mdc) to `.cursor/rules/airlines.mdc` so the agent checks airline policies before booking a flight.

## Tools

- `check_airline_policy` — `airline`, optional `fare_class`, `checked_bags`, `carry_on`, `route_type`
- `compare_airline_true_cost` — `flights` (2 to 5), optional `checked_bags`, `carry_on`, `route_type`

| Parameter | Values |
| --- | --- |
| `fare_class` | `basic_economy`, `main_cabin` (default), `business_first` |
| `checked_bags` | 0 (default), 1, or 2 |
| `carry_on` | `true` (default) or `false`: whether the traveler brings a full-size carry-on |
| `route_type` | `domestic_us` (default), `transatlantic`, `international` |

Free tier: 10 calls/day per IP across both tools, then $0.005 USDC per call via x402 on Base.

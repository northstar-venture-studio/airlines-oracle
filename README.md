# Airline Baggage, Change & Cancellation Policy Checker

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-northstar-venture-studio-airlines-oracle-265211f7/badge.svg)](https://www.tensorblock.co/mcp/servers/github-northstar-venture-studio-airlines-oracle-265211f7)

Baggage, change and cancellation policy checks for travel-booking agents, covering 20 major airlines.

- **`check_airline_policy`**: checks one airline and fare class. Returns carry-on and personal-item allowances, first and second checked bag fees, estimated ancillary fees in USD, change and cancellation rules (including the US DOT 24-hour rule), seat-selection gotchas, hidden-fee warnings, a verdict (`LOW_FRICTION`, `HIDDEN_FEES`, or `RESTRICTIVE`), and dated official sources.
- **`compare_airline_true_cost`**: ranks 2 to 5 candidate flights by the base fare you supply plus baggage fees, and reports whether the fees changed the ranking.

Every result carries an Ed25519-signed receipt (kid `airlines-ed25519-2026-12`).

This repository is the free MIT integration pack: client configuration for Claude and Cursor, a LangChain / x402 example, curl examples, and a receipt verifier. The hosted server is the product; no API key is required for the free tier.

- Live service: https://airlines.northstarventurestudio.com
- MCP endpoint (Streamable HTTP): `https://airlines.northstarventurestudio.com/mcp`

## Tools and pricing

| Tool | Input | Direct API price |
| --- | --- | --- |
| `check_airline_policy` | `airline` (name or IATA code, e.g. `DL`, `United`), optional fare, baggage and route parameters | 10 free calls/day per IP, then $0.005 USDC |
| `compare_airline_true_cost` | `flights` (2 to 5), each with `airline`, `base_fare_usd` and optional `fare_class`; optional baggage and route parameters | 10 free calls/day per IP, then $0.005 USDC |

The direct free tier is shared across both tools and counted per IP per UTC day (IPv6 bucketed by /64). Paid direct calls settle in USDC on Base via x402 v2.

| Parameter | Values |
| --- | --- |
| `fare_class` | `basic_economy`, `main_cabin` (default), `business_first` |
| `checked_bags` | 0 (default), 1, or 2 |
| `carry_on` | `true` (default) or `false`: whether the traveler brings a full-size carry-on |
| `route_type` | `domestic_us` (default), `transatlantic`, `international` |

## Install the MCP server

### Claude Code

```bash
claude mcp add --transport http airlines-oracle https://airlines.northstarventurestudio.com/mcp
```

See [`integrations/claude-mcp`](integrations/claude-mcp/README.md) for Claude Desktop.

### Cursor

Add to `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` (global):

```json
{
  "mcpServers": {
    "airlines-oracle": {
      "url": "https://airlines.northstarventurestudio.com/mcp"
    }
  }
}
```

See [`integrations/cursor-mcp`](integrations/cursor-mcp/README.md).

### VS Code (GitHub Copilot)

Add to `.vscode/mcp.json`:

```json
{
  "servers": {
    "airlines-oracle": {
      "type": "http",
      "url": "https://airlines.northstarventurestudio.com/mcp"
    }
  }
}
```

## HTTP and x402

```bash
curl -s -X POST https://airlines.northstarventurestudio.com/v1/check_airline_policy \
  -H 'content-type: application/json' \
  -d '{"airline":"UA","fare_class":"basic_economy","checked_bags":1,"carry_on":true,"route_type":"domestic_us"}'

curl -s -X POST https://airlines.northstarventurestudio.com/v1/compare_airline_true_cost \
  -H 'content-type: application/json' \
  -d '{"flights":[{"airline":"WN","fare_class":"basic_economy","base_fare_usd":120},{"airline":"DL","fare_class":"main_cabin","base_fare_usd":150}],"checked_bags":1,"carry_on":true}'
```

After the free tier, the service returns HTTP 402 with a `PAYMENT-REQUIRED` header (x402 v2). Retry with a `PAYMENT-SIGNATURE` header; a settled response includes `PAYMENT-RESPONSE`.

## LangChain / x402

```js
import { checkAirlinePolicy, compareAirlineTrueCost } from "./integrations/langchain-x402/airlines-oracle-tools.mjs";

const policy = JSON.parse(await checkAirlinePolicy.invoke({"airline": "UA", "fare_class": "basic_economy", "checked_bags": 1, "carry_on": true, "route_type": "domestic_us"}));
const result = JSON.parse(await compareAirlineTrueCost.invoke({"flights": [{"airline": "WN", "fare_class": "basic_economy", "base_fare_usd": 120}, {"airline": "DL", "fare_class": "main_cabin", "base_fare_usd": 150}], "checked_bags": 1, "carry_on": true}));
if (result.payment_required) {
  // result.payment lists the x402 requirements; nothing is paid automatically.
} else {
  console.log(result.cheapest_true_cost);
}
```

See [`integrations/langchain-x402`](integrations/langchain-x402/README.md) for installation.

## Integration kits

| Kit | Path | What it does |
| --- | --- | --- |
| Claude MCP | [`integrations/claude-mcp`](integrations/claude-mcp/README.md) | Adds the remote MCP server to Claude Code and Claude Desktop. |
| Cursor MCP | [`integrations/cursor-mcp`](integrations/cursor-mcp/README.md) | Adds the remote MCP server to Cursor, with a rule for booking agents. |
| LangChain / x402 | [`integrations/langchain-x402`](integrations/langchain-x402/README.md) | LangChain.js tools that surface x402 payment requirements instead of paying automatically. |
| curl | [`integrations/curl`](integrations/curl/README.md) | Plain HTTP and MCP JSON-RPC examples. |
| Receipt verifier | [`integrations/verify-receipt`](integrations/verify-receipt/README.md) | Verifies Ed25519 receipts against the public JWKS. |

## Verify a receipt

```bash
curl -s -X POST https://airlines.northstarventurestudio.com/v1/check_airline_policy \
  -H 'content-type: application/json' \
  -d '{"airline":"UA","fare_class":"basic_economy","checked_bags":1,"carry_on":true,"route_type":"domestic_us"}' > result.json

node integrations/verify-receipt/verify-receipt.mjs result.json https://airlines.northstarventurestudio.com/.well-known/airlines-jwks.json
```

Exit code 0 means the signature is valid for kid `airlines-ed25519-2026-12`.

## Discovery

- Agent discovery: [`/llms.txt`](https://airlines.northstarventurestudio.com/llms.txt), [`/.well-known/mcp.json`](https://airlines.northstarventurestudio.com/.well-known/mcp.json), [`/.well-known/agent.json`](https://airlines.northstarventurestudio.com/.well-known/agent.json), [`/.well-known/agent-card.json`](https://airlines.northstarventurestudio.com/.well-known/agent-card.json), [`/openapi.json`](https://airlines.northstarventurestudio.com/openapi.json)
- Supported airlines: [`/v1/airlines`](https://airlines.northstarventurestudio.com/v1/airlines)
- Health: [`/health`](https://airlines.northstarventurestudio.com/health)
- Receipt public key: [`/.well-known/airlines-jwks.json`](https://airlines.northstarventurestudio.com/.well-known/airlines-jwks.json)
- MCP Registry manifest: [`server.json`](server.json), name `io.github.northstar-venture-studio/airlines-oracle`

## Data

The dataset is a curated snapshot of official policy pages for 20 airlines, verified on 2026-12-28: Delta, United, American, Southwest, Alaska, JetBlue, Frontier, Air Canada, British Airways, Lufthansa, KLM, Ryanair, easyJet, Emirates, Qatar Airways, Japan Airlines, Qantas, ANA, Etihad, and WestJet.

Fees are one-way as published. Fees not confirmed on an official page are returned as `null` ("Not captured"); unlisted airlines return `UNVERIFIED`. Comparison candidates with unknown fees or unlisted airlines remain unranked. This service does not book flights or retrieve live fares. Results are informational; confirm with the airline before booking.

## License

The integration pack in this repository is MIT licensed. See [LICENSE](LICENSE).

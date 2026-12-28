# curl examples

Base URL: `https://airlines.northstarventurestudio.com`

## Health and discovery

```bash
curl -s https://airlines.northstarventurestudio.com/health
curl -s https://airlines.northstarventurestudio.com/llms.txt
curl -s https://airlines.northstarventurestudio.com/v1/airlines
curl -s https://airlines.northstarventurestudio.com/.well-known/airlines-jwks.json
```

## Check an airline policy

```bash
curl -s -X POST https://airlines.northstarventurestudio.com/v1/check_airline_policy \
  -H 'content-type: application/json' \
  -d '{"airline":"UA","fare_class":"basic_economy","checked_bags":1,"carry_on":true,"route_type":"domestic_us"}'
```

## Compare true costs

```bash
curl -s -X POST https://airlines.northstarventurestudio.com/v1/compare_airline_true_cost \
  -H 'content-type: application/json' \
  -d '{"flights":[{"airline":"WN","fare_class":"basic_economy","base_fare_usd":120},{"airline":"DL","fare_class":"main_cabin","base_fare_usd":150}],"checked_bags":1,"carry_on":true}'
```

| Parameter | Values |
| --- | --- |
| `fare_class` | `basic_economy`, `main_cabin` (default), `business_first` |
| `checked_bags` | 0 (default), 1, or 2 |
| `carry_on` | `true` (default) or `false`: whether the traveler brings a full-size carry-on |
| `route_type` | `domestic_us` (default), `transatlantic`, `international` |

## MCP over JSON-RPC

```bash
curl -s https://airlines.northstarventurestudio.com/mcp \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"curl","version":"1.0"}}}'

curl -s https://airlines.northstarventurestudio.com/mcp \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"check_airline_policy","arguments":{"airline":"UA","fare_class":"basic_economy","checked_bags":1,"carry_on":true,"route_type":"domestic_us"}}}'
```

## Paid calls (x402 v2)

The tools share 10 free calls/day per IP, then cost $0.005 USDC per call on Base. Once the free tier is used, the service returns HTTP 402 with a `PAYMENT-REQUIRED` header. A paying client retries with a `PAYMENT-SIGNATURE` header, and a settled response includes `PAYMENT-RESPONSE`.

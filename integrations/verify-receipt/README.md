# Receipt verifier

Zero-dependency Node.js (>= 18.4) helper that checks the Ed25519 signature on a Airline Baggage, Change & Cancellation Policy Checker result against the public JWKS (kid `airlines-ed25519-2026-12`).

```bash
curl -s -X POST https://airlines.northstarventurestudio.com/v1/compare_airline_true_cost \
  -H 'content-type: application/json' \
  -d '{"flights":[{"airline":"WN","fare_class":"basic_economy","base_fare_usd":120},{"airline":"DL","fare_class":"main_cabin","base_fare_usd":150}],"checked_bags":1,"carry_on":true}' > result.json

node verify-receipt.mjs result.json
```

If no JWKS is given, the verifier fetches `https://airlines.northstarventurestudio.com/.well-known/airlines-jwks.json`. You can pass a JWKS file or URL as the second argument.

Output is JSON, for example `{"valid":true,"kid":"airlines-ed25519-2026-12"}`. Exit code 0 means valid, 1 means invalid or unverifiable, and 2 means a usage or input error.

The signature covers the canonical, key-sorted JSON of the result without its `receipt`, plus `receipt_id`, `receipt_kid`, and `issued_at` taken from the receipt.

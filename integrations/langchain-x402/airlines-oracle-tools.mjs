// Airline Baggage, Change & Cancellation Policy Checker — LangChain.js tools over the HTTP API, with x402 payment requirements surfaced.
// MIT. Node >= 18. Requires @langchain/core and zod (see package.json).
//
// These tools never pay automatically. While the free tier lasts, a call returns the signed result.
// After the free tier, the service answers HTTP 402; the tool returns the decoded x402 v2 payment
// requirements so the calling agent (or its wallet) can decide whether to pay.
import { DynamicStructuredTool } from "@langchain/core/tools";
import { z } from "zod";
import { pathToFileURL } from "node:url";

export const BASE_URL = process.env.AIRLINES_ORACLE_BASE_URL || "https://airlines.northstarventurestudio.com";

function decodePaymentRequired(header) {
  if (!header) return null;
  try {
    return JSON.parse(Buffer.from(header, "base64").toString("utf8"));
  } catch {
    try {
      return JSON.parse(header);
    } catch {
      return { raw: header };
    }
  }
}

export async function callAirlinesOracle(tool, input, { paymentSignature } = {}) {
  const headers = { "content-type": "application/json" };
  if (paymentSignature) headers["PAYMENT-SIGNATURE"] = paymentSignature;
  const res = await fetch(`${BASE_URL}/v1/${tool}`, { method: "POST", headers, body: JSON.stringify(input) });
  const text = await res.text();
  let body;
  try { body = JSON.parse(text); } catch { body = { raw: text }; }
  if (res.status === 402) {
    return {
      status: 402,
      payment_required: true,
      payment: decodePaymentRequired(res.headers.get("payment-required")),
      body,
      note: "Free tier exhausted. Pay $0.005 USDC on Base via x402 and retry with a PAYMENT-SIGNATURE header.",
    };
  }
  // Return the signed result unchanged so its receipt still verifies.
  return body;
}

const fareClass = z.enum(["basic_economy", "main_cabin", "business_first"]).optional();
const common = {
  checked_bags: z.number().int().min(0).max(2).optional().describe("Number of checked bags, 0 to 2. Default 0."),
  carry_on: z.boolean().optional().describe("Whether the traveler brings a full-size carry-on. Default true."),
  route_type: z.enum(["domestic_us", "transatlantic", "international"]).optional().describe("Default domestic_us."),
};

const checkSchema = z.object({
  airline: z.string().describe("Airline name or IATA code, e.g. DL, United, B6."),
  fare_class: fareClass.describe("Fare class. Default main_cabin."),
  ...common,
});

const compareSchema = z.object({
  flights: z.array(z.object({
    airline: z.string(),
    fare_class: fareClass,
    base_fare_usd: z.number().min(0).max(1000000),
  })).min(2).max(5).describe("2 to 5 candidate flights."),
  ...common,
});

export const checkAirlinePolicy = new DynamicStructuredTool({
  name: "check_airline_policy",
  description:
    "Use before booking a flight: check an airline's baggage, change and cancellation policies for a fare class. Returns official sources and an Ed25519-signed receipt.",
  schema: checkSchema,
  func: async (input) => JSON.stringify(await callAirlinesOracle("check_airline_policy", input)),
});

export const compareAirlineTrueCost = new DynamicStructuredTool({
  name: "compare_airline_true_cost",
  description:
    "Use when choosing between 2 to 5 flights: rank them by base fare plus baggage fees. Returns official sources and an Ed25519-signed receipt.",
  schema: compareSchema,
  func: async (input) => JSON.stringify(await callAirlinesOracle("compare_airline_true_cost", input)),
});

export const airlinesOracleTools = [checkAirlinePolicy, compareAirlineTrueCost];

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(await checkAirlinePolicy.invoke({"airline": "UA", "fare_class": "basic_economy", "checked_bags": 1, "carry_on": true, "route_type": "domestic_us"}));
  console.log(await compareAirlineTrueCost.invoke({"flights": [{"airline": "WN", "fare_class": "basic_economy", "base_fare_usd": 120}, {"airline": "DL", "fare_class": "main_cabin", "base_fare_usd": 150}], "checked_bags": 1, "carry_on": true}));
}

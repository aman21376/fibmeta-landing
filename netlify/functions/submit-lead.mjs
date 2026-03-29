import { openStore } from "./_store.mjs";

const leadsStore = openStore("fibmeta-leads");
const statsStore = openStore("fibmeta-stats");

const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

export async function handler(event) {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: "Method not allowed" })
    };
  }

  try {
    const payload = JSON.parse(event.body || "{}");
    const lead = {
      name: payload.name || "",
      mobile: payload.mobile || "",
      flavor: payload.flavor || "",
      packSize: payload.packSize || "",
      pincode: payload.pincode || "",
      email: payload.email || "",
      concerns: payload.concerns || "",
      createdAt: payload.createdAt || new Date().toISOString()
    };

    const key = `lead-${Date.now()}-${crypto.randomUUID()}`;
    await leadsStore.setJSON(key, lead);

    const summary = (await statsStore.get("summary", { type: "json" })) || {
      totalVisits: 0,
      uniqueVisitors: 0,
      uniqueVisitorIds: [],
      leadCount: 0
    };

    summary.leadCount += 1;
    await statsStore.setJSON("summary", summary);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ ok: true })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: "Failed to submit lead",
        details: error instanceof Error ? error.message : String(error)
      })
    };
  }
}

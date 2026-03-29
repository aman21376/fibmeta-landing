import { openStore } from "./_store.mjs";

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
    const visitorId = payload.visitorId || `visitor-${crypto.randomUUID()}`;

    const summary = (await statsStore.get("summary", { type: "json" })) || {
      totalVisits: 0,
      uniqueVisitors: 0,
      uniqueVisitorIds: [],
      leadCount: 0
    };

    summary.totalVisits += 1;
    if (!summary.uniqueVisitorIds.includes(visitorId)) {
      summary.uniqueVisitorIds.push(visitorId);
      summary.uniqueVisitors += 1;
    }

    await statsStore.setJSON("summary", summary);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ ok: true, visitorId })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: "Failed to track visit",
        details: error instanceof Error ? error.message : String(error)
      })
    };
  }
}

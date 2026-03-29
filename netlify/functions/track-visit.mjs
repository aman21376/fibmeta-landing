import { getStore } from "@netlify/blobs";

const statsStore = getStore("fibmeta-stats");

const corsHeaders = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

export default async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: corsHeaders
    });
  }

  try {
    const payload = await req.json();
    const visitorId = payload.visitorId || `visitor-${crypto.randomUUID()}`;
    const summary = (await statsStore.get("summary", { type: "json", consistency: "strong" })) || {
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

    return new Response(JSON.stringify({ ok: true, visitorId }), {
      status: 200,
      headers: corsHeaders
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: "Failed to track visit" }), {
      status: 500,
      headers: corsHeaders
    });
  }
};

import { getStore } from "@netlify/blobs";

const leadsStore = getStore("fibmeta-leads");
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

    const summary = (await statsStore.get("summary", { type: "json", consistency: "strong" })) || {
      totalVisits: 0,
      uniqueVisitors: 0,
      uniqueVisitorIds: [],
      leadCount: 0
    };

    summary.leadCount += 1;
    await statsStore.setJSON("summary", summary);

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: corsHeaders
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: "Failed to submit lead" }), {
      status: 500,
      headers: corsHeaders
    });
  }
};

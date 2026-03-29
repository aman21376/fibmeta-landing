import { getStore } from "@netlify/blobs";

const leadsStore = getStore("fibmeta-leads");
const statsStore = getStore("fibmeta-stats");

const corsHeaders = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

export default async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (req.method !== "GET") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: corsHeaders
    });
  }

  try {
    const summary = (await statsStore.get("summary", { type: "json", consistency: "strong" })) || {
      totalVisits: 0,
      uniqueVisitors: 0,
      uniqueVisitorIds: [],
      leadCount: 0
    };

    const { blobs } = await leadsStore.list({ consistency: "strong" });
    const leads = await Promise.all(
      blobs.map(async ({ key }) => {
        const item = await leadsStore.get(key, { type: "json", consistency: "strong" });
        return item;
      })
    );

    leads.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    return new Response(
      JSON.stringify({
        totalVisits: summary.totalVisits || 0,
        uniqueVisitors: summary.uniqueVisitors || 0,
        leadCount: summary.leadCount || leads.length,
        leads
      }),
      { status: 200, headers: corsHeaders }
    );
  } catch (error) {
    return new Response(JSON.stringify({ error: "Failed to load admin data" }), {
      status: 500,
      headers: corsHeaders
    });
  }
};

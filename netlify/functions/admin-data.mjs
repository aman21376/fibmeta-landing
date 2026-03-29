import { openStore } from "./_store.mjs";

const leadsStore = openStore("fibmeta-leads");
const statsStore = openStore("fibmeta-stats");

const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

export async function handler(event) {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }

  if (event.httpMethod !== "GET") {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: "Method not allowed" })
    };
  }

  try {
    const summary = (await statsStore.get("summary", { type: "json" })) || {
      totalVisits: 0,
      uniqueVisitors: 0,
      uniqueVisitorIds: [],
      leadCount: 0
    };

    const { blobs } = await leadsStore.list();
    const leads = await Promise.all(
      blobs.map(async ({ key }) => leadsStore.get(key, { type: "json" }))
    );

    const cleanLeads = leads.filter(Boolean).sort((a, b) => {
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        totalVisits: summary.totalVisits || 0,
        uniqueVisitors: summary.uniqueVisitors || 0,
        leadCount: summary.leadCount || cleanLeads.length,
        leads: cleanLeads
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: "Failed to load admin data",
        details: error instanceof Error ? error.message : String(error)
      })
    };
  }
}

import { getStore } from "@netlify/blobs";

function getBlobOptions() {
  const siteID =
    process.env.NETLIFY_SITE_ID ||
    process.env.SITE_ID ||
    process.env.BLOBS_SITE_ID;

  const token =
    process.env.NETLIFY_AUTH_TOKEN ||
    process.env.BLOBS_TOKEN;

  if (siteID && token) {
    return { siteID, token };
  }

  return undefined;
}

export function openStore(name) {
  const options = getBlobOptions();
  return options ? getStore(name, options) : getStore(name);
}

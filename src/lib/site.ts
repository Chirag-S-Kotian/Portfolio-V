const url = process.env.SITE_URL;
if (!url) throw new Error("SITE_URL is required (the public origin of this site)");

export const SITE_URL = url.replace(/\/$/, "");

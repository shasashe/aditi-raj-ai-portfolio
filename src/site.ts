const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

/** Canonical origin: explicit override, then Vercel's production domain, then the planned address. */
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? (host ? `https://${host}` : "https://aditi-raj-ai.vercel.app");

/* Counts a visit and returns the new total. The count lives in Upstash Redis,
   reached over its REST API, so there is no client library to install.
   Each environment keeps its own count, so testing never moves the real one. */

const KEY = `visits:${process.env.VERCEL_ENV ?? "development"}`;

export async function POST() {
  const { KV_REST_API_URL: url, KV_REST_API_TOKEN: token } = process.env;
  if (!url || !token) return Response.json({ error: "counter not configured" }, { status: 503 });
  try {
    const res = await fetch(`${url}/incr/${KEY}`, { method: "POST", headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    const { result } = (await res.json()) as { result?: unknown };
    if (!res.ok || typeof result !== "number") throw new Error(`counter answered ${res.status}`);
    return Response.json({ count: result });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "counter unavailable" }, { status: 503 });
  }
}

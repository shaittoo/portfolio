// Minimal Upstash Redis client over its REST API, so there is no extra package.
// Works with Upstash's own variable names or the ones Vercel's Upstash integration adds.
const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;

export const hasRedis = Boolean(url && token);

type Result = { result?: unknown; error?: string };

/** Runs several Redis commands in one request and returns their results in order. */
export async function pipeline(commands: (string | number)[][]): Promise<Result[]> {
  const res = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(commands),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Redis request failed: ${res.status}`);
  return res.json();
}

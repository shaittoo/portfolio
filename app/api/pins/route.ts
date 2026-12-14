import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { hasRedis, pipeline } from "@/lib/redis";
import { countryNames } from "@/data/countries";

// Visitor pins on the world map. Each pin is only a spot on the map and the country the
// visitor picked by clicking. No names, no messages and no IP addresses are stored.
const KEY = "map:pins";
const MAX_PINS = 2000; // older pins drop off the list after this
const PER_DAY = 3; // pins one visitor can add per day
const W = 1000;
const H = 520;

type Pin = { x: number; y: number; c: string };

const noStore = { "Cache-Control": "no-store" };

export async function GET() {
  if (!hasRedis) return NextResponse.json({ shared: false, pins: [], count: 0 }, { headers: noStore });
  try {
    const [list, count] = await pipeline([
      ["LRANGE", KEY, 0, 499],
      ["GET", `${KEY}:count`],
    ]);
    const pins: Pin[] = [];
    for (const raw of (list.result as string[]) ?? []) {
      try {
        pins.push(JSON.parse(raw) as Pin);
      } catch {
        // Skip anything that isn't a pin.
      }
    }
    return NextResponse.json({ shared: true, pins, count: Number(count.result) || pins.length }, { headers: noStore });
  } catch {
    return NextResponse.json({ shared: false, pins: [], count: 0 }, { headers: noStore });
  }
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const x = Number(body?.x);
  const y = Number(body?.y);
  const c = typeof body?.c === "string" ? body.c : "";
  if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || x > W || y < 0 || y > H || !countryNames.has(c)) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  if (!hasRedis) return NextResponse.json({ error: "not_configured" }, { status: 503 });

  // The IP is hashed and the counter expires after a day; nothing readable is kept.
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const id = createHash("sha256").update(ip).digest("hex").slice(0, 24);
  try {
    const [tries] = await pipeline([
      ["INCR", `${KEY}:rl:${id}`],
      ["EXPIRE", `${KEY}:rl:${id}`, 86400, "NX"],
    ]);
    if (Number(tries.result) > PER_DAY) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
    const pin: Pin = { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, c };
    const res = await pipeline([
      ["LPUSH", KEY, JSON.stringify(pin)],
      ["LTRIM", KEY, 0, MAX_PINS - 1],
      ["INCR", `${KEY}:count`],
    ]);
    return NextResponse.json({ ok: true, pin, count: Number(res[2].result) || 0 });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}

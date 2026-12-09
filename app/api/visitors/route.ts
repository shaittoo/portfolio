import { NextResponse, type NextRequest } from "next/server";
import { hasRedis, pipeline } from "@/lib/redis";

// Someone counts as "viewing now" if their tab pinged within this window.
const ACTIVE_MS = 45_000;

/** City from Vercel's location headers. Only exists on Vercel, so it is null in local dev. */
function readCity(headers: Headers) {
  const raw = headers.get("x-vercel-ip-city");
  if (!raw) return null;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export async function POST(req: NextRequest) {
  const city = readCity(req.headers);
  const body = (await req.json().catch(() => ({}))) as { id?: unknown; newVisit?: unknown };
  const id = typeof body.id === "string" && /^[a-z0-9-]{8,64}$/i.test(body.id) ? body.id : null;

  // Nothing is stored about the visitor except a random tab ID that expires from the list.
  // The city is read from the request and sent straight back, never saved.
  if (!hasRedis || !id) return NextResponse.json({ viewing: null, views: null, city });

  const now = Date.now();
  try {
    const res = await pipeline([
      ["ZADD", "visitors:active", now, id],
      ["ZREMRANGEBYSCORE", "visitors:active", 0, now - ACTIVE_MS],
      ["ZCARD", "visitors:active"],
      body.newVisit === true ? ["INCR", "visitors:views"] : ["GET", "visitors:views"],
    ]);
    return NextResponse.json(
      { viewing: Number(res[2].result) || 1, views: Number(res[3].result) || 0, city },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json({ viewing: null, views: null, city });
  }
}

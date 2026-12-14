import { NextResponse } from "next/server";
import { getOpenSlots } from "@/lib/calendly";

/** Open call times for the contact form. `slots` is null when Calendly isn't connected. */
export async function GET() {
  return NextResponse.json({ slots: await getOpenSlots() });
}

import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { buildIcs } from "@/lib/ics";
import { chicagoToday } from "@/lib/time";

/* Subscribable calendar feed: /calendar.ics for every group, or
   /calendar.ics?group=pac for one. Calendar apps poll this. */

export const revalidate = 900;

export async function GET(req: Request) {
  const group = new URL(req.url).searchParams.get("group");
  // A month back, so recent events don't vanish from subscribers' calendars
  const from = new Date(Date.parse(`${chicagoToday()}T12:00:00Z`) - 30 * 86_400_000)
    .toISOString()
    .slice(0, 10);
  const events = await fetchQuery(api.events.listUpcoming, { from });
  const rows = group ? events.filter((e) => e.groups.includes(group)) : events;
  let name = "Senn Parents";
  if (group) {
    const g = await fetchQuery(api.groups.bySlug, { slug: group });
    if (g) name = `${g.full} (Senn Parents)`;
  }
  return new Response(buildIcs(rows, name), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `inline; filename="senn-parents${group ? `-${group}` : ""}.ics"`,
      "Cache-Control": "public, max-age=900",
    },
  });
}

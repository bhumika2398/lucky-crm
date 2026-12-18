// Server components shared by the admin and staff areas.
import InventoryBoard from "./InventoryBoard";
import ArtistPlanner from "./ArtistPlanner";
import { PageHead } from "./kit";
import { list } from "@/lib/crud";
import { all } from "@/lib/db";
import { artistDays, loads, localDay, stockItems, stockMoves } from "@/lib/ops";
import { resources } from "@/lib/resources";
import { ready } from "@/lib/store";

const openBookings = async () => await all("SELECT id,ref,name,event_date FROM bookings WHERE status<>'cancelled' ORDER BY status='completed', event_date");

export async function InventoryPage({ admin }) {
  await ready();
  // Staff never receive purchase costs.
  const items = (await stockItems()).map((i) => (admin ? i : { ...i, unit_cost: null }));
  return (<><PageHead title="Inventory" sub="What you own, what is out at events, and what is running low." /><InventoryBoard items={items} moves={await stockMoves(500)} loads={await loads()} bookings={await openBookings()} admin={admin} cfg={admin ? { ...resources.inventory, key: "inventory" } : null} rows={admin ? await list("inventory") : []} /></>);
}
export async function ArtistPage({ admin }) {
  await ready();
  const days = (await artistDays()).map((d) => (admin ? d : { ...d, fee: null, paid: 0 }));
  const artists = (await list("artists")).map((a) => (admin ? a : { ...a, day_rate: null }));
  return (<><PageHead title={admin ? "Artists" : "Artist schedule"} sub="Per-day bookings. An artist cannot be booked twice on the same date." /><ArtistPlanner today={localDay()} days={days} artists={artists} bookings={await openBookings()} admin={admin} cfg={admin ? { ...resources.artists, key: "artists" } : null} /></>);
}

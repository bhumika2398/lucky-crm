// Server components shared by the admin and staff areas.
import InventoryBoard from "./InventoryBoard";
import ArtistPlanner from "./ArtistPlanner";
import { PageHead } from "./kit";
import { list } from "@/lib/crud";
import { all } from "@/lib/db";
import { artistDays, loads, localDay, stockItems, stockMoves } from "@/lib/ops";
import { resources } from "@/lib/resources";
import { ready } from "@/lib/store";

const openBookings = () => all("SELECT id,ref,name,event_date FROM bookings WHERE status<>'cancelled' ORDER BY status='completed', event_date");

export function InventoryPage({ admin }) {
  ready();
  // Staff never receive purchase costs.
  const items = stockItems().map((i) => (admin ? i : { ...i, unit_cost: null }));
  return (<><PageHead title="Inventory" sub="What you own, what is out at events, and what is running low." /><InventoryBoard items={items} moves={stockMoves(500)} loads={loads()} bookings={openBookings()} admin={admin} cfg={admin ? { ...resources.inventory, key: "inventory" } : null} rows={admin ? list("inventory") : []} /></>);
}
export function ArtistPage({ admin }) {
  ready();
  const days = artistDays().map((d) => (admin ? d : { ...d, fee: null, paid: 0 }));
  const artists = list("artists").map((a) => (admin ? a : { ...a, day_rate: null }));
  return (<><PageHead title={admin ? "Artists" : "Artist schedule"} sub="Per-day bookings. An artist cannot be booked twice on the same date." /><ArtistPlanner today={localDay()} days={days} artists={artists} bookings={openBookings()} admin={admin} cfg={admin ? { ...resources.artists, key: "artists" } : null} /></>);
}

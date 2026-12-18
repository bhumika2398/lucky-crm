"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, Badge, btnLine, btnPrimary, Card, Empty, fmtDate, input } from "./kit";
import { STAGES } from "@/lib/stages";

export default function VendorJobs({ jobs }) {
  const r = useRouter(); const [note, setNote] = useState({}); const [err, setErr] = useState("");
  async function go(body) { setErr(""); try { await api("/api/crm", body); r.refresh(); } catch (e) { setErr(e.message); } }
  if (!jobs.length) return <Empty>No jobs assigned yet. You will be notified when one arrives.</Empty>;
  return (<div className="grid gap-4 lg:grid-cols-2">{err && <p className="rounded-lg bg-brand/10 p-3 text-sm lg:col-span-2">{err}</p>}{jobs.map((j) => (
    <Card key={j.id} title={`${j.event_type || "Event"} · ${j.ref}`} action={<Badge v={j.status} />}>
      <p className="text-sm"><b>{j.event_date ? fmtDate(j.event_date) : "Date TBC"}</b> · {j.venue || "Venue TBC"}{j.guests ? ` · ${j.guests} guests` : ""}</p>
      <p className="mt-1 text-xs uppercase tracking-widest text-brand/60">Stage: {STAGES[j.stage]}</p>
      {j.items.length > 0 && <ul className="my-3 list-inside list-disc text-sm">{j.items.map((i, k) => <li key={k}>{i.name} ×{i.qty}{i.note && ` (${i.note})`}</li>)}</ul>}
      {j.notes && <p className="mb-3 rounded-lg bg-brand/5 p-2.5 text-sm">{j.notes}</p>}
      <input className={`${input} mb-3`} placeholder="Note for the team (optional)" value={note[j.id] || ""} onChange={(e) => setNote({ ...note, [j.id]: e.target.value })} />
      <div className="flex flex-wrap gap-2">
        {j.stage < 4 && <><button className={btnPrimary} onClick={() => go({ action: "job.respond", id: j.id, accept: true, note: note[j.id] })}>Accept</button><button className={btnLine} onClick={() => confirm("Decline this job?") && go({ action: "job.respond", id: j.id, accept: false, note: note[j.id] })}>Decline</button></>}
        {j.stage < 4 && <button className={btnLine} onClick={() => go({ action: "job.update", id: j.id, stage: 4, note: note[j.id] })}>Start setup</button>}
        {j.stage === 4 && <button className={btnPrimary} onClick={() => go({ action: "job.update", id: j.id, stage: 5, note: note[j.id] })}>Mark event day</button>}
      </div></Card>))}</div>);
}

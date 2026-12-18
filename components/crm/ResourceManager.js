"use client";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, Badge, btnDanger, btnLine, btnPrimary, Card, Empty, Field, Icon, input, inr, Modal } from "./kit";

function ImageField({ value, onChange }) {
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const ref = useRef();
  async function up(file) {
    if (!file) return; setBusy(true); setErr("");
    const fd = new FormData(); fd.append("file", file);
    const r = await fetch("/api/upload", { method: "POST", body: fd }); const d = await r.json().catch(() => ({}));
    setBusy(false); r.ok ? onChange(d.url) : setErr(d.error || "Upload failed");
  }
  return (
    <div className="mt-1 flex items-start gap-3">
      <div className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-xl border border-dashed border-brand/30 bg-brand/5">{value ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={value} alt="" className="size-full object-cover" /> : <Icon n="image" className="size-7 text-brand/40" />}</div>
      <div className="min-w-0 flex-1 space-y-2">
        <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => up(e.target.files[0])} />
        <div className="flex gap-2"><button type="button" onClick={() => ref.current.click()} disabled={busy} className={btnLine}><Icon n="up" className="size-4" />{busy ? "Uploading…" : "Upload"}</button>{value && <button type="button" onClick={() => onChange("")} className={btnLine}>Remove</button>}</div>
        <input className={input} placeholder="…or paste an image path / URL" value={value || ""} onChange={(e) => onChange(e.target.value)} />
        {err && <p className="text-xs text-brand">{err}</p>}
      </div>
    </div>
  );
}

function FormModal({ cfg, row, defaults = {}, refs, onClose, onSaved }) {
  const [v, setV] = useState(() => row ? { ...row } : { ...Object.fromEntries(cfg.fields.map((f) => [f.k, f.def ?? (f.t === "bool" ? 1 : "")])), ...defaults });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const set = (k, x) => setV((s) => ({ ...s, [k]: x }));
  async function save(e) {
    e.preventDefault(); setBusy(true); setErr("");
    try { const d = row ? await api(`/api/admin/${cfg.key}/${row.id}`, v, "PUT") : await api(`/api/admin/${cfg.key}`, v); onSaved(d.row); } catch (x) { setErr(x.message); setBusy(false); }
  }
  return (
    <Modal title={`${row ? "Edit" : "Add"} ${cfg.label.toLowerCase()}`} onClose={onClose} wide>
      <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
        {cfg.fields.map((f) => {
          const full = ["area", "lines", "image"].includes(f.t) ? "sm:col-span-2" : "";
          let el;
          if (f.t === "area" || f.t === "lines") el = <textarea rows={f.t === "lines" ? 5 : 3} className={`${input} mt-1`} value={v[f.k] ?? ""} onChange={(e) => set(f.k, e.target.value)} />;
          else if (f.t === "image") el = <ImageField value={v[f.k]} onChange={(x) => set(f.k, x)} />;
          else if (f.t === "bool") el = <span className="mt-1 flex items-center gap-2.5 py-2.5"><input type="checkbox" className="size-5 accent-[#470105]" checked={!!v[f.k]} onChange={(e) => set(f.k, e.target.checked ? 1 : 0)} /><span className="text-sm normal-case tracking-normal">{v[f.k] ? "Yes" : "No"}</span></span>;
          else if (f.t === "select") el = <select className={`${input} mt-1`} value={v[f.k] ?? ""} onChange={(e) => set(f.k, e.target.value)}><option value="">Select…</option>{f.options.map((o) => <option key={o}>{o}</option>)}</select>;
          else if (f.t === "ref") el = <select className={`${input} mt-1`} value={v[f.k] ?? ""} onChange={(e) => set(f.k, e.target.value)}><option value="">{f.req ? "Select…" : "None"}</option>{(refs[f.ref] || []).map((o) => <option key={o.id} value={o[f.val]}>{o[f.show]}</option>)}</select>;
          else el = <input className={`${input} mt-1`} autoComplete={f.t === "password" ? "new-password" : undefined} type={f.t === "date" ? "date" : f.t === "text" ? "text" : f.t === "password" ? "password" : "number"} min={["text", "date", "password"].includes(f.t) ? undefined : 0} value={v[f.k] ?? ""} onChange={(e) => set(f.k, e.target.value)} placeholder={f.t === "money" ? "Quote on request" : ""} />;
          return <div key={f.k} className={full}><Field label={<>{f.l}{f.req && " *"}</>} hint={f.hint}>{el}</Field></div>;
        })}
        {err && <p className="rounded-lg bg-brand/10 p-3 text-sm sm:col-span-2" role="alert">{err}</p>}
        <div className="flex justify-end gap-2 sm:col-span-2"><button type="button" onClick={onClose} className={btnLine}>Cancel</button><button className={btnPrimary} disabled={busy}>{busy ? "Saving…" : "Save"}</button></div>
      </form>
    </Modal>
  );
}

const SORTABLE = ["categories", "gallery", "faqs"];
const subtitle = (k, r, counts, refs) => ({
  categories: () => `${counts[r.slug] || 0} services · /${r.slug}`, services: () => `${refs.categories?.find((c) => c.slug === r.category)?.title || r.category} · ${r.price == null ? "Quote on request" : inr(r.price)}${r.popular ? " · ★ Popular" : ""}`,
  packages: () => `${r.event_type} · ${r.price == null ? "Quote on request" : inr(r.price)}`, addons: () => (r.price == null ? "Quote on request" : inr(r.price)), activities: () => `${r.duration || "—"} · ${r.price == null ? "Quote on request" : inr(r.price)}`,
  inventory: () => `${r.category} · ${r.total_qty} ${r.unit || ""} owned`, artists: () => `${r.art_type} · ${r.day_rate == null ? "Rate not set" : `${inr(r.day_rate)} / day`}`,
  gallery: () => r.category, offers: () => `${r.season || "Offer"}${r.discount_code ? ` · code ${r.discount_code}` : ""}${r.ends_at ? ` · ends ${r.ends_at}` : ""}`,
}[k]?.() ?? "");

function Cell({ f, row, refs, cfg }) {
  const x = row[f.k];
  if (f.t === "image") return x ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={x} alt="" className="size-12 rounded-lg object-cover" /> : <span className="grid size-12 place-items-center rounded-lg bg-brand/5"><Icon n="image" className="size-5 text-brand/30" /></span>;
  if (f.t === "bool") return <Badge v={x ? "active" : "inactive"}>{x ? "Yes" : "No"}</Badge>;
  if (f.t === "money") return <b>{inr(x)}</b>;
  if (f.t === "ref") return refs[f.ref]?.find((o) => o[f.val] === x)?.[f.show] ?? x ?? "—";
  if (f.k === "status") return <Badge v={x}>{x}</Badge>;
  if (f.k === "value") return row.kind === "percent" ? `${x}%` : `₹${x}`;
  if (f.k === "title" || f.k === "name" || f.k === "code") return <b>{x}</b>;
  return <span className="line-clamp-2 max-w-xs">{x === "" || x == null ? "—" : String(x)}</span>;
}

export default function ResourceManager({ cfg, initial, refs, initialQ = "", addDefaults = null, counts = {} }) {
  const router = useRouter();
  const [rows, setRows] = useState(initial);
  const [q, setQ] = useState(initialQ); const [edit, setEdit] = useState(addDefaults ? { __new: true, ...addDefaults } : null); const [bulk, setBulk] = useState(false); const [msg, setMsg] = useState("");
  const shown = useMemo(() => rows.filter((r) => !q || cfg.search.some((c) => String(r[c] ?? "").toLowerCase().includes(q.toLowerCase()))), [rows, q, cfg]);
  const cols = cfg.cols.map((k) => cfg.fields.find((f) => f.k === k) || { k, l: k.replace("_", " ") });
  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(""), 2500); router.refresh(); };

  const saved = (row) => { setRows((rs) => (rs.some((r) => r.id === row.id) ? rs.map((r) => (r.id === row.id ? row : r)) : [row, ...rs])); setEdit(null); flash(["inventory", "artists"].includes(cfg.key) ? "Saved." : "Saved. The website is updated."); };
  async function del(r) { if (!confirm(`Delete “${r[cfg.title] || cfg.label}”? This cannot be undone.`)) return; try { await api(`/api/admin/${cfg.key}/${r.id}`, undefined, "DELETE"); setRows((rs) => rs.filter((x) => x.id !== r.id)); flash("Deleted."); } catch (e) { alert(e.message); } }
  async function dup(r) { try { const d = await api(`/api/admin/${cfg.key}/${r.id}`, {}); setRows((rs) => [d.row, ...rs]); flash("Copied."); } catch (e) { alert(e.message); } }
  async function move(r, dir) {
    const i = rows.findIndex((x) => x.id === r.id), j = i + (dir === "up" ? -1 : 1); if (j < 0 || j >= rows.length) return;
    const n = [...rows]; [n[i], n[j]] = [n[j], n[i]]; setRows(n);
    try { await api("/api/crm", { action: "reorder", res: cfg.key, id: r.id, dir }); flash("Order updated."); } catch (e) { alert(e.message); }
  }
  async function toggle(r) { try { const d = await api(`/api/admin/${cfg.key}/${r.id}`, { active: r.active ? 0 : 1 }, "PUT"); setRows((rs) => rs.map((x) => (x.id === r.id ? d.row : x))); flash(); } catch (e) { alert(e.message); } }
  function csv() {
    const esc = (s) => `"${String(s ?? "").replace(/"/g, '""')}"`;
    const blob = new Blob([[cfg.fields.map((f) => esc(f.l)).join(","), ...rows.map((r) => cfg.fields.map((f) => esc(r[f.k])).join(","))].join("\n")], { type: "text/csv" });
    Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `${cfg.key}.csv` }).click();
  }
  async function bulkUpload(files, category) {
    for (const file of files) {
      const fd = new FormData(); fd.append("file", file);
      const u = await fetch("/api/upload", { method: "POST", body: fd }).then((r) => r.json());
      if (u.url) { const d = await api(`/api/admin/${cfg.key}`, { image: u.url, category, caption: file.name.replace(/\.\w+$/, ""), active: 1 }); setRows((rs) => [d.row, ...rs]); }
    }
    setBulk(false); flash("Photos uploaded.");
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-52 flex-1 sm:max-w-sm"><Icon n="search" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand/40" /><input className={`${input} pl-9`} placeholder={`Search ${cfg.plural.toLowerCase()}…`} value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <span className="text-xs text-brand/60">{shown.length} of {rows.length}</span>
        <div className="ml-auto flex flex-wrap gap-2">
          {msg && <span className="self-center rounded-full bg-sky px-3 py-1 text-xs font-semibold">{msg}</span>}
          <button onClick={csv} className={btnLine}><Icon n="download" className="size-4" />CSV</button>
          {cfg.key === "gallery" && <button onClick={() => setBulk(true)} className={btnLine}><Icon n="up" className="size-4" />Bulk upload</button>}
          <button onClick={() => setEdit({})} className={btnPrimary}><Icon n="plus" className="size-4" />Add {cfg.label.toLowerCase()}</button>
        </div>
      </div>
      {cfg.card ? (shown.length ? <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">{shown.map((r, i) => (
        <article key={r.id} className="glass group flex flex-col overflow-hidden rounded-3xl transition hover:-translate-y-1">
          <div className="relative aspect-[16/10] bg-brand/10">
            {r.image ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={r.image} alt="" className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-105" /> : <span className="absolute inset-0 grid place-items-center"><Icon n="image" className="size-10 text-brand/30" /></span>}
            <span className="absolute left-3 top-3 rounded-full bg-brand px-3 py-1 font-display text-xs font-semibold text-sky shadow">#{i + 1}</span>
            <span className={`absolute right-3 top-3 rounded-full px-3 py-1 font-display text-[11px] font-semibold uppercase tracking-wider shadow ${r.active === 0 || r.status === "inactive" ? "bg-white/90 text-brand/60" : "bg-white text-brand"}`}>{r.active === 0 ? "Hidden" : r.status === "inactive" ? "Inactive" : "Active"}</span>
          </div>
          <div className="flex flex-1 flex-col p-4">
            <h3 className="line-clamp-1 !text-xl">{r[cfg.title] || r.category || r.caption || "Untitled"}</h3>
            <p className="mt-1 line-clamp-2 text-sm text-brand/70">{subtitle(cfg.key, r, counts, refs)}</p>
            <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
              <button onClick={() => setEdit(r)} className={btnLine}><Icon n="edit" className="size-4" />Edit</button>
              {"active" in r && <button onClick={() => toggle(r)} className={btnLine}><Icon n="eye" className="size-4" />{r.active ? "Hide" : "Show"}</button>}
              <button onClick={() => del(r)} className={btnLine} aria-label="Delete"><Icon n="trash" className="size-4" /></button>
              {SORTABLE.includes(cfg.key) && <span className="ml-auto flex gap-1"><button disabled={i === 0 || !!q} onClick={() => move(r, "up")} className={btnLine} aria-label="Move up"><Icon n="arrowu" className="size-4" /></button><button disabled={i === shown.length - 1 || !!q} onClick={() => move(r, "down")} className={btnLine} aria-label="Move down"><Icon n="arrowd" className="size-4" /></button></span>}
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5 border-t border-brand/10 pt-3">
              {cfg.key === "categories" && <><Link href={`/admin/services?q=${r.slug}`} className={btnLine}><Icon n="grid" className="size-4" />Services ({counts[r.slug] || 0})</Link><Link href={`/admin/services?add=${r.slug}`} className={btnLine}><Icon n="plus" className="size-4" />Add service</Link></>}
              <button onClick={() => dup(r)} className={btnLine}><Icon n="copy" className="size-4" />Duplicate</button>
            </div>
          </div>
        </article>))}</div> : <Card><Empty>{rows.length ? "Nothing matches your search." : `No ${cfg.plural.toLowerCase()} yet. Click “Add ${cfg.label.toLowerCase()}” to create the first one.`}</Empty></Card>) : (
      <Card className="overflow-hidden !p-0">
        {shown.length ? (
          <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-brand/5 text-[11px] uppercase tracking-widest text-brand/70"><tr>{cols.map((c) => <th key={c.k} className="px-4 py-3 font-semibold">{c.l?.replace(/ \(.*\)/, "")}</th>)}<th className="px-4 py-3 text-right">Actions</th></tr></thead>
            <tbody>{shown.map((r) => (
              <tr key={r.id} className="border-t border-brand/10 hover:bg-sky/10">
                {cols.map((c) => <td key={c.k} className="px-4 py-2.5 align-middle"><Cell f={c} row={r} refs={refs} cfg={cfg} /></td>)}
                <td className="whitespace-nowrap px-4 py-2.5 text-right">
                  {"active" in r && <button onClick={() => toggle(r)} title={r.active ? "Hide from website" : "Show on website"} className="rounded-lg p-2 hover:bg-brand/10"><Icon n="eye" className="size-4" /></button>}
                  <button onClick={() => setEdit(r)} title="Edit" className="rounded-lg p-2 hover:bg-brand/10"><Icon n="edit" className="size-4" /></button>
                  <button onClick={() => dup(r)} title="Duplicate" className="rounded-lg p-2 hover:bg-brand/10"><Icon n="copy" className="size-4" /></button>
                  <button onClick={() => del(r)} title="Delete" className="rounded-lg p-2 hover:bg-brand hover:text-white"><Icon n="trash" className="size-4" /></button>
                </td>
              </tr>))}</tbody>
          </table></div>
        ) : <div className="p-5"><Empty>{rows.length ? "Nothing matches your search." : `No ${cfg.plural.toLowerCase()} yet. Click “Add ${cfg.label.toLowerCase()}” to create the first one.`}</Empty></div>}
      </Card>
      )}
      {edit && <FormModal cfg={cfg} row={edit.id ? edit : null} defaults={edit.__new ? { ...edit, __new: undefined } : {}} refs={refs} onClose={() => setEdit(null)} onSaved={saved} />}
      {bulk && <BulkModal cfg={cfg} onClose={() => setBulk(false)} onGo={bulkUpload} />}
    </>
  );
}

function BulkModal({ cfg, onClose, onGo }) {
  const cat = cfg.fields.find((f) => f.k === "category"); const [c, setC] = useState(cat.options[0]); const [files, setFiles] = useState([]); const [busy, setBusy] = useState(false);
  return (
    <Modal title="Bulk upload photos" onClose={onClose}>
      <div className="space-y-4"><Field label="Add all to category"><select className={`${input} mt-1`} value={c} onChange={(e) => setC(e.target.value)}>{cat.options.map((o) => <option key={o}>{o}</option>)}</select></Field>
        <Field label="Choose photos"><input type="file" multiple accept="image/*" className={`${input} mt-1`} onChange={(e) => setFiles([...e.target.files])} /></Field>
        <div className="flex justify-end gap-2"><button onClick={onClose} className={btnLine}>Cancel</button><button disabled={!files.length || busy} onClick={() => { setBusy(true); onGo(files, c); }} className={btnPrimary}>{busy ? "Uploading…" : `Upload ${files.length || ""} photos`}</button></div></div>
    </Modal>
  );
}
void btnDanger;

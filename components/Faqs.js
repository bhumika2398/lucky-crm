"use client";
import { useState } from "react";
import { wa } from "@/lib/site";
import { useCatalog } from "./catalog-context";
import { chip } from "./ui";

const topics = ["All", "Booking", "Payment", "Locations"];
const topicOf = (q) => (/pay|advance|cancel/i.test(q) ? "Payment" : /location/i.test(q) ? "Locations" : "Booking");

export default function Faqs({ light = false }) {
  const { faqs } = useCatalog();
  const [topic, setTopic] = useState("All");
  return (
    <>
      <div className={`mb-8 flex flex-wrap justify-center gap-2 ${light ? "text-white" : ""}`}>
        {topics.map((t) => <button key={t} type="button" aria-pressed={topic === t} onClick={() => setTopic(t)} className={chip(topic === t)}>{t}</button>)}
      </div>
      <div className="mx-auto max-w-3xl overflow-hidden rounded-3xl shadow-[0_4px_20px_rgb(23_23_23/0.07)] bg-white text-ink">
        {faqs.filter(([q]) => topic === "All" || topicOf(q) === topic).map(([q, a]) => (
          <details key={q} className="group">
            <summary className="flex cursor-pointer list-none justify-between gap-4 px-6 py-5 text-sm font-semibold">
              {q}<span className="text-brand transition group-open:rotate-180">⌄</span>
            </summary>
            <p className="px-6 pb-5 text-sm text-ink/70">{a}</p>
          </details>
        ))}
      </div>
      <p className={`mt-6 text-center text-xs ${light ? "text-white" : ""}`}>Have another question? <a href={wa()} target="_blank" rel="noopener noreferrer" className="font-semibold">Chat with us on WhatsApp</a></p>
    </>
  );
}

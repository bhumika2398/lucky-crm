"use client";
import { wa } from "@/lib/site";
import Icon from "./icons";

export default function Floating() {
  return (
    <div className="fixed bottom-5 right-4 z-30 flex flex-col items-center gap-3 sm:right-7">
      <button type="button" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="grid size-11 place-items-center rounded-full border border-brand bg-white text-brand shadow-lg">↑</button>
      <a href={wa()} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" className="grid size-14 place-items-center rounded-full border-[3px] border-white bg-brand text-white shadow-xl"><Icon name="chat" className="size-6" /></a>
    </div>
  );
}

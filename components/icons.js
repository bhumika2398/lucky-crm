import { Dancing_Script } from "next/font/google";

const script = Dancing_Script({ subsets: ["latin"], weight: "700" });

const paths = {
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  heart: <path d="M12 20s-8.5-5-8.5-11A4.5 4.5 0 0 1 12 6.5 4.5 4.5 0 0 1 20.5 9c0 6-8.5 11-8.5 11Z" />,
  chat: <path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12Z" />,
  pin: <><path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11Z" /><circle cx="12" cy="10" r="2.5" /></>,
  spark: <path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  phone: <path d="M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2Z" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  check: <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>,
  // One per service category, named by its slug.
  wedding: <><circle cx="9" cy="15" r="6" /><circle cx="15" cy="15" r="6" /><path d="m9 9-2-3 1-2h2l1 2Z" /></>,
  family: <><path d="m3 11 9-8 9 8M5 9.5V21h14V9.5" /><path d="M12 17.5s-3.5-2-3.5-4.3a1.8 1.8 0 0 1 3.5-.7 1.8 1.8 0 0 1 3.5.7c0 2.3-3.5 4.3-3.5 4.3Z" /></>,
  birthdays: <><path d="M4 21v-7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7M3 21h18M4 16c2 2 3 0 4 0s2 2 4 0c2 2 3 0 4 0s2 2 4 0" /><path d="M8 12V9M12 12V9M16 12V9M8 5v1M12 5v1M16 5v1" /></>,
  corporate: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12.5h18M12 11v3" /></>,
  decor: <><ellipse cx="12" cy="8" rx="5" ry="6" /><path d="m12 14-1 2h2l-1-2M12 16c-2 2 2 3 0 6" /></>,
  photography: <><path d="M3 8a2 2 0 0 1 2-2h2.5L9 4h6l1.5 2H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" /><circle cx="12" cy="13" r="3.5" /></>,
  catering: <><path d="M4 17a8 8 0 0 1 16 0M2 17h20M4 20h16M12 9V7" /><circle cx="12" cy="5.5" r="1.5" /></>,
  venue: <><path d="M12 6 3 12h18ZM5 12v9M19 12v9M3 21h18M12 6V2l4 1.5L12 5" /><path d="m9 21 3-6 3 6" /></>,
  "sound-lighting": <><rect x="5" y="2" width="14" height="20" rx="2" /><circle cx="12" cy="15" r="4" /><circle cx="12" cy="6.5" r="1.5" /></>,
  festivals: <><path d="M3 14h18c-1 4-4.5 6-9 6s-8-2-9-6Z" /><path d="M12 11c-2 0-3-1.3-3-3 0-2 3-5 3-5s3 3 3 5c0 1.7-1 3-3 3Z" /></>,
  "handcrafted-decor": <><path d="M5 21V10a7 7 0 0 1 14 0v11Z" /><circle cx="12" cy="13" r="2.5" /><path d="M12 7.5V9M12 17v1.5M6.5 13H8M16 13h1.5" /></>,
  gifts: <><path d="M4 12v9h16v-9M12 8v13" /><rect x="3" y="8" width="18" height="4" rx="1" /><path d="M12 8C9 8 7 7 7 5.5S9 3 10 4s2 4 2 4 1-3 2-4 3 0 3 1.5S15 8 12 8Z" /></>,
};

export default function Icon({ name, className = "size-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 ${className}`}>
      {paths[name]}
    </svg>
  );
}

export function Logo({ light = false }) {
  return (
    <span className="flex items-center gap-2.5 leading-none">
      <span className="size-9 shrink-0 rounded-full border-[3px] border-white bg-[conic-gradient(#470105_25%,#fff_0_50%,#470105_0_75%,#fff_0)] shadow-[0_0_0_2px_#470105]" />
      <span>
        <span className="block font-display text-[10px] uppercase tracking-[0.35em]">Oneclick</span>
        <span className={`${script.className} block text-2xl ${light ? "text-white" : "text-brand"}`}>By Lucky</span>
      </span>
    </span>
  );
}

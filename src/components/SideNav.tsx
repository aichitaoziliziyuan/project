"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
      <path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-4v-6h-5v6h-4A1.5 1.5 0 0 1 4 19v-8.5Z" />
    </svg>
  );
}

function TimelineIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
      <path d="M8 6h12M8 12h12M8 18h12" />
      <circle cx="4" cy="6" r="1.2" fill="currentColor" />
      <circle cx="4" cy="12" r="1.2" fill="currentColor" />
      <circle cx="4" cy="18" r="1.2" fill="currentColor" />
    </svg>
  );
}

function MeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
      <circle cx="12" cy="8" r="4" />
      <path d="M5 20c0-3.3 3.1-6 7-6s7 2.7 7 6" />
    </svg>
  );
}

export default function SideNav({
  babyName,
  familyName,
}: {
  babyName?: string;
  familyName?: string;
}) {
  const pathname = usePathname();
  const items = [
    { href: "/home", label: "首页", active: pathname === "/home", icon: <HomeIcon /> },
    { href: "/timeline", label: "时间线", active: pathname.startsWith("/timeline"), icon: <TimelineIcon /> },
    { href: "/me", label: "我的", active: pathname.startsWith("/me"), icon: <MeIcon /> },
  ];

  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-line/70 bg-white/70 px-5 py-8 backdrop-blur lg:flex">
      <Link href="/home" className="flex items-center gap-3 px-1">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-white shadow-md shadow-primary/25">
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
            <path d="M12 20.5s-7.5-4.7-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 3.3c0 5.5-7.5 10.2-7.5 10.2Z" />
          </svg>
        </span>
        <div>
          <p className="font-bold text-ink">宝宝成长记</p>
          <p className="mt-0.5 text-xs text-muted">记录每一餐的温暖</p>
        </div>
      </Link>

      <Link
        href="/record/new"
        className="mt-8 flex items-center justify-center gap-1.5 rounded-2xl bg-primary py-3.5 text-sm font-semibold text-white shadow-lg shadow-primary/25 transition hover:bg-primary-dark active:scale-[0.99]"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="h-4 w-4">
          <path d="M12 5v14M5 12h14" />
        </svg>
        添加记录
      </Link>

      <nav className="mt-6 space-y-1.5">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition ${
              item.active
                ? "bg-primary-soft font-semibold text-primary-dark"
                : "text-muted hover:bg-cream hover:text-ink"
            }`}
          >
            {item.icon}
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="mt-auto rounded-2xl bg-cream p-4">
        <p className="text-xs text-muted">{familyName}</p>
        <p className="mt-1 font-semibold text-ink">{babyName}</p>
        <p className="mt-1.5 text-xs leading-relaxed text-muted">家人的记录每 15 秒自动同步</p>
      </div>
    </aside>
  );
}

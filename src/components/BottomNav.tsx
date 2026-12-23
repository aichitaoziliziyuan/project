"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

function HomeIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
      <path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-4v-6h-5v6h-4A1.5 1.5 0 0 1 4 19v-8.5Z" />
    </svg>
  );
}

function TimelineIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
      <path d="M8 6h12M8 12h12M8 18h12" />
      <circle cx="4" cy="6" r="1.2" fill={active ? "currentColor" : "none"} />
      <circle cx="4" cy="12" r="1.2" fill={active ? "currentColor" : "none"} />
      <circle cx="4" cy="18" r="1.2" fill={active ? "currentColor" : "none"} />
    </svg>
  );
}

function MeIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
      <circle cx="12" cy="8" r="4" />
      <path d="M5 20c0-3.3 3.1-6 7-6s7 2.7 7 6" />
    </svg>
  );
}

export default function BottomNav() {
  const pathname = usePathname();
  const isHome = pathname === "/home";
  const isTimeline = pathname.startsWith("/timeline");
  const isMe = pathname.startsWith("/me");

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[480px] border-t border-line bg-white/95 pb-safe backdrop-blur lg:hidden">
      <div className="grid h-16 grid-cols-4 items-center">
        <Link href="/home" className={`flex flex-col items-center gap-0.5 text-xs ${isHome ? "text-primary-dark font-semibold" : "text-muted"}`}>
          <HomeIcon active={isHome} />
          首页
        </Link>
        <Link href="/timeline" className={`flex flex-col items-center gap-0.5 text-xs ${isTimeline ? "text-primary-dark font-semibold" : "text-muted"}`}>
          <TimelineIcon active={isTimeline} />
          时间线
        </Link>
        <div className="flex justify-center">
          <Link
            href="/record/new"
            aria-label="添加记录"
            className="-mt-7 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/30 transition active:scale-95"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className="h-7 w-7">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </Link>
        </div>
        <Link href="/me" className={`flex flex-col items-center gap-0.5 text-xs ${isMe ? "text-primary-dark font-semibold" : "text-muted"}`}>
          <MeIcon active={isMe} />
          我的
        </Link>
      </div>
    </nav>
  );
}

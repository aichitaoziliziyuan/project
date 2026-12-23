"use client";

import { useEffect, useState } from "react";
import { formatDuration } from "@/lib/format";

export default function ElapsedSince({
  since,
  prefix = "",
}: {
  since: string | Date;
  prefix?: string;
}) {
  const target = new Date(since).getTime();
  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const minutes = Math.max(0, Math.floor((now - target) / 60000));
  const text = minutes < 1 ? "刚刚" : formatDuration(minutes);
  return (
    <span>
      {prefix}
      {text}
    </span>
  );
}

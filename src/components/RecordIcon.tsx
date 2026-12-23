import type { RecordKind } from "@/lib/records";

const STYLES: Record<RecordKind, string> = {
  breast: "bg-primary-soft text-primary-dark",
  bottle: "bg-butter text-[#b8862f]",
  solid: "bg-[#e8f0e3] text-[#5e8a5a]",
  water: "bg-[#e3f0f6] text-[#4a87a6]",
  diaper: "bg-[#f3ead9] text-[#a07b4f]",
  sleep: "bg-[#ece6f5] text-[#7e6aa0]",
  growth: "bg-primary-soft text-primary-dark",
};

function IconPath({ kind }: { kind: RecordKind }) {
  switch (kind) {
    case "breast":
      return (
        <path d="M12 20s-7-4.35-7-9.5A4 4 0 0 1 12 7a4 4 0 0 1 7 3.5C19 15.65 12 20 12 20Z" />
      );
    case "bottle":
      return (
        <>
          <path d="M10 7h4v2h-4z" />
          <path d="M9 9h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" />
          <path d="M8 13h8M12 3v4" />
        </>
      );
    case "solid":
      return (
        <>
          <path d="M4 12h16a8 8 0 0 1-16 0Z" />
          <path d="M9 8c0-1.5 1-2 1-3M13 8c0-1.5 1-2 1-3" />
        </>
      );
    case "water":
      return <path d="M12 3c3.5 4.2 6 7.2 6 10.5a6 6 0 0 1-12 0C6 10.2 8.5 7.2 12 3Z" />;
    case "diaper":
      return (
        <>
          <path d="M5 8h14v5a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5V8Z" />
          <path d="M5 11h4M15 11h4" />
        </>
      );
    case "sleep":
      return <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z" />;
    case "growth":
      return (
        <>
          <rect x="4" y="5" width="16" height="14" rx="3" />
          <path d="M8 5v3M12 5v4M16 5v3" />
        </>
      );
  }
}

export default function RecordIcon({
  kind,
  size = "md",
}: {
  kind: RecordKind;
  size?: "sm" | "md" | "lg";
}) {
  const box =
    size === "lg" ? "h-12 w-12 rounded-2xl" : size === "sm" ? "h-9 w-9 rounded-xl" : "h-10 w-10 rounded-2xl";
  const svg = size === "lg" ? "h-6 w-6" : size === "sm" ? "h-5 w-5" : "h-5 w-5";
  return (
    <span className={`inline-flex shrink-0 items-center justify-center ${box} ${STYLES[kind]}`}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={svg}
      >
        <IconPath kind={kind} />
      </svg>
    </span>
  );
}

"use client";

import { toLocalInput } from "@/lib/format";

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between">
        <label className="text-sm font-medium text-ink">{label}</label>
        {hint && <span className="text-xs text-muted">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex rounded-2xl bg-cream-deep p-1">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`flex-1 rounded-xl py-2.5 text-sm transition ${
              active ? "bg-white font-semibold text-primary-dark shadow-sm" : "text-muted"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function QuickChips({
  options,
  onPick,
  suffix,
}: {
  options: (string | number)[];
  onPick: (value: string) => void;
  suffix?: string;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => onPick(String(opt))}
          className="rounded-full border border-line bg-white px-3.5 py-1.5 text-sm text-ink transition active:scale-95 active:border-primary active:bg-primary-soft"
        >
          {opt}
          {suffix}
        </button>
      ))}
    </div>
  );
}

export function TimeField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field label={label}>
      <div className="flex gap-2">
        <input
          type="datetime-local"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="min-w-0 flex-1 rounded-2xl border border-line bg-white px-4 py-3 text-base text-ink outline-none focus:border-primary"
        />
        <button
          type="button"
          onClick={() => onChange(toLocalInput(new Date()))}
          className="shrink-0 rounded-2xl bg-primary-soft px-4 text-sm font-medium text-primary-dark active:scale-95"
        >
          现在
        </button>
      </div>
    </Field>
  );
}

export function TextAreaField({
  value,
  onChange,
  placeholder = "添加备注（可选）",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={2}
      maxLength={200}
      className="w-full resize-none rounded-2xl border border-line bg-white px-4 py-3 text-base text-ink outline-none placeholder:text-muted/60 focus:border-primary"
    />
  );
}

export function ErrorBanner({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <div className="rounded-2xl bg-[#fdeceb] px-4 py-3 text-sm text-[#c0564b]">{message}</div>
  );
}

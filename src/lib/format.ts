export function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function formatDateKey(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function formatTime(d: Date) {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatDateLabel(key: string) {
  const today = formatDateKey(new Date());
  const y = new Date();
  y.setDate(y.getDate() - 1);
  const yesterday = formatDateKey(y);
  if (key === today) return "今天";
  if (key === yesterday) return "昨天";
  const [yy, mm, dd] = key.split("-").map(Number);
  const d = new Date(yy, mm - 1, dd);
  const week = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][d.getDay()];
  return `${mm}月${dd}日 ${week}`;
}

export function toLocalInput(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatDuration(min: number) {
  const m = Math.max(0, Math.round(min));
  if (m < 60) return `${m}分钟`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h}小时${r}分` : `${h}小时`;
}

export function minutesBetween(a: Date, b: Date) {
  return Math.max(0, Math.round((b.getTime() - a.getTime()) / 60000));
}

export function calcAgeText(birth: Date, now = new Date()) {
  const days = Math.floor((now.getTime() - birth.getTime()) / 86400000);
  if (days < 0) return "还没出生";
  if (days < 30) return `${days}天`;
  let months =
    (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
  if (now.getDate() < birth.getDate()) months -= 1;
  months = Math.max(0, months);
  if (months < 12) {
    const anchor = new Date(birth);
    anchor.setMonth(anchor.getMonth() + months);
    const extra = Math.max(0, Math.floor((now.getTime() - anchor.getTime()) / 86400000));
    return extra ? `${months}个月${extra}天` : `${months}个月`;
  }
  const years = Math.floor(months / 12);
  const rem = months % 12;
  return rem ? `${years}岁${rem}个月` : `${years}岁`;
}

export function startOfDay(d = new Date()) {
  const s = new Date(d);
  s.setHours(0, 0, 0, 0);
  return s;
}

export function addDays(d: Date, n: number) {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

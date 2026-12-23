"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveRecordAction } from "@/actions/records";
import {
  AMOUNT_LABEL,
  POO_COLORS,
  POO_TEXTURES,
  QUICK_BREAST_MIN,
  QUICK_FOODS,
  QUICK_MILK,
  QUICK_WATER,
  type RecordKind,
} from "@/lib/records";
import { toLocalInput } from "@/lib/format";
import {
  ErrorBanner,
  Field,
  QuickChips,
  Segmented,
  TextAreaField,
  TimeField,
} from "./FormControls";

export type RecordFormInitial = {
  time?: string;
  endTime?: string;
  side?: string;
  milkKind?: string;
  durationMin?: string;
  amountMl?: string;
  foodName?: string;
  diaperKind?: string;
  amount?: string;
  color?: string;
  texture?: string;
  weightKg?: string;
  heightCm?: string;
  headCm?: string;
  note?: string;
  isOngoingSleep?: boolean;
};

function formatClock(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export default function RecordForm({
  kind,
  babyId,
  recordId,
  initial,
  redirectAfter = "/home",
}: {
  kind: RecordKind;
  babyId: string;
  recordId?: string;
  initial?: RecordFormInitial;
  redirectAfter?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  const [time, setTime] = useState(initial?.time ?? toLocalInput(new Date()));
  const [endTime, setEndTime] = useState(initial?.endTime ?? "");
  const [side, setSide] = useState(initial?.side ?? "BOTH");
  const [milkKind, setMilkKind] = useState(initial?.milkKind ?? "FORMULA");
  const [durationMin, setDurationMin] = useState(initial?.durationMin ?? "");
  const [amountMl, setAmountMl] = useState(initial?.amountMl ?? "");
  const [foodName, setFoodName] = useState(initial?.foodName ?? "");
  const [diaperKind, setDiaperKind] = useState(initial?.diaperKind ?? "PEE");
  const [amount, setAmount] = useState(initial?.amount ?? "MEDIUM");
  const [color, setColor] = useState(initial?.color ?? "");
  const [texture, setTexture] = useState(initial?.texture ?? "");
  const [weightKg, setWeightKg] = useState(initial?.weightKg ?? "");
  const [heightCm, setHeightCm] = useState(initial?.heightCm ?? "");
  const [headCm, setHeadCm] = useState(initial?.headCm ?? "");
  const [note, setNote] = useState(initial?.note ?? "");
  const [ongoingSleep, setOngoingSleep] = useState(initial?.isOngoingSleep ?? false);

  // 亲喂计时器（localStorage 防刷新丢失）
  const timerKey = `baby-tracker-breast-${babyId}`;
  const [timerStart, setTimerStart] = useState<number | null>(null);
  const [tick, setTick] = useState(() => Date.now());

  useEffect(() => {
    if (kind !== "breast" || recordId) return;
    const saved = localStorage.getItem(timerKey);
    if (!saved) return;
    const t = Number(saved);
    if (!Number.isNaN(t) && Date.now() - t < 12 * 3600 * 1000) {
      setTimerStart(t);
      setTime(toLocalInput(new Date(t)));
    } else {
      localStorage.removeItem(timerKey);
    }
  }, [kind, recordId, timerKey]);

  useEffect(() => {
    if (!timerStart) return;
    const id = setInterval(() => setTick(Date.now()), 1000);
    return () => clearInterval(id);
  }, [timerStart]);

  function startTimer() {
    const now = Date.now();
    setTimerStart(now);
    setTick(now);
    setTime(toLocalInput(new Date(now)));
    localStorage.setItem(timerKey, String(now));
  }

  function stopTimer() {
    if (!timerStart) return;
    const mins = Math.max(1, Math.round((Date.now() - timerStart) / 60000));
    setDurationMin(String(mins));
    setTimerStart(null);
    localStorage.removeItem(timerKey);
  }

  function submit() {
    setError("");
    if (!time) {
      setError("请选择时间");
      return;
    }

    let payload: Record<string, unknown>;
    if (kind === "breast") {
      payload = {
        type: "BREAST",
        babyId,
        startedAt: time,
        side,
        durationMin: Number(durationMin),
        note,
      };
    } else if (kind === "bottle") {
      payload = {
        type: "BOTTLE",
        babyId,
        startedAt: time,
        milkKind,
        amountMl: Number(amountMl),
        note,
      };
    } else if (kind === "solid") {
      payload = { type: "SOLID", babyId, startedAt: time, foodName, note };
    } else if (kind === "water") {
      payload = { type: "WATER", babyId, startedAt: time, amountMl: Number(amountMl), note };
    } else if (kind === "diaper") {
      payload = {
        babyId,
        kind: diaperKind,
        happenedAt: time,
        amount,
        color: diaperKind === "PEE" ? undefined : color || undefined,
        texture: diaperKind === "PEE" ? undefined : texture || undefined,
        note,
      };
    } else if (kind === "sleep") {
      payload = {
        babyId,
        startAt: time,
        endAt: ongoingSleep ? "" : endTime,
        note,
      };
    } else {
      payload = {
        babyId,
        measuredAt: time,
        weightKg: weightKg ? Number(weightKg) : undefined,
        heightCm: heightCm ? Number(heightCm) : undefined,
        headCm: headCm ? Number(headCm) : undefined,
        note,
      };
    }

    startTransition(async () => {
      const res = await saveRecordAction(kind, payload, recordId);
      if (!res.ok) {
        setError(res.error ?? "保存失败，请重试");
        return;
      }
      if (kind === "breast" && timerStart) {
        localStorage.removeItem(timerKey);
      }
      router.push(redirectAfter);
      router.refresh();
    });
  }

  const inputClass =
    "w-full rounded-2xl border border-line bg-white px-4 py-3 text-base text-ink outline-none placeholder:text-muted/60 focus:border-primary";

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5 px-5 pb-44 pt-2 md:px-8 lg:px-10 lg:pb-10">
      <ErrorBanner message={error} />

      {kind === "breast" && (
        <>
          <div className="rounded-3xl border border-line bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted">亲喂计时</p>
                <p className="mt-1 text-3xl font-semibold tabular-nums text-primary-dark">
                  {timerStart ? formatClock(tick - timerStart) : "00:00"}
                </p>
              </div>
              {timerStart ? (
                <button
                  type="button"
                  onClick={stopTimer}
                  className="rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-white active:scale-95"
                >
                  结束计时
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startTimer}
                  className="rounded-2xl bg-primary-soft px-5 py-3 text-sm font-semibold text-primary-dark active:scale-95"
                >
                  开始计时
                </button>
              )}
            </div>
            <p className="mt-2 text-xs text-muted">结束计时会自动填入开始时间和时长，也可以直接手动填写</p>
          </div>

          <Field label="喂养侧">
            <Segmented
              value={side}
              onChange={setSide}
              options={[
                { value: "LEFT", label: "左侧" },
                { value: "RIGHT", label: "右侧" },
                { value: "BOTH", label: "双侧" },
              ]}
            />
          </Field>

          <Field label="喂养时长" hint="分钟">
            <input
              type="number"
              inputMode="numeric"
              value={durationMin}
              onChange={(e) => setDurationMin(e.target.value)}
              placeholder="例如 15"
              className={inputClass}
            />
            <QuickChips
              options={QUICK_BREAST_MIN}
              suffix=" 分钟"
              onPick={(v) => setDurationMin(v)}
            />
          </Field>

          <TimeField label="开始时间" value={time} onChange={setTime} />
        </>
      )}

      {kind === "bottle" && (
        <>
          <Field label="奶的种类">
            <Segmented
              value={milkKind}
              onChange={setMilkKind}
              options={[
                { value: "BREAST_MILK", label: "母乳" },
                { value: "FORMULA", label: "配方奶" },
              ]}
            />
          </Field>

          <Field label="奶量" hint="毫升 ml">
            <input
              type="number"
              inputMode="numeric"
              value={amountMl}
              onChange={(e) => setAmountMl(e.target.value)}
              placeholder="例如 120"
              className={inputClass}
            />
            <QuickChips options={QUICK_MILK} suffix="ml" onPick={setAmountMl} />
          </Field>

          <TimeField label="喂养时间" value={time} onChange={setTime} />
        </>
      )}

      {kind === "solid" && (
        <>
          <Field label="辅食名称">
            <input
              type="text"
              value={foodName}
              onChange={(e) => setFoodName(e.target.value)}
              placeholder="例如 高铁米粉"
              maxLength={50}
              className={inputClass}
            />
            <QuickChips options={QUICK_FOODS} onPick={setFoodName} />
          </Field>

          <TimeField label="进食时间" value={time} onChange={setTime} />
        </>
      )}

      {kind === "water" && (
        <>
          <Field label="饮水量" hint="毫升 ml">
            <input
              type="number"
              inputMode="numeric"
              value={amountMl}
              onChange={(e) => setAmountMl(e.target.value)}
              placeholder="例如 30"
              className={inputClass}
            />
            <QuickChips options={QUICK_WATER} suffix="ml" onPick={setAmountMl} />
          </Field>

          <TimeField label="饮水时间" value={time} onChange={setTime} />
        </>
      )}

      {kind === "diaper" && (
        <>
          <Field label="类型">
            <Segmented
              value={diaperKind}
              onChange={setDiaperKind}
              options={[
                { value: "PEE", label: "小便" },
                { value: "POO", label: "大便" },
                { value: "MIXED", label: "都有" },
              ]}
            />
          </Field>

          <Field label="量">
            <Segmented
              value={amount}
              onChange={setAmount}
              options={[
                { value: "LITTLE", label: AMOUNT_LABEL.LITTLE },
                { value: "MEDIUM", label: AMOUNT_LABEL.MEDIUM },
                { value: "MUCH", label: AMOUNT_LABEL.MUCH },
              ]}
            />
          </Field>

          {diaperKind !== "PEE" && (
            <>
              <Field label="颜色" hint="可选">
                <QuickChips
                  options={POO_COLORS}
                  onPick={(v) => setColor(v === color ? "" : v)}
                />
                {color && <p className="text-xs text-primary-dark">已选：{color}</p>}
              </Field>

              <Field label="性状" hint="可选">
                <QuickChips
                  options={POO_TEXTURES}
                  onPick={(v) => setTexture(v === texture ? "" : v)}
                />
                {texture && <p className="text-xs text-primary-dark">已选：{texture}</p>}
              </Field>
            </>
          )}

          <TimeField label="时间" value={time} onChange={setTime} />
        </>
      )}

      {kind === "sleep" && (
        <>
          <div className="flex items-center justify-between rounded-2xl border border-line bg-white px-4 py-3">
            <div>
              <p className="text-sm font-medium text-ink">宝宝正在睡</p>
              <p className="mt-0.5 text-xs text-muted">开启后先记录入睡时间，醒来再补结束时间</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={ongoingSleep}
              onClick={() => setOngoingSleep((v) => !v)}
              className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                ongoingSleep ? "bg-primary" : "bg-cream-deep"
              }`}
            >
              <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${
                  ongoingSleep ? "left-6" : "left-1"
                }`}
              />
            </button>
          </div>

          <TimeField label="入睡时间" value={time} onChange={setTime} />

          {!ongoingSleep && (
            <TimeField label="醒来时间" value={endTime} onChange={setEndTime} />
          )}
        </>
      )}

      {kind === "growth" && (
        <>
          <div className="grid grid-cols-3 gap-3">
            <Field label="体重" hint="kg">
              <input
                type="number"
                inputMode="decimal"
                step="0.01"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                placeholder="5.2"
                className={inputClass}
              />
            </Field>
            <Field label="身长" hint="cm">
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                placeholder="58"
                className={inputClass}
              />
            </Field>
            <Field label="头围" hint="cm">
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                value={headCm}
                onChange={(e) => setHeadCm(e.target.value)}
                placeholder="38"
                className={inputClass}
              />
            </Field>
          </div>
          <p className="-mt-2 text-xs text-muted">至少填写一项，其余可留空</p>

          <TimeField label="测量时间" value={time} onChange={setTime} />
        </>
      )}

      <Field label="备注" hint="可选">
        <TextAreaField value={note} onChange={setNote} />
      </Field>

      <div className="fixed inset-x-0 bottom-16 z-20 mx-auto w-full max-w-[480px] bg-gradient-to-t from-cream via-cream to-transparent px-5 pb-3 pt-4 lg:static lg:inset-auto lg:mx-0 lg:mt-2 lg:max-w-none lg:bg-none lg:p-0">
        <button
          type="button"
          onClick={submit}
          disabled={pending}
          className="w-full rounded-2xl bg-primary py-4 text-base font-semibold text-white shadow-lg shadow-primary/25 transition active:scale-[0.99] disabled:opacity-60"
        >
          {pending ? "保存中..." : recordId ? "保存修改" : "保存记录"}
        </button>
      </div>
    </div>
  );
}

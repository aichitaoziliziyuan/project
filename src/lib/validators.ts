import { z } from "zod";

const requiredDate = z.string().min(1, "请选择时间").refine((v) => !Number.isNaN(new Date(v).getTime()), "时间格式不正确");

export const registerSchema = z.object({
  name: z.string().trim().min(1, "请填写称呼").max(20, "称呼过长"),
  email: z.string().trim().toLowerCase().email("邮箱格式不正确"),
  password: z.string().min(6, "密码至少 6 位").max(72, "密码过长"),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("邮箱格式不正确"),
  password: z.string().min(1, "请输入密码"),
});

export const familySchema = z.object({
  name: z.string().trim().min(1, "请填写家庭名称").max(20, "家庭名称过长"),
});

export const joinFamilySchema = z.object({
  inviteCode: z.string().trim().toUpperCase().min(4, "请输入邀请码").max(16, "邀请码不正确"),
});

export const babySchema = z.object({
  name: z.string().trim().min(1, "请填写宝宝昵称").max(20, "昵称过长"),
  birthDate: z.string().min(1, "请选择出生日期").refine((v) => !Number.isNaN(new Date(v).getTime()), "出生日期不正确"),
  gender: z.enum(["MALE", "FEMALE"]).optional().or(z.literal("")),
  birthWeight: z.number().positive("请输入正确的体重").max(15, "体重数值过大").optional(),
  birthHeight: z.number().positive("请输入正确的身长").max(100, "身长数值过大").optional(),
});

const common = {
  babyId: z.string().min(1),
  note: z.string().trim().max(200, "备注最多 200 字").optional(),
};

export const breastRecordSchema = z.object({
  ...common,
  type: z.literal("BREAST"),
  startedAt: requiredDate,
  side: z.enum(["LEFT", "RIGHT", "BOTH"], { message: "请选择喂养侧" }),
  durationMin: z.number().int().min(1, "请输入喂养时长").max(240, "时长过长"),
});

export const bottleRecordSchema = z.object({
  ...common,
  type: z.literal("BOTTLE"),
  startedAt: requiredDate,
  milkKind: z.enum(["BREAST_MILK", "FORMULA"], { message: "请选择奶的种类" }),
  amountMl: z.number().int().min(1, "请输入奶量").max(1000, "奶量数值过大"),
});

export const solidRecordSchema = z.object({
  ...common,
  type: z.literal("SOLID"),
  startedAt: requiredDate,
  foodName: z.string().trim().min(1, "请填写辅食名称").max(50, "名称过长"),
});

export const waterRecordSchema = z.object({
  ...common,
  type: z.literal("WATER"),
  startedAt: requiredDate,
  amountMl: z.number().int().min(1, "请输入饮水量").max(1000, "饮水量过大"),
});

export const feedingRecordSchema = z.discriminatedUnion("type", [
  breastRecordSchema,
  bottleRecordSchema,
  solidRecordSchema,
  waterRecordSchema,
]);

export const diaperRecordSchema = z.object({
  babyId: z.string().min(1),
  kind: z.enum(["PEE", "POO", "MIXED"], { message: "请选择类型" }),
  happenedAt: requiredDate,
  amount: z.enum(["LITTLE", "MEDIUM", "MUCH"]).optional(),
  color: z.string().max(20).optional(),
  texture: z.string().max(20).optional(),
  note: z.string().trim().max(200, "备注最多 200 字").optional(),
});

export const sleepRecordSchema = z.object({
  babyId: z.string().min(1),
  startAt: requiredDate,
  endAt: requiredDate.optional().or(z.literal("")),
  note: z.string().trim().max(200, "备注最多 200 字").optional(),
});

export const growthRecordSchema = z.object({
  babyId: z.string().min(1),
  measuredAt: requiredDate,
  weightKg: z.number().positive().max(100).optional(),
  heightCm: z.number().positive().max(200).optional(),
  headCm: z.number().positive().max(100).optional(),
  note: z.string().trim().max(200, "备注最多 200 字").optional(),
});

export type FeedingRecordInput = z.infer<typeof feedingRecordSchema>;
export type DiaperRecordInput = z.infer<typeof diaperRecordSchema>;
export type SleepRecordInput = z.infer<typeof sleepRecordSchema>;
export type GrowthRecordInput = z.infer<typeof growthRecordSchema>;

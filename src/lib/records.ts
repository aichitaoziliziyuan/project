export type RecordKind =
  | "breast"
  | "bottle"
  | "solid"
  | "water"
  | "diaper"
  | "sleep"
  | "growth";

export const RECORD_KIND_LABEL: Record<RecordKind, string> = {
  breast: "亲喂",
  bottle: "瓶喂",
  solid: "辅食",
  water: "饮水",
  diaper: "排便",
  sleep: "睡眠",
  growth: "生长",
};

export const SIDE_LABEL: Record<string, string> = {
  LEFT: "左侧",
  RIGHT: "右侧",
  BOTH: "双侧",
};

export const MILK_KIND_LABEL: Record<string, string> = {
  BREAST_MILK: "母乳",
  FORMULA: "配方奶",
};

export const DIAPER_KIND_LABEL: Record<string, string> = {
  PEE: "小便",
  POO: "大便",
  MIXED: "大小便",
};

export const AMOUNT_LABEL: Record<string, string> = {
  LITTLE: "少",
  MEDIUM: "中",
  MUCH: "多",
};

export const POO_COLORS = ["黄色", "绿色", "棕色", "黑色", "红色", "其他"];
export const POO_TEXTURES = ["糊状", "稀水样", "成形", "干硬", "奶瓣多"];
export const QUICK_FOODS = ["米粉", "粥", "面条", "蛋黄", "蔬菜泥", "水果泥", "肉泥"];
export const QUICK_MILK = [30, 60, 90, 120, 150, 180];
export const QUICK_WATER = [20, 30, 50, 80, 100];
export const QUICK_BREAST_MIN = [5, 10, 15, 20, 30];

export const ALL_FEEDING_TYPES = ["BREAST", "BOTTLE", "SOLID", "WATER"] as const;

export type TimelineItem = {
  key: string;
  kind: RecordKind;
  recordId: string;
  time: Date;
  endTime?: Date | null;
  title: string;
  detail: string;
  note?: string | null;
  userName: string;
  userId: string;
};

export type TimelineFilter = "all" | RecordKind;

export const TIMELINE_FILTERS: { value: TimelineFilter; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "breast", label: "亲喂" },
  { value: "bottle", label: "瓶喂" },
  { value: "solid", label: "辅食" },
  { value: "water", label: "饮水" },
  { value: "diaper", label: "排便" },
  { value: "sleep", label: "睡眠" },
  { value: "growth", label: "生长" },
];

export type HelpType = "food" | "taxi" | "direction" | "shopping" | "payment" | "other";

export type HelpTypeMeta = {
  id: HelpType;
  emoji: string;
  title: string;
  titleZh: string;
  description: string;
  descZh: string;
};

export const HELP_TYPES: HelpTypeMeta[] = [
  { id: "food", emoji: "🍔", title: "Food delivery", titleZh: "外卖点餐", description: "Need help with ordering food", descZh: "帮助订餐" },
  { id: "taxi", emoji: "🚕", title: "Taxi", titleZh: "打车叫车", description: "Need help with taxi or ride", descZh: "出行乘车帮助" },
  { id: "direction", emoji: "📍", title: "Directions", titleZh: "问路导航", description: "Need help with maps or routes", descZh: "地图路线帮助" },
  { id: "shopping", emoji: "🛍️", title: "Shopping", titleZh: "购物帮助", description: "Need help with shopping", descZh: "购物协助" },
  { id: "payment", emoji: "💳", title: "Payment", titleZh: "支付帮助", description: "Need help understanding payment", descZh: "支付方式说明" },
  { id: "other", emoji: "•••", title: "Other", titleZh: "其他", description: "Other language assistance", descZh: "其他语言协助" },
];

export const HELP_TYPE_BY_ID = Object.fromEntries(HELP_TYPES.map((v) => [v.id, v])) as Record<HelpType, HelpTypeMeta>;

export const LANG_OPTIONS = [
  { code: "en", label: "English" },
  { code: "zh", label: "中文" },
  { code: "es", label: "Español" },
  { code: "ja", label: "日本語" },
  { code: "ko", label: "한국어" },
];

export const langLabel = (lang: string) => LANG_OPTIONS.find((v) => v.code === lang)?.label ?? "English";

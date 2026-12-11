export const HIGH_END_ACHIEVEMENTS = [
  { name: "絶バハムートを狩りし者", short: "絶バハ", group: "ultimate" },
  { name: "絶アルテマウェポンを破壊せし者", short: "絶テマ", group: "ultimate" },
  { name: "絶アレキサンダーを破壊せし者", short: "絶アレキ", group: "ultimate" },
  { name: "絶竜詩戦争を平定せし者", short: "絶竜詩", group: "ultimate" },
  { name: "絶オメガ検証戦を完遂せし者", short: "絶オメガ", group: "ultimate" },
  { name: "絶もうひとつの未来を見届けし者", short: "絶エデン", group: "ultimate" },
  { name: "絶妖星乱舞を踊破せし者", short: "絶妖星", group: "ultimate" },
  { name: "万魔殿の辺獄を完全制覇せし者：ランク1", short: "【パンデモ】辺獄", group: "savage" },
  { name: "万魔殿の煉獄を完全制覇せし者：ランク1", short: "【パンデモ】煉獄", group: "savage" },
  { name: "万魔殿の天獄を完全制覇せし者：ランク1", short: "【パンデモ】天獄", group: "savage" },
  { name: "アルカディアのライトヘビー級を完全制覇せし者：ランク1", short: "【アルカディア】ライトヘビー", group: "savage" },
  { name: "アルカディアのクルーザー級を完全制覇せし者：ランク1", short: "【アルカディア】クルーザー", group: "savage" },
  { name: "アルカディアのヘビー級を完全制覇せし者：ランク1", short: "【アルカディア】ヘビー", group: "savage" }
] as const;

export type HighEndAchievementName = (typeof HIGH_END_ACHIEVEMENTS)[number]["name"];
export type HighEndAchievementGroup = (typeof HIGH_END_ACHIEVEMENTS)[number]["group"];

export function getHighEndAchievementShortMap(): Map<HighEndAchievementName, string> {
  return new Map(HIGH_END_ACHIEVEMENTS.map((a) => [a.name, a.short]));
}

export function getHighEndAchievementGroupMap(): Map<HighEndAchievementName, HighEndAchievementGroup> {
  return new Map(HIGH_END_ACHIEVEMENTS.map((a) => [a.name, a.group]));
}

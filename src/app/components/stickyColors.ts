export interface StickyColor {
  id: string;
  name: string;
  base: string;
  mid: string;
  edge: string;
  textColor: string;
  subTextColor: string;
  pinFill: string;
  pinHighlight: string;
}

export const STICKY_COLORS: StickyColor[] = [
  { id: "sunny",  name: "Sunny",   base: "#FFFDE7", mid: "#FFF9C4", edge: "#FFF176", textColor: "#4E342E", subTextColor: "#795548", pinFill: "#C62828", pinHighlight: "#EF5350" },
  { id: "blush",  name: "Blush",   base: "#FCE4EC", mid: "#F8BBD9", edge: "#F48FB1", textColor: "#880E4F", subTextColor: "#AD1457", pinFill: "#880E4F", pinHighlight: "#F06292" },
  { id: "sky",    name: "Sky",     base: "#E3F2FD", mid: "#BBDEFB", edge: "#90CAF9", textColor: "#0D47A1", subTextColor: "#1565C0", pinFill: "#0D47A1", pinHighlight: "#42A5F5" },
  { id: "mint",   name: "Mint",    base: "#E8F5E9", mid: "#C8E6C9", edge: "#A5D6A7", textColor: "#1B5E20", subTextColor: "#2E7D32", pinFill: "#1B5E20", pinHighlight: "#66BB6A" },
  { id: "peach",  name: "Peach",   base: "#FFF3E0", mid: "#FFE0B2", edge: "#FFCC80", textColor: "#BF360C", subTextColor: "#E64A19", pinFill: "#BF360C", pinHighlight: "#FF7043" },
  { id: "lilac",  name: "Lilac",   base: "#F3E5F5", mid: "#E1BEE7", edge: "#CE93D8", textColor: "#4A148C", subTextColor: "#6A1B9A", pinFill: "#4A148C", pinHighlight: "#AB47BC" },
  { id: "aqua",   name: "Aqua",    base: "#E0F7FA", mid: "#B2EBF2", edge: "#80DEEA", textColor: "#006064", subTextColor: "#00838F", pinFill: "#006064", pinHighlight: "#26C6DA" },
  { id: "cloud",  name: "Cloud",   base: "#FAFAFA", mid: "#F5F5F5", edge: "#EEEEEE", textColor: "#37474F", subTextColor: "#546E7A", pinFill: "#455A64", pinHighlight: "#90A4AE" },
  { id: "rose",   name: "Rose",    base: "#FFEBEE", mid: "#FFCDD2", edge: "#EF9A9A", textColor: "#B71C1C", subTextColor: "#C62828", pinFill: "#B71C1C", pinHighlight: "#EF5350" },
  { id: "lime",   name: "Lime",    base: "#F9FBE7", mid: "#F0F4C3", edge: "#E6EE9C", textColor: "#33691E", subTextColor: "#558B2F", pinFill: "#33691E", pinHighlight: "#9CCC65" },
];

export function getStickyColor(colorId?: string): StickyColor {
  return STICKY_COLORS.find(c => c.id === colorId) ?? STICKY_COLORS[0];
}

export function getRotationFromId(id: string): number {
  const val = id.slice(-8).split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const normalized = (val % 100) / 100;
  return (normalized * 6) - 3; // -3 to +3 degrees
}

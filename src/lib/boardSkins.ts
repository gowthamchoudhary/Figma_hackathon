const RAW = import.meta.glob<string>(
  "../assets/Boards/*.{jpeg,jpg,JPEG,JPG,png}",
  { eager: true, query: "?url", import: "default" }
);

const FILE_URL: Record<string, string> = {};
for (const [fullPath, url] of Object.entries(RAW)) {
  const filename = fullPath.substring(fullPath.lastIndexOf("/") + 1);
  if (filename && url) FILE_URL[filename] = url;
}

function img(filename: string): string { return FILE_URL[filename] ?? ""; }

export interface BoardSkin {
  id: string; label: string; filename: string; image: string;
  overlay: string; noteStyle: "light" | "dark"; accent: string;
  category: "bright" | "dark" | "patterns" | "textures";
}

const SKIN_DEFS: Omit<BoardSkin, "image">[] = [
  { id: "yellow-books",   label: "Book Club",     filename: "download (2).jpeg",                                                                   overlay: "rgba(255,255,255,0.04)", noteStyle: "dark",  accent: "#D97706", category: "bright"   },
  { id: "yellow-cartoon", label: "Happy Desk",    filename: "Free  Yellow, H5, Cartoon Background Images, Painting Yellow Background H5 Photo Background PNG and Vectors.jpeg", overlay: "rgba(255,255,255,0.04)", noteStyle: "dark",  accent: "#F59E0B", category: "bright"   },
  { id: "school-stories", label: "School Days",   filename: "Фоны для сторис инстаграм - школа 2014.jpeg", overlay: "rgba(255,255,255,0.05)", noteStyle: "dark",  accent: "#F97316", category: "bright"   },
  { id: "social-doodles", label: "Social Buzz",   filename: "download (10).jpeg",                                                                  overlay: "rgba(255,255,255,0.06)", noteStyle: "dark",  accent: "#3B82F6", category: "bright"   },
  { id: "tex-grid",       label: "Retro Grid",    filename: "tex-1.jpeg",                                                                          overlay: "rgba(255,255,255,0.04)", noteStyle: "dark",  accent: "#F97316", category: "bright"   },
  { id: "comic-burst",    label: "Comic Burst",   filename: "download (3).jpeg",                                                                   overlay: "rgba(0,0,0,0.10)",       noteStyle: "light", accent: "#3B82F6", category: "bright"   },
  { id: "dark-denim",     label: "Dark Denim",    filename: "download (4).jpeg",                                                                   overlay: "rgba(0,0,0,0.16)",       noteStyle: "light", accent: "#60A5FA", category: "dark"     },
  { id: "snoopy-green",   label: "Snoopy Forest", filename: "download (5).jpeg",                                                                   overlay: "rgba(0,0,0,0.12)",       noteStyle: "light", accent: "#4ADE80", category: "dark"     },
  { id: "snoopy-denim",   label: "Snoopy Denim",  filename: "download (6).jpeg",                                                                   overlay: "rgba(0,0,0,0.12)",       noteStyle: "light", accent: "#93C5FD", category: "dark"     },
  { id: "blue-bunnies",   label: "Bunny Garden",  filename: "download (8).jpeg",                                                                   overlay: "rgba(0,0,0,0.14)",       noteStyle: "light", accent: "#A5B4FC", category: "dark"     },
  { id: "titan-blue",     label: "Music City",    filename: "download (9).jpeg",                                                                   overlay: "rgba(0,0,0,0.14)",       noteStyle: "light", accent: "#60A5FA", category: "dark"     },
  { id: "cat-pattern",    label: "Cat World",     filename: "collage de gatos.jpeg",                                                               overlay: "rgba(0,0,0,0.14)",       noteStyle: "light", accent: "#CBD5E1", category: "dark"     },
  { id: "chalkboard",     label: "Chalkboard",    filename: "download (11).jpeg",                                                                  overlay: "rgba(0,0,0,0.06)",       noteStyle: "light", accent: "#F9FAFB", category: "dark"     },
  { id: "math-board",     label: "Math Class",    filename: "Math Blackboard Cyan Fresh Background.jpeg",                                          overlay: "rgba(0,0,0,0.06)",       noteStyle: "light", accent: "#6EE7B7", category: "dark"     },
  { id: "dark-grid",      label: "Graph Paper",   filename: "download (14).jpeg",                                                                  overlay: "rgba(0,0,0,0.06)",       noteStyle: "light", accent: "#6EE7B7", category: "dark"     },
  { id: "navy-grid",      label: "Blueprint",     filename: "MuchaTseBle.jpeg",                                                                    overlay: "rgba(0,0,0,0.10)",       noteStyle: "light", accent: "#93C5FD", category: "dark"     },
  { id: "work-desk",      label: "Study Desk",    filename: "download (13).jpeg",                                                                  overlay: "rgba(0,0,0,0.12)",       noteStyle: "light", accent: "#FCD34D", category: "dark"     },
  { id: "snoopy-cottage", label: "Cottagecore",   filename: "download (7).jpeg",                                                                   overlay: "rgba(255,255,255,0.06)", noteStyle: "dark",  accent: "#4ADE80", category: "patterns" },
  { id: "spring-daisy",   label: "Spring Daisy",  filename: "Cute Spring Background for Phone _ Cottagecore___.jpeg",                             overlay: "rgba(0,0,0,0.10)",       noteStyle: "light", accent: "#86EFAC", category: "patterns" },
  { id: "spaceships",     label: "Space Doodles", filename: "Wallpaper with Small Spaceship Patterns in a Doodle Style, Space Themed, Playful Spaces.jpeg", overlay: "rgba(255,255,255,0.06)", noteStyle: "dark",  accent: "#7DD3FC", category: "patterns" },
  { id: "green-gingham",  label: "Green Gingham", filename: "Текстильный фон.jpeg", overlay: "rgba(255,255,255,0.08)", noteStyle: "dark",  accent: "#16A34A", category: "textures" },
  { id: "navy-plaid",     label: "Navy Plaid",    filename: "Classic Plaid & Gingham Fabric Textures – Seamless Set.jpeg",                   overlay: "rgba(0,0,0,0.08)",       noteStyle: "light", accent: "#93C5FD", category: "textures" },
];

export const BOARD_SKINS: BoardSkin[] = SKIN_DEFS.map((def) => ({ ...def, image: img(def.filename) }));
export const SKIN_CATEGORIES = ["bright", "dark", "patterns", "textures"] as const;
export type SkinCategory = typeof SKIN_CATEGORIES[number];
export const SKIN_CATEGORY_LABELS: Record<SkinCategory, string> = { bright: "🌈 Bright", dark: "🌙 Dark", patterns: "🎨 Patterns", textures: "🧵 Textures" };
export function getSkin(id: string): BoardSkin { return BOARD_SKINS.find((s) => s.id === id) ?? BOARD_SKINS[0]; }

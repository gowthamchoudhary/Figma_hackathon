// Use Vite's glob import — safely handles Unicode, spaces, commas in filenames
const RAW = import.meta.glob<string>(
  "../assets/Boards/*.{jpeg,jpg,JPEG,JPG,png}",
  { eager: true, query: "?url", import: "default" }
);

// Build filename→url map by stripping the directory prefix from each key
const FILE_URL: Record<string, string> = {};
for (const [fullPath, url] of Object.entries(RAW)) {
  const filename = fullPath.substring(fullPath.lastIndexOf("/") + 1);
  if (filename && url) FILE_URL[filename] = url;
}

function img(filename: string): string {
  return FILE_URL[filename] ?? "";
}

export interface BoardSkin {
  id: string;
  label: string;
  filename: string;
  /** Resolved URL — populated at module load time */
  image: string;
  /** Width ÷ height ratio of the source image (e.g. 9/16 = 0.5625) */
  aspectRatio: number;
  /** Semi-transparent overlay for text readability */
  overlay: string;
  /** Whether sticky note text should be light or dark on this board */
  noteStyle: "light" | "dark";
  /** Accent colour used in the sidebar dot + board header */
  accent: string;
  category: "bright" | "dark" | "patterns" | "textures";
}

// ─── Raw skin definitions ─────────────────────────────────────────────────────
// aspectRatio = width / height of the source image file
// Most board images are portrait phone wallpapers (9:16 = 0.5625)
// Grid/mat images tend toward 3:4 (0.75)
const SKIN_DEFS: Omit<BoardSkin, "image">[] = [
  // ── Bright ───────────────────────────────────────────────────────────────────
  { id: "yellow-books",    label: "Book Club",      filename: "download (2).jpeg",                                                                                                     aspectRatio: 0.5625, overlay: "rgba(255,255,255,0.04)", noteStyle: "dark",  accent: "#D97706", category: "bright"   },
  { id: "yellow-cartoon",  label: "Happy Desk",     filename: "Free  Yellow, H5, Cartoon Background Images, Painting Yellow Background H5 Photo Background PNG and Vectors.jpeg",   aspectRatio: 0.5625, overlay: "rgba(255,255,255,0.04)", noteStyle: "dark",  accent: "#F59E0B", category: "bright"   },
  { id: "school-stories",  label: "School Days",    filename: "Фоны для сторис инстаграм - школа 2014.jpeg",                                                                          aspectRatio: 0.5625, overlay: "rgba(255,255,255,0.05)", noteStyle: "dark",  accent: "#F97316", category: "bright"   },
  { id: "social-doodles",  label: "Social Buzz",    filename: "download (10).jpeg",                                                                                                    aspectRatio: 0.5625, overlay: "rgba(255,255,255,0.06)", noteStyle: "dark",  accent: "#3B82F6", category: "bright"   },
  { id: "tex-grid",        label: "Retro Grid",     filename: "tex-1.jpeg",                                                                                                            aspectRatio: 0.5625, overlay: "rgba(255,255,255,0.04)", noteStyle: "dark",  accent: "#F97316", category: "bright"   },
  { id: "comic-burst",     label: "Comic Burst",    filename: "download (3).jpeg",                                                                                                     aspectRatio: 0.5625, overlay: "rgba(0,0,0,0.10)",       noteStyle: "light", accent: "#3B82F6", category: "bright"   },
  // ── Dark ─────────────────────────────────────────────────────────────────────
  { id: "dark-denim",      label: "Dark Denim",     filename: "download (4).jpeg",                                                                                                     aspectRatio: 0.5625, overlay: "rgba(0,0,0,0.16)",       noteStyle: "light", accent: "#60A5FA", category: "dark"     },
  { id: "snoopy-green",    label: "Snoopy Forest",  filename: "download (5).jpeg",                                                                                                     aspectRatio: 0.5625, overlay: "rgba(0,0,0,0.12)",       noteStyle: "light", accent: "#4ADE80", category: "dark"     },
  { id: "snoopy-denim",    label: "Snoopy Denim",   filename: "download (6).jpeg",                                                                                                     aspectRatio: 0.5625, overlay: "rgba(0,0,0,0.12)",       noteStyle: "light", accent: "#93C5FD", category: "dark"     },
  { id: "blue-bunnies",    label: "Bunny Garden",   filename: "download (8).jpeg",                                                                                                     aspectRatio: 0.5625, overlay: "rgba(0,0,0,0.14)",       noteStyle: "light", accent: "#A5B4FC", category: "dark"     },
  { id: "titan-blue",      label: "Music City",     filename: "download (9).jpeg",                                                                                                     aspectRatio: 0.5625, overlay: "rgba(0,0,0,0.14)",       noteStyle: "light", accent: "#60A5FA", category: "dark"     },
  { id: "cat-pattern",     label: "Cat World",      filename: "collage de gatos.jpeg",                                                                                                 aspectRatio: 0.5625, overlay: "rgba(0,0,0,0.14)",       noteStyle: "light", accent: "#CBD5E1", category: "dark"     },
  { id: "chalkboard",      label: "Chalkboard",     filename: "download (11).jpeg",                                                                                                    aspectRatio: 0.5625, overlay: "rgba(0,0,0,0.06)",       noteStyle: "light", accent: "#F9FAFB", category: "dark"     },
  { id: "math-board",      label: "Math Class",     filename: "Math Blackboard Cyan Fresh Background.jpeg",                                                                            aspectRatio: 0.6667, overlay: "rgba(0,0,0,0.06)",       noteStyle: "light", accent: "#6EE7B7", category: "dark"     },
  { id: "dark-grid",       label: "Graph Paper",    filename: "download (14).jpeg",                                                                                                    aspectRatio: 0.75,   overlay: "rgba(0,0,0,0.06)",       noteStyle: "light", accent: "#6EE7B7", category: "dark"     },
  { id: "navy-grid",       label: "Blueprint",      filename: "MuchaTseBle.jpeg",                                                                                                      aspectRatio: 0.75,   overlay: "rgba(0,0,0,0.10)",       noteStyle: "light", accent: "#93C5FD", category: "dark"     },
  { id: "teal-grid",       label: "Teal Grid",      filename: "พื้นหลังลายตารางหมากรุกสีน้ำเงิน ภาพวอลล์เปเปอร์สำหรับดาวน์โหลดฟรี - Pngtree-1.jpeg",                             aspectRatio: 0.5625, overlay: "rgba(0,0,0,0.10)",       noteStyle: "light", accent: "#5EEAD4", category: "dark"     },
  { id: "work-desk",       label: "Study Desk",     filename: "download (13).jpeg",                                                                                                    aspectRatio: 0.5625, overlay: "rgba(0,0,0,0.12)",       noteStyle: "light", accent: "#FCD34D", category: "dark"     },
  // ── Patterns ──────────────────────────────────────────────────────────────────
  { id: "snoopy-cottage",  label: "Cottagecore",    filename: "download (7).jpeg",                                                                                                     aspectRatio: 0.5625, overlay: "rgba(255,255,255,0.06)", noteStyle: "dark",  accent: "#4ADE80", category: "patterns" },
  { id: "spring-daisy",    label: "Spring Daisy",   filename: "Cute Spring Background for Phone _ Cottagecore___.jpeg",                                                               aspectRatio: 0.5625, overlay: "rgba(0,0,0,0.10)",       noteStyle: "light", accent: "#86EFAC", category: "patterns" },
  { id: "spaceships",      label: "Space Doodles",  filename: "Wallpaper with Small Spaceship Patterns in a Doodle Style, Space Themed, Playful Spaces.jpeg",                         aspectRatio: 0.5625, overlay: "rgba(255,255,255,0.06)", noteStyle: "dark",  accent: "#7DD3FC", category: "patterns" },
  // ── Textures ──────────────────────────────────────────────────────────────────
  { id: "green-gingham",   label: "Green Gingham",  filename: "Текстильный фон.jpeg",                                                                                                 aspectRatio: 0.5625, overlay: "rgba(255,255,255,0.08)", noteStyle: "dark",  accent: "#16A34A", category: "textures" },
  { id: "navy-plaid",      label: "Navy Plaid",     filename: "Classic Plaid & Gingham Fabric Textures – Seamless Set.jpeg",                                                          aspectRatio: 0.75,   overlay: "rgba(0,0,0,0.08)",       noteStyle: "light", accent: "#93C5FD", category: "textures" },
];

// Resolve image URLs once at module load
export const BOARD_SKINS: BoardSkin[] = SKIN_DEFS.map((def) => ({
  ...def,
  image: img(def.filename),
}));

export const SKIN_CATEGORIES = ["bright", "dark", "patterns", "textures"] as const;
export type SkinCategory = typeof SKIN_CATEGORIES[number];

export const SKIN_CATEGORY_LABELS: Record<SkinCategory, string> = {
  bright:   "🌈 Bright",
  dark:     "🌙 Dark",
  patterns: "🎨 Patterns",
  textures: "🧵 Textures",
};

export function getSkin(id: string): BoardSkin {
  return BOARD_SKINS.find((s) => s.id === id) ?? BOARD_SKINS[0];
}

/**
 * Returns board canvas dimensions sized to the skin's natural image aspect ratio.
 * This ensures the full image is visible with no cropping.
 * @param skin    The selected BoardSkin
 * @param targetWidth  Desired board width in canvas units (default 520)
 */
export function getSkinBoardSize(skin: BoardSkin, targetWidth = 520): { width: number; height: number } {
  const height = Math.round(targetWidth / skin.aspectRatio);
  return { width: targetWidth, height };
}

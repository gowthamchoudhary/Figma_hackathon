# Board Image Resolution Fix — Implementation Plan

## Context

All board background images are portrait-format phone wallpapers (roughly 9:16 aspect ratio). The board container is hardcoded to `DEFAULT_W = 540 × DEFAULT_H = 360` (3:2 landscape). With `backgroundSize: "cover"`, CSS crops the image to fill the landscape box — only the center strip of the image is visible and most of the visual character of the wallpaper is lost.

**User's idea:** Size each board to match the natural aspect ratio of its selected image, then overlay the standard board components (header, sticky notes, footer) on top. The full image is shown as the board background with no cropping.

## Root Cause

- `DEFAULT_W = 540, DEFAULT_H = 360` is hardcoded for all boards regardless of skin
- `backgroundSize: "cover"` crops portrait images heavily to fill the landscape box
- No aspect ratio data is stored per skin, so there's no way to size boards correctly

## Approach

### Step 1 — Add `aspectRatio` to `BoardSkin` (`src/lib/boardSkins.ts`)

Add an `aspectRatio: number` field (width ÷ height) to the `BoardSkin` interface and populate it for every skin in `SKIN_DEFS`. Export a helper:

```ts
export function getSkinBoardSize(skin: BoardSkin, targetWidth = 520): { width: number; height: number } {
  const height = Math.round(targetWidth / skin.aspectRatio);
  return { width: targetWidth, height };
}
```

Approximate aspect ratios based on observed image formats:
- Phone-wallpaper portrait skins (most): `9/16 ≈ 0.5625`
- Squarish/wider skins (grids): `0.75`

### Step 2 — Use skin dimensions when placing boards (`src/app/pages/DashboardPage.tsx`)

Update `getPosFor` to use the skin's natural aspect ratio for new boards:

```ts
function getPosFor(worldId: string, idx: number) {
  const saved = canvasPos.find((p) => p.worldId === worldId);
  if (saved) return { x: saved.x, y: saved.y, width: saved.width ?? DEFAULT_W, height: saved.height ?? DEFAULT_H };
  
  const world = worlds.find((w) => w.id === worldId);
  const skin = getSkin(world?.boardSkin ?? "");
  const { width, height } = getSkinBoardSize(skin, DEFAULT_W);
  const d = defaultPos(idx);
  return { x: d.x, y: d.y, width, height };
}
```

Update `defaultPos` vertical spacing to handle taller portrait boards (increase row gap from 44 to ~1100):

```ts
function defaultPos(idx: number): { x: number; y: number } {
  const cols = 3;
  return { x: 80 + (idx % cols) * (DEFAULT_W + 60), y: 80 + Math.floor(idx / cols) * 1100 };
}
```

### Step 3 — Change `backgroundSize` to fill exactly (`BoardCard` in `DashboardPage.tsx`)

Since the container dimensions now match the image's aspect ratio, change from `"cover"` (crops) to `"100% 100%"` (fills exactly):

```tsx
// Before
backgroundImage: `url(${skin.image})`, backgroundSize: "cover", backgroundPosition: "center"

// After
backgroundImage: `url(${skin.image})`, backgroundSize: "100% 100%"
```

No distortion occurs because the container ratio matches the image ratio.

## Files to Modify

| File | Change |
|------|--------|
| `src/lib/boardSkins.ts` | Add `aspectRatio: number` to `BoardSkin` interface; populate all `SKIN_DEFS`; export `getSkinBoardSize()` |
| `src/app/pages/DashboardPage.tsx` | Update `getPosFor` + `defaultPos`; change `backgroundSize` in `BoardCard` (2 places: main view + abstract view) |

## Aspect Ratio Values for SKIN_DEFS

| aspectRatio | Skins |
|-------------|-------|
| `0.5625` (9:16 portrait phone wallpaper) | yellow-books, yellow-cartoon, school-stories, social-doodles, comic-burst, dark-denim, snoopy-green, snoopy-denim, blue-bunnies, titan-blue, cat-pattern, chalkboard, math-board, work-desk, snoopy-cottage, spring-daisy, spaceships, green-gingham, navy-plaid |
| `0.75` (3:4 wider/grid) | dark-grid, navy-grid, tex-grid, teal-grid |

## Verification

1. Create a new world with any board skin → board appears as portrait card (~520×925px) showing full wallpaper image
2. Zoom in/out — board components (header, sticky notes, footer) correctly overlay on top of image
3. The abstract zoom-out view shows a correct portrait thumbnail
4. Existing worlds with saved canvas positions are unaffected (use stored `width`/`height`)
5. `backgroundSize: "100% 100%"` — no cropping, full image visible end-to-end

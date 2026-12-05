export type SheetState = "peek" | "half" | "full";
export type Snap = { target: SheetState; height: number };

const pullToOpen = 50;
const pullToClose = 90;
const flickPull = 20;

export function snapTarget(
  snaps: Snap[],
  current: SheetState,
  origin: number,
  height: number,
  quick: boolean,
): SheetState {
  const pulled = height - origin;
  const up = pulled > 0;
  const needed = !up ? pullToClose : quick ? flickPull : pullToOpen;
  const ahead = snaps.filter((snap) => (up ? snap.height > origin + 1 : snap.height < origin - 1));
  if (Math.abs(pulled) < needed || ahead.length === 0) return current;
  if (!up) return ahead.at(-1)!.target;
  return ahead.reduce((best, snap) =>
    Math.abs(snap.height - height) < Math.abs(best.height - height) ? snap : best,
  ).target;
}

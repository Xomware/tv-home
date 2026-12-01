export type Dir = "up" | "down" | "left" | "right";
export interface Pos {
  row: number;
  col: number;
}

// rows[r][c] is the horizontal centre of item c in row r. Up and down land on the item in
// the next non-empty row nearest the current item's centre, the way tvOS focus behaves.
export function move(rows: number[][], pos: Pos, dir: Dir): Pos {
  const here = rows[pos.row] ?? [];
  if (dir === "left") return { row: pos.row, col: Math.max(0, pos.col - 1) };
  if (dir === "right") return { row: pos.row, col: Math.min(here.length - 1, pos.col + 1) };

  const step = dir === "up" ? -1 : 1;
  const x = here[pos.col] ?? 0;
  for (let r = pos.row + step; r >= 0 && r < rows.length; r += step) {
    const row = rows[r] ?? [];
    if (!row.length) continue;
    let col = 0;
    row.forEach((cx, i) => {
      if (Math.abs(cx - x) < Math.abs((row[col] ?? 0) - x)) col = i;
    });
    return { row: r, col };
  }
  return pos;
}

function grid(root: HTMLElement): HTMLElement[][] {
  return [...root.querySelectorAll<HTMLElement>("[data-row]")].map((row) => [
    ...row.querySelectorAll<HTMLElement>("[data-focus]"),
  ]);
}

const centre = (el: HTMLElement) => {
  const r = el.getBoundingClientRect();
  return r.left + r.width / 2;
};

export function moveFocus(root: HTMLElement, dir: Dir) {
  const items = grid(root);
  let pos: Pos | undefined;
  items.forEach((row, r) => {
    const c = row.indexOf(document.activeElement as HTMLElement);
    if (c >= 0) pos = { row: r, col: c };
  });
  if (!pos) return focusFirst(root);
  const next = move(
    items.map((row) => row.map(centre)),
    pos,
    dir,
  );
  items[next.row]?.[next.col]?.focus({ preventScroll: true });
}

export function focusFirst(root: HTMLElement) {
  grid(root)
    .find((row) => row.length)?.[0]
    ?.focus({ preventScroll: true });
}

export type Branch = {
  id: string;
  parentId: string | null;
  name: string;
  slug: string;
};
export function descendants(rows: Branch[], id: string) {
  const seen = new Set<string>();
  const queue = [id];
  while (queue.length) {
    const item = queue.pop()!;
    if (seen.has(item)) continue;
    seen.add(item);
    for (const row of rows) if (row.parentId === item) queue.push(row.id);
  }
  return [...seen];
}
export function ancestors(rows: Branch[], id: string) {
  const chain: Branch[] = [];
  const seen = new Set<string>();
  let row = rows.find((x) => x.id === id);
  while (row && !seen.has(row.id)) {
    chain.unshift(row);
    seen.add(row.id);
    row = rows.find((x) => x.id === row?.parentId);
  }
  return chain;
}

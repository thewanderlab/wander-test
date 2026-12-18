export type Invoice = {
  id: number;
  client: string;
  item: string;
  cents: number;
  due: string;
  paid: boolean;
};

export function dateAt(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
export function status(row: Invoice, today = dateAt()) {
  return row.paid ? "paid" : row.due < today ? "overdue" : "pending";
}
export function total(rows: Invoice[]) {
  return rows.reduce((sum, row) => sum + row.cents, 0);
}
export function sample(): Invoice[] {
  const entries: [string, string, number, number, boolean][] = [
    ["Linear Studio", "Brand identity", 4200, 14, false],
    ["Arc Labs", "Dashboard design", 2850, 8, true],
    ["Orbit Works", "Design sprint", 1600, -4, false],
    ["Luma Health", "Product strategy", 3200, 6, false],
    ["Northwind", "Website development", 5400, -7, true],
    ["Forma", "Illustration set", 1350, -10, true],
    ["Arc Labs", "Mobile prototype", 2150, -14, false],
    ["Northwind", "Monthly retainer", 2800, -16, true],
    ["Orbit Works", "UX audit", 1850, -23, true],
    ["Forma", "Art direction", 2400, 20, false],
  ];
  return entries.map(([client, item, amount, days, paid], i) => ({
    id: 1042 - i,
    client,
    item,
    cents: amount * 100,
    due: dateAt(days),
    paid,
  }));
}

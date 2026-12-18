import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Layers,
  Plus,
  ArrowUpRight,
  Clock3,
  CheckCheck,
  AlertCircle,
  Search,
  Download,
  ArrowDownUp,
  Sun,
  Moon,
  X,
  Printer,
  FileText,
  Users,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { type Invoice, sample, dateAt, status, total } from "./invoices";

const key = "folio.invoices.v1";
function load(): Invoice[] {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") ?? sample();
  } catch {
    return sample();
  }
}
const money = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
const colors = ["mint", "blue", "purple", "peach", "rose"];
function Client({ name }: { name: string }) {
  const letters = name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span className="client">
      <span className={"avatar " + colors[name.charCodeAt(0) % 5]}>{letters}</span>
      {name}
    </span>
  );
}

function App() {
  const [rows, setRows] = useState(load);
  const [zh, setZh] = useState(() => localStorage.getItem("folio.lang") === "zh-Hant");
  const [dark, setDark] = useState(() => localStorage.getItem("folio.theme") === "dark");
  const [clients, setClients] = useState(false);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState(false);
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Invoice | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const t = (en: string, tc: string) => (zh ? tc : en);
  const labels = {
    all: t("All", "全部"),
    paid: t("Paid", "已收款"),
    pending: t("Pending", "待收款"),
    overdue: t("Overdue", "已逾期"),
  };
  const invoice = t("Invoices", "發票"),
    customer = t("Clients", "客戶"),
    add = t("New invoice", "新增發票");
  const headings = [
    t("Invoice", "發票"),
    t("Client", "客戶"),
    t("Due date", "到期日"),
    t("Status", "狀態"),
    t("Amount", "金額"),
  ];
  useEffect(() => {
    document.documentElement.lang = zh ? "zh-Hant" : "en";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("folio.lang", document.documentElement.lang);
    localStorage.setItem("folio.theme", document.documentElement.dataset.theme);
    document.title = "Folio · " + (clients ? customer : invoice);
  }, [zh, dark, clients]);
  function update(next: Invoice[]) {
    localStorage.setItem(key, JSON.stringify(next));
    setRows(next);
    dialog.current?.close();
    setPage(0);
  }
  function view(list: boolean, query = "") {
    setClients(list);
    setFilter("all");
    setSearch(query);
    setSort(false);
    setPage(0);
  }
  function open(row: Invoice | null) {
    setSelected(row);
    dialog.current?.showModal();
  }
  const filtered = rows.filter(
    (r) =>
      (filter === "all" || status(r) === filter) &&
      [r.client, r.item, "INV-" + r.id].join(" ").toLowerCase().includes(search.trim().toLowerCase()),
  );
  if (sort) filtered.sort((a, b) => a.due.localeCompare(b.due));
  const groups = [...new Set(filtered.map((r) => r.client))];
  const count = clients ? groups.length : filtered.length;
  const start = page * 6;
  const fmt = (date: string) =>
    new Date(date + "T12:00:00").toLocaleDateString(zh ? "zh-HK" : "en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const value = (name: string) => String(data.get(name)).trim();
    const row = {
      id: Math.max(1000, ...rows.map((r) => r.id)) + 1,
      client: value("client"),
      item: value("item"),
      cents: Math.round(Number(value("amount")) * 100),
      due: value("due"),
      paid: false,
    };
    if (!row.client || !row.item || !row.due || row.cents <= 0) return;
    update([row, ...rows]);
    view(false);
  }
  function download() {
    const csv = [
      headings,
      ...filtered.map((r) => ["INV-" + r.id, r.client, r.due, labels[status(r)], (r.cents / 100).toFixed(2)]),
    ]
      .map((row) => row.map((v) => '"' + v.replace(/^[=+@-]/, "'$&").replaceAll('"', '""') + '"').join(","))
      .join("\r\n");
    const url = URL.createObjectURL(new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "folio-invoices.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <>
      <header>
        <div className="wrap top">
          <div className="logo">
            <Layers />
            Folio
          </div>
          <nav>
            {[invoice, customer].map((label, i) => (
              <button key={i} aria-pressed={!!i === clients} onClick={() => view(!!i)}>
                {i ? <Users /> : <FileText />}
                {label}
              </button>
            ))}
          </nav>
          <div className="tools">
            <button onClick={() => setZh(!zh)}>{zh ? "EN" : "繁中"}</button>
            <button aria-label={t("Toggle theme", "切換主題")} onClick={() => setDark(!dark)}>
              {dark ? <Sun /> : <Moon />}
            </button>
            <span className="profile">JD</span>
          </div>
        </div>
      </header>
      <main className="wrap">
        <div className="title">
          <h1>{clients ? customer : invoice}</h1>
          <div className="actions">
            {!clients && (
              <button title={t("Export CSV", "匯出 CSV")} onClick={download}>
                <Download />
                <span>{t("Export", "匯出")}</span>
              </button>
            )}
            <button className="primary" onClick={() => open(null)}>
              <Plus />
              {add}
            </button>
          </div>
        </div>
        <section className="metrics">
          {(["paid", "pending", "overdue"] as const).map((state, i) => {
            const subset = rows.filter((r) => status(r) === state);
            const Icon = [CheckCheck, Clock3, AlertCircle][i];
            return (
              <button
                key={state}
                className={state}
                onClick={() => {
                  view(false);
                  setFilter(state);
                }}
              >
                <span>
                  <i>
                    <Icon />
                  </i>
                  {labels[state]}
                  <ArrowUpRight />
                </span>
                <strong>{money(total(subset))}</strong>
                <small>
                  {subset.length} {zh ? "張發票" : subset.length === 1 ? "invoice" : "invoices"}
                </small>
                <div className="bar">
                  <div style={{ width: (total(subset) / total(rows)) * 100 + "%" }} />
                </div>
              </button>
            );
          })}
        </section>
        <section className="panel">
          <div className="toolbar">
            {clients ? (
              <b>
                {customer} · {count}
              </b>
            ) : (
              <div className="tabs">
                {Object.entries(labels).map(([name, label]) => (
                  <button
                    key={name}
                    aria-pressed={filter === name}
                    onClick={() => {
                      setPage(0);
                      setFilter(name);
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
            <div className="actions">
              <label className="search">
                <Search />
                <input
                  type="search"
                  placeholder={clients ? t("Search clients", "搜尋客戶") : t("Search invoices", "搜尋發票")}
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(0);
                  }}
                />
              </label>
              {!clients && (
                <button
                  aria-label={t("Sort by due date", "按到期日排序")}
                  title={t("Sort by due date", "按到期日排序")}
                  aria-pressed={sort}
                  onClick={() => {
                    setSort(!sort);
                    setPage(0);
                  }}
                >
                  <ArrowDownUp />
                </button>
              )}
            </div>
          </div>
          {clients ? (
            groups.slice(start, start + 6).map((name) => {
              const list = filtered.filter((r) => r.client === name);
              return (
                <button key={name} className="group" onClick={() => view(false, name)}>
                  <Client name={name} />
                  <small>
                    {list.length} {invoice}
                  </small>
                  <b>{money(total(list))}</b>
                  <ChevronRight />
                </button>
              );
            })
          ) : (
            <>
              <div className="line heading">
                {headings.map((h) => (
                  <span key={h}>{h}</span>
                ))}
              </div>
              {filtered.slice(start, start + 6).map((r) => (
                <button key={r.id} className="line" onClick={() => open(r)}>
                  <span className="number">INV-{r.id}</span>
                  <Client name={r.client} />
                  <span className="date">{fmt(r.due)}</span>
                  <span className={"badge " + status(r)}>{labels[status(r)]}</span>
                  <b>{money(r.cents)}</b>
                  <ChevronRight />
                </button>
              ))}
            </>
          )}
          {!count && (
            <p className="empty">
              {t("No matches. Try a different search or filter.", "未有結果，請更改搜尋或篩選條件。")}
            </p>
          )}
          <footer>
            <small>
              {count ? start + 1 : 0}–{Math.min(start + 6, count)} {t("of", "/")} {count}
            </small>
            <button aria-label={t("Previous", "上一頁")} disabled={!page} onClick={() => setPage(page - 1)}>
              <ChevronLeft />
            </button>
            <button
              aria-label={t("Next", "下一頁")}
              disabled={start + 6 >= count}
              onClick={() => setPage(page + 1)}
            >
              <ChevronRight />
            </button>
          </footer>
        </section>
      </main>
      <dialog ref={dialog} onClose={() => setSelected(null)}>
        <div className="title">
          <h2>{selected ? "INV-" + selected.id : add}</h2>
          <button aria-label={t("Close", "關閉")} onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        {selected ? (
          <article>
            <Client name={selected.client} />
            <p>{selected.item}</p>
            <p>
              {headings[2]} · {fmt(selected.due)}
            </p>
            <span className={"badge " + status(selected)}>{labels[status(selected)]}</span>
            <h2>{money(selected.cents)}</h2>
            <div className="actions">
              <button onClick={() => window.print()}>
                <Printer />
                {t("Print", "列印")}
              </button>
              <button
                className="primary"
                onClick={() => update(rows.map((r) => (r.id === selected.id ? { ...r, paid: !r.paid } : r)))}
              >
                {selected.paid ? t("Mark unpaid", "標記未付款") : t("Mark paid", "標記已收款")}
              </button>
            </div>
          </article>
        ) : (
          <form onSubmit={save}>
            <label>
              {headings[1]}
              <input required pattern=".*\S.*" name="client" maxLength={60} list="names" />
            </label>
            <datalist id="names">
              {[...new Set(rows.map((r) => r.client))].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </datalist>
            <label>
              {t("Service", "服務項目")}
              <input required pattern=".*\S.*" name="item" maxLength={120} />
            </label>
            <label>
              {headings[4]} (USD)
              <input required type="number" step="0.01" min="0.01" max="9999999" name="amount" />
            </label>
            <label>
              {headings[2]}
              <input required name="due" type="date" defaultValue={dateAt(14)} />
            </label>
            <button className="primary">{t("Create invoice", "建立發票")}</button>
          </form>
        )}
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);

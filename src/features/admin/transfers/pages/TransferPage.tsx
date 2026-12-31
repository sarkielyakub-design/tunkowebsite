"use client";

import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import adminApi from "@/lib/admin-api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Operation = {
  id: number; kind: "wallet" | "office" | "external"; reference: string;
  sender: string | null; recipient: string | null; sender_country: string | null;
  recipient_country: string | null; sender_currency: string | null; recipient_currency: string | null;
  amount: string | null; fee: string | null; total: string | null; recipient_amount: string | null;
  exchange_rate: string | null; provider: string | null; status: string;
  collection_status: string | null; created_at: string;
};
type Filters = Record<string, string>;
type Result = {
  data: Operation[];
  pagination: { current_page: number; last_page: number; total: number };
  status_counts: { status: string; count: number }[];
  volumes_by_currency: { sender_currency: string | null; amount: string | null; fee: string | null; total: string | null }[];
};

function money(value: string | null, currency: string | null) {
  if (value == null) return "Unavailable";
  const [whole, fraction] = String(value).split(".");
  return (currency || "Currency unavailable") + " " + whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",") +
    (fraction === undefined ? "" : "." + fraction);
}

export default function TransferPage() {
  const [draft, setDraft] = useState<Filters>({});
  const [filters, setFilters] = useState<Filters>({});
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Operation | null>(null);
  const [exportError, setExportError] = useState(false);
  const query = useQuery({
    queryKey: ["admin", "transfer-management", filters, page],
    queryFn: async () => (await adminApi.get<Result>("/admin/transfer-management", {
      params: { ...filters, page, per_page: 20 },
    })).data,
  });
  const result = query.data;
  function apply(event: FormEvent) {
    event.preventDefault();
    setFilters(Object.fromEntries(Object.entries(draft).filter(([, value]) => value !== "")));
    setPage(1);
  }
  async function exportCsv() {
    setExportError(false);
    try {
      const response = await adminApi.get<Blob>("/admin/transfer-management/export", { params: filters, responseType: "blob" });
      const url = URL.createObjectURL(response.data);
      const a = document.createElement("a");
      a.href = url; a.download = "transfers.csv"; a.click();
      URL.revokeObjectURL(url);
    } catch { setExportError(true); }
  }
  const input = (key: string, label: string, type = "text") => (
    <label className="grid gap-1 text-sm" key={key}>{label}
      <input className="rounded border bg-background p-2" type={type} value={draft[key] || ""}
        onChange={e => setDraft({ ...draft, [key]: e.target.value })} />
    </label>
  );
  return <div className="space-y-6">
    <Card><CardHeader><CardTitle>Transfer Management</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={apply} className="grid gap-3 md:grid-cols-3">
          <label className="grid gap-1 text-sm">Transfer type
            <select className="rounded border bg-background p-2" value={draft.kind || ""}
              onChange={e => setDraft({ ...draft, kind: e.target.value })}>
              <option value="">All transfers</option><option value="wallet">Wallet to wallet</option>
              <option value="office">Office</option><option value="external">External</option>
            </select>
          </label>
          {input("search", "Search")}{input("status", "Status")}
          {input("sender_currency", "Sender currency")}{input("recipient_currency", "Recipient currency")}
          {input("sender", "Sender")}{input("recipient", "Recipient")}{input("reference", "Reference")}
          {input("from_date", "From", "date")}{input("to_date", "To", "date")}
          <div className="flex flex-wrap items-end gap-2">
            <Button type="submit">Apply</Button>
            <Button type="button" variant="outline" onClick={() => { setDraft({}); setFilters({}); setPage(1); }}>Reset</Button>
          </div>
        </form>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => query.refetch()}>Refresh</Button>
          <Button variant="outline" onClick={exportCsv}>Export CSV</Button>
        </div>
        {exportError && <p role="alert">Export failed. Please retry.</p>}
        {query.isLoading ? <p>Loading transfers…</p> : query.isError ?
          <p role="alert">Unable to load transfers. <button className="underline" onClick={() => query.refetch()}>Retry</button></p> : result && <>
          <div className="space-y-2">
            <p>Total transfers {result.pagination.total}</p>
            <p>{result.status_counts.map(s => s.status + " " + s.count).join(" · ")}</p>
            {result.volumes_by_currency.map(v => <p key={v.sender_currency || "unknown"}>
              Volume {money(v.amount, v.sender_currency)} · Fees {money(v.fee, v.sender_currency)}
            </p>)}
          </div>
          <div className="overflow-x-auto"><table className="w-full text-left text-sm">
            <thead><tr>{["Reference", "Type", "Sender", "Recipient", "Sending", "Fee", "Receiving", "Office / provider", "Status", "Date", "Actions"].map(h => <th className="p-2" key={h}>{h}</th>)}</tr></thead>
            <tbody>{result.data.map(row => <tr className="border-t" key={row.kind + row.id}>
              <td className="p-2">{row.reference}</td><td>{row.kind}</td><td>{row.sender || "Unavailable"}</td>
              <td>{row.recipient || "Unavailable"}</td><td>{money(row.amount, row.sender_currency)}</td>
              <td>{money(row.fee, row.sender_currency)}</td><td>{money(row.recipient_amount, row.recipient_currency)}</td>
              <td>{row.provider || "—"}</td><td>{row.status}</td><td>{row.created_at}</td>
              <td><Button variant="outline" onClick={() => setSelected(row)}>Details / receipt</Button></td>
            </tr>)}</tbody>
          </table></div>
          {result.data.length === 0 && <p>No transfers match these filters.</p>}
          <div className="flex items-center gap-3">
            <Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
            <span>Page {page} of {result.pagination.last_page}</span>
            <Button variant="outline" disabled={page >= result.pagination.last_page} onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        </>}
      </CardContent>
    </Card>
    {selected && <div role="dialog" aria-modal="true" aria-label="Transfer receipt" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-auto rounded bg-background p-6 shadow">
        <section className="tunko-print-receipt space-y-2">
          <h2 className="text-xl font-bold">Tunko transfer receipt</h2>
          {[
            ["Reference", selected.reference], ["Type", selected.kind], ["Sender", selected.sender],
            ["Recipient", selected.recipient], ["Sender country", selected.sender_country],
            ["Recipient country", selected.recipient_country], ["Amount", money(selected.amount, selected.sender_currency)],
            ["Fee", money(selected.fee, selected.sender_currency)], ["Total debited", money(selected.total, selected.sender_currency)],
            ["Received amount", money(selected.recipient_amount, selected.recipient_currency)],
            ["Exchange rate", selected.exchange_rate], ["Office / provider", selected.provider],
            ["Status", selected.status], ["Collection status", selected.collection_status], ["Date", selected.created_at],
          ].map(([label, value]) => <p key={label}><strong>{label} </strong>{value || "Unavailable"}</p>)}
        </section>
        <div className="mt-4 flex gap-2"><Button onClick={() => window.print()}>Print / save PDF</Button>
          <Button variant="outline" onClick={() => setSelected(null)}>Close</Button></div>
      </div>
      <style>{`@media print {
        body * { visibility: hidden; }
        .tunko-print-receipt, .tunko-print-receipt * { visibility: visible; }
        .tunko-print-receipt { position: absolute; left: 0; top: 0; width: 100%; color: black; background: white; }
      }`}</style>
    </div>}
  </div>;
}

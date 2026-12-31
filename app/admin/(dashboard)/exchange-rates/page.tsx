"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import adminApi from "@/lib/admin-api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Country = { id: number; name: string; currency: string };
type Rate = {
  id: number; from_country_id: number; to_country_id: number; from_currency: string;
  to_currency: string; buy_rate: string; sell_rate: string; fee: string;
  minimum_amount: string; maximum_amount: string; is_active: boolean;
};
type Form = Omit<Rate, "id">;
const empty: Form = {
  from_country_id: 0, to_country_id: 0, from_currency: "", to_currency: "",
  buy_rate: "", sell_rate: "", fee: "", minimum_amount: "", maximum_amount: "", is_active: false,
};
const fields = [
  ["buy_rate", "Buy rate"], ["sell_rate", "Sell rate (destination units per source unit)"],
  ["fee", "Fee"], ["minimum_amount", "Minimum source amount"], ["maximum_amount", "Maximum source amount"],
] as const;

export default function ExchangeRatesPage() {
  const client = useQueryClient();
  const [form, setForm] = useState<Form>(empty);
  const [editing, setEditing] = useState<number | null>(null);
  const [history, setHistory] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState("");
  const countries = useQuery({ queryKey: ["rate-countries"], queryFn: async () =>
    (await adminApi.get<{ data: Country[] }>("/admin/exchange-rates/options")).data.data });
  const rates = useQuery({ queryKey: ["admin-rates", page], queryFn: async () =>
    (await adminApi.get<{ data: Rate[]; last_page: number }>("/admin/exchange-rates", { params: { page } })).data });
  const audit = useQuery({ queryKey: ["rate-history", history], enabled: history !== null, queryFn: async () =>
    (await adminApi.get<{ data: { action: string; created_at: string; new_values: unknown }[] }>(
      "/admin/exchange-rates/" + history + "/history")).data.data });
  const save = useMutation({
    mutationFn: async () => editing
      ? adminApi.put("/admin/exchange-rates/" + editing, form)
      : adminApi.post("/admin/exchange-rates", form),
    onSuccess: () => {
      setForm(empty); setEditing(null); setMessage("Rate saved.");
      client.invalidateQueries({ queryKey: ["admin-rates"] });
      client.invalidateQueries({ queryKey: ["rate-history"] });
    },
    onError: () => setMessage("Could not save the rate. Check the country pair and values."),
  });
  function choose(side: "from" | "to", id: number) {
    const currency = countries.data?.find(c => c.id === id)?.currency || "";
    setForm({ ...form, [side + "_country_id"]: id, [side + "_currency"]: currency });
  }
  function submit(e: FormEvent) { e.preventDefault(); setMessage(""); save.mutate(); }
  function edit(rate: Rate) {
    setEditing(rate.id); setForm(rate); setMessage("");
  }
  return <div className="space-y-6">
    <Card><CardHeader><CardTitle>Exchange rates</CardTitle></CardHeader><CardContent className="space-y-4">
      {countries.isError && <p role="alert">Countries could not be loaded. <button onClick={() => countries.refetch()}>Retry</button></p>}
      {countries.data?.length === 0 && <p>No active countries are configured. Configure approved countries first.</p>}
      <form onSubmit={submit} className="grid gap-3 md:grid-cols-2">
        {(["from", "to"] as const).map(side => <label key={side} className="grid gap-1">
          {side === "from" ? "Source country and currency" : "Destination country and currency"}
          <select required className="rounded border bg-background p-2" value={side === "from" ? form.from_country_id : form.to_country_id}
            onChange={e => choose(side, Number(e.target.value))}>
            <option value={0}>Select country</option>
            {countries.data?.map(c => <option key={c.id} value={c.id}>{c.name} · {c.currency}</option>)}
          </select>
        </label>)}
        {fields.map(([key, label]) => <label key={key} className="grid gap-1">{label}
          <input required inputMode="decimal" className="rounded border bg-background p-2" value={form[key]}
            onChange={e => setForm({ ...form, [key]: e.target.value })} />
        </label>)}
        <label className="flex items-center gap-2"><input type="checkbox" checked={form.is_active}
          onChange={e => setForm({ ...form, is_active: e.target.checked })} /> Activate immediately</label>
        <div className="flex gap-2"><Button disabled={save.isPending || !form.from_country_id || !form.to_country_id}>
          {editing ? "Save changes" : "Create rate"}</Button>
          {editing && <Button type="button" variant="outline" onClick={() => { setEditing(null); setForm(empty); }}>Cancel</Button>}
        </div>
      </form>
      {message && <p role="status">{message}</p>}
      {rates.isLoading ? <p>Loading rates…</p> : rates.isError ?
        <p role="alert">Rates unavailable. <button onClick={() => rates.refetch()}>Retry</button></p> :
        <div className="space-y-3">
          {rates.data?.data.length === 0 && <p>No recorded rates.</p>}
          {rates.data?.data.map(rate => <div key={rate.id} className="flex flex-wrap items-center gap-3 border-t p-2">
            <span>{rate.from_currency} → {rate.to_currency} · {rate.sell_rate} · {rate.is_active ? "Active" : "Inactive"}</span>
            <Button variant="outline" onClick={() => edit(rate)}>Edit</Button>
            <Button variant="outline" onClick={() => setHistory(rate.id)}>History</Button>
          </div>)}
          <div className="flex gap-2"><Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
            <Button variant="outline" disabled={page >= (rates.data?.last_page || 1)} onClick={() => setPage(page + 1)}>Next</Button></div>
        </div>}
      {history !== null && <div className="border-t pt-3"><h3>Rate history</h3>
        {audit.isError ? <p>History unavailable.</p> : audit.isLoading ? <p>Loading…</p> :
          audit.data?.map((entry, i) => {
            const values = entry.new_values as Partial<Rate> & { effective_at?: string };
            return <p key={i}>{entry.action} · {values.effective_at || entry.created_at} · {values.from_currency} → {values.to_currency} · {values.sell_rate} · {values.is_active ? "Active" : "Inactive"}</p>;
          })}
        <Button variant="outline" onClick={() => setHistory(null)}>Close</Button>
      </div>}
    </CardContent></Card>
  </div>;
}

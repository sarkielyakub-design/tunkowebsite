"use client";

import { useEffect, useState } from "react";
import adminApi from "@/lib/admin-api";

type Receipt = {
  reference: string;
  type: string;
  status: string;
  currency?: string | null;
  amount?: string | number | null;
  fee?: string | number | null;
  total?: string | number | null;
  created_at?: string | null;
  direction?: string | null;
  recipient?: { name?: string | null } | null;
  destination_office?: { name?: string | null; city?: string | null; country?: string | null } | null;
};

export default function AdminReceipt({ transactionId, onClose }: {
  transactionId: number;
  onClose: () => void;
}) {
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    adminApi.get(`/admin/transactions/${transactionId}/receipt`)
      .then(({ data }) => {
        if (!active) return;
        if (data?.success !== true || !data?.data?.reference) {
          setError(true);
          return;
        }
        setReceipt(data.data as Receipt);
      })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [transactionId]);

  const money = (value: Receipt["amount"]) => {
    if (value == null || value === "" || !receipt?.currency) return "Unavailable";
    const amount = Number(value);
    if (!Number.isFinite(amount)) return "Unavailable";
    try {
      return new Intl.NumberFormat(undefined, { style: "currency", currency: receipt.currency }).format(amount);
    } catch {
      return "Unavailable";
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Transaction receipt"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4">
      <style jsx global>{`
        @media print {
          body * { visibility: hidden; }
          #tunko-admin-receipt, #tunko-admin-receipt * { visibility: visible; }
          #tunko-admin-receipt { position: absolute; top: 0; left: 0; width: 100%; background: white; color: black; }
          #tunko-admin-receipt .receipt-actions { display: none; }
        }
      `}</style>
      <section id="tunko-admin-receipt" className="max-h-[90vh] w-full max-w-lg overflow-auto rounded-xl bg-background p-6 shadow-xl">
        <h2 className="text-xl font-semibold">Tunko Money Transfer</h2>
        <p className="text-muted-foreground">Transaction receipt</p>
        {error ? <p className="my-5">Receipt unavailable.</p> : !receipt ? <p className="my-5">Loading receipt…</p> : (
          <dl className="my-5 space-y-3">
            {[
              ["Reference", receipt.reference],
              ["Type", receipt.type],
              ["Status", receipt.status],
              ["Direction", receipt.direction],
              ["Amount", money(receipt.amount)],
              ["Fee", money(receipt.fee)],
              ["Total", money(receipt.total)],
              ["Date", receipt.created_at],
              ["Recipient", receipt.recipient?.name],
              ["Office", receipt.destination_office?.name],
              ["City", receipt.destination_office?.city],
              ["Country", receipt.destination_office?.country],
            ].filter(([, value]) => value != null && value !== "").map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 border-b pb-2">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="break-all text-right font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="receipt-actions flex justify-end gap-3">
          {receipt && <button type="button" className="rounded border px-4 py-2" onClick={() => window.print()}>Print</button>}
          <button type="button" className="rounded border px-4 py-2" onClick={onClose}>Close</button>
        </div>
      </section>
    </div>
  );
}

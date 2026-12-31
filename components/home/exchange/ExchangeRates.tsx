"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";

type Rate = { from_currency: string; to_currency: string; sell_rate: string; updated_at: string };

export default function ExchangeRates() {
  const [rates, setRates] = useState<Rate[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    api.get<{ data: Rate[] }>("/public/rates")
      .then(response => { if (active) setRates(response.data.data); })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, []);

  return (
    <section className="bg-gray-50 py-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-14 text-center">
          <h2 className="text-4xl font-bold text-gray-900">Exchange Rates</h2>
          <p className="mt-3 text-gray-600">Approved rates for supported currency pairs.</p>
        </div>
        {error ? <p role="alert">Exchange rates are currently unavailable.</p> :
          rates === null ? <p>Loading rates…</p> :
          rates.length === 0 ? <p>No approved exchange rates are currently available.</p> :
          <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
            {rates.map((rate, index) => <div key={rate.from_currency + rate.to_currency + index}
              className="rounded-3xl border border-gray-200 bg-white p-7 shadow-sm">
              <h3 className="text-xl font-bold">{rate.from_currency} → {rate.to_currency}</h3>
              <p className="mt-3 text-2xl font-bold text-blue-600">1 {rate.from_currency} = {rate.sell_rate} {rate.to_currency}</p>
            </div>)}
          </div>}
      </div>
    </section>
  );
}

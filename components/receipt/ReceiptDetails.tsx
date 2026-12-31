import { Receipt } from "@/types/receipt";

function Row({ label, value }: { label: string; value?: string | number | null }) {
  if (value == null || value === "") return null;
  return (
    <div className="flex items-start justify-between border-b border-gray-100 py-3">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="max-w-[55%] break-words text-right text-sm font-semibold text-gray-900">{value}</p>
    </div>
  );
}

export default function ReceiptDetails({ receipt }: { receipt: Receipt }) {
  const money = (value: string | number | null) =>
    value == null || !receipt.currency ? null : `${value} ${receipt.currency}`;

  return (
    <div className="px-6 pb-6">
      <div className="mb-6 rounded-2xl border border-gray-200 bg-[#F8FAFC] p-5">
        <Row label="Transaction Amount" value={money(receipt.amount)} />
        <Row label="Transfer Fee" value={money(receipt.fee)} />
        <Row label="Total Amount" value={money(receipt.total)} />
      </div>
      {receipt.sender && (
        <>
          <h3 className="mb-2 font-bold text-[#0047AB]">Sender Information</h3>
          <div className="rounded-xl border border-gray-200 bg-white px-4">
            <Row label="Name" value={receipt.sender.name} />
            <Row label="Phone Number" value={receipt.sender.phone} />
          </div>
        </>
      )}
      {receipt.recipient && (
        <>
          <h3 className="mb-2 mt-6 font-bold text-[#0047AB]">Receiver Information</h3>
          <div className="rounded-xl border border-gray-200 bg-white px-4">
            <Row label="Name" value={receipt.recipient.name} />
            <Row label="Phone Number" value={receipt.recipient.phone} />
          </div>
        </>
      )}
      <h3 className="mb-2 mt-6 font-bold text-[#0047AB]">Transaction Details</h3>
      <div className="rounded-xl border border-gray-200 bg-white px-4">
        <Row label="Destination Country" value={receipt.destination_office?.country} />
        <Row label="Destination City" value={receipt.destination_office?.city} />
        <Row label="Payment Method" value={receipt.payment_method} />
        <Row label="Reference" value={receipt.reference} />
        <Row label="Transaction Date" value={receipt.created_at} />
      </div>
    </div>
  );
}

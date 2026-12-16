import ReceiptCard from "./ReceiptCard";

export default async function Page({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;
  return <ReceiptCard reference={reference} />;
}

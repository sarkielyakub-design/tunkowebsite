import WalletDetailsPage from "@/src/features/admin/wallets/pages/WalletDetailsPage";

export default async function Page({
  params,
}: {
  params: Promise<{ walletid: string }>;
}) {
  const { walletid } = await params;
  return <WalletDetailsPage walletId={walletid} />;
}

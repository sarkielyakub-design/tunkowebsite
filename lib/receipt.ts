import api from "./axios";
import { Receipt } from "@/types/receipt";

// The API enforces transaction ownership. Its token is attached by the
// authenticated client and is never included in a receipt URL.
export async function getReceipt(reference: string): Promise<Receipt> {
  const { data } = await api.get(`/transactions/receipt/${encodeURIComponent(reference)}`);
  return data.data;
}

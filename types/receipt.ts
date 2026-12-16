export interface ReceiptParty {
  name: string | null;
  phone: string | null;
  email?: string | null;
  wallet_number?: string | null;
}

export interface Receipt {
  transaction_id: number;
  reference: string;
  amount: number | string | null;
  fee: number | string | null;
  total: number | string | null;
  currency: string | null;
  sender: ReceiptParty | null;
  recipient: ReceiptParty | null;
  destination_office: { name?: string | null; country?: string | null; city?: string | null } | null;
  payment_method: string | null;
  status: string;
  created_at: string | null;
}

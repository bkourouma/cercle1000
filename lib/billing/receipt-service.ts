import { getEnv } from "@/lib/env";

export async function buildReceipt(providerReference: string) {
  return {
    providerReference,
    receiptUrl: `${getEnv().OBJECT_STORAGE_BASE_URL}/${providerReference}-receipt.pdf`
  };
}

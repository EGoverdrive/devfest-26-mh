export interface ReceiptItem {
  id: string;
  name: string;
  qty: number;
  unit_price: number;
  total_price: number;
  assignedTo: string[];
}

export interface ReceiptData {
  merchant: string;
  date: string;
  items: ReceiptItem[];
  subtotal: number;
  tax: number;
  service_charge: number;
  discount: number;
  total: number;
}

export interface ParsedReceiptResponse {
  merchant: string;
  date: string;
  items: Array<{
    name: string;
    qty: number;
    unit_price: number;
    total_price: number;
  }>;
  subtotal: number;
  tax: number;
  service_charge: number;
  discount: number;
  total: number;
}

export interface PersonItemShare {
  itemId: string;
  name: string;
  qty: number;
  fullPrice: number;
  sharedCount: number;
  shareAmount: number;
}

export interface PersonBreakdown {
  name: string;
  isPayer: boolean;
  items: PersonItemShare[];
  itemsSubtotal: number;
  taxShare: number;
  serviceShare: number;
  discountShare: number;
  exactTotal: number;
  roundedTotal: number;
  roundingAdjustment: number;
  finalAmount: number;
}

export type AppStep = "home" | "loading" | "error" | "review" | "people" | "assign" | "result";

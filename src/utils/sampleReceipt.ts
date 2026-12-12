import type { ParsedReceiptResponse } from "../types/receipt";

export const SAMPLE_RECEIPT: ParsedReceiptResponse = {
  merchant: "Warung Tekko Senopati",
  date: "11 Des 2026",
  items: [
    {
      name: "Iga Penyet Sambal Terasi",
      qty: 1,
      unit_price: 68000,
      total_price: 68000,
    },
    {
      name: "Ayam Goreng Kremes",
      qty: 2,
      unit_price: 42000,
      total_price: 84000,
    },
    {
      name: "Tahu Tempe Mendoan (Sharing)",
      qty: 1,
      unit_price: 28000,
      total_price: 28000,
    },
    {
      name: "Sayur Asem Jakarta",
      qty: 1,
      unit_price: 22000,
      total_price: 22000,
    },
    {
      name: "Nasi Putih",
      qty: 3,
      unit_price: 10000,
      total_price: 30000,
    },
    {
      name: "Es Teh Tawar Jumbo",
      qty: 3,
      unit_price: 12000,
      total_price: 36000,
    },
  ],
  subtotal: 268000,
  tax: 28140,
  service_charge: 13400,
  discount: 15000,
  total: 294540,
};

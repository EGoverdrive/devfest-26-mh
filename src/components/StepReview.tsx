import { AlertTriangle, ArrowLeft, ArrowRight, Plus, Trash2, Check } from "lucide-react";
import type { ReceiptData, ReceiptItem } from "../types/receipt";
import { formatPlainNumber, formatRupiah, parseIntegerInput } from "../utils/formatters";

interface StepReviewProps {
  receipt: ReceiptData;
  previewUrl: string | null;
  onChangeReceipt: (updated: ReceiptData) => void;
  onBack: () => void;
  onNext: () => void;
}

export function StepReview({
  receipt,
  previewUrl,
  onChangeReceipt,
  onBack,
  onNext,
}: StepReviewProps) {
  const itemsSubtotal = receipt.items.reduce((sum, item) => sum + item.total_price, 0);
  const calculatedTotal =
    itemsSubtotal + receipt.tax + receipt.service_charge - receipt.discount;
  const difference = calculatedTotal - receipt.total;
  const hasMismatch = difference !== 0;

  const updateItem = (id: string, patch: Partial<ReceiptItem>) => {
    const nextItems = receipt.items.map((item) => {
      if (item.id !== id) return item;
      const merged = { ...item, ...patch };
      const safeQty = Math.max(1, merged.qty);
      const safeTotal = Math.max(0, merged.total_price);
      return {
        ...merged,
        qty: safeQty,
        total_price: safeTotal,
        unit_price: Math.round(safeTotal / safeQty),
      };
    });
    const nextSubtotal = nextItems.reduce((sum, it) => sum + it.total_price, 0);
    onChangeReceipt({
      ...receipt,
      items: nextItems,
      subtotal: nextSubtotal,
    });
  };

  const deleteItem = (id: string) => {
    const nextItems = receipt.items.filter((item) => item.id !== id);
    const nextSubtotal = nextItems.reduce((sum, it) => sum + it.total_price, 0);
    onChangeReceipt({
      ...receipt,
      items: nextItems,
      subtotal: nextSubtotal,
    });
  };

  const addItem = () => {
    const newItem: ReceiptItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: "",
      qty: 1,
      unit_price: 0,
      total_price: 0,
      assignedTo: [],
    };
    onChangeReceipt({
      ...receipt,
      items: [...receipt.items, newItem],
    });
  };

  const syncReceiptTotal = () => {
    onChangeReceipt({
      ...receipt,
      subtotal: itemsSubtotal,
      total: Math.max(0, calculatedTotal),
    });
  };

  const canProceed =
    receipt.items.length > 0 &&
    receipt.items.every((item) => item.name.trim().length > 0 && item.total_price >= 0);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-28 sm:pb-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#111C18]">Cek &amp; Edit Detail Struk</h1>
          <p className="text-sm text-[#52605A] mt-0.5">
            Pastikan nama menu, jumlah, dan harganya sudah sesuai dengan struk asli.
          </p>
        </div>
        {previewUrl && (
          <a
            href={previewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-emerald-700 hover:underline min-h-[44px] inline-flex items-center"
          >
            Lihat foto struk asli
          </a>
        )}
      </div>

      {/* Warning banner when items + tax + service - discount != total */}
      {hasMismatch && (
        <div
          role="alert"
          className="mb-6 rounded-2xl bg-amber-50 border border-amber-300/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1 text-sm">
              <p className="font-bold text-amber-950">
                Total belum cocok (selisih {formatRupiah(Math.abs(difference))})
              </p>
              <p className="text-amber-900 text-xs leading-relaxed">
                Jumlah item + pajak + service - diskon adalah{" "}
                <span className="font-mono font-semibold tabular-nums">
                  {formatRupiah(calculatedTotal)}
                </span>
                , sedangkan total di struk tercatat{" "}
                <span className="font-mono font-semibold tabular-nums">
                  {formatRupiah(receipt.total)}
                </span>
                .
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={syncReceiptTotal}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-900 hover:bg-amber-950 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition-colors whitespace-nowrap"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Samakan Total ({formatRupiah(Math.max(0, calculatedTotal))})</span>
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Editable Items Table */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
          <div className="px-4 sm:px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#111C18]">
              Daftar Item ({receipt.items.length})
            </h2>
            <button
              type="button"
              onClick={addItem}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Item</span>
            </button>
          </div>

          {/* Desktop Table Header */}
          <div className="hidden sm:grid sm:grid-cols-12 gap-3 px-5 py-2.5 bg-slate-50/80 border-b border-slate-100 text-xs font-semibold text-[#52605A]">
            <div className="col-span-6">Nama Item</div>
            <div className="col-span-2 text-center">Qty</div>
            <div className="col-span-3 text-right">Harga Total</div>
            <div className="col-span-1 text-right">Hapus</div>
          </div>

          {receipt.items.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <p className="text-sm text-[#52605A]">Belum ada item pada daftar.</p>
              <button
                type="button"
                onClick={addItem}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Item Pertama</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {receipt.items.map((item) => (
                <div
                  key={item.id}
                  className="p-4 sm:px-5 sm:py-3 grid grid-cols-12 gap-2.5 sm:gap-3 items-center"
                >
                  {/* Item Name */}
                  <div className="col-span-10 sm:col-span-6">
                    <label className="sr-only" htmlFor={`name-${item.id}`}>
                      Nama item
                    </label>
                    <input
                      id={`name-${item.id}`}
                      type="text"
                      value={item.name}
                      placeholder="Nama menu / minuman"
                      onChange={(e) => updateItem(item.id, { name: e.target.value })}
                      className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-slate-50/70 border border-slate-200 focus:border-emerald-600 focus:bg-white focus:outline-none text-sm font-medium text-[#111C18]"
                    />
                  </div>

                  {/* Mobile Delete Button (Top Right) */}
                  <div className="col-span-2 sm:hidden flex justify-end">
                    <button
                      type="button"
                      onClick={() => deleteItem(item.id)}
                      aria-label={`Hapus ${item.name || "item"}`}
                      className="min-h-[44px] min-w-[44px] rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Qty */}
                  <div className="col-span-4 sm:col-span-2">
                    <label className="sm:hidden block text-[11px] font-medium text-[#52605A] mb-1">
                      Qty
                    </label>
                    <input
                      type="number"
                      min={1}
                      inputMode="numeric"
                      value={item.qty}
                      aria-label="Jumlah"
                      onChange={(e) =>
                        updateItem(item.id, {
                          qty: Math.max(1, parseInt(e.target.value, 10) || 1),
                        })
                      }
                      className="w-full min-h-[44px] px-2.5 py-2 rounded-xl bg-slate-50/70 border border-slate-200 focus:border-emerald-600 focus:bg-white focus:outline-none text-sm font-mono tabular-nums text-center text-[#111C18]"
                    />
                  </div>

                  {/* Total Price */}
                  <div className="col-span-8 sm:col-span-3">
                    <label className="sm:hidden block text-[11px] font-medium text-[#52605A] mb-1">
                      Harga Total (Rp)
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-3 text-xs font-mono text-[#52605A] pointer-events-none">
                        Rp
                      </span>
                      <input
                        type="text"
                        inputMode="numeric"
                        aria-label="Harga total item"
                        value={item.total_price === 0 ? "" : formatPlainNumber(item.total_price)}
                        placeholder="0"
                        onChange={(e) =>
                          updateItem(item.id, {
                            total_price: parseIntegerInput(e.target.value),
                          })
                        }
                        className="w-full min-h-[44px] pl-9 pr-3 py-2 rounded-xl bg-slate-50/70 border border-slate-200 focus:border-emerald-600 focus:bg-white focus:outline-none text-sm font-mono tabular-nums text-right font-medium text-[#111C18]"
                      />
                    </div>
                  </div>

                  {/* Desktop Delete Button */}
                  <div className="hidden sm:flex sm:col-span-1 justify-end">
                    <button
                      type="button"
                      onClick={() => deleteItem(item.id)}
                      aria-label={`Hapus ${item.name || "item"}`}
                      className="min-h-[44px] min-w-[44px] rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="p-4 sm:px-5 border-t border-slate-100 bg-slate-50/50">
            <button
              type="button"
              onClick={addItem}
              className="w-full min-h-[44px] rounded-xl border border-dashed border-slate-300 hover:border-emerald-600 hover:bg-emerald-50/40 text-xs font-semibold text-[#52605A] hover:text-emerald-800 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Baris Item</span>
            </button>
          </div>
        </section>

        {/* Merchant, Tax, Service, Discount & Total */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 p-5 space-y-5">
          <h2 className="text-sm font-bold text-[#111C18]">Informasi &amp; Ringkasan Struk</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            <div>
              <label
                htmlFor="merchant-input"
                className="block text-xs font-medium text-[#52605A] mb-1"
              >
                Nama Restoran / Toko
              </label>
              <input
                id="merchant-input"
                type="text"
                value={receipt.merchant}
                onChange={(e) => onChangeReceipt({ ...receipt, merchant: e.target.value })}
                placeholder="Nama tempat makan"
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-slate-50/70 border border-slate-200 focus:border-emerald-600 focus:bg-white focus:outline-none text-sm font-medium text-[#111C18]"
              />
            </div>

            <div>
              <label
                htmlFor="date-input"
                className="block text-xs font-medium text-[#52605A] mb-1"
              >
                Tanggal Transaksi
              </label>
              <input
                id="date-input"
                type="text"
                value={receipt.date}
                onChange={(e) => onChangeReceipt({ ...receipt, date: e.target.value })}
                placeholder="Mis. 11 Des 2026"
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-slate-50/70 border border-slate-200 focus:border-emerald-600 focus:bg-white focus:outline-none text-sm font-medium text-[#111C18]"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#52605A]">Subtotal Item</span>
              <span className="font-mono tabular-nums font-semibold text-[#111C18]">
                {formatRupiah(itemsSubtotal)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <label htmlFor="tax-input" className="text-sm text-[#52605A]">
                Pajak (PB1 / PPN)
              </label>
              <div className="relative w-36">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono text-[#52605A] pointer-events-none">
                  Rp
                </span>
                <input
                  id="tax-input"
                  type="text"
                  inputMode="numeric"
                  value={receipt.tax === 0 ? "" : formatPlainNumber(receipt.tax)}
                  placeholder="0"
                  onChange={(e) =>
                    onChangeReceipt({ ...receipt, tax: parseIntegerInput(e.target.value) })
                  }
                  className="w-full min-h-[44px] pl-8 pr-3 py-1.5 rounded-xl bg-slate-50/70 border border-slate-200 focus:border-emerald-600 focus:bg-white focus:outline-none text-sm font-mono tabular-nums text-right text-[#111C18]"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <label htmlFor="service-input" className="text-sm text-[#52605A]">
                Service Charge
              </label>
              <div className="relative w-36">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono text-[#52605A] pointer-events-none">
                  Rp
                </span>
                <input
                  id="service-input"
                  type="text"
                  inputMode="numeric"
                  value={
                    receipt.service_charge === 0
                      ? ""
                      : formatPlainNumber(receipt.service_charge)
                  }
                  placeholder="0"
                  onChange={(e) =>
                    onChangeReceipt({
                      ...receipt,
                      service_charge: parseIntegerInput(e.target.value),
                    })
                  }
                  className="w-full min-h-[44px] pl-8 pr-3 py-1.5 rounded-xl bg-slate-50/70 border border-slate-200 focus:border-emerald-600 focus:bg-white focus:outline-none text-sm font-mono tabular-nums text-right text-[#111C18]"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <label htmlFor="discount-input" className="text-sm text-[#52605A]">
                Diskon / Promo
              </label>
              <div className="relative w-36">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono text-emerald-700 pointer-events-none">
                  -Rp
                </span>
                <input
                  id="discount-input"
                  type="text"
                  inputMode="numeric"
                  value={receipt.discount === 0 ? "" : formatPlainNumber(receipt.discount)}
                  placeholder="0"
                  onChange={(e) =>
                    onChangeReceipt({
                      ...receipt,
                      discount: parseIntegerInput(e.target.value),
                    })
                  }
                  className="w-full min-h-[44px] pl-10 pr-3 py-1.5 rounded-xl bg-slate-50/70 border border-slate-200 focus:border-emerald-600 focus:bg-white focus:outline-none text-sm font-mono tabular-nums text-right text-emerald-800"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
              <label htmlFor="total-input" className="text-sm font-bold text-[#111C18]">
                Total di Struk
              </label>
              <div className="relative w-40">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono font-semibold text-[#111C18] pointer-events-none">
                  Rp
                </span>
                <input
                  id="total-input"
                  type="text"
                  inputMode="numeric"
                  value={receipt.total === 0 ? "" : formatPlainNumber(receipt.total)}
                  placeholder="0"
                  onChange={(e) =>
                    onChangeReceipt({ ...receipt, total: parseIntegerInput(e.target.value) })
                  }
                  className={`w-full min-h-[44px] pl-9 pr-3 py-1.5 rounded-xl border focus:outline-none text-base font-mono font-bold tabular-nums text-right ${
                    hasMismatch
                      ? "bg-amber-50/60 border-amber-400 text-amber-950 focus:border-amber-600"
                      : "bg-emerald-50/50 border-emerald-300 text-emerald-950 focus:border-emerald-700"
                  }`}
                />
              </div>
            </div>
          </div>

          {/* Desktop Action Buttons */}
          <div className="hidden sm:flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onBack}
              className="min-h-[48px] px-4 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-semibold text-[#111C18] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali</span>
            </button>
            <button
              type="button"
              disabled={!canProceed}
              onClick={onNext}
              className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <span>Lanjut: Tambah Orang</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </div>

      {/* Mobile Sticky Bottom CTA */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-20 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3">
        <div className="flex items-center gap-2.5 max-w-5xl mx-auto">
          <button
            type="button"
            onClick={onBack}
            aria-label="Kembali"
            className="min-h-[48px] min-w-[48px] rounded-xl border border-slate-200 bg-white text-[#111C18] flex items-center justify-center cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            disabled={!canProceed}
            onClick={onNext}
            className="flex-1 min-h-[48px] px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>Lanjut: Tambah Orang</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

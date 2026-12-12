import { ArrowLeft, ArrowRight, Check, Users } from "lucide-react";
import type { ReceiptData } from "../types/receipt";
import { formatRupiah } from "../utils/formatters";

interface StepAssignProps {
  receipt: ReceiptData;
  participants: string[];
  onChangeReceipt: (updated: ReceiptData) => void;
  onBack: () => void;
  onNext: () => void;
}

export function StepAssign({
  receipt,
  participants,
  onChangeReceipt,
  onBack,
  onNext,
}: StepAssignProps) {
  const unassignedCount = receipt.items.filter((it) => it.assignedTo.length === 0).length;

  const togglePersonOnItem = (itemId: string, person: string) => {
    const nextItems = receipt.items.map((item) => {
      if (item.id !== itemId) return item;
      const alreadyAssigned = item.assignedTo.includes(person);
      const nextAssigned = alreadyAssigned
        ? item.assignedTo.filter((p) => p !== person)
        : [...item.assignedTo, person];
      return {
        ...item,
        assignedTo: nextAssigned,
      };
    });
    onChangeReceipt({ ...receipt, items: nextItems });
  };

  const splitAllEqually = () => {
    const nextItems = receipt.items.map((item) => ({
      ...item,
      assignedTo: [...participants],
    }));
    onChangeReceipt({ ...receipt, items: nextItems });
  };

  const assignRemainingEqually = () => {
    const nextItems = receipt.items.map((item) =>
      item.assignedTo.length === 0
        ? { ...item, assignedTo: [...participants] }
        : item
    );
    onChangeReceipt({ ...receipt, items: nextItems });
  };

  const clearAssignments = () => {
    const nextItems = receipt.items.map((item) => ({
      ...item,
      assignedTo: [],
    }));
    onChangeReceipt({ ...receipt, items: nextItems });
  };

  const allAssigned = unassignedCount === 0 && receipt.items.length > 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-28 sm:pb-12">
      <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#111C18]">Siapa Makan Apa?</h1>
          <p className="text-sm text-[#52605A] mt-0.5">
            Ketuk nama di setiap menu. Jika dipilih lebih dari satu orang, harganya otomatis dibagi rata.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={splitAllEqually}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Users className="w-4 h-4 text-emerald-700" />
            <span>Bagi rata semua</span>
          </button>

          {unassignedCount < receipt.items.length && (
            <button
              type="button"
              onClick={clearAssignments}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-medium text-[#52605A] transition-colors cursor-pointer whitespace-nowrap"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Item Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {receipt.items.map((item) => {
          const count = item.assignedTo.length;
          const perPerson = count > 0 ? item.total_price / count : 0;

          return (
            <div
              key={item.id}
              className={`bg-white rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-4 transition-colors ${
                count === 0 ? "border-amber-300/90" : "border-slate-200/90"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <h2 className="text-base font-bold text-[#111C18] leading-snug">
                    {item.name}
                  </h2>
                  <p className="text-xs text-[#52605A]">
                    {item.qty}×
                    <span aria-hidden="true"> · </span>
                    {count === 0 ? (
                      <span className="text-amber-800 font-semibold">
                        Belum ada yang dipilih
                      </span>
                    ) : count === 1 ? (
                      <span>Ditanggung 1 orang</span>
                    ) : (
                      <span>
                        Patungan {count} orang ({formatRupiah(perPerson)}/org)
                      </span>
                    )}
                  </p>
                </div>
                <span className="font-mono tabular-nums font-bold text-sm text-[#111C18] shrink-0">
                  {formatRupiah(item.total_price)}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {participants.map((person) => {
                  const isSelected = item.assignedTo.includes(person);
                  return (
                    <button
                      key={person}
                      type="button"
                      onClick={() => togglePersonOnItem(item.id, person)}
                      className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer active:scale-[0.97] ${
                        isSelected
                          ? "bg-emerald-700 text-white shadow-xs"
                          : "bg-slate-100 hover:bg-slate-200/80 text-[#111C18]"
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                      <span>{person}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Helper bar if some items unassigned */}
      {unassignedCount > 0 && (
        <div className="mt-5 rounded-2xl bg-amber-50 border border-amber-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs font-medium text-amber-950">
            Masih ada <span className="font-bold">{unassignedCount} menu</span> yang belum dipilih orangnya.
          </p>
          <button
            type="button"
            onClick={assignRemainingEqually}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-900 hover:bg-amber-950 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            Bagikan sisa ke semua ({participants.length} org)
          </button>
        </div>
      )}

      {/* Desktop Nav */}
      <div className="hidden sm:flex items-center justify-between gap-3 mt-6 pt-4 border-t border-slate-200/80">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[48px] px-5 py-3 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-sm font-semibold text-[#111C18] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali</span>
        </button>

        <button
          type="button"
          disabled={!allAssigned}
          onClick={onNext}
          className="min-h-[48px] px-7 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          <span>Hitung Patungan</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Mobile Sticky Bottom CTA */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-20 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3">
        <div className="flex items-center gap-2.5 max-w-4xl mx-auto">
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
            disabled={!allAssigned}
            onClick={onNext}
            className="flex-1 min-h-[48px] px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>
              {allAssigned ? "Hitung Patungan" : `Pilih ${unassignedCount} Menu Lagi`}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

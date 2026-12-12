import { useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  MessageCircle,
  Wallet,
} from "lucide-react";
import type { ReceiptData } from "../types/receipt";
import { formatRupiah } from "../utils/formatters";
import { buildShareMessage, calculateSplit } from "../utils/splitCalculator";

interface StepResultProps {
  receipt: ReceiptData;
  participants: string[];
  payerName: string;
  onChangePayer: (payer: string) => void;
  onBack: () => void;
  onReset: () => void;
}

export function StepResult({
  receipt,
  participants,
  payerName,
  onChangePayer,
  onBack,
  onReset,
}: StepResultProps) {
  const [copied, setCopied] = useState(false);
  const [expandedNames, setExpandedNames] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const p of participants) {
      initial[p] = true;
    }
    return initial;
  });

  const { breakdowns, effectiveTotal } = calculateSplit(receipt, participants, payerName);
  const activePayer = breakdowns.find((b) => b.isPayer)?.name || participants[0] || "Aku";
  const shareText = buildShareMessage(receipt, breakdowns, effectiveTotal, activePayer);
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  const sumAllFinals = breakdowns.reduce((sum, b) => sum + b.finalAmount, 0);

  const toggleExpand = (name: string) => {
    setExpandedNames((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = shareText;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-16">
      {/* Header & Payer Selection */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-emerald-700">
            {receipt.merchant || "Restoran"}
            <span aria-hidden="true"> · </span>
            {receipt.date || "-"}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111C18] mt-1">
            Hasil Patungan
          </h1>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 px-4 py-3 flex items-center justify-between sm:justify-end gap-4">
          <span className="text-xs font-medium text-[#52605A]">Total Tagihan</span>
          <span className="text-lg font-mono font-bold tabular-nums text-emerald-700">
            {formatRupiah(sumAllFinals)}
          </span>
        </div>
      </div>

      {/* Payer Picker */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 mb-6">
        <div className="flex items-center gap-2 mb-3">
          <Wallet className="w-4 h-4 text-emerald-700" />
          <h2 className="text-sm font-bold text-[#111C18]">
            Yang bayar duluan (penerima transfer)
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {participants.map((person) => {
            const isSelected = person === activePayer;
            return (
              <button
                key={person}
                type="button"
                onClick={() => onChangePayer(person)}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-emerald-700 text-white"
                    : "bg-slate-100 hover:bg-slate-200/80 text-[#111C18]"
                }`}
              >
                {isSelected && <Check className="w-3.5 h-3.5" />}
                <span>{person}</span>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-[#52605A] mt-3">
          Setiap bagian dibulatkan ke Rp100 terdekat. Selisih pembulatan otomatis ditanggung oleh{" "}
          <span className="font-semibold text-[#111C18]">{activePayer}</span> agar jumlah akhir tepat sama dengan total struk.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Per-Person Breakdown Cards */}
        <div className="lg:col-span-7 space-y-3">
          {breakdowns.map((person) => {
            const isOpen = !!expandedNames[person.name];
            return (
              <div
                key={person.name}
                className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleExpand(person.name)}
                  className="w-full min-h-[64px] px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50/60 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-[#111C18] truncate">
                        {person.name}
                      </span>
                      {person.isPayer && (
                        <span className="text-xs font-semibold text-emerald-700 whitespace-nowrap">
                          · Pembayar
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#52605A] mt-0.5">
                      {person.items.length} menu
                      {person.items.length > 0 && (
                        <>
                          <span aria-hidden="true"> · </span>
                          Subtotal {formatRupiah(person.itemsSubtotal)}
                        </>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="text-lg font-mono font-bold tabular-nums text-[#111C18]">
                      {formatRupiah(person.finalAmount)}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 pb-4 pt-3 border-t border-slate-100 space-y-2 text-xs">
                    {person.items.length === 0 ? (
                      <p className="text-[#52605A] italic">Tidak memesan item khusus.</p>
                    ) : (
                      <div className="space-y-1.5">
                        {person.items.map((item) => (
                          <div
                            key={item.itemId}
                            className="flex items-start justify-between gap-3 text-[#111C18]"
                          >
                            <span>
                              {item.name}
                              {item.sharedCount > 1 && (
                                <span className="text-[#52605A]">
                                  {" "}
                                  (patungan {item.sharedCount} org)
                                </span>
                              )}
                            </span>
                            <span className="font-mono tabular-nums shrink-0">
                              {formatRupiah(item.shareAmount)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="pt-2 border-t border-dashed border-slate-200 space-y-1 text-[#52605A]">
                      {receipt.tax > 0 && (
                        <div className="flex items-center justify-between">
                          <span>Pajak (PB1/PPN) proporsional</span>
                          <span className="font-mono tabular-nums">
                            {formatRupiah(person.taxShare)}
                          </span>
                        </div>
                      )}
                      {receipt.service_charge > 0 && (
                        <div className="flex items-center justify-between">
                          <span>Service charge proporsional</span>
                          <span className="font-mono tabular-nums">
                            {formatRupiah(person.serviceShare)}
                          </span>
                        </div>
                      )}
                      {receipt.discount > 0 && (
                        <div className="flex items-center justify-between text-emerald-700">
                          <span>Diskon proporsional</span>
                          <span className="font-mono tabular-nums">
                            -{formatRupiah(person.discountShare)}
                          </span>
                        </div>
                      )}
                      {person.roundingAdjustment !== 0 && (
                        <div className="flex items-center justify-between">
                          <span>
                            {person.isPayer
                              ? "Penyesuaian pembulatan (pembayar)"
                              : "Pembulatan ke Rp100"}
                          </span>
                          <span className="font-mono tabular-nums">
                            {person.roundingAdjustment > 0 ? "+" : ""}
                            {formatRupiah(person.roundingAdjustment)}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between font-bold text-[#111C18]">
                      <span>Total bagian {person.name}</span>
                      <span className="font-mono tabular-nums text-emerald-800">
                        {formatRupiah(person.finalAmount)}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Share Panel */}
        <aside className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 p-5 space-y-4 lg:sticky lg:top-20">
          <div>
            <h2 className="text-sm font-bold text-[#111C18]">Bagikan Ringkasan Patungan</h2>
            <p className="text-xs text-[#52605A] mt-0.5">
              Salin teks atau kirim langsung ke grup WhatsApp teman-temanmu.
            </p>
          </div>

          <pre className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 text-xs font-mono text-[#111C18] whitespace-pre-wrap leading-relaxed overflow-x-auto">
            {shareText}
          </pre>

          <div className="space-y-2.5">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[52px] px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Kirim ke WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#111C18] text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-700" />
                  <span className="text-emerald-800">Teks Tersalin!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-600" />
                  <span>Salin Teks</span>
                </>
              )}
            </button>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onBack}
              className="min-h-[44px] px-3 text-xs font-semibold text-[#52605A] hover:text-[#111C18] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Ubah Pilihan Menu</span>
            </button>

            <button
              type="button"
              onClick={onReset}
              className="min-h-[44px] px-3 text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
            >
              Patungan Baru
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

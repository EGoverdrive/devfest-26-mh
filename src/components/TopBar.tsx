import { RotateCcw, Receipt } from "lucide-react";
import type { AppStep } from "../types/receipt";

interface TopBarProps {
  step: AppStep;
  onReset: () => void;
  onGoToStep: (step: AppStep) => void;
}

const FLOW_STEPS: Array<{ id: AppStep; label: string; shortLabel: string }> = [
  { id: "review", label: "Cek Struk", shortLabel: "1. Struk" },
  { id: "people", label: "Peserta", shortLabel: "2. Orang" },
  { id: "assign", label: "Pilih Menu", shortLabel: "3. Menu" },
  { id: "result", label: "Hasil", shortLabel: "4. Hasil" },
];

export function TopBar({ step, onReset, onGoToStep }: TopBarProps) {
  const activeIndex = FLOW_STEPS.findIndex((s) => s.id === step);
  const showFlow = activeIndex !== -1;

  return (
    <header className="sticky top-0 z-30 bg-[#F6F8F7]/90 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-2.5 text-left min-h-[44px] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-lg pr-2"
        >
          <span className="w-8 h-8 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
            <Receipt className="w-4 h-4" />
          </span>
          <span className="text-lg font-bold tracking-tight text-[#111C18]">E-tungan</span>
        </button>

        {showFlow && (
          <nav
            aria-label="Langkah patungan"
            className="hidden sm:flex items-center gap-1 bg-white border border-slate-200/90 rounded-xl p-1"
          >
            {FLOW_STEPS.map((item, idx) => {
              const isActive = item.id === step;
              const isPast = idx < activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={!isPast && !isActive}
                  onClick={() => isPast && onGoToStep(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? "bg-emerald-700 text-white"
                      : isPast
                        ? "text-emerald-800 hover:bg-emerald-50 cursor-pointer"
                        : "text-slate-400 cursor-default"
                  }`}
                >
                  {item.shortLabel}
                </button>
              );
            })}
          </nav>
        )}

        <div className="flex items-center gap-2 shrink-0">
          {showFlow && (
            <span className="sm:hidden text-xs font-semibold text-emerald-800 whitespace-nowrap">
              {FLOW_STEPS[activeIndex].shortLabel} / 4
            </span>
          )}
          {step !== "home" && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 text-xs font-semibold text-slate-600 hover:text-[#111C18] hover:bg-white rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Mulai Ulang</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

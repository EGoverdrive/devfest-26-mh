import { Loader2 } from "lucide-react";

interface StepLoadingProps {
  previewUrl: string | null;
}

export function StepLoading({ previewUrl }: StepLoadingProps) {
  return (
    <div className="max-w-lg mx-auto px-4 py-12 sm:py-16">
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 text-center space-y-6">
        {previewUrl && (
          <div className="relative mx-auto w-44 h-56 rounded-2xl overflow-hidden border border-slate-200 bg-slate-50">
            <img
              src={previewUrl}
              alt="Foto struk yang sedang diproses"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-emerald-950/10 flex items-center justify-center">
              <div className="w-12 h-12 rounded-2xl bg-white/95 shadow-sm flex items-center justify-center">
                <Loader2 className="w-6 h-6 text-emerald-700 animate-spin" />
              </div>
            </div>
          </div>
        )}

        {!previewUrl && (
          <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center">
            <Loader2 className="w-7 h-7 text-emerald-700 animate-spin" />
          </div>
        )}

        <div className="space-y-2">
          <h2 className="text-xl font-bold text-[#111C18]">Sedang membaca struk...</h2>
          <p className="text-sm text-[#52605A] leading-relaxed">
            Mencatat nama menu, jumlah, pajak (PB1/PPN), service charge, dan total tagihan. Tunggu sebentar ya.
          </p>
        </div>
      </div>
    </div>
  );
}

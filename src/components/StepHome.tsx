import { useRef } from "react";
import { Camera, FileText, ImagePlus, ArrowRight, CheckCircle2 } from "lucide-react";

interface StepHomeProps {
  onSelectFile: (file: File) => void;
  onLoadSample: () => void;
}

export function StepHome({ onSelectFile, onLoadSample }: StepHomeProps) {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onSelectFile(file);
    }
    e.target.value = "";
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Main Hero & Primary Actions */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <p className="text-sm font-semibold text-emerald-700 tracking-tight">
              Patungan tagihan makan bareng tanpa ribet
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#111C18] leading-[1.12] [text-wrap:balance]">
              Foto struknya, beres patungannya.
            </h1>
            <p className="text-base sm:text-lg text-[#52605A] leading-relaxed max-w-xl">
              Nggak perlu lagi hitung manual pakai kalkulator. Unggah foto struk restoran, pilih siapa makan apa, pajak &amp; service charge langsung terbagi otomatis per orang.
            </p>
          </div>

          {/* Hidden File Inputs */}
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
            className="hidden"
            aria-label="Ambil foto atau unggah struk"
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            aria-label="Pilih foto struk dari galeri"
          />

          {/* Primary Action Stack */}
          <div className="space-y-3 pt-2 max-w-md">
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="w-full min-h-[56px] px-6 py-4 rounded-2xl bg-emerald-700 hover:bg-emerald-800 active:scale-[0.99] text-white font-semibold text-base flex items-center justify-center gap-3 shadow-sm transition-all cursor-pointer"
            >
              <Camera className="w-5 h-5 shrink-0" />
              <span>Foto / Upload Struk</span>
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#111C18] font-medium text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ImagePlus className="w-4 h-4 text-slate-600 shrink-0" />
                <span>Pilih dari Galeri</span>
              </button>

              <button
                type="button"
                onClick={onLoadSample}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200/80 text-emerald-900 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <FileText className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Coba Contoh Struk</span>
              </button>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#52605A]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
              Tanpa login atau daftar
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
              Hitung PB1, Service &amp; Diskon otomatis
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
              Langsung kirim ke WhatsApp
            </span>
          </div>
        </div>

        {/* Clean Visual Receipt Card Preview */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm">
            <div className="flex items-center justify-between pb-4 border-b border-dashed border-slate-200">
              <div>
                <p className="text-sm font-bold text-[#111C18]">Warung Tekko Senopati</p>
                <p className="text-xs text-[#52605A] mt-0.5">Contoh hasil pembagian otomatis</p>
              </div>
              <span className="text-xs font-mono font-semibold text-emerald-700">11 Des 2026</span>
            </div>

            <div className="py-4 space-y-3 text-sm border-b border-dashed border-slate-200">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-medium text-[#111C18]">Iga Penyet Sambal Terasi</p>
                  <p className="text-xs text-[#52605A]">Aku</p>
                </div>
                <span className="font-mono tabular-nums font-medium text-[#111C18]">Rp68.000</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-medium text-[#111C18]">Tahu Tempe Mendoan</p>
                  <p className="text-xs text-[#52605A]">Patungan 3 orang · @Rp9.333</p>
                </div>
                <span className="font-mono tabular-nums font-medium text-[#111C18]">Rp28.000</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs text-[#52605A]">
                <span>PB1 (10%) + Service (5%) - Diskon</span>
                <span className="font-mono tabular-nums">Proporsional</span>
              </div>
            </div>

            <div className="pt-4 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-[#111C18]">Aku (Pembayar)</span>
                <span className="font-mono tabular-nums font-bold text-emerald-700">Rp112.440</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-[#52605A]">Andi</span>
                <span className="font-mono tabular-nums font-semibold text-[#111C18]">Rp91.100</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-[#52605A]">Siti</span>
                <span className="font-mono tabular-nums font-semibold text-[#111C18]">Rp91.000</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onLoadSample}
              className="mt-5 w-full min-h-[44px] rounded-xl bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-[#111C18] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Lihat simulasi dengan contoh struk ini</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

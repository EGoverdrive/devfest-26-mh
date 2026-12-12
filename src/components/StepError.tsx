import { useRef } from "react";
import { AlertCircle, Camera, FileText, ImagePlus } from "lucide-react";

interface StepErrorProps {
  message: string;
  onRetryFile: (file: File) => void;
  onLoadSample: () => void;
  onBackHome: () => void;
}

export function StepError({
  message,
  onRetryFile,
  onLoadSample,
  onBackHome,
}: StepErrorProps) {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onRetryFile(file);
    }
    e.target.value = "";
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-10 sm:py-16">
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-6">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-700 flex items-center justify-center">
          <AlertCircle className="w-6 h-6" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-bold text-[#111C18]">Struk gagal dibaca</h2>
          <p className="text-sm text-[#52605A] leading-relaxed">{message}</p>
        </div>

        <div className="bg-slate-50 rounded-2xl p-4 space-y-1.5 text-xs text-[#52605A]">
          <p className="font-semibold text-[#111C18]">Tips agar struk terbaca akurat:</p>
          <p>• Pastikan seluruh daftar harga dan total tidak terpotong.</p>
          <p>• Hindari bayangan gelap atau lipatan pada kertas struk.</p>
          <p>• Pegang kamera sejajar di atas struk agar teks fokus.</p>
        </div>

        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          className="hidden"
        />
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            <span>Coba Foto Lagi</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              className="min-h-[44px] px-3 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#111C18] font-medium text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <ImagePlus className="w-3.5 h-3.5" />
              <span>Pilih File Lain</span>
            </button>

            <button
              type="button"
              onClick={onLoadSample}
              className="min-h-[44px] px-3 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Contoh Struk</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onBackHome}
            className="w-full min-h-[44px] text-xs font-medium text-[#52605A] hover:text-[#111C18] transition-colors cursor-pointer"
          >
            Kembali ke Beranda
          </button>
        </div>
      </div>
    </div>
  );
}

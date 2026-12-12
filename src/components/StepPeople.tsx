import { useState } from "react";
import { ArrowLeft, ArrowRight, Plus, UserPlus, X } from "lucide-react";

interface StepPeopleProps {
  participants: string[];
  onChangeParticipants: (next: string[]) => void;
  onBack: () => void;
  onNext: () => void;
}

export function StepPeople({
  participants,
  onChangeParticipants,
  onBack,
  onNext,
}: StepPeopleProps) {
  const [nameInput, setNameInput] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const hasAku = participants.some((p) => p.toLowerCase() === "aku");

  const addParticipant = (rawName: string) => {
    const trimmed = rawName.trim();
    if (!trimmed) {
      setErrorMsg("Masukkan nama peserta terlebih dahulu.");
      return;
    }
    const exists = participants.some(
      (p) => p.toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      setErrorMsg(`"${trimmed}" sudah ada di daftar.`);
      return;
    }

    onChangeParticipants([...participants, trimmed]);
    setNameInput("");
    setErrorMsg(null);
  };

  const removeParticipant = (nameToRemove: string) => {
    onChangeParticipants(participants.filter((p) => p !== nameToRemove));
    setErrorMsg(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addParticipant(nameInput);
  };

  const canProceed = participants.length >= 1;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 pb-28 sm:pb-12">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#111C18]">Siapa Saja yang Ikut Makan?</h1>
        <p className="text-sm text-[#52605A] mt-1">
          Tambahkan nama teman-teman yang ikut patungan. Kamu bisa tambah atau hapus kapan saja.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 space-y-6">
        <form onSubmit={handleSubmit} className="space-y-2">
          <label
            htmlFor="participant-name-input"
            className="block text-xs font-semibold text-[#52605A]"
          >
            Nama Peserta
          </label>
          <div className="flex items-center gap-2.5">
            <input
              id="participant-name-input"
              type="text"
              value={nameInput}
              onChange={(e) => {
                setNameInput(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="Contoh: Andi, Siti, Budi..."
              className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 focus:border-emerald-600 focus:bg-white focus:outline-none text-sm font-medium text-[#111C18]"
            />
            <button
              type="submit"
              className="min-h-[48px] px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah</span>
            </button>
          </div>
          {errorMsg && <p className="text-xs font-medium text-rose-600">{errorMsg}</p>}
        </form>

        {/* Quick suggestion for "Aku" if removed */}
        {!hasAku && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-[#52605A]">Saran cepat:</span>
            <button
              type="button"
              onClick={() => addParticipant("Aku")}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Tambah &ldquo;Aku&rdquo;</span>
            </button>
          </div>
        )}

        {/* Participant Chips */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold text-[#52605A]">
              Daftar Peserta ({participants.length})
            </h2>
            {participants.length === 1 && (
              <span className="text-xs text-amber-800 font-medium">
                Tambahkan minimal 1 teman lagi untuk patungan
              </span>
            )}
          </div>

          {participants.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-sm text-[#52605A]">
              Belum ada peserta. Ketik nama di atas atau klik &ldquo;Tambah Aku&rdquo;.
            </div>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              {participants.map((name) => (
                <div
                  key={name}
                  className="inline-flex items-center gap-1.5 pl-4 pr-1.5 min-h-[44px] rounded-xl bg-emerald-50/90 border border-emerald-200/90 text-emerald-950 text-sm font-semibold"
                >
                  <span>{name}</span>
                  <button
                    type="button"
                    onClick={() => removeParticipant(name)}
                    aria-label={`Hapus ${name}`}
                    className="w-9 h-9 rounded-lg hover:bg-emerald-200/70 text-emerald-800 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Desktop Nav */}
        <div className="hidden sm:flex items-center gap-3 pt-2 border-t border-slate-100">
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
            <span>Lanjut: Pilih Menu</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mobile Sticky Bottom CTA */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-20 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3">
        <div className="flex items-center gap-2.5 max-w-2xl mx-auto">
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
            <span>Lanjut: Pilih Menu</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

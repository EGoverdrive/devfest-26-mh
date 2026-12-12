import { useState } from "react";
import { TopBar } from "./components/TopBar";
import { StepHome } from "./components/StepHome";
import { StepLoading } from "./components/StepLoading";
import { StepError } from "./components/StepError";
import { StepReview } from "./components/StepReview";
import { StepPeople } from "./components/StepPeople";
import { StepAssign } from "./components/StepAssign";
import { StepResult } from "./components/StepResult";
import type { AppStep, ParsedReceiptResponse, ReceiptData } from "./types/receipt";
import { compressImageFile } from "./utils/formatters";
import { SAMPLE_RECEIPT } from "./utils/sampleReceipt";

function toReceiptData(raw: ParsedReceiptResponse): ReceiptData {
  return {
    merchant: raw.merchant,
    date: raw.date,
    items: raw.items.map((item, idx) => ({
      id: `item-${Date.now()}-${idx}`,
      name: item.name,
      qty: item.qty,
      unit_price: item.unit_price,
      total_price: item.total_price,
      assignedTo: [],
    })),
    subtotal: raw.subtotal,
    tax: raw.tax,
    service_charge: raw.service_charge,
    discount: raw.discount,
    total: raw.total,
  };
}

export default function App() {
  const [step, setStep] = useState<AppStep>("home");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [participants, setParticipants] = useState<string[]>(["Aku"]);
  const [payerName, setPayerName] = useState<string>("Aku");

  const handleReset = () => {
    setStep("home");
    setPreviewUrl(null);
    setErrorMessage("");
    setReceipt(null);
    setParticipants(["Aku"]);
    setPayerName("Aku");
  };

  const handleLoadSample = () => {
    setPreviewUrl(null);
    setErrorMessage("");
    setReceipt(toReceiptData(SAMPLE_RECEIPT));
    setParticipants(["Aku"]);
    setPayerName("Aku");
    setStep("review");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectFile = async (file: File) => {
    setErrorMessage("");
    setStep("loading");
    window.scrollTo({ top: 0, behavior: "smooth" });

    try {
      const compressed = await compressImageFile(file);
      setPreviewUrl(compressed.previewUrl);

      const response = await fetch("/api/parse-receipt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: compressed.base64,
          mimeType: compressed.mimeType,
        }),
      });

      const data = (await response.json()) as ParsedReceiptResponse & { error?: string };
      if (!response.ok) {
        throw new Error(
          data.error ||
            "Struk tidak berhasil dibaca. Pastikan foto jelas dan tidak terpotong."
        );
      }

      if (!data.items || data.items.length === 0) {
        throw new Error(
          "Tidak ada item yang ditemukan pada foto. Pastikan foto menunjukkan daftar menu dan harga."
        );
      }

      setReceipt(toReceiptData(data));
      setParticipants(["Aku"]);
      setPayerName("Aku");
      setStep("review");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat membaca struk. Silakan coba lagi.";
      setErrorMessage(message);
      setStep("error");
    }
  };

  const handleChangeParticipants = (nextParticipants: string[]) => {
    setParticipants(nextParticipants);

    if (nextParticipants.length > 0 && !nextParticipants.includes(payerName)) {
      setPayerName(nextParticipants[0]);
    }

    if (receipt) {
      const validSet = new Set(nextParticipants);
      setReceipt({
        ...receipt,
        items: receipt.items.map((item) => ({
          ...item,
          assignedTo: item.assignedTo.filter((name) => validSet.has(name)),
        })),
      });
    }
  };

  const navigateStep = (nextStep: AppStep) => {
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8F7] text-[#111C18]">
      <TopBar step={step} onReset={handleReset} onGoToStep={navigateStep} />

      <main className="flex-1">
        {step === "home" && (
          <StepHome
            onSelectFile={handleSelectFile}
            onLoadSample={handleLoadSample}
          />
        )}

        {step === "loading" && <StepLoading previewUrl={previewUrl} />}

        {step === "error" && (
          <StepError
            message={errorMessage}
            onRetryFile={handleSelectFile}
            onLoadSample={handleLoadSample}
            onBackHome={handleReset}
          />
        )}

        {step === "review" && receipt && (
          <StepReview
            receipt={receipt}
            previewUrl={previewUrl}
            onChangeReceipt={setReceipt}
            onBack={handleReset}
            onNext={() => navigateStep("people")}
          />
        )}

        {step === "people" && (
          <StepPeople
            participants={participants}
            onChangeParticipants={handleChangeParticipants}
            onBack={() => navigateStep("review")}
            onNext={() => navigateStep("assign")}
          />
        )}

        {step === "assign" && receipt && (
          <StepAssign
            receipt={receipt}
            participants={participants}
            onChangeReceipt={setReceipt}
            onBack={() => navigateStep("people")}
            onNext={() => navigateStep("result")}
          />
        )}

        {step === "result" && receipt && (
          <StepResult
            receipt={receipt}
            participants={participants}
            payerName={payerName}
            onChangePayer={setPayerName}
            onBack={() => navigateStep("assign")}
            onReset={handleReset}
          />
        )}
      </main>
    </div>
  );
}

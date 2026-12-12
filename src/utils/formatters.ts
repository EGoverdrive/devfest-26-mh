export function formatRupiah(amount: number): string {
  const rounded = Math.round(amount);
  if (rounded < 0) {
    return `-Rp${Math.abs(rounded).toLocaleString("id-ID")}`;
  }
  return `Rp${rounded.toLocaleString("id-ID")}`;
}

export function formatPlainNumber(amount: number): string {
  return Math.round(amount).toLocaleString("id-ID");
}

export function parseIntegerInput(value: string): number {
  const digits = value.replace(/[^\d]/g, "");
  if (!digits) return 0;
  return parseInt(digits, 10) || 0;
}

/**
 * Resize and compress uploaded receipt image in browser canvas so mobile
 * camera photos (often 5-12MB) upload rapidly and parse cleanly.
 */
export function compressImageFile(file: File, maxDimension = 1600): Promise<{
  base64: string;
  mimeType: string;
  previewUrl: string;
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.onload = () => {
      const dataUrl = reader.result;
      if (typeof dataUrl !== "string") {
        reject(new Error("Format file tidak didukung."));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error("File yang dipilih bukan gambar yang valid."));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          const base64Fallback = dataUrl.split(",")[1] || "";
          resolve({
            base64: base64Fallback,
            mimeType: file.type || "image/jpeg",
            previewUrl: dataUrl,
          });
          return;
        }

        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const compressedUrl = canvas.toDataURL("image/jpeg", 0.86);
        const base64 = compressedUrl.split(",")[1] || "";
        resolve({
          base64,
          mimeType: "image/jpeg",
          previewUrl: compressedUrl,
        });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

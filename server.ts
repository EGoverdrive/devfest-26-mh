import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const SYSTEM_INSTRUCTION =
  "You are a receipt parser for Indonesian receipts. Extract every purchased line item accurately. Prices are in Rupiah as plain integers (no dots or 'Rp'). If tax (PB1/PPN), service charge, or discount is absent, return 0. Do not invent items.";

interface ParsedItemRaw {
  name?: unknown;
  qty?: unknown;
  unit_price?: unknown;
  total_price?: unknown;
}

interface ParsedReceiptRaw {
  merchant?: unknown;
  date?: unknown;
  items?: unknown;
  subtotal?: unknown;
  tax?: unknown;
  service_charge?: unknown;
  discount?: unknown;
  total?: unknown;
}

function toInt(val: unknown, fallback = 0): number {
  if (typeof val === "number" && Number.isFinite(val)) {
    return Math.max(0, Math.round(val));
  }
  if (typeof val === "string") {
    const cleaned = val.replace(/[^\d-]/g, "");
    const parsed = Number(cleaned);
    if (Number.isFinite(parsed)) {
      return Math.max(0, Math.round(parsed));
    }
  }
  return fallback;
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("MISSING_API_KEY");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "15mb" }));

  app.post("/api/parse-receipt", async (req: Request, res: Response) => {
    try {
      const { imageBase64, mimeType } = req.body as {
        imageBase64?: unknown;
        mimeType?: unknown;
      };

      if (
        typeof imageBase64 !== "string" ||
        imageBase64.trim().length < 20 ||
        typeof mimeType !== "string" ||
        !mimeType.startsWith("image/")
      ) {
        res.status(400).json({
          error: "Format gambar tidak valid. Silakan pilih file foto struk (JPG, PNG, atau WebP).",
        });
        return;
      }

      const ai = getAiClient();

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: imageBase64,
              },
            },
            {
              text: "Baca seluruh item, harga, pajak (PB1/PPN), service charge, diskon, dan total dari foto struk ini. Jika gambar bukan struk restoran/belanja atau terlalu buram untuk dibaca, kembalikan items sebagai array kosong [] dan semua nilai angka sebagai 0.",
            },
          ],
        },
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              merchant: {
                type: Type.STRING,
                description: "Nama restoran atau toko pada struk.",
              },
              date: {
                type: Type.STRING,
                description: "Tanggal transaksi pada struk, misalnya 12 Des 2026.",
              },
              items: {
                type: Type.ARRAY,
                description: "Daftar menu atau item yang dibeli.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: {
                      type: Type.STRING,
                      description: "Nama menu atau item.",
                    },
                    qty: {
                      type: Type.INTEGER,
                      description: "Jumlah kuantitas item.",
                    },
                    unit_price: {
                      type: Type.INTEGER,
                      description: "Harga satuan dalam Rupiah (bilangan bulat).",
                    },
                    total_price: {
                      type: Type.INTEGER,
                      description: "Harga total baris item dalam Rupiah (bilangan bulat).",
                    },
                  },
                  required: ["name", "qty", "unit_price", "total_price"],
                },
              },
              subtotal: {
                type: Type.INTEGER,
                description: "Subtotal sebelum pajak dan service charge dalam Rupiah.",
              },
              tax: {
                type: Type.INTEGER,
                description: "Pajak (PB1/PPN) dalam Rupiah, 0 jika tidak ada.",
              },
              service_charge: {
                type: Type.INTEGER,
                description: "Biaya layanan (service charge) dalam Rupiah, 0 jika tidak ada.",
              },
              discount: {
                type: Type.INTEGER,
                description: "Total diskon atau potongan harga dalam Rupiah (nilai positif), 0 jika tidak ada.",
              },
              total: {
                type: Type.INTEGER,
                description: "Grand total akhir yang dibayar dalam Rupiah.",
              },
            },
            required: [
              "merchant",
              "date",
              "items",
              "subtotal",
              "tax",
              "service_charge",
              "discount",
              "total",
            ],
          },
        },
      });

      const rawText = (response.text ?? "").trim();
      if (!rawText) {
        res.status(422).json({
          error: "Struk tidak berhasil terbaca. Coba foto ulang di tempat yang lebih terang.",
        });
        return;
      }

      let parsed: ParsedReceiptRaw;
      try {
        parsed = JSON.parse(rawText) as ParsedReceiptRaw;
      } catch {
        res.status(422).json({
          error: "Hasil pembacaan struk tidak lengkap. Silakan coba foto ulang dengan posisi struk yang lurus.",
        });
        return;
      }

      const rawItems = Array.isArray(parsed.items) ? (parsed.items as ParsedItemRaw[]) : [];
      const items = rawItems
        .map((item) => {
          const name = typeof item.name === "string" ? item.name.trim() : "";
          const qty = Math.max(1, toInt(item.qty, 1));
          let unitPrice = toInt(item.unit_price, 0);
          let totalPrice = toInt(item.total_price, 0);

          if (totalPrice === 0 && unitPrice > 0) {
            totalPrice = unitPrice * qty;
          } else if (unitPrice === 0 && totalPrice > 0) {
            unitPrice = Math.round(totalPrice / qty);
          }

          return {
            name,
            qty,
            unit_price: unitPrice,
            total_price: totalPrice,
          };
        })
        .filter((item) => item.name.length > 0 && (item.total_price > 0 || item.unit_price > 0));

      const subtotal = toInt(
        parsed.subtotal,
        items.reduce((sum, item) => sum + item.total_price, 0)
      );
      const tax = toInt(parsed.tax, 0);
      const service_charge = toInt(parsed.service_charge, 0);
      const discount = toInt(parsed.discount, 0);
      const computedFallbackTotal = Math.max(0, subtotal + tax + service_charge - discount);
      const total = toInt(parsed.total, computedFallbackTotal);

      if (items.length === 0) {
        res.status(422).json({
          error:
            "Foto tidak terlihat seperti struk atau tulisannya terlalu buram. Pastikan seluruh daftar menu dan harga terlihat jelas.",
        });
        return;
      }

      const merchant =
        typeof parsed.merchant === "string" && parsed.merchant.trim().length > 0
          ? parsed.merchant.trim()
          : "Restoran";
      const date =
        typeof parsed.date === "string" && parsed.date.trim().length > 0
          ? parsed.date.trim()
          : new Date().toLocaleDateString("id-ID", {
              day: "numeric",
              month: "short",
              year: "numeric",
            });

      res.json({
        merchant,
        date,
        items,
        subtotal: subtotal || items.reduce((sum, item) => sum + item.total_price, 0),
        tax,
        service_charge,
        discount,
        total: total || computedFallbackTotal,
      });
    } catch (err: unknown) {
      console.error("Receipt parse error:", err);

      if (err instanceof Error && err.message === "MISSING_API_KEY") {
        res.status(500).json({
          error: "Layanan pembaca struk belum terkonfigurasi. Silakan periksa pengaturan API key.",
        });
        return;
      }

      const message = err instanceof Error ? err.message : "";
      if (message.includes("429") || message.includes("RESOURCE_EXHAUSTED")) {
        res.status(429).json({
          error: "Antrean pemrosesan sedang penuh. Tunggu beberapa detik lalu coba lagi.",
        });
        return;
      }

      res.status(500).json({
        error: "Gagal memproses foto struk. Pastikan koneksi stabil lalu coba lagi.",
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*path}", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`E-tungan server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

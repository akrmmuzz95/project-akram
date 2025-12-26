
import { GoogleGenAI } from "@google/genai";
import { Transaction, Product } from "../types";

export const getSalesInsights = async (transactions: Transaction[], products: Product[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const salesSummary = transactions.slice(0, 20).map(tx => ({
    total: tx.total,
    items: tx.items.map(i => i.name).join(', '),
    date: new Date(tx.timestamp).toLocaleString()
  }));

  const inventorySummary = products.map(p => ({
    name: p.name,
    stock: p.stock
  }));

  const prompt = `
    Anda adalah analis bisnis ritel cerdas. Berikan analisis singkat tentang data penjualan berikut:
    
    Data Penjualan Terakhir:
    ${JSON.stringify(salesSummary)}
    
    Status Inventaris:
    ${JSON.stringify(inventorySummary)}
    
    Tolong berikan:
    1. Produk paling laku (Best Seller).
    2. Rekomendasi stok (produk apa yang hampir habis dan perlu dipesan).
    3. Strategi promosi untuk meningkatkan penjualan.
    
    Berikan jawaban dalam Bahasa Indonesia yang profesional dan mudah dimengerti.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || "Gagal mendapatkan analisis AI.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Terjadi kesalahan saat menghubungi asisten AI.";
  }
};

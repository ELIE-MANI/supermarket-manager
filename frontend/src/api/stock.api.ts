import apiClient from "./client";

export interface StockItem {
    productId: string;
    productName: string;
    sku: string;
    buyingPrice: number;
    sellingPrice: number;
    minimumStock: number;
    currentStock: number;
    stockValue: number;
    status: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";
}

export async function getStock(): Promise<StockItem[]> {
    const response = await apiClient.get<StockItem[]>("/stock");

    return response.data.map((item) => ({
        ...item,
        buyingPrice: Number(item.buyingPrice),
        sellingPrice: Number(item.sellingPrice),
        stockValue: Number(item.stockValue),
    }));
}
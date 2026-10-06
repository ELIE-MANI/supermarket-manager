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

export interface CreateStockAdjustmentInput {
    productId: string;
    type: "ADJUSTMENT_IN" | "ADJUSTMENT_OUT";
    quantity: number;
    notes?: string;
}

export interface StockMovement {
    id: string;
    quantity: number;
    type:
        | "PURCHASE"
        | "SALE"
        | "ADJUSTMENT_IN"
        | "ADJUSTMENT_OUT";
    notes: string | null;
    createdAt: string;
}

export interface StockHistory {
    product: {
        id: string;
        name: string;
        sku: string;
    };
    movements: StockMovement[];
}

export async function getStock(
    status?: StockItem["status"]
): Promise<StockItem[]> {
    const response = await apiClient.get<StockItem[]>("/stock", {
        params: status ? { status } : undefined,
    });

    return response.data.map((item) => ({
        ...item,
        buyingPrice: Number(item.buyingPrice),
        sellingPrice: Number(item.sellingPrice),
        stockValue: Number(item.stockValue),
    }));
}

export async function createStockAdjustment(
    input: CreateStockAdjustmentInput
): Promise<StockMovement> {
    const response = await apiClient.post<StockMovement>(
        "/stock/adjustments",
        input
    );

    return response.data;
}

export async function getStockHistory(
    productId: string
): Promise<StockHistory> {
    const response = await apiClient.get<StockHistory>(
        `/stock/${productId}/history`
    );

    return response.data;
}
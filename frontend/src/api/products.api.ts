import apiClient from "./client";

export interface Product {
    id: string;
    name: string;
    sku: string;
    barcode: string | null;
    buyingPrice: number;
    sellingPrice: number;
    minimumStock: number;
    isActive: boolean;
    categoryId: string;
    createdAt: string;
    updatedAt: string;
}

export async function getProducts(): Promise<Product[]> {
    const response = await apiClient.get<Product[]>("/products");

    return response.data;
}
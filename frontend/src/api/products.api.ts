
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

export interface CreateProductInput {
    name: string;
    sku: string;
    barcode?: string;
    buyingPrice: number;
    sellingPrice: number;
    minimumStock?: number;
    categoryId: string;
}

export interface UpdateProductInput {
    name: string;
    sku: string;
    barcode?: string | null;
    buyingPrice: number;
    sellingPrice: number;
    minimumStock: number;
    categoryId: string;
}

export async function getProducts(): Promise<Product[]> {
    const response = await apiClient.get<Product[]>("/products");
    return response.data;
}

export async function createProduct(
    input: CreateProductInput
): Promise<Product> {
    const response = await apiClient.post<Product>("/products", input);
    return response.data;
}

export async function updateProduct(
    id: string,
    input: UpdateProductInput
): Promise<Product> {
    const response = await apiClient.put<Product>(
        `/products/${id}`,
        input
    );

    return response.data;
}
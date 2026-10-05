import apiClient from "./client";

export interface Category {
    id: string;
    name: string;
    description: string | null;
    createdAt: string;
    updatedAt: string;
}

export async function getCategories(): Promise<Category[]> {
    const response = await apiClient.get<Category[]>("/categories");

    return response.data;
}
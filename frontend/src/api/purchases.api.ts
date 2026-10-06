import apiClient from "./client";

export type PaymentMethod = "CASH" | "MTN_MOMO";

export interface CreatePurchaseItemInput {
    productId: string;
    quantity: number;
    unitCost: number;
}

export interface CreatePurchaseInput {
    paymentMethod: PaymentMethod;
    items: CreatePurchaseItemInput[];
    notes?: string;
}

export interface Purchase {
    id: string;
    totalAmount: number;
    paymentMethod: PaymentMethod;
    purchaseDate: string;
    notes: string | null;
    createdAt: string;
}

export interface CreatePurchaseResponse {
    message: string;
    purchase: Purchase;
}

export interface PurchaseItemProduct {
    id: string;
    name: string;
    sku: string;
    barcode: string | null;
}

export interface PurchaseItem {
    id: string;
    product: PurchaseItemProduct;
    quantity: number;
    unitCost: number;
    totalCost: number;
}

export interface PurchaseDetails extends Purchase {
    items: PurchaseItem[];
}

export async function getPurchases(): Promise<Purchase[]> {
    const response = await apiClient.get<Purchase[]>("/purchases");

    return response.data.map((purchase) => ({
        ...purchase,
        totalAmount: Number(purchase.totalAmount),
    }));
}

export async function createPurchase(
    input: CreatePurchaseInput
): Promise<CreatePurchaseResponse> {
    const response =
        await apiClient.post<CreatePurchaseResponse>(
            "/purchases",
            input
        );

    return {
        message: response.data.message,
        purchase: {
            ...response.data.purchase,
            totalAmount: Number(
                response.data.purchase.totalAmount
            ),
        },
    };
}


export async function getPurchaseById(
    purchaseId: string
): Promise<PurchaseDetails> {
    const response =
        await apiClient.get<PurchaseDetails>(
            `/purchases/${purchaseId}`
        );

    return {
        ...response.data,
        totalAmount: Number(response.data.totalAmount),
        items: response.data.items.map((item) => ({
            ...item,
            unitCost: Number(item.unitCost),
            totalCost: Number(item.totalCost),
        })),
    };
}
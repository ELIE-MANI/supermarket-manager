import apiClient from "./client";

export type SalePaymentMethod =
    | "CASH"
    | "MTN_MOMO"
    | "CREDIT";

export interface CreateSaleItemInput {
    productId: string;
    quantity: number;
    unitPrice?: number;
}

export interface CreateSaleInput {
    paymentMethod: SalePaymentMethod;
    customerId?: string;
    items: CreateSaleItemInput[];
    notes?: string;
}

export interface SaleCustomer {
    id: string;
    name: string;
    phone: string;
    notes: string | null;
    isActive: boolean;
}

export interface Sale {
    id: string;
    totalAmount: number;
    paymentMethod: SalePaymentMethod;
    customer: SaleCustomer | null;
    saleDate: string;
    notes: string | null;
    createdAt: string;
}

export interface CreateSaleResponse {
    message: string;
    sale: Sale;
}

export interface SaleItemProduct {
    id: string;
    name: string;
    sku: string;
}

export interface SaleItem {
    id: string;
    product: SaleItemProduct;
    quantity: number;
    unitCost: number;
    unitPrice: number;
    totalPrice: number;
    totalCost: number;
    grossProfit: number;
}

export interface SaleDetails extends Sale {
    items: SaleItem[];
    totalCost: number;
    grossProfit: number;
}
export async function createSale(
    input: CreateSaleInput
): Promise<CreateSaleResponse> {
    const response =
        await apiClient.post<CreateSaleResponse>(
            "/sales",
            input
        );

    return {
        message: response.data.message,
        sale: {
            ...response.data.sale,
            totalAmount: Number(
                response.data.sale.totalAmount
            ),
        },
    };
}

export async function getSales(): Promise<Sale[]> {
    const response =
        await apiClient.get<Sale[]>("/sales");

    return response.data.map((sale) => ({
        ...sale,
        totalAmount: Number(sale.totalAmount),
    }));
}

export async function getSaleById(
    saleId: string
): Promise<SaleDetails> {
    const response =
        await apiClient.get<SaleDetails>(
            `/sales/${saleId}`
        );

    return {
        ...response.data,
        totalAmount: Number(
            response.data.totalAmount
        ),
        totalCost: Number(
            response.data.totalCost
        ),
        grossProfit: Number(
            response.data.grossProfit
        ),
        items: response.data.items.map((item) => ({
            ...item,
            unitCost: Number(item.unitCost),
            unitPrice: Number(item.unitPrice),
            totalPrice: Number(item.totalPrice),
            totalCost: Number(item.totalCost),
            grossProfit: Number(item.grossProfit),
        })),
    };
}
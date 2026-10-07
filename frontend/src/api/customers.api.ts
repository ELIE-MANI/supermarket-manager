import apiClient from "./client";

export interface Customer {
    id: string;
    name: string;
    phone: string;
    notes: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface CreateCustomerInput {
    name: string;
    phone: string;
    notes?: string;
}

export async function getCustomers(): Promise<Customer[]> {
    const response = await apiClient.get<{
        customers: Customer[];
    }>("/customers");

    return response.data.customers;
}

export async function createCustomer(
    input: CreateCustomerInput
): Promise<Customer> {
    const response = await apiClient.post<Customer>(
        "/customers",
        input
    );

    return response.data;
}
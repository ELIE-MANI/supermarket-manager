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
    phone?: string;
    notes?: string;
}

export interface CustomerBalance {
    customer: Customer;
    totalCreditSales: number;
    totalPayments: number;
    outstandingBalance: number;
}

export type CustomerPaymentMethod = "CASH" | "MTN_MOMO";

export interface CreateCustomerPaymentInput {
    customerId: string;
    amount: number;
    paymentMethod: CustomerPaymentMethod;
    notes?: string;
}

export interface CustomerPayment {
    id: string;
    customer: Customer;
    amount: number;
    paymentMethod: CustomerPaymentMethod;
    paymentDate: string;
    notes: string | null;
    createdAt: string;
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
    const response = await apiClient.post<{
        message: string;
        customer: Customer;
    }>("/customers", input);

    return response.data.customer;
}

export async function getCustomerById(
    customerId: string
): Promise<Customer> {
    const response = await apiClient.get<{
        customer: Customer;
    }>(`/customers/${customerId}`);

    return response.data.customer;
}

export async function getCustomerBalance(
    customerId: string
): Promise<CustomerBalance> {
    const response = await apiClient.get<CustomerBalance>(
        `/customers/${customerId}/balance`
    );

    return {
        ...response.data,
        totalCreditSales: Number(response.data.totalCreditSales),
        totalPayments: Number(response.data.totalPayments),
        outstandingBalance: Number(response.data.outstandingBalance),
    };
}

export async function createCustomerPayment(
    input: CreateCustomerPaymentInput
): Promise<CustomerPayment> {
    const response = await apiClient.post<{
        message: string;
        payment: CustomerPayment;
    }>("/customers/payments", input);

    return {
        ...response.data.payment,
        amount: Number(response.data.payment.amount),
    };
}

export async function getCustomerPayments(
    customerId: string
): Promise<CustomerPayment[]> {
    const response = await apiClient.get<{
        payments: CustomerPayment[];
    }>(`/customers/${customerId}/payments`);

    return response.data.payments.map((payment) => ({
        ...payment,
        amount: Number(payment.amount),
    }));
}
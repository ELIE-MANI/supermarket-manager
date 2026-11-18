
import { AppDataSource } from "../config/database";

import {
    CustomerPayment,
    CustomerPaymentMethod,
} from "../entities/CustomerPayment";

import { Customer } from "../entities/Customer";
import { Sale, SalePaymentMethod } from "../entities/Sale";

export interface CreateCustomerPaymentInput {
    customerId: string;
    amount: number | string;
    paymentMethod: CustomerPaymentMethod;
    notes?: string;
}

export class CustomerPaymentValidationError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "CustomerPaymentValidationError";
    }
}

const MAX_AMOUNT_CENTS = 999999999999;

function parseAmountCents(value: unknown): number {
    if (
        (typeof value !== "number" && typeof value !== "string") ||
        (typeof value === "string" && !value.trim())
    ) {
        throw new CustomerPaymentValidationError(
            "Amount must be a positive number"
        );
    }

    const number = Number(value);

    if (
        !Number.isFinite(number) ||
        number <= 0 ||
        number > 9999999999.99
    ) {
        throw new CustomerPaymentValidationError(
            "Amount must be a valid positive number"
        );
    }

    const cents = Math.round(number * 100);

    if (cents <= 0 || !Number.isSafeInteger(cents)) {
        throw new CustomerPaymentValidationError(
            "Amount must be at least 0.01"
        );
    }

    return cents;
}

function money(cents: number): string {
    return (cents / 100).toFixed(2);
}

async function calculateBalance(
    manager: Pick<typeof AppDataSource.manager, "createQueryBuilder">,
    businessId: string,
    customerId: string
) {
    const creditSalesResult = await manager
        .createQueryBuilder(Sale, "sale")
        .select(
            "COALESCE(SUM(sale.totalAmount), 0)",
            "total"
        )
        .where("sale.customer_id = :customerId", { customerId })
        .andWhere("sale.businessId = :businessId", { businessId })
        .andWhere("sale.paymentMethod = :paymentMethod", {
            paymentMethod: SalePaymentMethod.CREDIT,
        })
        .getRawOne();

    const paymentsResult = await manager
        .createQueryBuilder(CustomerPayment, "payment")
        .innerJoin("payment.customer", "customer")
        .select(
            "COALESCE(SUM(payment.amount), 0)",
            "total"
        )
        .where("payment.customer_id = :customerId", { customerId })
        .andWhere("customer.businessId = :businessId", { businessId })
        .getRawOne();

    const totalCreditSalesCents = Math.round(
        Number(creditSalesResult?.total ?? 0) * 100
    );

    const totalPaymentsCents = Math.round(
        Number(paymentsResult?.total ?? 0) * 100
    );

    return {
        totalCreditSalesCents,
        totalPaymentsCents,
        outstandingCents:
            totalCreditSalesCents - totalPaymentsCents,
    };
}

export const createCustomerPayment = async (
    businessId: string,
    input: CreateCustomerPaymentInput
): Promise<CustomerPayment> => {
    if (
        !input ||
        !Object.values(CustomerPaymentMethod).includes(input.paymentMethod)
    ) {
        throw new CustomerPaymentValidationError(
            "Payment method must be CASH or MTN_MOMO"
        );
    }

    if (
        input.notes !== undefined &&
        typeof input.notes !== "string"
    ) {
        throw new CustomerPaymentValidationError(
            "Notes must be a string"
        );
    }

    const amountCents = parseAmountCents(input.amount);

    if (amountCents > MAX_AMOUNT_CENTS) {
        throw new CustomerPaymentValidationError(
            "Payment amount exceeds the allowed limit"
        );
    }

    return AppDataSource.transaction(async (manager) => {
        // Lock customer row so concurrent repayments are serialized.
        const customer = await manager.findOne(Customer, {
            where: {
                id: input.customerId,
                businessId,
                isActive: true,
            },
            lock: {
                mode: "pessimistic_write",
            },
        });

        if (!customer) {
            throw new CustomerPaymentValidationError(
                "Customer not found or inactive"
            );
        }

        const balance = await calculateBalance(
            manager,
            businessId,
            customer.id
        );

        if (amountCents > balance.outstandingCents) {
            throw new CustomerPaymentValidationError(
                `Payment amount exceeds outstanding debt. Customer owes ${money(balance.outstandingCents)} RWF`
            );
        }

        const payment = manager.create(CustomerPayment, {
            customer,
            amount: money(amountCents),
            paymentMethod: input.paymentMethod,
            notes: input.notes?.trim() || null,
        });

        return manager.save(CustomerPayment, payment);
    });
};

export const getCustomerBalance = async (
    businessId: string,
    customerId: string
) => {
    const customer = await AppDataSource.getRepository(Customer).findOne({
        where: {
            id: customerId,
            businessId,
            isActive: true,
        },
    });

    if (!customer) {
        throw new Error("Customer not found or inactive");
    }

    const balance = await calculateBalance(
        AppDataSource.manager,
        businessId,
        customerId
    );

    return {
        customer,
        totalCreditSales: money(balance.totalCreditSalesCents),
        totalPayments: money(balance.totalPaymentsCents),
        outstandingBalance: money(balance.outstandingCents),
    };
};

export const getCustomerPayments = async (
    businessId: string,
    customerId: string
): Promise<CustomerPayment[]> => {
    const customer = await AppDataSource.getRepository(Customer).findOne({
        where: {
            id: customerId,
            businessId,
            isActive: true,
        },
    });

    if (!customer) {
        throw new Error("Customer not found or inactive");
    }

    return AppDataSource.getRepository(CustomerPayment).find({
        where: {
            customer: {
                id: customerId,
                businessId,
            },
        },
        relations: {
            customer: true,
        },
        order: {
            paymentDate: "DESC",
        },
    });
};

import { AppDataSource } from "../config/database";

import { CustomerPayment,
    CustomerPaymentMethod
 } from "../entities/CustomerPayment";

 import { Customer } from "../entities/Customer";
 import { Sale, SalePaymentMethod } from "../entities/Sale";

 export interface CreateCustomerPaymentInput {
    customerId: string;
    amount: number;
    paymentMethod: CustomerPaymentMethod;
    notes?: string;
 }

 export const createCustomerPayment = async (
    input: CreateCustomerPaymentInput
 ): Promise<CustomerPayment> => {
    return AppDataSource.transaction(async (manager) => {
        const customer = await manager.findOne(Customer, {
            where: { 
                id: input.customerId,
              isActive: true,
            },
          
        });

        if (!customer) {
            throw new Error("Customer not found or inactive");
        }

        const amount = Number(input.amount);

        if(Number.isNaN(amount) || amount <= 0){
            throw new Error("Amount must be a positive number");
        }

        const creditSalesResult = await manager
        .createQueryBuilder(Sale, "sale")
        .select(
            "COALESCE(SUM(CAST(sale.totalAmount AS NUMERIC)), 0)",
            "total"
        )
       .where('sale.customer_id = :customerId', {
    customerId: customer.id,
            })
        .andWhere("sale.paymentMethod = :paymentMethod", {
            paymentMethod: SalePaymentMethod.CREDIT,
        })
        .getRawOne();

        const paymentsResult = await manager
        .createQueryBuilder(CustomerPayment, "payment")
        .select(
            "COALESCE(SUM(CAST(payment.amount AS NUMERIC)), 0)",
            "total"
        )
       .where('payment.customer_id = :customerId', {
            customerId: customer.id,
        })
        .getRawOne();

        const totalCreditSales = Number(creditSalesResult.total);
        const totalPayments = Number(paymentsResult.total);

        const outstandingBalance = totalCreditSales - totalPayments;

        if (amount > outstandingBalance) {
            throw new Error(
                `Payment amount exceeds outstanding debt. 
                Customer owes ${outstandingBalance.toFixed(2)}RWF`
            );
        }

        const payment = manager.create(CustomerPayment, {
            customer,
            amount: amount.toFixed(2),
            paymentMethod: input.paymentMethod,
            notes: input.notes?.trim() || null,
        });

        return manager.save(CustomerPayment, payment);
    })
 }

 export const getCustomerBalance = async (
    customerId: string
) => {
    const customerRepository =
        AppDataSource.getRepository(Customer);

    const customer = await customerRepository.findOne({
        where: {
            id: customerId,
            isActive: true,
        },
    });

    if (!customer) {
        throw new Error("Customer not found or inactive");
    }

    const creditSalesResult = await AppDataSource
        .getRepository(Sale)
        .createQueryBuilder("sale")
        .select(
            "COALESCE(SUM(CAST(sale.totalAmount AS numeric)), 0)",
            "total"
        )
        .where("sale.customer_id = :customerId", {
            customerId,
        })
        .andWhere("sale.paymentMethod = :paymentMethod", {
            paymentMethod: SalePaymentMethod.CREDIT,
        })
        .getRawOne();

    const paymentsResult = await AppDataSource
        .getRepository(CustomerPayment)
        .createQueryBuilder("payment")
        .select(
            "COALESCE(SUM(CAST(payment.amount AS numeric)), 0)",
            "total"
        )
        .where("payment.customer_id = :customerId", {
            customerId,
        })
        .getRawOne();

    const totalCreditSales = Number(
        creditSalesResult.total
    );

    const totalPayments = Number(
        paymentsResult.total
    );

    const outstandingBalance =
        totalCreditSales - totalPayments;

    return {
        customer,
        totalCreditSales: totalCreditSales.toFixed(2),
        totalPayments: totalPayments.toFixed(2),
        outstandingBalance:
            outstandingBalance.toFixed(2),
    };
};

export const getCustomerPayments = async (
    customerId: string
): Promise<CustomerPayment[]> => {
    const customerRepository =
        AppDataSource.getRepository(Customer);

    const customer = await customerRepository.findOne({
        where: {
            id: customerId,
            isActive: true,
        },
    });

    if (!customer) {
        throw new Error("Customer not found or inactive");
    }

    const paymentRepository =
        AppDataSource.getRepository(CustomerPayment);

    return paymentRepository.find({
        where: {
            customer: {
                id: customerId,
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
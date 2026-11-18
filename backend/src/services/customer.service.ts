
import { AppDataSource } from "../config/database";
import { Customer } from "../entities/Customer";

export interface CreateCustomerInput {
    name: string;
    phone?: string;
    notes?: string;
}

export class CustomerValidationError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "CustomerValidationError";
    }
}

export const createCustomer = async (
    businessId: string,
    input: CreateCustomerInput
): Promise<Customer> => {
    if (!input || typeof input.name !== "string" || !input.name.trim()) {
        throw new CustomerValidationError("Customer name is required");
    }

    const name = input.name.trim();

    if (name.length > 150) {
        throw new CustomerValidationError(
            "Customer name must not exceed 150 characters"
        );
    }

    if (
        input.phone !== undefined &&
        typeof input.phone !== "string"
    ) {
        throw new CustomerValidationError("Phone must be a string");
    }

    if (
        input.notes !== undefined &&
        typeof input.notes !== "string"
    ) {
        throw new CustomerValidationError("Notes must be a string");
    }

    const phone = input.phone?.trim() || null;

    if (phone && phone.length > 30) {
        throw new CustomerValidationError(
            "Phone must not exceed 30 characters"
        );
    }

    const repository = AppDataSource.getRepository(Customer);

    const customer = repository.create({
        businessId,
        name,
        phone,
        notes: input.notes?.trim() || null,
        isActive: true,
    });

    return repository.save(customer);
};

export const getCustomers = async (
    businessId: string
): Promise<Customer[]> => {
    return AppDataSource.getRepository(Customer).find({
        where: {
            businessId,
            isActive: true,
        },
        order: {
            name: "ASC",
        },
    });
};

export const getCustomerById = async (
    businessId: string,
    customerId: string
): Promise<Customer> => {
    const customer = await AppDataSource.getRepository(Customer).findOne({
        where: {
            id: customerId,
            businessId,
            isActive: true,
        },
    });

    if (!customer) {
        throw new Error("Customer not found");
    }

    return customer;
};

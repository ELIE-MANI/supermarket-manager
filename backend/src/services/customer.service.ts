import {AppDataSource} from "../config/database";
import {Customer} from "../entities/Customer";

export interface CreateCustomerInput {
    name: string;
    phone?: string;
    notes?: string;
}

export const createCustomer = async(
    input:CreateCustomerInput
): Promise<Customer> =>{
    const name = input.name.trim();

    if(!name){
        throw new Error("Customer name is required");
    }

    const customerRepository = AppDataSource.getRepository(Customer);

    const customer  = customerRepository.create({
        name,
        phone: input.phone?.trim() || null,
        notes: input.notes?.trim() || null,
        isActive:true
    });

    return customerRepository.save(customer);
};

export const getCustomers = async (): Promise<Customer[]> =>{
    const customerRepository = AppDataSource.getRepository(Customer);

    return customerRepository.find({
       where:{
        isActive:true
       },
       
        order:{
            name:"ASC"
        }
    });
};


export const getCustomerById = async (
    customerId: string
): Promise<Customer> => {
    const customerRepository = AppDataSource.getRepository(Customer);

    const customer = await customerRepository.findOne({
        where: {
            id: customerId,
            isActive: true,
        },
    });

    if (!customer) {
        throw new Error("Customer not found");
    }

    return customer;
};
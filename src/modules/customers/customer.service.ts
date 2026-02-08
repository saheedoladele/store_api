import { AppDataSource } from "../../config/data-source";
import { Customer } from "../../entities/Customer.entity";
import { AppError } from "../../middleware/error.middleware";
import { CreateCustomerDto, UpdateCustomerDto } from "./customer.dto";

export class CustomerService {
  private customerRepository = AppDataSource.getRepository(Customer);

  async createCustomer(data: CreateCustomerDto) {
    const customer = this.customerRepository.create({
      ...data,
      date_of_birth: data.date_of_birth ? new Date(data.date_of_birth) : undefined,
    });

    return this.customerRepository.save(customer);
  }

  async getCustomers(search?: string) {
    const query = this.customerRepository.createQueryBuilder("customer");

    if (search) {
      query.where(
        "(customer.name ILIKE :search OR customer.email ILIKE :search OR customer.phone ILIKE :search)",
        { search: `%${search}%` }
      );
    }

    return query.orderBy("customer.created_at", "DESC").getMany();
  }

  async getCustomerById(id: string) {
    const customer = await this.customerRepository.findOne({
      where: { id },
      relations: ["sales"],
    });

    if (!customer) {
      throw new AppError("Customer not found", 404);
    }

    return customer;
  }

  async updateCustomer(id: string, data: UpdateCustomerDto) {
    const customer = await this.customerRepository.findOne({
      where: { id },
    });

    if (!customer) {
      throw new AppError("Customer not found", 404);
    }

    if (data.date_of_birth) {
      data.date_of_birth = new Date(data.date_of_birth).toISOString() as any;
    }

    Object.assign(customer, data);
    return this.customerRepository.save(customer);
  }

  async deleteCustomer(id: string) {
    const customer = await this.customerRepository.findOne({
      where: { id },
      relations: ["sales"],
    });

    if (!customer) {
      throw new AppError("Customer not found", 404);
    }

    if (customer.sales && customer.sales.length > 0) {
      throw new AppError("Cannot delete customer with associated sales", 400);
    }

    await this.customerRepository.remove(customer);
    return { message: "Customer deleted successfully" };
  }
}

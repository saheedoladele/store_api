import { AppDataSource } from "../../config/data-source";
import { Sale } from "../../entities/Sale.entity";
import { SaleItem } from "../../entities/SaleItem.entity";
import { Product } from "../../entities/Product.entity";
import { ProductVariant } from "../../entities/ProductVariant.entity";
import { Customer } from "../../entities/Customer.entity";
import { StockMovement } from "../../entities/StockMovement.entity";
import { AppError } from "../../middleware/error.middleware";
import { CreateSaleDto } from "./sale.dto";
import { In } from "typeorm";

export class SaleService {
  private saleRepository = AppDataSource.getRepository(Sale);
  private saleItemRepository = AppDataSource.getRepository(SaleItem);
  private productRepository = AppDataSource.getRepository(Product);
  private variantRepository = AppDataSource.getRepository(ProductVariant);
  private customerRepository = AppDataSource.getRepository(Customer);
  private stockMovementRepository = AppDataSource.getRepository(StockMovement);

  async createSale(data: CreateSaleDto, tenantId: string, userId: string) {
    const queryRunner = AppDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Validate customer if provided
      if (data.customer_id) {
        const customer = await this.customerRepository.findOne({
          where: { id: data.customer_id },
        });
        if (!customer) {
          throw new AppError("Customer not found", 404);
        }
      }

      // Validate products and calculate totals
      let subtotal = 0;
      const productIds = data.items.map((item) => item.product_id);
      const products = await this.productRepository.find({
        where: { id: In(productIds), tenant_id: tenantId },
        relations: ["variants"],
      });

      if (products.length !== productIds.length) {
        throw new AppError("One or more products not found", 404);
      }

      const saleItems: SaleItem[] = [];

      for (const item of data.items) {
        const product = products.find((p) => p.id === item.product_id);
        if (!product) {
          throw new AppError(`Product ${item.product_id} not found`, 404);
        }

        // Check variant if provided
        if (item.variant_id) {
          const variant = product.variants?.find((v) => v.id === item.variant_id);
          if (!variant) {
            throw new AppError(`Variant ${item.variant_id} not found`, 404);
          }
          if (variant.stock_quantity < item.quantity) {
            throw new AppError(
              `Insufficient stock for variant ${variant.name}`,
              400
            );
          }
        } else {
          if (product.stock_quantity < item.quantity) {
            throw new AppError(
              `Insufficient stock for product ${product.name}`,
              400
            );
          }
        }

        const unitPrice = item.unit_price;
        const totalPrice = unitPrice * item.quantity;
        subtotal += totalPrice;

        const saleItem = this.saleItemRepository.create({
          product_id: item.product_id,
          variant_id: item.variant_id,
          quantity: item.quantity,
          unit_price: unitPrice,
          total_price: totalPrice,
        });
        saleItems.push(saleItem);
      }

      // Get tax rate from tenant settings (simplified - should fetch from tenant)
      const taxRate = 0.1; // 10% default
      const taxAmount = subtotal * taxRate;
      const discountAmount = data.discount_amount || 0;
      const totalAmount = subtotal + taxAmount - discountAmount;

      // Create sale
      const sale = this.saleRepository.create({
        customer_id: data.customer_id,
        created_by: userId,
        subtotal,
        tax_amount: taxAmount,
        discount_amount: discountAmount,
        total_amount: totalAmount,
        payment_method: data.payment_method,
        status: "completed",
        items: saleItems,
      });

      const savedSale = await queryRunner.manager.save(sale);

      // Update stock quantities
      for (const item of data.items) {
        const product = products.find((p) => p.id === item.product_id);

        if (item.variant_id) {
          const variant = await this.variantRepository.findOne({
            where: { id: item.variant_id },
          });
          if (variant) {
            variant.stock_quantity -= item.quantity;
            await queryRunner.manager.save(variant);
          }
        } else {
          product!.stock_quantity -= item.quantity;
          await queryRunner.manager.save(product!);
        }

        // Create stock movement
        const stockMovement = this.stockMovementRepository.create({
          product_id: item.product_id,
          type: "out",
          quantity: item.quantity,
          reference: `Sale ${savedSale.id}`,
          created_by: userId,
        });
        await queryRunner.manager.save(stockMovement);
      }

      // Update customer stats if customer provided
      if (data.customer_id) {
        const customer = await this.customerRepository.findOne({
          where: { id: data.customer_id },
        });
        if (customer) {
          customer.total_purchases += 1;
          customer.total_spent += totalAmount;
          customer.loyalty_points += Math.floor(totalAmount);
          customer.last_visit = new Date();
          await queryRunner.manager.save(customer);
        }
      }

      await queryRunner.commitTransaction();

      return this.saleRepository.findOne({
        where: { id: savedSale.id },
        relations: ["customer", "items", "items.product", "items.variant", "creator"],
      });
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async getSales(tenantId: string, startDate?: Date, endDate?: Date) {
    const query = this.saleRepository
      .createQueryBuilder("sale")
      .leftJoinAndSelect("sale.customer", "customer")
      .leftJoinAndSelect("sale.items", "items")
      .leftJoinAndSelect("items.product", "product")
      .leftJoinAndSelect("items.variant", "variant")
      .leftJoinAndSelect("sale.creator", "creator")
      .where("creator.tenant_id = :tenantId", { tenantId });

    if (startDate) {
      query.andWhere("sale.created_at >= :startDate", { startDate });
    }
    if (endDate) {
      query.andWhere("sale.created_at <= :endDate", { endDate });
    }

    return query.orderBy("sale.created_at", "DESC").getMany();
  }

  async getSaleById(id: string, tenantId: string) {
    const sale = await this.saleRepository
      .createQueryBuilder("sale")
      .leftJoinAndSelect("sale.customer", "customer")
      .leftJoinAndSelect("sale.items", "items")
      .leftJoinAndSelect("items.product", "product")
      .leftJoinAndSelect("items.variant", "variant")
      .leftJoinAndSelect("sale.creator", "creator")
      .where("sale.id = :id", { id })
      .andWhere("creator.tenant_id = :tenantId", { tenantId })
      .getOne();

    if (!sale) {
      throw new AppError("Sale not found", 404);
    }

    return sale;
  }
}

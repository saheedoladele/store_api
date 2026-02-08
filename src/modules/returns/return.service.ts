import { AppDataSource } from "../../config/data-source";
import { Return } from "../../entities/Return.entity";
import { ReturnItem } from "../../entities/ReturnItem.entity";
import { Sale } from "../../entities/Sale.entity";
import { SaleItem } from "../../entities/SaleItem.entity";
import { Product } from "../../entities/Product.entity";
import { ProductVariant } from "../../entities/ProductVariant.entity";
import { Customer } from "../../entities/Customer.entity";
import { StockMovement } from "../../entities/StockMovement.entity";
import { AppError } from "../../middleware/error.middleware";
import { CreateReturnDto, UpdateReturnStatusDto } from "./return.dto";
import { DataSource } from "typeorm";

export class ReturnService {
  private returnRepository = AppDataSource.getRepository(Return);
  private returnItemRepository = AppDataSource.getRepository(ReturnItem);
  private saleRepository = AppDataSource.getRepository(Sale);
  private saleItemRepository = AppDataSource.getRepository(SaleItem);
  private productRepository = AppDataSource.getRepository(Product);
  private variantRepository = AppDataSource.getRepository(ProductVariant);
  private customerRepository = AppDataSource.getRepository(Customer);
  private stockMovementRepository = AppDataSource.getRepository(StockMovement);

  async createReturn(
    data: CreateReturnDto,
    tenantId: string,
    userId: string
  ) {
    const queryRunner = AppDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Get the sale
      const sale = await this.saleRepository.findOne({
        where: { id: data.sale_id },
        relations: ["items", "items.product", "items.variant", "customer"],
      });

      if (!sale) {
        throw new AppError("Sale not found", 404);
      }

      // Verify sale belongs to tenant (check through products)
      const productIds = sale.items.map((item) => item.product_id);
      const products = await this.productRepository.find({
        where: { id: productIds as any, tenant_id: tenantId },
      });

      if (products.length !== productIds.length) {
        throw new AppError("Sale not found or unauthorized", 404);
      }

      // Validate return items
      const returnItems: ReturnItem[] = [];
      let totalRefundAmount = 0;

      for (const itemDto of data.items) {
        const saleItem = sale.items.find((si) => si.id === itemDto.sale_item_id);
        if (!saleItem) {
          throw new AppError(`Sale item ${itemDto.sale_item_id} not found`, 404);
        }

        // Check if quantity being returned is valid
        if (itemDto.quantity > saleItem.quantity) {
          throw new AppError(
            `Cannot return more items than sold for ${saleItem.product?.name || "item"}`,
            400
          );
        }

        // Calculate refund amount
        const refundAmount = Number(saleItem.unit_price) * itemDto.quantity;
        totalRefundAmount += refundAmount;

        // For exchanges, validate exchange product
        if (data.type === "exchange") {
          if (!itemDto.exchange_product_id) {
            throw new AppError("Exchange product is required for exchange returns", 400);
          }

          const exchangeProduct = await this.productRepository.findOne({
            where: { id: itemDto.exchange_product_id, tenant_id: tenantId },
          });

          if (!exchangeProduct) {
            throw new AppError("Exchange product not found", 404);
          }

          // Check stock availability for exchange
          if (itemDto.exchange_variant_id) {
            const exchangeVariant = await this.variantRepository.findOne({
              where: { id: itemDto.exchange_variant_id },
            });
            if (!exchangeVariant || exchangeVariant.stock_quantity < (itemDto.exchange_quantity || 1)) {
              throw new AppError("Insufficient stock for exchange product", 400);
            }
          } else {
            if (exchangeProduct.stock_quantity < (itemDto.exchange_quantity || 1)) {
              throw new AppError("Insufficient stock for exchange product", 400);
            }
          }
        }

        const returnItem = this.returnItemRepository.create({
          sale_item_id: String(itemDto.sale_item_id),
          product_id: String(saleItem.product_id),
          variant_id: saleItem.variant_id ? String(saleItem.variant_id) : undefined,
          quantity: itemDto.quantity,
          unit_price: Number(saleItem.unit_price),
          refund_amount: refundAmount,
          exchange_product_id: itemDto.exchange_product_id ? String(itemDto.exchange_product_id) : undefined,
          exchange_variant_id: itemDto.exchange_variant_id ? String(itemDto.exchange_variant_id) : undefined,
          exchange_quantity: itemDto.exchange_quantity,
        });

        returnItems.push(returnItem);
      }

      // Create return
      const returnEntity = this.returnRepository.create({
        sale_id: String(data.sale_id),
        customer_id: sale.customer_id ? String(sale.customer_id) : undefined,
        created_by: String(userId),
        type: data.type,
        refund_amount: totalRefundAmount,
        refund_method: data.refund_method || "cash",
        status: "pending",
        reason: data.reason,
        notes: data.notes,
        items: returnItems,
      });

      // Save return first
      const savedReturn = await queryRunner.manager.save(returnEntity);

      // Then save return items with the return_id
      for (const returnItem of returnItems) {
        returnItem.return_id = savedReturn.id;
        await queryRunner.manager.save(returnItem);
      }

      await queryRunner.commitTransaction();

      return this.returnRepository.findOne({
        where: { id: savedReturn.id },
        relations: [
          "sale",
          "sale.items",
          "sale.items.product",
          "sale.customer",
          "customer",
          "items",
          "items.sale_item",
          "items.product",
          "items.variant",
          "items.exchange_product",
          "items.exchange_variant",
          "creator",
        ],
      });
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async approveReturn(returnId: string, tenantId: string, userId: string) {
    const queryRunner = AppDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const returnEntity = await this.returnRepository.findOne({
        where: { id: returnId },
        relations: [
          "items",
          "items.sale_item",
          "items.product",
          "items.variant",
          "items.exchange_product",
          "items.exchange_variant",
          "sale",
        ],
      });

      if (!returnEntity) {
        throw new AppError("Return not found", 404);
      }

      // Verify return belongs to tenant
      const productIds = returnEntity.items.map((item) => item.product_id);
      const products = await this.productRepository.find({
        where: { id: productIds as any, tenant_id: tenantId },
      });

      if (products.length !== productIds.length) {
        throw new AppError("Return not found or unauthorized", 404);
      }

      if (returnEntity.status !== "pending") {
        throw new AppError("Return is not in pending status", 400);
      }

      // Update stock for returned items
      for (const item of returnEntity.items) {
        const product = await this.productRepository.findOne({
          where: { id: item.product_id },
        });

        if (!product) continue;

        if (item.variant_id) {
          const variant = await this.variantRepository.findOne({
            where: { id: item.variant_id },
          });
          if (variant) {
            variant.stock_quantity += item.quantity;
            await queryRunner.manager.save(variant);
          }
        } else {
          product.stock_quantity += item.quantity;
          await queryRunner.manager.save(product);
        }

        // Create stock movement for return
        const stockMovement = this.stockMovementRepository.create({
          product_id: item.product_id,
          type: "in",
          quantity: item.quantity,
          reference: `Return ${returnEntity.id}`,
          created_by: userId,
        });
        await queryRunner.manager.save(stockMovement);
      }

      // Handle exchanges - reduce stock for exchange products
      if (returnEntity.type === "exchange") {
        for (const item of returnEntity.items) {
          if (item.exchange_product_id) {
            const exchangeProduct = await this.productRepository.findOne({
              where: { id: item.exchange_product_id },
            });

            if (!exchangeProduct) continue;

            const exchangeQty = item.exchange_quantity || item.quantity;

            if (item.exchange_variant_id) {
              const exchangeVariant = await this.variantRepository.findOne({
                where: { id: item.exchange_variant_id },
              });
              if (exchangeVariant) {
                exchangeVariant.stock_quantity -= exchangeQty;
                await queryRunner.manager.save(exchangeVariant);
              }
            } else {
              exchangeProduct.stock_quantity -= exchangeQty;
              await queryRunner.manager.save(exchangeProduct);
            }

            // Create stock movement for exchange
            const stockMovement = this.stockMovementRepository.create({
              product_id: item.exchange_product_id,
              type: "out",
              quantity: exchangeQty,
              reference: `Exchange ${returnEntity.id}`,
              created_by: userId,
            });
            await queryRunner.manager.save(stockMovement);
          }
        }
      }

      // Update return status
      returnEntity.status = "approved";
      await queryRunner.manager.save(returnEntity);

      // Update customer stats if applicable
      if (returnEntity.customer_id) {
        const customer = await this.customerRepository.findOne({
          where: { id: returnEntity.customer_id },
        });
        if (customer) {
          customer.total_spent = Math.max(0, Number(customer.total_spent) - Number(returnEntity.refund_amount));
          await queryRunner.manager.save(customer);
        }
      }

      // Update sale status if full return
      if (returnEntity.type === "full_return") {
        returnEntity.sale.status = "refunded";
        await queryRunner.manager.save(returnEntity.sale);
      }

      await queryRunner.commitTransaction();

      return this.returnRepository.findOne({
        where: { id: returnEntity.id },
        relations: [
          "sale",
          "sale.items",
          "sale.items.product",
          "sale.customer",
          "customer",
          "items",
          "items.sale_item",
          "items.product",
          "items.variant",
          "items.exchange_product",
          "items.exchange_variant",
          "creator",
        ],
      });
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async getReturns(tenantId: string, startDate?: Date, endDate?: Date) {
    // Get all products for this tenant
    const products = await this.productRepository.find({
      where: { tenant_id: tenantId },
      select: ["id"],
    });

    const productIds = products.map((p) => p.id);

    if (productIds.length === 0) {
      return [];
    }

    // Get returns that have items with products belonging to this tenant
    const queryBuilder = this.returnRepository
      .createQueryBuilder("return")
      .leftJoinAndSelect("return.sale", "sale")
      .leftJoinAndSelect("return.customer", "customer")
      .leftJoinAndSelect("return.items", "items")
      .leftJoinAndSelect("items.product", "product")
      .leftJoinAndSelect("items.variant", "variant")
      .leftJoinAndSelect("items.exchange_product", "exchange_product")
      .leftJoinAndSelect("items.exchange_variant", "exchange_variant")
      .leftJoinAndSelect("return.creator", "creator")
      .where("product.id IN (:...productIds)", { productIds });

    if (startDate) {
      queryBuilder.andWhere("return.created_at >= :startDate", { startDate });
    }

    if (endDate) {
      queryBuilder.andWhere("return.created_at <= :endDate", { endDate });
    }

    queryBuilder.orderBy("return.created_at", "DESC");

    return queryBuilder.getMany();
  }

  async getReturnById(returnId: string, tenantId: string) {
    const returnEntity = await this.returnRepository.findOne({
      where: { id: returnId },
      relations: [
        "sale",
        "sale.items",
        "sale.items.product",
        "sale.customer",
        "customer",
        "items",
        "items.sale_item",
        "items.product",
        "items.variant",
        "items.exchange_product",
        "items.exchange_variant",
        "creator",
      ],
    });

    if (!returnEntity) {
      throw new AppError("Return not found", 404);
    }

    // Verify return belongs to tenant
    const productIds = returnEntity.items.map((item) => item.product_id);
    const products = await this.productRepository.find({
      where: { id: productIds as any, tenant_id: tenantId },
    });

    if (products.length !== productIds.length) {
      throw new AppError("Return not found or unauthorized", 404);
    }

    return returnEntity;
  }

  async updateReturnStatus(
    returnId: string,
    data: UpdateReturnStatusDto,
    tenantId: string,
    userId: string
  ) {
    const returnEntity = await this.getReturnById(returnId, tenantId);

    if (data.status === "approved" && returnEntity.status === "pending") {
      // Use approveReturn method which handles stock updates
      return this.approveReturn(returnId, tenantId, userId);
    }

    returnEntity.status = data.status;
    if (data.notes) {
      returnEntity.notes = data.notes;
    }

    await this.returnRepository.save(returnEntity);

    return this.getReturnById(returnId, tenantId);
  }
}

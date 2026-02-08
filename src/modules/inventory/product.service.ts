import { AppDataSource } from "../../config/data-source";
import { Product } from "../../entities/Product.entity";
import { ProductVariant } from "../../entities/ProductVariant.entity";
import { StockMovement } from "../../entities/StockMovement.entity";
import { AppError } from "../../middleware/error.middleware";
import { CreateProductDto, UpdateProductDto } from "./product.dto";
import { AuthRequest } from "../../middleware/auth.middleware";

export class ProductService {
  private productRepository = AppDataSource.getRepository(Product);
  private variantRepository = AppDataSource.getRepository(ProductVariant);
  private stockMovementRepository = AppDataSource.getRepository(StockMovement);

  async createProduct(data: CreateProductDto, tenantId: string, userId: string) {
    // Check if SKU already exists
    const existingProduct = await this.productRepository.findOne({
      where: { sku: data.sku, tenant_id: tenantId },
    });

    if (existingProduct) {
      throw new AppError("Product with this SKU already exists", 400);
    }

    const product = this.productRepository.create({
      ...data,
      tenant_id: tenantId,
      min_stock_level: data.min_stock_level || 0,
      is_active: data.is_active !== undefined ? data.is_active : true,
    });

    const savedProduct = await this.productRepository.save(product);

    // Create variants if provided
    if (data.variants && data.variants.length > 0) {
      const variants = data.variants.map((variant) =>
        this.variantRepository.create({
          ...variant,
          product_id: savedProduct.id,
        })
      );
      await this.variantRepository.save(variants);
    }

    // Create initial stock movement
    if (data.stock_quantity > 0) {
      const stockMovement = this.stockMovementRepository.create({
        product_id: savedProduct.id,
        type: "in",
        quantity: data.stock_quantity,
        reference: "Initial Stock",
        created_by: userId,
      });
      await this.stockMovementRepository.save(stockMovement);
    }

    return this.productRepository.findOne({
      where: { id: savedProduct.id },
      relations: ["category", "variants"],
    });
  }

  async getProducts(tenantId: string, categoryId?: string) {
    const where: any = { tenant_id: tenantId };
    if (categoryId) {
      where.category_id = categoryId;
    }

    return this.productRepository.find({
      where,
      relations: ["category", "variants"],
      order: { created_at: "DESC" },
    });
  }

  async getProductById(id: string, tenantId: string) {
    const product = await this.productRepository.findOne({
      where: { id, tenant_id: tenantId },
      relations: ["category", "variants", "stock_movements"],
    });

    if (!product) {
      throw new AppError("Product not found", 404);
    }

    return product;
  }

  async updateProduct(
    id: string,
    data: UpdateProductDto,
    tenantId: string,
    userId: string
  ) {
    const product = await this.productRepository.findOne({
      where: { id, tenant_id: tenantId },
    });

    if (!product) {
      throw new AppError("Product not found", 404);
    }

    // Track stock changes
    if (data.stock_quantity !== undefined && data.stock_quantity !== product.stock_quantity) {
      const quantityDiff = data.stock_quantity - product.stock_quantity;
      const stockMovement = this.stockMovementRepository.create({
        product_id: id,
        type: quantityDiff > 0 ? "in" : "out",
        quantity: Math.abs(quantityDiff),
        reference: "Stock Adjustment",
        notes: `Updated from ${product.stock_quantity} to ${data.stock_quantity}`,
        created_by: userId,
      });
      await this.stockMovementRepository.save(stockMovement);
    }

    // Handle variants if provided
    if (data.variants !== undefined) {
      // Get existing variants
      const existingVariants = await this.variantRepository.find({
        where: { product_id: id },
      });

      // Extract variant IDs from the incoming data (only valid UUIDs)
      const incomingVariantIds = data.variants
        .map((v) => v.id)
        .filter((id): id is string => !!id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id));

      // Delete variants that are not in the incoming list
      const variantsToDelete = existingVariants.filter(
        (existing) => !incomingVariantIds.includes(existing.id)
      );
      if (variantsToDelete.length > 0) {
        await this.variantRepository.remove(variantsToDelete);
      }

      // Update or create variants
      for (const variantData of data.variants) {
        if (variantData.id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(variantData.id)) {
          // Update existing variant
          const existingVariant = await this.variantRepository.findOne({
            where: { id: variantData.id, product_id: id },
          });
          if (existingVariant) {
            Object.assign(existingVariant, {
              name: variantData.name,
              sku: variantData.sku,
              price: variantData.price,
              cost: variantData.cost,
              stock_quantity: variantData.stock_quantity,
              attributes: variantData.attributes || {},
            });
            await this.variantRepository.save(existingVariant);
          }
        } else {
          // Create new variant (no id or invalid id)
          const newVariant = this.variantRepository.create({
            product_id: id,
            name: variantData.name,
            sku: variantData.sku,
            price: variantData.price,
            cost: variantData.cost,
            stock_quantity: variantData.stock_quantity,
            attributes: variantData.attributes || {},
          });
          await this.variantRepository.save(newVariant);
        }
      }
    }

    // Remove variants from data before assigning to product (variants are handled separately)
    const { variants, ...productData } = data;
    Object.assign(product, productData);
    const savedProduct = await this.productRepository.save(product);

    // Return product with variants
    return this.productRepository.findOne({
      where: { id: savedProduct.id },
      relations: ["category", "variants"],
    });
  }

  async deleteProduct(id: string, tenantId: string) {
    const product = await this.productRepository.findOne({
      where: { id, tenant_id: tenantId },
    });

    if (!product) {
      throw new AppError("Product not found", 404);
    }

    await this.productRepository.remove(product);
    return { message: "Product deleted successfully" };
  }

  async getLowStockProducts(tenantId: string) {
    return this.productRepository
      .createQueryBuilder("product")
      .where("product.tenant_id = :tenantId", { tenantId })
      .andWhere("product.stock_quantity <= product.min_stock_level")
      .andWhere("product.is_active = :isActive", { isActive: true })
      .getMany();
  }
}

import { AppDataSource } from "../../config/data-source";
import { Sale } from "../../entities/Sale.entity";
import { Product } from "../../entities/Product.entity";
import { Customer } from "../../entities/Customer.entity";
import { In } from "typeorm";

export class ReportsService {
  private saleRepository = AppDataSource.getRepository(Sale);
  private productRepository = AppDataSource.getRepository(Product);
  private customerRepository = AppDataSource.getRepository(Customer);

  async getDashboardStats(tenantId: string, startDate?: Date, endDate?: Date) {
    // Default to current month if no dates provided
    const now = new Date();
    const currentMonthStart = startDate || new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthEnd = endDate || new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
    
    // Previous month for comparison
    const previousMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const previousMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

    // Get current period sales
    const currentSalesQuery = this.saleRepository
      .createQueryBuilder("sale")
      .leftJoinAndSelect("sale.items", "items")
      .leftJoinAndSelect("items.product", "product")
      .leftJoinAndSelect("sale.creator", "creator")
      .where("creator.tenant_id = :tenantId", { tenantId })
      .andWhere("sale.created_at BETWEEN :startDate AND :endDate", {
        startDate: currentMonthStart,
        endDate: currentMonthEnd,
      });

    const currentSales = await currentSalesQuery.getMany();
    const currentTotalRevenue = currentSales.reduce(
      (sum, sale) => sum + Number(sale.total_amount),
      0
    );
    const currentTotalOrders = currentSales.length;

    // Get previous period sales for comparison
    const previousSalesQuery = this.saleRepository
      .createQueryBuilder("sale")
      .leftJoinAndSelect("sale.items", "items")
      .leftJoinAndSelect("items.product", "product")
      .leftJoinAndSelect("sale.creator", "creator")
      .where("creator.tenant_id = :tenantId", { tenantId })
      .andWhere("sale.created_at BETWEEN :startDate AND :endDate", {
        startDate: previousMonthStart,
        endDate: previousMonthEnd,
      });

    const previousSales = await previousSalesQuery.getMany();
    const previousTotalRevenue = previousSales.reduce(
      (sum, sale) => sum + Number(sale.total_amount),
      0
    );
    const previousTotalOrders = previousSales.length;

    // Calculate percentage changes
    const revenueChange = previousTotalRevenue > 0
      ? ((currentTotalRevenue - previousTotalRevenue) / previousTotalRevenue) * 100
      : currentTotalRevenue > 0 ? 100 : 0;
    
    const ordersChange = previousTotalOrders > 0
      ? ((currentTotalOrders - previousTotalOrders) / previousTotalOrders) * 100
      : currentTotalOrders > 0 ? 100 : 0;

    // Get product stats
    const products = await this.productRepository.find({
      where: { tenant_id: tenantId },
    });
    const totalProducts = products.length;
    const lowStockProducts = products.filter(
      (p) => p.stock_quantity <= p.min_stock_level
    ).length;
    const totalInventoryValue = products.reduce(
      (sum, p) => sum + Number(p.price) * p.stock_quantity,
      0
    );

    // Get previous month product count for comparison
    const previousMonthProducts = await this.productRepository
      .createQueryBuilder("product")
      .where("product.tenant_id = :tenantId", { tenantId })
      .andWhere("product.created_at <= :endDate", { endDate: previousMonthEnd })
      .getCount();
    
    const productsChange = previousMonthProducts > 0
      ? ((totalProducts - previousMonthProducts) / previousMonthProducts) * 100
      : totalProducts > 0 ? 100 : 0;

    // Get customer stats - customers are associated through sales
    // Get unique customers who have made purchases through this tenant's sales
    const tenantCustomerIds = await this.saleRepository
      .createQueryBuilder("sale")
      .leftJoin("sale.creator", "creator")
      .leftJoin("sale.customer", "customer")
      .select("DISTINCT customer.id", "customer_id")
      .where("creator.tenant_id = :tenantId", { tenantId })
      .andWhere("customer.id IS NOT NULL")
      .getRawMany();

    const uniqueCustomerIds = tenantCustomerIds
      .map((row) => row.customer_id)
      .filter((id) => id !== null);
    const totalCustomers = uniqueCustomerIds.length;

    // Get active customers
    let activeCustomers = 0;
    if (uniqueCustomerIds.length > 0) {
      const customers = await this.customerRepository.find({
        where: { id: In(uniqueCustomerIds), is_active: true },
      });
      activeCustomers = customers.length;
    }

    // Get previous month customer count for comparison
    const previousMonthCustomerIds = await this.saleRepository
      .createQueryBuilder("sale")
      .leftJoin("sale.creator", "creator")
      .leftJoin("sale.customer", "customer")
      .select("DISTINCT customer.id", "customer_id")
      .where("creator.tenant_id = :tenantId", { tenantId })
      .andWhere("customer.id IS NOT NULL")
      .andWhere("sale.created_at <= :endDate", { endDate: previousMonthEnd })
      .getRawMany();

    const previousMonthCustomers = previousMonthCustomerIds
      .map((row) => row.customer_id)
      .filter((id) => id !== null).length;
    
    const customersChange = previousMonthCustomers > 0
      ? ((totalCustomers - previousMonthCustomers) / previousMonthCustomers) * 100
      : totalCustomers > 0 ? 100 : 0;

    return {
      total_revenue: currentTotalRevenue,
      revenue_change: revenueChange,
      total_orders: currentTotalOrders,
      orders_change: ordersChange,
      total_products: totalProducts,
      products_change: productsChange,
      total_customers: totalCustomers,
      customers_change: customersChange,
      low_stock_count: lowStockProducts,
      total_inventory_value: totalInventoryValue,
      average_order_value: currentTotalOrders > 0 ? currentTotalRevenue / currentTotalOrders : 0,
      active_customers: activeCustomers,
    };
  }

  async getSalesReport(tenantId: string, startDate?: Date, endDate?: Date) {
    const query = this.saleRepository
      .createQueryBuilder("sale")
      .leftJoinAndSelect("sale.customer", "customer")
      .leftJoinAndSelect("sale.items", "items")
      .leftJoinAndSelect("items.product", "product")
      .leftJoinAndSelect("items.variant", "variant")
      .leftJoinAndSelect("sale.creator", "creator")
      .where("creator.tenant_id = :tenantId", { tenantId });

    if (startDate && endDate) {
      query.andWhere("sale.created_at BETWEEN :startDate AND :endDate", {
        startDate,
        endDate,
      });
    } else if (startDate) {
      query.andWhere("sale.created_at >= :startDate", { startDate });
    } else if (endDate) {
      query.andWhere("sale.created_at <= :endDate", { endDate });
    }

    return query.orderBy("sale.created_at", "DESC").getMany();
  }

  async getTopProducts(tenantId: string, limit: number = 10) {
    const products = await this.productRepository
      .createQueryBuilder("product")
      .leftJoin("sale_items", "saleItem", "saleItem.product_id = product.id")
      .select("product.id", "id")
      .addSelect("product.name", "name")
      .addSelect("COALESCE(SUM(saleItem.quantity), 0)", "totalQuantity")
      .addSelect("COALESCE(SUM(saleItem.total_price), 0)", "totalRevenue")
      .where("product.tenant_id = :tenantId", { tenantId })
      .groupBy("product.id")
      .orderBy("totalQuantity", "DESC")
      .limit(limit)
      .getRawMany();

    return products;
  }
}

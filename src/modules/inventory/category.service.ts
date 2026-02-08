import { AppDataSource } from "../../config/data-source";
import { Category } from "../../entities/Category.entity";
import { AppError } from "../../middleware/error.middleware";
import { CreateCategoryDto, UpdateCategoryDto } from "./category.dto";

export class CategoryService {
  private categoryRepository = AppDataSource.getRepository(Category);

  async createCategory(data: CreateCategoryDto, tenantId: string) {
    const category = this.categoryRepository.create({
      ...data,
      tenant_id: tenantId,
    });

    return this.categoryRepository.save(category);
  }

  async getCategories(tenantId: string) {
    return this.categoryRepository.find({
      where: { tenant_id: tenantId },
      relations: ["parent", "children"],
      order: { name: "ASC" },
    });
  }

  async getCategoryById(id: string, tenantId: string) {
    const category = await this.categoryRepository.findOne({
      where: { id, tenant_id: tenantId },
      relations: ["parent", "children", "products"],
    });

    if (!category) {
      throw new AppError("Category not found", 404);
    }

    return category;
  }

  async updateCategory(id: string, data: UpdateCategoryDto, tenantId: string) {
    const category = await this.categoryRepository.findOne({
      where: { id, tenant_id: tenantId },
    });

    if (!category) {
      throw new AppError("Category not found", 404);
    }

    Object.assign(category, data);
    return this.categoryRepository.save(category);
  }

  async deleteCategory(id: string, tenantId: string) {
    const category = await this.categoryRepository.findOne({
      where: { id, tenant_id: tenantId },
      relations: ["products", "children"],
    });

    if (!category) {
      throw new AppError("Category not found", 404);
    }

    // Check for sub-categories (children)
    if (category.children && category.children.length > 0) {
      const subCategoryNames = category.children.map((child) => child.name).join(", ");
      throw new AppError(
        `Cannot delete category "${category.name}" because it has ${category.children.length} sub-categor${category.children.length === 1 ? "y" : "ies"}: ${subCategoryNames}. Please delete or reassign the sub-categories first.`,
        400
      );
    }

    // Check for associated products
    if (category.products && category.products.length > 0) {
      throw new AppError(
        `Cannot delete category "${category.name}" because it has ${category.products.length} associated product${category.products.length === 1 ? "" : "s"}. Please remove or reassign the products first.`,
        400
      );
    }

    await this.categoryRepository.remove(category);
    return { message: "Category deleted successfully" };
  }
}

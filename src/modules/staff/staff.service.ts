import { AppDataSource } from "../../config/data-source";
import { Staff } from "../../entities/Staff.entity";
import { User } from "../../entities/User.entity";
import { AppError } from "../../middleware/error.middleware";
import { CreateStaffDto, UpdateStaffDto } from "./staff.dto";
import { hashPassword } from "../../utils/password.util";

export class StaffService {
  private staffRepository = AppDataSource.getRepository(Staff);
  private userRepository = AppDataSource.getRepository(User);

  async createStaff(data: CreateStaffDto, tenantId: string) {
    // Check if email already exists in staff
    const existingStaff = await this.staffRepository.findOne({
      where: { email: data.email },
    });

    if (existingStaff) {
      throw new AppError("Staff with this email already exists", 400);
    }

    // Check if email already exists in users
    const existingUser = await this.userRepository.findOne({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new AppError("User with this email already exists", 400);
    }

    const staff = this.staffRepository.create({
      ...data,
      tenant_id: tenantId,
      hire_date: new Date(data.hire_date),
      permissions: data.permissions || [],
    });

    const savedStaff = await this.staffRepository.save(staff);

    // Create user account if requested and password provided
    if (data.create_user_account && data.password) {
      const hashedPassword = await hashPassword(data.password);
      const user = this.userRepository.create({
        email: data.email,
        password: hashedPassword,
        name: data.name,
        role: "staff",
        tenant_id: tenantId,
        staff_id: savedStaff.id,
        permissions: data.permissions || [],
      });

      await this.userRepository.save(user);
    }

    return savedStaff;
  }

  async getStaff(tenantId: string) {
    return this.staffRepository.find({
      where: { tenant_id: tenantId },
      order: { created_at: "DESC" },
    });
  }

  async getStaffById(id: string, tenantId: string) {
    const staff = await this.staffRepository.findOne({
      where: { id, tenant_id: tenantId },
    });

    if (!staff) {
      throw new AppError("Staff not found", 404);
    }

    return staff;
  }

  async updateStaff(id: string, data: UpdateStaffDto, tenantId: string) {
    const staff = await this.staffRepository.findOne({
      where: { id, tenant_id: tenantId },
    });

    if (!staff) {
      throw new AppError("Staff not found", 404);
    }

    if (data.hire_date) {
      data.hire_date = new Date(data.hire_date).toISOString() as any;
    }

    Object.assign(staff, data);
    return this.staffRepository.save(staff);
  }

  async deleteStaff(id: string, tenantId: string) {
    const staff = await this.staffRepository.findOne({
      where: { id, tenant_id: tenantId },
    });

    if (!staff) {
      throw new AppError("Staff not found", 404);
    }

    await this.staffRepository.remove(staff);
    return { message: "Staff deleted successfully" };
  }
}

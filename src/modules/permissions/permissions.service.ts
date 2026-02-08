import { AppDataSource } from "../../config/data-source";
import { Staff } from "../../entities/Staff.entity";
import { User } from "../../entities/User.entity";
import { AppError } from "../../middleware/error.middleware";
import { UpdatePermissionsDto } from "./permissions.dto";

export class PermissionsService {
  private staffRepository = AppDataSource.getRepository(Staff);
  private userRepository = AppDataSource.getRepository(User);

  async updateStaffPermissions(
    staffId: string,
    data: UpdatePermissionsDto,
    tenantId: string
  ) {
    const staff = await this.staffRepository.findOne({
      where: { id: staffId, tenant_id: tenantId },
    });

    if (!staff) {
      throw new AppError("Staff not found", 404);
    }

    staff.permissions = data.permissions;
    return this.staffRepository.save(staff);
  }

  async updateUserPermissions(
    userId: string,
    data: UpdatePermissionsDto,
    tenantId: string
  ) {
    const user = await this.userRepository.findOne({
      where: { id: userId, tenant_id: tenantId },
    });

    if (!user) {
      throw new AppError("User not found", 404);
    }

    // Prevent updating permissions for owner/admin roles
    if (user.role === "owner" || user.role === "admin") {
      throw new AppError("Cannot update permissions for owner/admin users", 403);
    }

    user.permissions = data.permissions;
    return this.userRepository.save(user);
  }

  async getStaffPermissions(staffId: string, tenantId: string) {
    const staff = await this.staffRepository.findOne({
      where: { id: staffId, tenant_id: tenantId },
    });

    if (!staff) {
      throw new AppError("Staff not found", 404);
    }

    return staff.permissions || [];
  }

  async getUserPermissions(userId: string, tenantId: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId, tenant_id: tenantId },
    });

    if (!user) {
      throw new AppError("User not found", 404);
    }

    return user.permissions || [];
  }
}

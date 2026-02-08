import { AppDataSource } from "../../config/data-source";
import { User } from "../../entities/User.entity";
import { Tenant } from "../../entities/Tenant.entity";
import { hashPassword, comparePassword } from "../../utils/password.util";
import { generateToken } from "../../utils/jwt.util";
import { AppError } from "../../middleware/error.middleware";
import { LoginDto, RegisterDto, ForgotPasswordDto, ResetPasswordDto } from "./auth.dto";
import { emailService } from "../../services/email.service";
import crypto from "crypto";

export class AuthService {
  private userRepository = AppDataSource.getRepository(User);
  private tenantRepository = AppDataSource.getRepository(Tenant);

  async register(data: RegisterDto) {
    const { email, password, name, tenantName } = data;

    // Check if user already exists
    const existingUser = await this.userRepository.findOne({
      where: { email },
    });

    if (existingUser) {
      throw new AppError("User with this email already exists", 400);
    }

    // Create tenant
    const tenantSlug = tenantName.toLowerCase().replace(/\s+/g, "-");
    const existingTenant = await this.tenantRepository.findOne({
      where: { slug: tenantSlug },
    });

    if (existingTenant) {
      throw new AppError("Tenant with this name already exists", 400);
    }

    const tenant = this.tenantRepository.create({
      name: tenantName,
      slug: tenantSlug,
      settings: {
        // General Settings
        currency: "USD",
        timezone: "America/New_York",
        date_format: "MM/DD/YYYY",
        business_address: "",
        business_phone: "",
        business_email: email,
        operating_hours: {
          monday: { open: "09:00", close: "17:00", closed: false },
          tuesday: { open: "09:00", close: "17:00", closed: false },
          wednesday: { open: "09:00", close: "17:00", closed: false },
          thursday: { open: "09:00", close: "17:00", closed: false },
          friday: { open: "09:00", close: "17:00", closed: false },
          saturday: { open: "10:00", close: "16:00", closed: false },
          sunday: { open: "10:00", close: "16:00", closed: true },
        },
        // POS Settings
        tax_rate: 8.5,
        receipt_footer: "Thank you for your business!",
        auto_print_receipt: true,
        require_customer_info: false,
        default_payment_method: "cash",
        quick_sale_enabled: true,
        // Inventory Settings
        low_stock_threshold: 10,
        auto_reorder: false,
        reorder_point: 5,
        track_serial_numbers: false,
        enable_barcode_scanning: true,
        // Notification Settings
        email_notifications: true,
        sms_notifications: false,
        low_stock_alerts: true,
        daily_sales_report: false,
        invoice_reminders: false,
        // Integration Settings
        stripe_enabled: false,
        stripe_public_key: "",
        email_service_enabled: false,
        backup_enabled: false,
        api_access_enabled: false,
      },
      subscription: {
        plan: "free",
        status: "active",
        current_period_end: new Date(
          Date.now() + 30 * 24 * 60 * 60 * 1000
        ).toISOString(),
      },
    });

    await this.tenantRepository.save(tenant);

    // Create user
    const hashedPassword = await hashPassword(password);
    const user = this.userRepository.create({
      email,
      password: hashedPassword,
      name,
      role: "owner",
      tenant_id: tenant.id,
      permissions: ["all"],
    });

    await this.userRepository.save(user);

    const token = generateToken(user.id, user.email);

    // Send welcome email (non-blocking)
    emailService.sendWelcomeEmail(user.email, user.name, tenant.name).catch((error) => {
      console.error("Failed to send welcome email:", error);
      // Don't throw error - registration should succeed even if email fails
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        tenant_id: user.tenant_id,
        permissions: user.permissions,
        created_at: user.created_at,
      },
      tenant,
      token,
    };
  }

  async login(data: LoginDto) {
    const { email, password, two_factor_code } = data;

    const user = await this.userRepository.findOne({
      where: { email },
      relations: ["tenant"],
    });

    if (!user) {
      throw new AppError("Invalid email or password", 401);
    }

    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      throw new AppError("Invalid email or password", 401);
    }

    // If user is linked to a staff member, sync permissions from staff
    if (user.staff_id) {
      const { Staff } = await import("../../entities/Staff.entity");
      const staffRepository = AppDataSource.getRepository(Staff);
      const staff = await staffRepository.findOne({
        where: { id: user.staff_id },
      });

      if (staff) {
        // Check if staff is active
        if (staff.status !== "active") {
          throw new AppError("Your account is inactive. Please contact your administrator.", 403);
        }

        // Sync permissions from staff to user
        user.permissions = staff.permissions || [];
        await this.userRepository.save(user);

        // Update last login
        staff.last_login = new Date();
        await staffRepository.save(staff);
      }
    }

    // Check if 2FA is enabled
    if (user.two_factor_enabled) {
      if (!two_factor_code) {
        // Return a temporary token that requires 2FA verification
        const tempToken = generateToken(user.id, user.email, "15m"); // Short-lived token
        return {
          requiresTwoFactor: true,
          tempToken,
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            tenant_id: user.tenant_id,
            permissions: user.permissions,
            created_at: user.created_at,
          },
        };
      }

      // Verify 2FA code
      const { verifyTwoFactorToken } = await import("../../utils/two-factor.util");
      const isValidCode = verifyTwoFactorToken(user.two_factor_secret!, two_factor_code);

      // If code is invalid, check backup codes
      if (!isValidCode && user.two_factor_backup_codes) {
        const backupCodeIndex = user.two_factor_backup_codes.indexOf(two_factor_code);
        if (backupCodeIndex === -1) {
          throw new AppError("Invalid two-factor authentication code", 401);
        }
        // Remove used backup code
        user.two_factor_backup_codes.splice(backupCodeIndex, 1);
        await this.userRepository.save(user);
      } else if (!isValidCode) {
        throw new AppError("Invalid two-factor authentication code", 401);
      }
    }

    const token = generateToken(user.id, user.email);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        tenant_id: user.tenant_id,
        permissions: user.permissions,
        created_at: user.created_at,
      },
      tenant: user.tenant,
      token,
    };
  }

  async forgotPassword(data: ForgotPasswordDto) {
    const { email } = data;

    const user = await this.userRepository.findOne({
      where: { email },
    });

    // Don't reveal if user exists or not for security
    if (!user) {
      // Return success even if user doesn't exist to prevent email enumeration
      return { message: "If an account exists with this email, a password reset link has been sent." };
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString("hex");
    const resetTokenExpiry = new Date();
    resetTokenExpiry.setHours(resetTokenExpiry.getHours() + 1); // Token expires in 1 hour

    user.reset_password_token = resetToken;
    user.reset_password_expires = resetTokenExpiry;
    await this.userRepository.save(user);

    const resetUrl = `${process.env.FRONTEND_URL || "http://localhost:8080"}/reset-password?token=${resetToken}`;
    
    // Send password reset email
    try {
      await emailService.sendPasswordResetEmail(user.email, resetUrl, user.name);
    } catch (error) {
      console.error("Failed to send password reset email:", error);
      // In development, log the reset link as fallback
      if (process.env.NODE_ENV === "development") {
        console.log("Password reset link (email failed):", resetUrl);
      }
      // Don't throw error - we still want to return success message for security
    }

    return { message: "If an account exists with this email, a password reset link has been sent." };
  }

  async resetPassword(data: ResetPasswordDto) {
    const { token, password } = data;

    const user = await this.userRepository.findOne({
      where: { reset_password_token: token },
    });

    if (!user) {
      throw new AppError("Invalid or expired reset token", 400);
    }

    if (!user.reset_password_expires || user.reset_password_expires < new Date()) {
      throw new AppError("Reset token has expired. Please request a new one.", 400);
    }

    // Update password
    const hashedPassword = await hashPassword(password);
    user.password = hashedPassword;
    user.reset_password_token = null;
    user.reset_password_expires = null;
    await this.userRepository.save(user);

    return { message: "Password has been reset successfully." };
  }

  async enableTwoFactor(userId: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ["tenant"],
    });

    if (!user) {
      throw new AppError("User not found", 404);
    }

    if (user.two_factor_enabled) {
      throw new AppError("Two-factor authentication is already enabled", 400);
    }

    const { generateTwoFactorSecret, generateQRCode, generateBackupCodes } = await import("../../utils/two-factor.util");
    const { secret, otpauth_url } = generateTwoFactorSecret(
      user.email,
      user.tenant?.name || "Store Management"
    );

    if (!otpauth_url) {
      throw new AppError("Failed to generate two-factor authentication secret", 500);
    }

    const qrCode = await generateQRCode(otpauth_url);
    const backupCodes = generateBackupCodes(10);

    // Store secret temporarily (will be saved after verification)
    user.two_factor_secret = secret;
    user.two_factor_backup_codes = backupCodes;
    await this.userRepository.save(user);

    return {
      secret,
      qrCode,
      backupCodes,
    };
  }

  async verifyTwoFactorSetup(userId: string, code: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError("User not found", 404);
    }

    if (!user.two_factor_secret) {
      throw new AppError("Two-factor authentication setup not started", 400);
    }

    if (user.two_factor_enabled) {
      throw new AppError("Two-factor authentication is already enabled", 400);
    }

    const { verifyTwoFactorToken } = await import("../../utils/two-factor.util");
    const isValid = verifyTwoFactorToken(user.two_factor_secret, code);

    if (!isValid) {
      throw new AppError("Invalid verification code", 400);
    }

    // Enable 2FA
    user.two_factor_enabled = true;
    await this.userRepository.save(user);

    return {
      message: "Two-factor authentication enabled successfully",
      backupCodes: user.two_factor_backup_codes,
    };
  }

  async disableTwoFactor(userId: string, password: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError("User not found", 404);
    }

    if (!user.two_factor_enabled) {
      throw new AppError("Two-factor authentication is not enabled", 400);
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      throw new AppError("Invalid password", 401);
    }

    // Disable 2FA
    user.two_factor_enabled = false;
    user.two_factor_secret = null;
    user.two_factor_backup_codes = null;
    await this.userRepository.save(user);

    return { message: "Two-factor authentication disabled successfully" };
  }

  async verifyTwoFactorLogin(userId: string, code: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ["tenant"],
    });

    if (!user) {
      throw new AppError("User not found", 404);
    }

    if (!user.two_factor_enabled || !user.two_factor_secret) {
      throw new AppError("Two-factor authentication is not enabled", 400);
    }

    const { verifyTwoFactorToken } = await import("../../utils/two-factor.util");
    const isValidCode = verifyTwoFactorToken(user.two_factor_secret, code);

    // If code is invalid, check backup codes
    if (!isValidCode && user.two_factor_backup_codes) {
      const backupCodeIndex = user.two_factor_backup_codes.indexOf(code);
      if (backupCodeIndex === -1) {
        throw new AppError("Invalid two-factor authentication code", 401);
      }
      // Remove used backup code
      user.two_factor_backup_codes.splice(backupCodeIndex, 1);
      await this.userRepository.save(user);
    } else if (!isValidCode) {
      throw new AppError("Invalid two-factor authentication code", 401);
    }

    // If user is linked to a staff member, sync permissions from staff
    if (user.staff_id) {
      const { Staff } = await import("../../entities/Staff.entity");
      const staffRepository = AppDataSource.getRepository(Staff);
      const staff = await staffRepository.findOne({
        where: { id: user.staff_id },
      });

      if (staff) {
        // Check if staff is active
        if (staff.status !== "active") {
          throw new AppError("Your account is inactive. Please contact your administrator.", 403);
        }

        // Sync permissions from staff to user
        user.permissions = staff.permissions || [];
        await this.userRepository.save(user);

        // Update last login
        staff.last_login = new Date();
        await staffRepository.save(staff);
      }
    }

    const token = generateToken(user.id, user.email);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        tenant_id: user.tenant_id,
        permissions: user.permissions,
        created_at: user.created_at,
      },
      tenant: user.tenant,
      token,
    };
  }
}

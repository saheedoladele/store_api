import { AppDataSource } from "../../config/data-source";
import { Tenant } from "../../entities/Tenant.entity";
import { AppError } from "../../middleware/error.middleware";
import { UpdateTenantDto, UpdateTenantSettingsDto } from "./tenant.dto";

export class TenantService {
  private tenantRepository = AppDataSource.getRepository(Tenant);

  async getTenantById(id: string): Promise<Tenant> {
    const tenant = await this.tenantRepository.findOne({
      where: { id },
    });

    if (!tenant) {
      throw new AppError("Tenant not found", 404);
    }

    return tenant;
  }

  async updateTenant(
    id: string,
    data: UpdateTenantDto
  ): Promise<Tenant> {
    const tenant = await this.tenantRepository.findOne({
      where: { id },
    });

    if (!tenant) {
      throw new AppError("Tenant not found", 404);
    }

    if (data.name) {
      tenant.name = data.name;
    }

    if (data.logo !== undefined) {
      tenant.logo = data.logo;
    }

    return this.tenantRepository.save(tenant);
  }

  async updateTenantSettings(
    id: string,
    data: UpdateTenantSettingsDto
  ): Promise<Tenant> {
    const tenant = await this.tenantRepository.findOne({
      where: { id },
    });

    if (!tenant) {
      throw new AppError("Tenant not found", 404);
    }

    // Ensure we have a valid settings object
    if (!tenant.settings) {
      throw new AppError("Tenant settings not initialized", 500);
    }

    // Create a copy of existing settings to preserve all fields
    const updatedSettings = { ...tenant.settings };

    // Update only provided fields with proper type conversion
    if (data.currency !== undefined) updatedSettings.currency = String(data.currency);
    if (data.timezone !== undefined) updatedSettings.timezone = String(data.timezone);
    if (data.date_format !== undefined) updatedSettings.date_format = String(data.date_format);
    if (data.business_address !== undefined) updatedSettings.business_address = String(data.business_address);
    if (data.business_phone !== undefined) updatedSettings.business_phone = String(data.business_phone);
    if (data.business_email !== undefined) updatedSettings.business_email = String(data.business_email);
    if (data.tax_rate !== undefined) updatedSettings.tax_rate = Number(data.tax_rate);
    if (data.receipt_footer !== undefined) updatedSettings.receipt_footer = String(data.receipt_footer);
    if (data.auto_print_receipt !== undefined) updatedSettings.auto_print_receipt = Boolean(data.auto_print_receipt);
    if (data.require_customer_info !== undefined) updatedSettings.require_customer_info = Boolean(data.require_customer_info);
    if (data.default_payment_method !== undefined) updatedSettings.default_payment_method = String(data.default_payment_method) as "cash" | "card" | "digital_wallet";
    if (data.quick_sale_enabled !== undefined) updatedSettings.quick_sale_enabled = Boolean(data.quick_sale_enabled);
    if (data.low_stock_threshold !== undefined) updatedSettings.low_stock_threshold = Number(data.low_stock_threshold);
    if (data.auto_reorder !== undefined) updatedSettings.auto_reorder = Boolean(data.auto_reorder);
    if (data.reorder_point !== undefined) updatedSettings.reorder_point = Number(data.reorder_point);
    if (data.track_serial_numbers !== undefined) updatedSettings.track_serial_numbers = Boolean(data.track_serial_numbers);
    if (data.enable_barcode_scanning !== undefined) updatedSettings.enable_barcode_scanning = Boolean(data.enable_barcode_scanning);
    if (data.email_notifications !== undefined) updatedSettings.email_notifications = Boolean(data.email_notifications);
    if (data.sms_notifications !== undefined) updatedSettings.sms_notifications = Boolean(data.sms_notifications);
    if (data.low_stock_alerts !== undefined) updatedSettings.low_stock_alerts = Boolean(data.low_stock_alerts);
    if (data.daily_sales_report !== undefined) updatedSettings.daily_sales_report = Boolean(data.daily_sales_report);
    if (data.invoice_reminders !== undefined) updatedSettings.invoice_reminders = Boolean(data.invoice_reminders);
    if (data.stripe_enabled !== undefined) updatedSettings.stripe_enabled = Boolean(data.stripe_enabled);
    if (data.stripe_public_key !== undefined) {
      updatedSettings.stripe_public_key = data.stripe_public_key ? String(data.stripe_public_key) : undefined;
    }
    if (data.email_service_enabled !== undefined) updatedSettings.email_service_enabled = Boolean(data.email_service_enabled);
    if (data.backup_enabled !== undefined) updatedSettings.backup_enabled = Boolean(data.backup_enabled);
    if (data.api_access_enabled !== undefined) updatedSettings.api_access_enabled = Boolean(data.api_access_enabled);

    // Handle operating_hours merge
    if (data.operating_hours) {
      const mergedHours: { [key: string]: { open: string; close: string; closed: boolean } } = {};
      const existingHours = tenant.settings.operating_hours || {};
      
      // Merge existing and new operating hours
      for (const [key, value] of Object.entries({ ...existingHours, ...data.operating_hours })) {
        const hours = value as { open?: string; close?: string; closed?: boolean };
        mergedHours[key] = {
          open: hours.open || "",
          close: hours.close || "",
          closed: hours.closed ?? false,
        };
      }
      
      updatedSettings.operating_hours = mergedHours;
    }

    // Update tenant settings
    tenant.settings = updatedSettings;

    try {
      return await this.tenantRepository.save(tenant);
    } catch (error: any) {
      console.error("Error saving tenant settings:", error);
      throw new AppError(
        `Failed to save tenant settings: ${error.message || "Unknown error"}`,
        500
      );
    }
  }

  async uploadLogo(id: string, logoUrl: string): Promise<Tenant> {
    const tenant = await this.tenantRepository.findOne({
      where: { id },
    });

    if (!tenant) {
      throw new AppError("Tenant not found", 404);
    }

    tenant.logo = logoUrl;
    return this.tenantRepository.save(tenant);
  }
}

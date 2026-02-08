import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateTenantSettings1769213000000 implements MigrationInterface {
  name = "UpdateTenantSettings1769213000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Get all existing tenants
    const tenants = await queryRunner.query(`
      SELECT id, settings FROM tenants
    `);

    // Default settings structure
    const defaultSettings = {
      // General Settings
      currency: "USD",
      timezone: "America/New_York",
      date_format: "MM/DD/YYYY",
      business_address: "",
      business_phone: "",
      business_email: "",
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
    };

    // Update each tenant's settings by merging with defaults
    for (const tenant of tenants) {
      const existingSettings = tenant.settings || {};
      
      // Merge existing settings with defaults, preserving existing values
      const mergedSettings = {
        // General Settings - preserve existing or use defaults
        currency: existingSettings.currency || defaultSettings.currency,
        timezone: existingSettings.timezone || defaultSettings.timezone,
        date_format: existingSettings.date_format || defaultSettings.date_format,
        business_address: existingSettings.business_address || defaultSettings.business_address,
        business_phone: existingSettings.business_phone || defaultSettings.business_phone,
        business_email: existingSettings.business_email || defaultSettings.business_email,
        operating_hours: existingSettings.operating_hours || defaultSettings.operating_hours,
        // POS Settings - preserve existing or use defaults
        tax_rate: existingSettings.tax_rate !== undefined ? existingSettings.tax_rate : defaultSettings.tax_rate,
        receipt_footer: existingSettings.receipt_footer || defaultSettings.receipt_footer,
        auto_print_receipt: existingSettings.auto_print_receipt !== undefined ? existingSettings.auto_print_receipt : defaultSettings.auto_print_receipt,
        require_customer_info: existingSettings.require_customer_info !== undefined ? existingSettings.require_customer_info : defaultSettings.require_customer_info,
        default_payment_method: existingSettings.default_payment_method || defaultSettings.default_payment_method,
        quick_sale_enabled: existingSettings.quick_sale_enabled !== undefined ? existingSettings.quick_sale_enabled : defaultSettings.quick_sale_enabled,
        // Inventory Settings - preserve existing or use defaults
        low_stock_threshold: existingSettings.low_stock_threshold !== undefined ? existingSettings.low_stock_threshold : defaultSettings.low_stock_threshold,
        auto_reorder: existingSettings.auto_reorder !== undefined ? existingSettings.auto_reorder : defaultSettings.auto_reorder,
        reorder_point: existingSettings.reorder_point !== undefined ? existingSettings.reorder_point : defaultSettings.reorder_point,
        track_serial_numbers: existingSettings.track_serial_numbers !== undefined ? existingSettings.track_serial_numbers : defaultSettings.track_serial_numbers,
        enable_barcode_scanning: existingSettings.enable_barcode_scanning !== undefined ? existingSettings.enable_barcode_scanning : defaultSettings.enable_barcode_scanning,
        // Notification Settings - preserve existing or use defaults
        email_notifications: existingSettings.email_notifications !== undefined ? existingSettings.email_notifications : defaultSettings.email_notifications,
        sms_notifications: existingSettings.sms_notifications !== undefined ? existingSettings.sms_notifications : defaultSettings.sms_notifications,
        low_stock_alerts: existingSettings.low_stock_alerts !== undefined ? existingSettings.low_stock_alerts : defaultSettings.low_stock_alerts,
        daily_sales_report: existingSettings.daily_sales_report !== undefined ? existingSettings.daily_sales_report : defaultSettings.daily_sales_report,
        invoice_reminders: existingSettings.invoice_reminders !== undefined ? existingSettings.invoice_reminders : defaultSettings.invoice_reminders,
        // Integration Settings - preserve existing or use defaults
        stripe_enabled: existingSettings.stripe_enabled !== undefined ? existingSettings.stripe_enabled : defaultSettings.stripe_enabled,
        stripe_public_key: existingSettings.stripe_public_key || defaultSettings.stripe_public_key,
        email_service_enabled: existingSettings.email_service_enabled !== undefined ? existingSettings.email_service_enabled : defaultSettings.email_service_enabled,
        backup_enabled: existingSettings.backup_enabled !== undefined ? existingSettings.backup_enabled : defaultSettings.backup_enabled,
        api_access_enabled: existingSettings.api_access_enabled !== undefined ? existingSettings.api_access_enabled : defaultSettings.api_access_enabled,
      };

      // Update the tenant with merged settings
      await queryRunner.query(
        `UPDATE tenants SET settings = $1 WHERE id = $2`,
        [JSON.stringify(mergedSettings), tenant.id]
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Revert to minimal settings structure
    const tenants = await queryRunner.query(`
      SELECT id, settings FROM tenants
    `);

    for (const tenant of tenants) {
      const existingSettings = tenant.settings || {};
      
      // Keep only the original fields
      const revertedSettings = {
        currency: existingSettings.currency || "USD",
        tax_rate: existingSettings.tax_rate !== undefined ? existingSettings.tax_rate : 0.1,
        business_address: existingSettings.business_address || "",
        business_phone: existingSettings.business_phone || "",
        business_email: existingSettings.business_email || "",
        operating_hours: existingSettings.operating_hours || {
          monday: { open: "09:00", close: "17:00", closed: false },
          tuesday: { open: "09:00", close: "17:00", closed: false },
          wednesday: { open: "09:00", close: "17:00", closed: false },
          thursday: { open: "09:00", close: "17:00", closed: false },
          friday: { open: "09:00", close: "17:00", closed: false },
          saturday: { open: "10:00", close: "16:00", closed: false },
          sunday: { open: "10:00", close: "16:00", closed: true },
        },
      };

      await queryRunner.query(
        `UPDATE tenants SET settings = $1 WHERE id = $2`,
        [JSON.stringify(revertedSettings), tenant.id]
      );
    }
  }
}

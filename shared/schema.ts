import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, jsonb, serial, numeric, index } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const companies = pgTable("companies", {
  id: serial("id").primaryKey(),
  customerType: text("customer_type").default("private").notNull(),
  name: text("name"),
  vatNumber: text("vat_number"),
  email: text("email").notNull().unique(),
  password: text("password"),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  country: text("country").notNull(),
  street: text("street").notNull(),
  houseNumber: text("house_number").notNull(),
  postalCode: text("postal_code").notNull(),
  city: text("city").notNull(),
  phone: text("phone"),
  contactPerson: text("contact_person"),
  preferredLanguage: text("preferred_language").default("en").notNull(),
  isAdmin: boolean("is_admin").default(false).notNull(),
  status: text("status").default("active").notNull(),
  creditBalance: numeric("credit_balance", { precision: 10, scale: 2 }).default("0").notNull(),
  mollieCustomerId: text("mollie_customer_id"),
  profilePicture: text("profile_picture"),
  evcCustomerNumber: text("evc_customer_number"),
  evcCreditsBalance: integer("evc_credits_balance").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  requiresPasswordSetup: boolean("requires_password_setup").default(false).notNull(),
  migratedAt: timestamp("migrated_at"),
  lastLoginAt: timestamp("last_login_at"),
});

export const companiesRelations = relations(companies, ({ many }) => ({
  creditTransactions: many(creditTransactions),
  fileOrders: many(fileOrders),
  notifications: many(notifications),
}));

export const insertCompanySchema = createInsertSchema(companies).omit({
  id: true,
  createdAt: true,
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  rememberMe: z.boolean().optional().default(false),
});

export const identifyUserSchema = z.object({
  email: z.string().email(),
});

export const completeMigrationSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  confirmPassword: z.string().min(8),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export type IdentifyUserResult = {
  status: 'not_found' | 'existing' | 'migrated';
  displayName?: string;
  requiresPasswordSetup?: boolean;
};

export type InsertCompany = z.infer<typeof insertCompanySchema>;
export type Company = typeof companies.$inferSelect;

export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").notNull().references(() => companies.id),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  usedAt: timestamp("used_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPasswordResetTokenSchema = createInsertSchema(passwordResetTokens).omit({
  id: true,
  createdAt: true,
  usedAt: true,
});

export type InsertPasswordResetToken = z.infer<typeof insertPasswordResetTokenSchema>;
export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;

export const creditTransactions = pgTable("credit_transactions", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").notNull().references(() => companies.id),
  amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
  type: text("type").notNull(),
  description: text("description"),
  balanceAfter: numeric("balance_after", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  companyIdIdx: index("credit_transactions_company_id_idx").on(table.companyId),
  createdAtIdx: index("credit_transactions_created_at_idx").on(table.createdAt),
}));

export const creditTransactionsRelations = relations(creditTransactions, ({ one }) => ({
  company: one(companies, {
    fields: [creditTransactions.companyId],
    references: [companies.id],
  }),
}));

export const insertCreditTransactionSchema = createInsertSchema(creditTransactions).omit({
  id: true,
  createdAt: true,
});

export type InsertCreditTransaction = z.infer<typeof insertCreditTransactionSchema>;
export type CreditTransaction = typeof creditTransactions.$inferSelect;

export const fileOrders = pgTable("file_orders", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").notNull().references(() => companies.id),
  vehicleMake: text("vehicle_make").notNull(),
  vehicleModel: text("vehicle_model").notNull(),
  vehicleGeneration: text("vehicle_generation"),
  engine: text("engine"),
  vin: text("vin"),
  ecuType: text("ecu_type"),
  toolUsed: text("tool_used"),
  tuningStage: text("tuning_stage").notNull(),
  options: jsonb("options").$type<string[]>().default([]),
  additionalComments: text("additional_comments"),
  originalFileName: text("original_file_name"),
  originalFileUrl: text("original_file_url"),
  additionalFileUrls: jsonb("additional_file_urls").$type<string[]>().default([]),
  modifiedFileUrl: text("modified_file_url"),
  modifiedFileName: text("modified_file_name"),
  extraFiles: jsonb("extra_files").$type<{name: string, url: string}[]>().default([]),
  dynographUrl: text("dynograph_url"),
  dynographName: text("dynograph_name"),
  adminRemarks: text("admin_remarks"),
  status: text("status").default("pending").notNull(),
  creditsUsed: numeric("credits_used", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
  engineHP: text("engine_hp"),
  engineKW: text("engine_kw"),
  vehicleYear: text("vehicle_year"),
  gearbox: text("gearbox"),
  licensePlate: text("license_plate"),
  fuelType: text("fuel_type"),
  readMethod: text("read_method"),
  hardwareNumber: text("hardware_number"),
  softwareNumber: text("software_number"),
  serviceTimeframe: text("service_timeframe"),
  onDyno: text("on_dyno"),
  serviceInfo: text("service_info"),
}, (table) => ({
  companyIdIdx: index("file_orders_company_id_idx").on(table.companyId),
  statusIdx: index("file_orders_status_idx").on(table.status),
  createdAtIdx: index("file_orders_created_at_idx").on(table.createdAt),
}));

export const fileOrdersRelations = relations(fileOrders, ({ one }) => ({
  company: one(companies, {
    fields: [fileOrders.companyId],
    references: [companies.id],
  }),
}));

export const insertFileOrderSchema = createInsertSchema(fileOrders).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export type InsertFileOrder = z.infer<typeof insertFileOrderSchema>;
export type FileOrder = typeof fileOrders.$inferSelect;

export const pricingConfig = pgTable("pricing_config", {
  id: serial("id").primaryKey(),
  serviceType: text("service_type").notNull().unique(),
  credits: numeric("credits", { precision: 10, scale: 2 }).notNull(),
  description: text("description"),
});

export const insertPricingConfigSchema = createInsertSchema(pricingConfig).omit({
  id: true,
});

export type InsertPricingConfig = z.infer<typeof insertPricingConfigSchema>;
export type PricingConfig = typeof pricingConfig.$inferSelect;

export const openingHours = pgTable("opening_hours", {
  id: serial("id").primaryKey(),
  dayOfWeek: integer("day_of_week").notNull().unique(),
  openTime: text("open_time"),
  closeTime: text("close_time"),
  isClosed: boolean("is_closed").default(false).notNull(),
});

export const insertOpeningHoursSchema = createInsertSchema(openingHours).omit({
  id: true,
});

export type InsertOpeningHours = z.infer<typeof insertOpeningHoursSchema>;
export type OpeningHours = typeof openingHours.$inferSelect;

export const systemUpdates = pgTable("system_updates", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  publishedAt: timestamp("published_at").defaultNow().notNull(),
  isHighlighted: boolean("is_highlighted").default(false).notNull(),
  ctaLabel: text("cta_label"),
  ctaUrl: text("cta_url"),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertSystemUpdateSchema = createInsertSchema(systemUpdates).omit({
  id: true,
  createdAt: true,
});

export type InsertSystemUpdate = z.infer<typeof insertSystemUpdateSchema>;
export type SystemUpdate = typeof systemUpdates.$inferSelect;

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").notNull().references(() => companies.id),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type").notNull(),
  isRead: boolean("is_read").default(false).notNull(),
  relatedId: integer("related_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  companyIdIdx: index("notifications_company_id_idx").on(table.companyId),
  createdAtIdx: index("notifications_created_at_idx").on(table.createdAt),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  company: one(companies, {
    fields: [notifications.companyId],
    references: [companies.id],
  }),
}));

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;

export const memos = pgTable("memos", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  priority: text("priority").default("normal").notNull(),
  createdBy: integer("created_by").notNull().references(() => companies.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertMemoSchema = createInsertSchema(memos).omit({
  id: true,
  createdAt: true,
});

export type InsertMemo = z.infer<typeof insertMemoSchema>;
export type Memo = typeof memos.$inferSelect;

export const creditPackages = pgTable("credit_packages", {
  id: serial("id").primaryKey(),
  credits: integer("credits").notNull(),
  pricePerCredit: numeric("price_per_credit", { precision: 10, scale: 2 }).notNull(),
  totalPrice: numeric("total_price", { precision: 10, scale: 2 }).notNull(),
  discountPercent: integer("discount_percent").default(0).notNull(),
  isPopular: boolean("is_popular").default(false).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCreditPackageSchema = createInsertSchema(creditPackages).omit({
  id: true,
  createdAt: true,
});

export type InsertCreditPackage = z.infer<typeof insertCreditPackageSchema>;
export type CreditPackage = typeof creditPackages.$inferSelect;

export const evcCreditPackages = pgTable("evc_credit_packages", {
  id: serial("id").primaryKey(),
  credits: integer("credits").notNull(),
  pricePerCredit: numeric("price_per_credit", { precision: 10, scale: 2 }).notNull(),
  totalPrice: numeric("total_price", { precision: 10, scale: 2 }).notNull(),
  discountPercent: integer("discount_percent").default(0).notNull(),
  isPopular: boolean("is_popular").default(false).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertEvcCreditPackageSchema = createInsertSchema(evcCreditPackages).omit({
  id: true,
  createdAt: true,
});

export type InsertEvcCreditPackage = z.infer<typeof insertEvcCreditPackageSchema>;
export type EvcCreditPackage = typeof evcCreditPackages.$inferSelect;

export const tuningGroups = pgTable("tuning_groups", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  credits: numeric("credits", { precision: 10, scale: 2 }).notNull(),
  priceEuro: numeric("price_euro", { precision: 10, scale: 2 }).notNull().default("0"),
  description: text("description"),
  vehicleTypes: text("vehicle_types").array().default([]).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertTuningGroupSchema = createInsertSchema(tuningGroups).omit({
  id: true,
  createdAt: true,
});

export type InsertTuningGroup = z.infer<typeof insertTuningGroupSchema>;
export type TuningGroup = typeof tuningGroups.$inferSelect;

export const tuningOptions = pgTable("tuning_options", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  credits: numeric("credits", { precision: 10, scale: 2 }).notNull(),
  priceEuro: numeric("price_euro", { precision: 10, scale: 2 }).notNull(),
  description: text("description"),
  isActive: boolean("is_active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const tuningOptionGroups = pgTable("tuning_option_groups", {
  id: serial("id").primaryKey(),
  tuningOptionId: integer("tuning_option_id").notNull().references(() => tuningOptions.id, { onDelete: "cascade" }),
  tuningGroupId: integer("tuning_group_id").notNull().references(() => tuningGroups.id, { onDelete: "cascade" }),
});

export const insertTuningOptionSchema = createInsertSchema(tuningOptions).omit({
  id: true,
  createdAt: true,
});

export type InsertTuningOption = z.infer<typeof insertTuningOptionSchema>;
export type TuningOption = typeof tuningOptions.$inferSelect;
export type TuningOptionGroup = typeof tuningOptionGroups.$inferSelect;

export type PendingFileOrderData = {
  vehicleMake: string;
  vehicleModel: string;
  vehicleGeneration?: string | null;
  engine?: string | null;
  vin?: string | null;
  ecuType?: string | null;
  toolUsed?: string | null;
  tuningStage: string;
  options: string[];
  additionalComments?: string | null;
  originalFileName: string;
  originalFileUrl: string;
  engineHP?: string | null;
  engineKW?: string | null;
  vehicleYear?: string | null;
  gearbox?: string | null;
  licensePlate?: string | null;
  fuelType?: string | null;
  readMethod?: string | null;
  hardwareNumber?: string | null;
  softwareNumber?: string | null;
  serviceTimeframe?: string | null;
  onDyno?: string | null;
  serviceInfo?: string | null;
  creditsRequired: number;
};

export const pendingPayments = pgTable("pending_payments", {
  id: serial("id").primaryKey(),
  molliePaymentId: text("mollie_payment_id").notNull().unique(),
  companyId: integer("company_id").notNull().references(() => companies.id),
  credits: numeric("credits", { precision: 10, scale: 2 }).notNull(),
  amountEuros: numeric("amount_euros", { precision: 10, scale: 2 }).notNull(),
  status: text("status").default("pending").notNull(),
  pendingFileOrderData: jsonb("pending_file_order_data").$type<PendingFileOrderData | null>().default(null),
  fileOrderId: integer("file_order_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  processedAt: timestamp("processed_at"),
});

export const insertPendingPaymentSchema = createInsertSchema(pendingPayments).omit({
  id: true,
  createdAt: true,
  processedAt: true,
});

export type InsertPendingPayment = z.infer<typeof insertPendingPaymentSchema>;
export type PendingPayment = typeof pendingPayments.$inferSelect;

export const supportTickets = pgTable("support_tickets", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").notNull().references(() => companies.id),
  fileOrderId: integer("file_order_id").references(() => fileOrders.id),
  category: text("category").notNull(),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  attachments: jsonb("attachments").$type<{name: string, url: string}[]>().default([]),
  status: text("status").default("open").notNull(),
  hasUnreadReply: boolean("has_unread_reply").default(false).notNull(),
  reopenedAt: timestamp("reopened_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  companyIdIdx: index("support_tickets_company_id_idx").on(table.companyId),
  statusIdx: index("support_tickets_status_idx").on(table.status),
}));

export const supportTicketsRelations = relations(supportTickets, ({ one }) => ({
  company: one(companies, {
    fields: [supportTickets.companyId],
    references: [companies.id],
  }),
  fileOrder: one(fileOrders, {
    fields: [supportTickets.fileOrderId],
    references: [fileOrders.id],
  }),
}));

export const insertSupportTicketSchema = createInsertSchema(supportTickets).omit({
  id: true,
  hasUnreadReply: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertSupportTicket = z.infer<typeof insertSupportTicketSchema>;
export type SupportTicket = typeof supportTickets.$inferSelect;

export const ticketMessages = pgTable("ticket_messages", {
  id: serial("id").primaryKey(),
  ticketId: integer("ticket_id").notNull().references(() => supportTickets.id),
  senderId: integer("sender_id").notNull().references(() => companies.id),
  isAdmin: boolean("is_admin").default(false).notNull(),
  message: text("message").notNull(),
  attachments: jsonb("attachments").$type<{name: string, url: string}[]>().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const ticketMessagesRelations = relations(ticketMessages, ({ one }) => ({
  ticket: one(supportTickets, {
    fields: [ticketMessages.ticketId],
    references: [supportTickets.id],
  }),
  sender: one(companies, {
    fields: [ticketMessages.senderId],
    references: [companies.id],
  }),
}));

export const insertTicketMessageSchema = createInsertSchema(ticketMessages).omit({
  id: true,
  createdAt: true,
});

export type InsertTicketMessage = z.infer<typeof insertTicketMessageSchema>;
export type TicketMessage = typeof ticketMessages.$inferSelect;

export const supportedLanguages = ["en", "de", "nl", "fr", "tr", "bs", "sr"] as const;
export type SupportedLanguage = typeof supportedLanguages[number];

export const EMAIL_TYPES = [
  "ticket_created",
  "ticket_created_file_service", 
  "ticket_open_reminder",
  "ticket_updated_admin",
  "ticket_updated_customer",
  "ticket_created_customer",
  "ticket_created_admin",
  "vat_number_submitted",
  "account_created",
  "account_confirm",
  "credits_added",
  "transaction_notification",
  "profile_changes_approved",
  "file_service_assigned",
  "file_service_ready",
  "dynograph_uploaded",
  "file_service_submitted",
  "order_completed_admin",
  "order_completed_customer",
  "order_placed_admin",
  "order_placed_customer",
  "subscription_purchased_customer",
  "subscription_purchased_admin",
  "subscription_cancelled_customer",
  "subscription_cancelled_admin",
  "subscription_reactivated_customer",
  "subscription_reactivated_admin",
  "subscription_renewed_customer",
  "subscription_renewed_admin",
  "subscription_payment_failed_customer",
  "subscription_upgraded_customer",
  "subscription_upgraded_admin",
  "subscription_downgraded_customer",
  "subscription_downgraded_admin",
  "welcome_customer",
  "password_reset",
  "password_reset_confirmation",
  "invoice_email",
  "credit_purchase_customer",
  "credit_purchase_admin",
  "iframe_purchase_customer",
  "iframe_purchase_admin",
  "admin_account_created",
  "admin_account_deleted",
  "evc_credit_purchase_customer",
  "evc_credit_purchase_admin",
  "subscription_cancelled_nonpayment",
  "migration_completed_customer",
  "migration_completed_admin",
] as const;

export type EmailType = typeof EMAIL_TYPES[number];

export const EMAIL_TYPE_VARIABLES: Record<EmailType, string[]> = {
  ticket_created: ["ticketId", "ticketSubject", "customerName", "customerEmail", "message"],
  ticket_created_file_service: ["ticketId", "ticketSubject", "customerName", "customerEmail", "orderId", "vehicleMake", "vehicleModel"],
  ticket_open_reminder: ["ticketId", "ticketSubject", "customerName", "daysSinceCreated"],
  ticket_updated_admin: ["ticketId", "ticketSubject", "customerName", "customerEmail", "message"],
  ticket_updated_customer: ["ticketId", "ticketSubject", "customerName", "message"],
  ticket_created_customer: ["ticketId", "ticketSubject", "customerName"],
  ticket_created_admin: ["ticketId", "ticketSubject", "customerName", "customerEmail"],
  vat_number_submitted: ["customerName", "customerEmail", "vatNumber"],
  account_created: ["customerName", "customerEmail"],
  account_confirm: ["customerName", "confirmationLink"],
  credits_added: ["customerName", "creditsAdded", "newBalance"],
  transaction_notification: ["customerName", "transactionType", "amount", "description", "newBalance"],
  profile_changes_approved: ["customerName"],
  file_service_assigned: ["customerName", "orderId", "vehicleMake", "vehicleModel", "engine"],
  file_service_ready: ["customerName", "orderId", "vehicleMake", "vehicleModel", "engine"],
  dynograph_uploaded: ["customerName", "orderId", "vehicleMake", "vehicleModel"],
  file_service_submitted: ["customerName", "orderId", "vehicleMake", "vehicleModel", "engine", "ecuType"],
  order_completed_admin: ["orderId", "customerName", "customerEmail", "vehicleMake", "vehicleModel", "engine"],
  order_completed_customer: ["customerName", "orderId", "vehicleMake", "vehicleModel", "engine"],
  order_placed_admin: ["orderId", "customerName", "customerEmail", "vehicleMake", "vehicleModel", "engine", "ecuType"],
  order_placed_customer: ["customerName", "orderId", "vehicleMake", "vehicleModel", "engine"],
  subscription_purchased_customer: ["customerName", "subscriptionName", "creditsPerMonth", "monthlyPrice", "commitmentMonths"],
  subscription_purchased_admin: ["customerName", "customerEmail", "subscriptionName", "creditsPerMonth", "monthlyPrice", "commitmentMonths"],
  subscription_cancelled_customer: ["customerName", "subscriptionName", "endDate"],
  subscription_cancelled_admin: ["customerName", "customerEmail", "subscriptionName", "endDate"],
  subscription_reactivated_customer: ["customerName", "subscriptionName"],
  subscription_reactivated_admin: ["customerName", "customerEmail", "subscriptionName"],
  subscription_renewed_customer: ["customerName", "subscriptionName", "creditsAdded", "nextBillingDate"],
  subscription_renewed_admin: ["customerName", "customerEmail", "subscriptionName", "creditsAdded"],
  subscription_payment_failed_customer: ["customerName", "subscriptionName", "amount", "retryDate", "retryCount", "maxRetries"],
  subscription_upgraded_customer: ["customerName", "oldPlanName", "newPlanName", "creditsAdded", "newMonthlyPrice"],
  subscription_upgraded_admin: ["customerName", "customerEmail", "oldPlanName", "newPlanName", "creditsAdded", "newMonthlyPrice"],
  subscription_downgraded_customer: ["customerName", "currentPlanName", "newPlanName", "effectiveDate", "newMonthlyPrice"],
  subscription_downgraded_admin: ["customerName", "customerEmail", "currentPlanName", "newPlanName", "effectiveDate", "newMonthlyPrice"],
  welcome_customer: ["customerName"],
  password_reset: ["customerName", "resetLink"],
  password_reset_confirmation: ["customerName", "resetDate"],
  invoice_email: ["customerName", "invoiceNumber", "amount", "invoiceDate", "dueDate"],
  credit_purchase_customer: ["customerName", "creditsAdded", "newBalance"],
  credit_purchase_admin: ["customerName", "customerEmail", "creditsAdded", "amount"],
  iframe_purchase_customer: ["customerName", "amount", "invoiceNumber"],
  iframe_purchase_admin: ["customerName", "customerEmail", "amount", "invoiceNumber"],
  admin_account_created: ["adminName", "adminEmail", "loginLink"],
  admin_account_deleted: ["adminName", "adminEmail"],
  evc_credit_purchase_customer: ["customerName", "credits", "evcCustomerNumber", "amount", "invoiceNumber", "paymentMethod"],
  evc_credit_purchase_admin: ["customerName", "customerEmail", "credits", "evcCustomerNumber", "amount", "invoiceNumber", "paymentMethod"],
  subscription_cancelled_nonpayment: ["customerName", "subscriptionName", "creditsRemoved", "amount"],
  migration_completed_customer: ["customerName", "loginLink"],
  migration_completed_admin: ["customerName", "customerEmail", "migratedAt"],
};

export const emailTemplates = pgTable("email_templates", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  emailType: text("email_type"),
  description: text("description"),
  variables: jsonb("variables").$type<string[]>().default([]),
  defaultLanguage: text("default_language").default("en").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const emailTemplateTranslations = pgTable("email_template_translations", {
  id: serial("id").primaryKey(),
  templateId: integer("template_id").notNull().references(() => emailTemplates.id, { onDelete: "cascade" }),
  language: text("language").notNull(),
  subject: text("subject").notNull(),
  htmlContent: text("html_content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const emailTemplatesRelations = relations(emailTemplates, ({ many }) => ({
  translations: many(emailTemplateTranslations),
}));

export const emailTemplateTranslationsRelations = relations(emailTemplateTranslations, ({ one }) => ({
  template: one(emailTemplates, {
    fields: [emailTemplateTranslations.templateId],
    references: [emailTemplates.id],
  }),
}));

export const insertEmailTemplateSchema = createInsertSchema(emailTemplates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertEmailTemplateTranslationSchema = createInsertSchema(emailTemplateTranslations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertEmailTemplate = z.infer<typeof insertEmailTemplateSchema>;
export type EmailTemplate = typeof emailTemplates.$inferSelect;
export type InsertEmailTemplateTranslation = z.infer<typeof insertEmailTemplateTranslationSchema>;
export type EmailTemplateTranslation = typeof emailTemplateTranslations.$inferSelect;
export type EmailTemplateWithTranslations = EmailTemplate & { translations: EmailTemplateTranslation[] };

export const sentMails = pgTable("sent_mails", {
  id: serial("id").primaryKey(),
  templateId: integer("template_id").references(() => emailTemplates.id),
  recipientEmail: text("recipient_email").notNull(),
  recipientName: text("recipient_name"),
  companyId: integer("company_id").references(() => companies.id),
  subject: text("subject").notNull(),
  htmlContent: text("html_content").notNull(),
  language: text("language").default("en").notNull(),
  status: text("status").default("sent").notNull(),
  errorMessage: text("error_message"),
  sentAt: timestamp("sent_at").defaultNow().notNull(),
  sentBy: integer("sent_by").references(() => companies.id),
});

export const sentMailsRelations = relations(sentMails, ({ one }) => ({
  template: one(emailTemplates, {
    fields: [sentMails.templateId],
    references: [emailTemplates.id],
  }),
  company: one(companies, {
    fields: [sentMails.companyId],
    references: [companies.id],
  }),
  sender: one(companies, {
    fields: [sentMails.sentBy],
    references: [companies.id],
  }),
}));

export const insertSentMailSchema = createInsertSchema(sentMails).omit({
  id: true,
  sentAt: true,
});

export type InsertSentMail = z.infer<typeof insertSentMailSchema>;
export type SentMail = typeof sentMails.$inferSelect;

export const invoices = pgTable("invoices", {
  id: serial("id").primaryKey(),
  invoiceNumber: text("invoice_number").notNull().unique(),
  companyId: integer("company_id").notNull().references(() => companies.id),
  molliePaymentId: text("mollie_payment_id"),
  credits: numeric("credits", { precision: 10, scale: 2 }).notNull(),
  subtotalAmount: numeric("subtotal_amount", { precision: 10, scale: 2 }).notNull(),
  vatPercentage: numeric("vat_percentage", { precision: 5, scale: 2 }).default("21").notNull(),
  vatAmount: numeric("vat_amount", { precision: 10, scale: 2 }).notNull(),
  totalAmount: numeric("total_amount", { precision: 10, scale: 2 }).notNull(),
  vatExempted: boolean("vat_exempted").default(false).notNull(),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  customerAddress: text("customer_address").notNull(),
  customerVatNumber: text("customer_vat_number"),
  customerCountry: text("customer_country").notNull(),
  pdfUrl: text("pdf_url"),
  pdfStatus: text("pdf_status").default("pending").notNull(), // pending, generated, failed
  pdfError: text("pdf_error"),
  status: text("status").default("paid").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  companyIdIdx: index("invoices_company_id_idx").on(table.companyId),
  createdAtIdx: index("invoices_created_at_idx").on(table.createdAt),
  molliePaymentIdIdx: index("invoices_mollie_payment_id_idx").on(table.molliePaymentId),
}));

export const invoicesRelations = relations(invoices, ({ one }) => ({
  company: one(companies, {
    fields: [invoices.companyId],
    references: [companies.id],
  }),
}));

export const insertInvoiceSchema = createInsertSchema(invoices).omit({
  id: true,
  createdAt: true,
});

export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type Invoice = typeof invoices.$inferSelect;

export const billingSettings = pgTable("billing_settings", {
  id: serial("id").primaryKey(),
  companyName: text("company_name").notNull().default("ECU Group BV"),
  vatNumber: text("vat_number").notNull().default("BE1021559062"),
  street: text("street").notNull().default("Jan Habexlaan 17/17"),
  postalCode: text("postal_code").notNull().default("3600"),
  city: text("city").notNull().default("Genk"),
  country: text("country").notNull().default("Belgium"),
  email: text("email"),
  phone: text("phone"),
  website: text("website"),
  iban: text("iban"),
  bic: text("bic"),
  bankName: text("bank_name"),
  invoicePrefix: text("invoice_prefix").notNull().default("INV"),
  invoiceFooter: text("invoice_footer"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertBillingSettingsSchema = createInsertSchema(billingSettings).omit({
  id: true,
  updatedAt: true,
});

export type InsertBillingSettings = z.infer<typeof insertBillingSettingsSchema>;
export type BillingSettings = typeof billingSettings.$inferSelect;

export const subscriptionPackages = pgTable("subscription_packages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  descriptionTranslations: jsonb("description_translations").$type<Record<string, string>>(),
  creditsPerMonth: integer("credits_per_month").notNull(),
  monthlyPrice: numeric("monthly_price", { precision: 10, scale: 2 }).notNull(),
  regularPrice: numeric("regular_price", { precision: 10, scale: 2 }),
  minCommitment3Months: boolean("min_commitment_3_months").default(true).notNull(),
  minCommitment6Months: boolean("min_commitment_6_months").default(true).notNull(),
  minCommitment12Months: boolean("min_commitment_12_months").default(true).notNull(),
  annualDiscountPercent: integer("annual_discount_percent").default(0).notNull(),
  includedServices: text("included_services").array(),
  isPopular: boolean("is_popular").default(false).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertSubscriptionPackageSchema = createInsertSchema(subscriptionPackages).omit({
  id: true,
  createdAt: true,
});

export type InsertSubscriptionPackage = z.infer<typeof insertSubscriptionPackageSchema>;
export type SubscriptionPackage = typeof subscriptionPackages.$inferSelect;

export const companySubscriptions = pgTable("company_subscriptions", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").references(() => companies.id).notNull(),
  packageId: integer("package_id").references(() => subscriptionPackages.id).notNull(),
  mollieSubscriptionId: text("mollie_subscription_id"),
  commitmentMonths: integer("commitment_months").notNull(),
  monthlyPrice: numeric("monthly_price", { precision: 10, scale: 2 }).notNull(),
  creditsPerMonth: integer("credits_per_month").notNull(),
  status: text("status").default("active").notNull(),
  startDate: timestamp("start_date").defaultNow().notNull(),
  nextBillingDate: timestamp("next_billing_date"),
  commitmentEndDate: timestamp("commitment_end_date").notNull(),
  cancelledAt: timestamp("cancelled_at"),
  cancellationEffectiveDate: timestamp("cancellation_effective_date"),
  pendingDowngradePackageId: integer("pending_downgrade_package_id").references(() => subscriptionPackages.id),
  pendingDowngradeMonthlyPrice: numeric("pending_downgrade_monthly_price", { precision: 10, scale: 2 }),
  pendingDowngradeCreditsPerMonth: integer("pending_downgrade_credits_per_month"),
  pendingDowngradeCommitmentMonths: integer("pending_downgrade_commitment_months"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  paymentStatus: text("payment_status").default("active").notNull(),
  paymentRetryCount: integer("payment_retry_count").default(0).notNull(),
  nextPaymentRetryAt: timestamp("next_payment_retry_at"),
  lastPaymentFailedAt: timestamp("last_payment_failed_at"),
  paymentFailureReason: text("payment_failure_reason"),
  totalCreditsProvided: integer("total_credits_provided").default(0).notNull(),
});

export const insertCompanySubscriptionSchema = createInsertSchema(companySubscriptions).omit({
  id: true,
  createdAt: true,
});

export type InsertCompanySubscription = z.infer<typeof insertCompanySubscriptionSchema>;
export type CompanySubscription = typeof companySubscriptions.$inferSelect;

export const subscriptionInvoices = pgTable("subscription_invoices", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").references(() => companies.id).notNull(),
  subscriptionId: integer("subscription_id").references(() => companySubscriptions.id).notNull(),
  invoiceNumber: text("invoice_number").notNull().unique(),
  amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
  vatAmount: numeric("vat_amount", { precision: 10, scale: 2 }).notNull(),
  totalAmount: numeric("total_amount", { precision: 10, scale: 2 }).notNull(),
  status: text("status").default("pending").notNull(),
  billingPeriodStart: timestamp("billing_period_start").notNull(),
  billingPeriodEnd: timestamp("billing_period_end").notNull(),
  paidAt: timestamp("paid_at"),
  molliePaymentId: text("mollie_payment_id"),
  pdfUrl: text("pdf_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertSubscriptionInvoiceSchema = createInsertSchema(subscriptionInvoices).omit({
  id: true,
  createdAt: true,
});

export type InsertSubscriptionInvoice = z.infer<typeof insertSubscriptionInvoiceSchema>;
export type SubscriptionInvoice = typeof subscriptionInvoices.$inferSelect;

export const newsCategories = pgTable("news_categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  color: text("color").default("#f97316"),
  isActive: boolean("is_active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertNewsCategorySchema = createInsertSchema(newsCategories).omit({
  id: true,
  createdAt: true,
});

export type InsertNewsCategory = z.infer<typeof insertNewsCategorySchema>;
export type NewsCategory = typeof newsCategories.$inferSelect;

export const newsArticles = pgTable("news_articles", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  excerpt: text("excerpt").notNull(),
  content: text("content").notNull(),
  categoryId: integer("category_id").references(() => newsCategories.id),
  imageUrl: text("image_url"),
  author: text("author").default("HP Chiptuningfiles"),
  authorRole: text("author_role").default("Team"),
  readTime: text("read_time"),
  isFeatured: boolean("is_featured").default(false).notNull(),
  isPublished: boolean("is_published").default(false).notNull(),
  publishedAt: timestamp("published_at"),
  metaTitle: text("meta_title"),
  metaDescription: text("meta_description"),
  relatedArticleIds: jsonb("related_article_ids").$type<number[]>().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const newsArticlesRelations = relations(newsArticles, ({ one }) => ({
  category: one(newsCategories, {
    fields: [newsArticles.categoryId],
    references: [newsCategories.id],
  }),
}));

export const newsCategoriesRelations = relations(newsCategories, ({ many }) => ({
  articles: many(newsArticles),
}));

export const insertNewsArticleSchema = createInsertSchema(newsArticles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertNewsArticle = z.infer<typeof insertNewsArticleSchema>;
export type NewsArticle = typeof newsArticles.$inferSelect;
export type NewsArticleWithCategory = NewsArticle & { category: NewsCategory | null };

// User Sessions - for tracking login activity and online status
export const userSessions = pgTable("user_sessions", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").notNull().references(() => companies.id),
  sessionId: text("session_id").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  device: text("device"),
  browser: text("browser"),
  os: text("os"),
  country: text("country"),
  city: text("city"),
  loginAt: timestamp("login_at").defaultNow().notNull(),
  logoutAt: timestamp("logout_at"),
  lastSeenAt: timestamp("last_seen_at").defaultNow().notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  authMethod: text("auth_method").default("password"),
});

export const userSessionsRelations = relations(userSessions, ({ one }) => ({
  company: one(companies, {
    fields: [userSessions.companyId],
    references: [companies.id],
  }),
}));

export const insertUserSessionSchema = createInsertSchema(userSessions).omit({
  id: true,
});

export type InsertUserSession = z.infer<typeof insertUserSessionSchema>;
export type UserSession = typeof userSessions.$inferSelect;
export type UserSessionWithCompany = UserSession & { company: { id: number; name: string | null; email: string; firstName: string; lastName: string; isAdmin: boolean } };

// SEO Pages - main SEO configuration per page/route
export const seoPages = pgTable("seo_pages", {
  id: serial("id").primaryKey(),
  pageKey: text("page_key").notNull().unique(),
  route: text("route").notNull(),
  pageGroup: text("page_group").default("general").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertSeoPageSchema = createInsertSchema(seoPages).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertSeoPage = z.infer<typeof insertSeoPageSchema>;
export type SeoPage = typeof seoPages.$inferSelect;

// SEO Page Translations - per-language SEO settings
export const seoPageTranslations = pgTable("seo_page_translations", {
  id: serial("id").primaryKey(),
  seoPageId: integer("seo_page_id").notNull().references(() => seoPages.id, { onDelete: "cascade" }),
  language: text("language").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  keywords: text("keywords"),
  canonicalUrl: text("canonical_url"),
  robots: text("robots").default("index, follow"),
  ogTitle: text("og_title"),
  ogDescription: text("og_description"),
  ogImage: text("og_image"),
  ogType: text("og_type").default("website"),
  twitterTitle: text("twitter_title"),
  twitterDescription: text("twitter_description"),
  twitterImage: text("twitter_image"),
  twitterCard: text("twitter_card").default("summary_large_image"),
  customHead: text("custom_head"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const seoPageTranslationsRelations = relations(seoPageTranslations, ({ one }) => ({
  seoPage: one(seoPages, {
    fields: [seoPageTranslations.seoPageId],
    references: [seoPages.id],
  }),
}));

export const insertSeoPageTranslationSchema = createInsertSchema(seoPageTranslations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertSeoPageTranslation = z.infer<typeof insertSeoPageTranslationSchema>;
export type SeoPageTranslation = typeof seoPageTranslations.$inferSelect;
export type SeoPageWithTranslations = SeoPage & { translations: SeoPageTranslation[] };

// SEO Rich Snippets - JSON-LD schema configurations
export const seoRichSnippets = pgTable("seo_rich_snippets", {
  id: serial("id").primaryKey(),
  snippetType: text("snippet_type").notNull(),
  name: text("name").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  schemaData: jsonb("schema_data").$type<Record<string, any>>().notNull(),
  applyToPages: text("apply_to_pages").array().default([]).notNull(),
  priority: integer("priority").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertSeoRichSnippetSchema = createInsertSchema(seoRichSnippets).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertSeoRichSnippet = z.infer<typeof insertSeoRichSnippetSchema>;
export type SeoRichSnippet = typeof seoRichSnippets.$inferSelect;

// SEO Defaults - per-language default meta settings
export const seoDefaults = pgTable("seo_defaults", {
  id: serial("id").primaryKey(),
  language: text("language").notNull().unique(),
  defaultTitle: text("default_title").notNull(),
  defaultDescription: text("default_description").notNull(),
  defaultKeywords: text("default_keywords"),
  defaultOgImage: text("default_og_image"),
  defaultTwitterImage: text("default_twitter_image"),
  titleSuffix: text("title_suffix").default(" | HP Chiptuningfiles"),
  twitterSite: text("twitter_site").default("@hpchiptuning"),
  facebookAppId: text("facebook_app_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertSeoDefaultSchema = createInsertSchema(seoDefaults).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertSeoDefault = z.infer<typeof insertSeoDefaultSchema>;
export type SeoDefault = typeof seoDefaults.$inferSelect;

// SEO Sitemaps - sitemap configuration per language
export const seoSitemaps = pgTable("seo_sitemaps", {
  id: serial("id").primaryKey(),
  language: text("language").notNull().unique(),
  lastGenerated: timestamp("last_generated"),
  autoGenerate: boolean("auto_generate").default(true).notNull(),
  includeImages: boolean("include_images").default(true).notNull(),
  includeNews: boolean("include_news").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertSeoSitemapSchema = createInsertSchema(seoSitemaps).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertSeoSitemap = z.infer<typeof insertSeoSitemapSchema>;
export type SeoSitemap = typeof seoSitemaps.$inferSelect;

// SEO Sitemap Entries - individual URLs in sitemaps
export const seoSitemapEntries = pgTable("seo_sitemap_entries", {
  id: serial("id").primaryKey(),
  sitemapId: integer("sitemap_id").notNull().references(() => seoSitemaps.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  priority: numeric("priority", { precision: 2, scale: 1 }).default("0.5").notNull(),
  changeFreq: text("change_freq").default("weekly").notNull(),
  lastModified: timestamp("last_modified"),
  isIncluded: boolean("is_included").default(true).notNull(),
  pageType: text("page_type").default("page").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const seoSitemapEntriesRelations = relations(seoSitemapEntries, ({ one }) => ({
  sitemap: one(seoSitemaps, {
    fields: [seoSitemapEntries.sitemapId],
    references: [seoSitemaps.id],
  }),
}));

export const insertSeoSitemapEntrySchema = createInsertSchema(seoSitemapEntries).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertSeoSitemapEntry = z.infer<typeof insertSeoSitemapEntrySchema>;
export type SeoSitemapEntry = typeof seoSitemapEntries.$inferSelect;
export type SeoSitemapWithEntries = SeoSitemap & { entries: SeoSitemapEntry[] };

// SEO Robots - robots.txt configuration
export const seoRobots = pgTable("seo_robots", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertSeoRobotsSchema = createInsertSchema(seoRobots).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertSeoRobots = z.infer<typeof insertSeoRobotsSchema>;
export type SeoRobots = typeof seoRobots.$inferSelect;

// Analytics - Sessions for tracking visitors
export const analyticsSessions = pgTable("analytics_sessions", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull().unique(),
  visitorId: text("visitor_id").notNull(),
  companyId: integer("company_id").references(() => companies.id),
  ipAddress: text("ip_address"),
  country: text("country"),
  countryCode: text("country_code"),
  city: text("city"),
  userAgent: text("user_agent"),
  language: text("language"),
  referrer: text("referrer"),
  utmSource: text("utm_source"),
  utmMedium: text("utm_medium"),
  utmCampaign: text("utm_campaign"),
  deviceType: text("device_type"),
  browser: text("browser"),
  os: text("os"),
  isActive: boolean("is_active").default(true).notNull(),
  lastActivityAt: timestamp("last_activity_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAnalyticsSessionSchema = createInsertSchema(analyticsSessions).omit({
  id: true,
  createdAt: true,
});

export type InsertAnalyticsSession = z.infer<typeof insertAnalyticsSessionSchema>;
export type AnalyticsSession = typeof analyticsSessions.$inferSelect;

// Analytics - Page Views and Events
export const analyticsEvents = pgTable("analytics_events", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  eventType: text("event_type").notNull(),
  pagePath: text("page_path"),
  pageTitle: text("page_title"),
  referrer: text("referrer"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAnalyticsEventSchema = createInsertSchema(analyticsEvents).omit({
  id: true,
  createdAt: true,
});

export type InsertAnalyticsEvent = z.infer<typeof insertAnalyticsEventSchema>;
export type AnalyticsEvent = typeof analyticsEvents.$inferSelect;

// Analytics - Pricing Flow Events (for funnel tracking)
export const pricingFlowEvents = pgTable("pricing_flow_events", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  companyId: integer("company_id").references(() => companies.id),
  flowType: text("flow_type").notNull(),
  stepName: text("step_name").notNull(),
  stepNumber: integer("step_number").notNull(),
  action: text("action").notNull(),
  bundleId: integer("bundle_id"),
  bundleName: text("bundle_name"),
  bundleCredits: numeric("bundle_credits", { precision: 10, scale: 2 }),
  bundlePrice: numeric("bundle_price", { precision: 10, scale: 2 }),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPricingFlowEventSchema = createInsertSchema(pricingFlowEvents).omit({
  id: true,
  createdAt: true,
});

export type InsertPricingFlowEvent = z.infer<typeof insertPricingFlowEventSchema>;
export type PricingFlowEvent = typeof pricingFlowEvents.$inferSelect;

// Analytics - Daily aggregates for performance
export const analyticsDailyStats = pgTable("analytics_daily_stats", {
  id: serial("id").primaryKey(),
  date: timestamp("date").notNull(),
  totalVisitors: integer("total_visitors").default(0).notNull(),
  totalPageViews: integer("total_page_views").default(0).notNull(),
  totalPricingStarts: integer("total_pricing_starts").default(0).notNull(),
  totalCheckoutStarts: integer("total_checkout_starts").default(0).notNull(),
  totalPurchases: integer("total_purchases").default(0).notNull(),
  topPages: jsonb("top_pages"),
  topCountries: jsonb("top_countries"),
  topLanguages: jsonb("top_languages"),
  topBundles: jsonb("top_bundles"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertAnalyticsDailyStatsSchema = createInsertSchema(analyticsDailyStats).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertAnalyticsDailyStats = z.infer<typeof insertAnalyticsDailyStatsSchema>;
export type AnalyticsDailyStats = typeof analyticsDailyStats.$inferSelect;

// Changelog entries for tracking platform updates
export const changelogEntries = pgTable("changelog_entries", {
  id: serial("id").primaryKey(),
  version: text("version"),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  publishedAt: timestamp("published_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertChangelogEntrySchema = createInsertSchema(changelogEntries).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertChangelogEntry = z.infer<typeof insertChangelogEntrySchema>;
export type ChangelogEntry = typeof changelogEntries.$inferSelect;

// Changelog suggestions - AI-generated draft entries from commits
export const changelogSuggestions = pgTable("changelog_suggestions", {
  id: serial("id").primaryKey(),
  commitHash: text("commit_hash").notNull(),
  originalMessage: text("original_message").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  status: text("status").default("pending").notNull(), // pending, accepted, dismissed
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertChangelogSuggestionSchema = createInsertSchema(changelogSuggestions).omit({
  id: true,
  createdAt: true,
});

export type InsertChangelogSuggestion = z.infer<typeof insertChangelogSuggestionSchema>;
export type ChangelogSuggestion = typeof changelogSuggestions.$inferSelect;

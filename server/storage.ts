import { 
  companies, 
  creditTransactions, 
  fileOrders, 
  pricingConfig,
  openingHours,
  systemUpdates,
  notifications,
  memos,
  creditPackages,
  tuningGroups,
  tuningOptions,
  tuningOptionGroups,
  pendingPayments,
  supportTickets,
  ticketMessages,
  emailTemplates,
  emailTemplateTranslations,
  sentMails,
  invoices,
  billingSettings,
  subscriptionPackages,
  companySubscriptions,
  subscriptionInvoices,
  passwordResetTokens,
  newsCategories,
  newsArticles,
  userSessions,
  seoPages,
  seoPageTranslations,
  seoRichSnippets,
  seoDefaults,
  seoSitemaps,
  seoSitemapEntries,
  seoRobots,
  analyticsSessions,
  analyticsEvents,
  pricingFlowEvents,
  analyticsDailyStats,
  type Company, 
  type InsertCompany,
  type PasswordResetToken,
  type InsertPasswordResetToken,
  type CreditTransaction,
  type InsertCreditTransaction,
  type FileOrder,
  type InsertFileOrder,
  type PricingConfig,
  type InsertPricingConfig,
  type OpeningHours,
  type InsertOpeningHours,
  type SystemUpdate,
  type InsertSystemUpdate,
  type Notification,
  type InsertNotification,
  type Memo,
  type InsertMemo,
  type CreditPackage,
  type InsertCreditPackage,
  type EvcCreditPackage,
  type InsertEvcCreditPackage,
  evcCreditPackages,
  type TuningGroup,
  type InsertTuningGroup,
  type TuningOption,
  type InsertTuningOption,
  type TuningOptionGroup,
  type PendingPayment,
  type InsertPendingPayment,
  type SupportTicket,
  type InsertSupportTicket,
  type TicketMessage,
  type InsertTicketMessage,
  type EmailTemplate,
  type InsertEmailTemplate,
  type EmailTemplateTranslation,
  type InsertEmailTemplateTranslation,
  type EmailTemplateWithTranslations,
  type SentMail,
  type InsertSentMail,
  type Invoice,
  type InsertInvoice,
  type BillingSettings,
  type InsertBillingSettings,
  type SubscriptionPackage,
  type InsertSubscriptionPackage,
  type CompanySubscription,
  type InsertCompanySubscription,
  type SubscriptionInvoice,
  type InsertSubscriptionInvoice,
  type NewsCategory,
  type InsertNewsCategory,
  type NewsArticle,
  type InsertNewsArticle,
  type NewsArticleWithCategory,
  type UserSession,
  type InsertUserSession,
  type UserSessionWithCompany,
  type SeoPage,
  type InsertSeoPage,
  type SeoPageTranslation,
  type InsertSeoPageTranslation,
  type SeoPageWithTranslations,
  type SeoRichSnippet,
  type InsertSeoRichSnippet,
  type SeoDefault,
  type InsertSeoDefault,
  type SeoSitemap,
  type InsertSeoSitemap,
  type SeoSitemapEntry,
  type InsertSeoSitemapEntry,
  type SeoSitemapWithEntries,
  type SeoRobots,
  type AnalyticsSession,
  type InsertAnalyticsSession,
  type AnalyticsEvent,
  type InsertAnalyticsEvent,
  type PricingFlowEvent,
  type InsertPricingFlowEvent,
  type AnalyticsDailyStats,
  type InsertAnalyticsDailyStats,
  type InsertSeoRobots,
  type ChangelogEntry,
  type InsertChangelogEntry,
  changelogEntries,
  type ChangelogSuggestion,
  type InsertChangelogSuggestion,
  changelogSuggestions
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, gt, lte, isNull, ilike, sql } from "drizzle-orm";
import { normalizeCountry, isTwoLetterCountryCode, countryCodeToName } from "@shared/countries";

export interface IStorage {
  getCompany(id: number): Promise<Company | undefined>;
  getCompanyByEmail(email: string): Promise<Company | undefined>;
  createCompany(company: InsertCompany): Promise<Company>;
  updateCompanyCredits(id: number, newBalance: number): Promise<Company | undefined>;
  getAllCompanies(): Promise<Company[]>;
  getAllCompaniesWithLastPurchase(): Promise<(Omit<Company, 'password'> & { lastCreditPurchase: Date | null })[]>;
  updateCompanyStatus(id: number, status: string): Promise<Company | undefined>;
  updateCompanyProfile(id: number, data: Partial<Omit<Company, 'id' | 'password' | 'createdAt'>>): Promise<Company | undefined>;
  deleteCompany(id: number): Promise<boolean>;
  fixCompanyCountryCodes(): Promise<{ fixed: number; companies: { id: number; email: string; oldCountry: string; newCountry: string }[] }>;
  
  createCreditTransaction(transaction: InsertCreditTransaction): Promise<CreditTransaction>;
  getCompanyTransactions(companyId: number, limit?: number): Promise<CreditTransaction[]>;
  getAllCreditTransactions(): Promise<CreditTransaction[]>;
  
  createFileOrder(order: InsertFileOrder): Promise<FileOrder>;
  getFileOrder(id: number): Promise<FileOrder | undefined>;
  getCompanyFileOrders(companyId: number): Promise<FileOrder[]>;
  getAllFileOrders(): Promise<FileOrder[]>;
  getFileOrdersWithCompany(): Promise<(FileOrder & { company: Company })[]>;
  getFileOrderWithCompany(id: number): Promise<(FileOrder & { company: Company }) | undefined>;
  updateFileOrderStatus(id: number, status: string, modifiedFileUrl?: string): Promise<FileOrder | undefined>;
  updateFileOrderAdminData(id: number, data: {
    modifiedFileUrl?: string;
    modifiedFileName?: string;
    extraFiles?: { name: string; url: string }[];
    dynographUrl?: string;
    dynographName?: string;
    adminRemarks?: string;
  }): Promise<FileOrder | undefined>;
  
  getPricingConfig(): Promise<PricingConfig[]>;
  createPricingConfig(config: InsertPricingConfig): Promise<PricingConfig>;
  
  getOpeningHours(): Promise<OpeningHours[]>;
  upsertOpeningHours(hours: InsertOpeningHours): Promise<OpeningHours>;
  
  getAllSystemUpdates(): Promise<SystemUpdate[]>;
  getSystemUpdate(id: number): Promise<SystemUpdate | undefined>;
  createSystemUpdate(data: InsertSystemUpdate): Promise<SystemUpdate>;
  updateSystemUpdate(id: number, data: Partial<InsertSystemUpdate>): Promise<SystemUpdate | undefined>;
  deleteSystemUpdate(id: number): Promise<boolean>;
  
  getCompanyNotifications(companyId: number): Promise<Notification[]>;
  getUnreadNotificationCount(companyId: number): Promise<number>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  createNotificationsForAllCompanies(notification: Omit<InsertNotification, 'companyId'>): Promise<void>;
  createNotificationsForAdmins(notification: Omit<InsertNotification, 'companyId'>): Promise<void>;
  getAdminCompanies(): Promise<Company[]>;
  markNotificationAsRead(id: number, companyId: number): Promise<Notification | undefined>;
  markAllNotificationsAsRead(companyId: number): Promise<void>;
  
  getAllMemos(): Promise<Memo[]>;
  getMemo(id: number): Promise<Memo | undefined>;
  createMemo(memo: InsertMemo): Promise<Memo>;
  updateMemo(id: number, data: Partial<InsertMemo>): Promise<Memo | undefined>;
  deleteMemo(id: number): Promise<boolean>;
  
  getAllCreditPackages(): Promise<CreditPackage[]>;
  getActiveCreditPackages(): Promise<CreditPackage[]>;
  getCreditPackage(id: number): Promise<CreditPackage | undefined>;
  getCreditPackageByCredits(credits: number): Promise<CreditPackage | undefined>;
  createCreditPackage(pkg: InsertCreditPackage): Promise<CreditPackage>;
  updateCreditPackage(id: number, data: Partial<InsertCreditPackage>): Promise<CreditPackage | undefined>;
  deleteCreditPackage(id: number): Promise<boolean>;
  
  getAllEvcCreditPackages(): Promise<EvcCreditPackage[]>;
  getActiveEvcCreditPackages(): Promise<EvcCreditPackage[]>;
  getEvcCreditPackage(id: number): Promise<EvcCreditPackage | undefined>;
  createEvcCreditPackage(pkg: InsertEvcCreditPackage): Promise<EvcCreditPackage>;
  updateEvcCreditPackage(id: number, data: Partial<InsertEvcCreditPackage>): Promise<EvcCreditPackage | undefined>;
  deleteEvcCreditPackage(id: number): Promise<boolean>;
  
  getAllTuningGroups(): Promise<TuningGroup[]>;
  getActiveTuningGroups(): Promise<TuningGroup[]>;
  getTuningGroup(id: number): Promise<TuningGroup | undefined>;
  createTuningGroup(group: InsertTuningGroup): Promise<TuningGroup>;
  updateTuningGroup(id: number, data: Partial<InsertTuningGroup>): Promise<TuningGroup | undefined>;
  deleteTuningGroup(id: number): Promise<boolean>;
  
  getAllTuningOptions(): Promise<TuningOption[]>;
  getActiveTuningOptions(): Promise<TuningOption[]>;
  getTuningOption(id: number): Promise<TuningOption | undefined>;
  createTuningOption(option: InsertTuningOption): Promise<TuningOption>;
  updateTuningOption(id: number, data: Partial<InsertTuningOption>): Promise<TuningOption | undefined>;
  deleteTuningOption(id: number): Promise<boolean>;
  getTuningOptionGroups(tuningOptionId: number): Promise<TuningOptionGroup[]>;
  setTuningOptionGroups(tuningOptionId: number, groupIds: number[]): Promise<void>;
  getAllTuningOptionMappings(): Promise<TuningOptionGroup[]>;
  
  createPendingPayment(payment: InsertPendingPayment): Promise<PendingPayment>;
  getPendingPaymentByMollieId(molliePaymentId: string): Promise<PendingPayment | undefined>;
  markPendingPaymentProcessed(molliePaymentId: string): Promise<PendingPayment | undefined>;
  getPendingPaymentById(id: number): Promise<PendingPayment | undefined>;
  getLatestPendingPaymentByCompanyId(companyId: number): Promise<PendingPayment | undefined>;
  getPendingPaymentsByCompanyId(companyId: number): Promise<PendingPayment[]>;
  getAllPendingPayments(): Promise<PendingPayment[]>;
  updatePendingPaymentMollieId(id: number, molliePaymentId: string): Promise<PendingPayment | undefined>;
  updatePendingPaymentStatus(molliePaymentId: string, status: string): Promise<PendingPayment | undefined>;
  updatePendingPaymentFileOrderId(molliePaymentId: string, fileOrderId: number): Promise<PendingPayment | undefined>;
  
  createSupportTicket(ticket: InsertSupportTicket): Promise<SupportTicket>;
  getSupportTicket(id: number): Promise<SupportTicket | undefined>;
  getTicketByFileOrderId(fileOrderId: number): Promise<SupportTicket | undefined>;
  getCompanySupportTickets(companyId: number): Promise<SupportTicket[]>;
  getAllSupportTickets(): Promise<SupportTicket[]>;
  getSupportTicketWithFileOrder(id: number): Promise<(SupportTicket & { fileOrder?: FileOrder }) | undefined>;
  updateSupportTicketStatus(id: number, status: string): Promise<SupportTicket | undefined>;
  markTicketAsRead(id: number): Promise<SupportTicket | undefined>;
  markTicketHasUnreadReply(id: number, hasUnread: boolean): Promise<SupportTicket | undefined>;
  
  createTicketMessage(message: InsertTicketMessage): Promise<TicketMessage>;
  getTicketMessages(ticketId: number): Promise<(TicketMessage & { senderName: string })[]>;
  updateTicketMessage(id: number, message: string): Promise<TicketMessage | undefined>;
  deleteTicketMessage(id: number): Promise<boolean>;
  getSupportTicketFull(id: number): Promise<(SupportTicket & { 
    company?: { id: number; name: string; email: string };
    fileOrder?: FileOrder & { company?: Company };
    messages: (TicketMessage & { senderName: string })[];
  }) | undefined>;
  
  getAllEmailTemplates(): Promise<EmailTemplateWithTranslations[]>;
  getEmailTemplate(id: number): Promise<EmailTemplateWithTranslations | undefined>;
  getEmailTemplateByType(emailType: string): Promise<EmailTemplateWithTranslations | undefined>;
  createEmailTemplate(template: InsertEmailTemplate, translations: Omit<InsertEmailTemplateTranslation, 'templateId'>[]): Promise<EmailTemplateWithTranslations>;
  updateEmailTemplate(id: number, data: Partial<InsertEmailTemplate>, translations?: Omit<InsertEmailTemplateTranslation, 'templateId'>[]): Promise<EmailTemplateWithTranslations | undefined>;
  deleteEmailTemplate(id: number): Promise<boolean>;
  getTemplateTranslation(templateId: number, language: string): Promise<EmailTemplateTranslation | undefined>;
  
  getAllSentMails(): Promise<(SentMail & { templateName?: string; companyName?: string })[]>;
  getSentMail(id: number): Promise<SentMail | undefined>;
  createSentMail(mail: InsertSentMail): Promise<SentMail>;
  
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  getInvoice(id: number): Promise<Invoice | undefined>;
  getCompanyInvoices(companyId: number): Promise<Invoice[]>;
  getAllInvoices(): Promise<Invoice[]>;
  getNextInvoiceNumber(): Promise<string>;
  syncInvoiceSequence(): Promise<{ synced: boolean; previousValue: number; newValue: number }>;
  setInvoiceSequence(nextValue: number): Promise<void>;
  updateInvoicePdfUrl(id: number, pdfUrl: string): Promise<Invoice | undefined>;
  updateInvoicePdfStatus(id: number, status: string, error?: string): Promise<Invoice | undefined>;
  getInvoicesPendingPdf(): Promise<Invoice[]>;
  getInvoiceByMolliePaymentId(molliePaymentId: string): Promise<Invoice | undefined>;
  getInvoiceByPdfUrl(pdfUrl: string): Promise<Invoice | undefined>;
  updateInvoice(id: number, data: Partial<InsertInvoice>): Promise<Invoice | undefined>;
  
  getBillingSettings(): Promise<BillingSettings | undefined>;
  updateBillingSettings(data: Partial<InsertBillingSettings>): Promise<BillingSettings | undefined>;
  
  getAllSubscriptionPackages(): Promise<SubscriptionPackage[]>;
  getSubscriptionPackage(id: number): Promise<SubscriptionPackage | undefined>;
  createSubscriptionPackage(pkg: InsertSubscriptionPackage): Promise<SubscriptionPackage>;
  updateSubscriptionPackage(id: number, data: Partial<InsertSubscriptionPackage>): Promise<SubscriptionPackage | undefined>;
  deleteSubscriptionPackage(id: number): Promise<boolean>;
  
  getCompanySubscription(companyId: number): Promise<CompanySubscription | undefined>;
  getCompanySubscriptionById(id: number): Promise<CompanySubscription | undefined>;
  getCompanySubscriptionByMollieId(mollieSubscriptionId: string): Promise<CompanySubscription | undefined>;
  getAllCompanySubscriptions(): Promise<CompanySubscription[]>;
  getSubscriptionsNeedingPaymentRetry(): Promise<CompanySubscription[]>;
  createCompanySubscription(sub: InsertCompanySubscription): Promise<CompanySubscription>;
  updateCompanySubscription(id: number, data: Partial<InsertCompanySubscription>): Promise<CompanySubscription | undefined>;
  cancelCompanySubscription(id: number, effectiveDate: Date): Promise<CompanySubscription | undefined>;
  
  getSubscriptionInvoices(companyId: number): Promise<SubscriptionInvoice[]>;
  getAllSubscriptionInvoices(): Promise<SubscriptionInvoice[]>;
  createSubscriptionInvoice(invoice: InsertSubscriptionInvoice): Promise<SubscriptionInvoice>;
  updateSubscriptionInvoice(id: number, data: Partial<InsertSubscriptionInvoice>): Promise<SubscriptionInvoice | undefined>;
  
  updateCompanyMollieCustomerId(companyId: number, mollieCustomerId: string): Promise<Company | undefined>;
  
  getAllNewsCategories(): Promise<NewsCategory[]>;
  getActiveNewsCategories(): Promise<NewsCategory[]>;
  getNewsCategory(id: number): Promise<NewsCategory | undefined>;
  getNewsCategoryBySlug(slug: string): Promise<NewsCategory | undefined>;
  createNewsCategory(category: InsertNewsCategory): Promise<NewsCategory>;
  updateNewsCategory(id: number, data: Partial<InsertNewsCategory>): Promise<NewsCategory | undefined>;
  deleteNewsCategory(id: number): Promise<boolean>;
  
  getAllNewsArticles(): Promise<NewsArticleWithCategory[]>;
  getPublishedNewsArticles(): Promise<NewsArticleWithCategory[]>;
  getNewsArticle(id: number): Promise<NewsArticleWithCategory | undefined>;
  getNewsArticleBySlug(slug: string): Promise<NewsArticleWithCategory | undefined>;
  createNewsArticle(article: InsertNewsArticle): Promise<NewsArticle>;
  updateNewsArticle(id: number, data: Partial<InsertNewsArticle>): Promise<NewsArticle | undefined>;
  deleteNewsArticle(id: number): Promise<boolean>;
  
  createUserSession(data: InsertUserSession): Promise<UserSession>;
  updateUserSession(id: number, data: Partial<UserSession>): Promise<UserSession | undefined>;
  getUserSessions(opts?: { search?: string; limit?: number; offset?: number }): Promise<UserSessionWithCompany[]>;
  getActiveSessions(): Promise<UserSessionWithCompany[]>;
  endSession(sessionId: string): Promise<void>;
  endAllSessionsForCompany(companyId: number): Promise<void>;
  
  // SEO Pages
  getAllSeoPages(): Promise<SeoPageWithTranslations[]>;
  getSeoPage(id: number): Promise<SeoPageWithTranslations | undefined>;
  getSeoPageByKey(pageKey: string): Promise<SeoPageWithTranslations | undefined>;
  createSeoPage(page: InsertSeoPage, translations: Omit<InsertSeoPageTranslation, 'seoPageId'>[]): Promise<SeoPageWithTranslations>;
  updateSeoPage(id: number, data: Partial<InsertSeoPage>, translations?: Omit<InsertSeoPageTranslation, 'seoPageId'>[]): Promise<SeoPageWithTranslations | undefined>;
  deleteSeoPage(id: number): Promise<boolean>;
  bulkUpdateSeoTranslations(updates: { seoPageId: number; language: string; data: Partial<InsertSeoPageTranslation> }[]): Promise<void>;
  
  // SEO Rich Snippets
  getAllSeoRichSnippets(): Promise<SeoRichSnippet[]>;
  getSeoRichSnippet(id: number): Promise<SeoRichSnippet | undefined>;
  createSeoRichSnippet(snippet: InsertSeoRichSnippet): Promise<SeoRichSnippet>;
  updateSeoRichSnippet(id: number, data: Partial<InsertSeoRichSnippet>): Promise<SeoRichSnippet | undefined>;
  deleteSeoRichSnippet(id: number): Promise<boolean>;
  
  // SEO Defaults
  getAllSeoDefaults(): Promise<SeoDefault[]>;
  getSeoDefault(id: number): Promise<SeoDefault | undefined>;
  getSeoDefaultByLanguage(language: string): Promise<SeoDefault | undefined>;
  createSeoDefault(defaults: InsertSeoDefault): Promise<SeoDefault>;
  updateSeoDefault(id: number, data: Partial<InsertSeoDefault>): Promise<SeoDefault | undefined>;
  deleteSeoDefault(id: number): Promise<boolean>;
  
  // SEO Sitemaps
  getAllSeoSitemaps(): Promise<SeoSitemapWithEntries[]>;
  getSeoSitemap(id: number): Promise<SeoSitemapWithEntries | undefined>;
  getSeoSitemapByLanguage(language: string): Promise<SeoSitemapWithEntries | undefined>;
  createSeoSitemap(sitemap: InsertSeoSitemap): Promise<SeoSitemap>;
  updateSeoSitemap(id: number, data: Partial<InsertSeoSitemap>): Promise<SeoSitemap | undefined>;
  deleteSeoSitemap(id: number): Promise<boolean>;
  
  // SEO Sitemap Entries
  getSeoSitemapEntries(sitemapId: number): Promise<SeoSitemapEntry[]>;
  createSeoSitemapEntry(entry: InsertSeoSitemapEntry): Promise<SeoSitemapEntry>;
  updateSeoSitemapEntry(id: number, data: Partial<InsertSeoSitemapEntry>): Promise<SeoSitemapEntry | undefined>;
  deleteSeoSitemapEntry(id: number): Promise<boolean>;
  bulkUpdateSitemapEntries(entries: { id: number; data: Partial<InsertSeoSitemapEntry> }[]): Promise<void>;
  
  // SEO Robots
  getSeoRobots(): Promise<SeoRobots | undefined>;
  updateSeoRobots(data: Partial<InsertSeoRobots>): Promise<SeoRobots | undefined>;
  
  // Changelog
  getAllChangelogEntries(): Promise<ChangelogEntry[]>;
  getChangelogEntry(id: number): Promise<ChangelogEntry | undefined>;
  createChangelogEntry(entry: InsertChangelogEntry): Promise<ChangelogEntry>;
  updateChangelogEntry(id: number, data: Partial<InsertChangelogEntry>): Promise<ChangelogEntry | undefined>;
  deleteChangelogEntry(id: number): Promise<boolean>;
  
  // Changelog Suggestions
  getPendingChangelogSuggestions(): Promise<ChangelogSuggestion[]>;
  getProcessedCommitHashes(): Promise<string[]>;
  createChangelogSuggestion(suggestion: InsertChangelogSuggestion): Promise<ChangelogSuggestion>;
  updateChangelogSuggestionStatus(id: number, status: string): Promise<ChangelogSuggestion | undefined>;
  deleteChangelogSuggestion(id: number): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async getCompany(id: number): Promise<Company | undefined> {
    const [company] = await db.select().from(companies).where(eq(companies.id, id));
    return company || undefined;
  }

  async getCompanyByEmail(email: string): Promise<Company | undefined> {
    const [company] = await db.select().from(companies).where(eq(companies.email, email));
    return company || undefined;
  }

  async createCompany(insertCompany: InsertCompany): Promise<Company> {
    const normalizedCompany = {
      ...insertCompany,
      country: normalizeCountry(insertCompany.country),
    };
    const [company] = await db
      .insert(companies)
      .values(normalizedCompany)
      .returning();
    return company;
  }

  async updateCompanyCredits(id: number, newBalance: number): Promise<Company | undefined> {
    const [company] = await db
      .update(companies)
      .set({ creditBalance: newBalance })
      .where(eq(companies.id, id))
      .returning();
    return company || undefined;
  }

  async getAllCompanies(): Promise<Company[]> {
    return await db.select().from(companies).orderBy(desc(companies.createdAt));
  }

  async getAllCompaniesWithLastPurchase(): Promise<(Omit<Company, 'password'> & { lastCreditPurchase: Date | null })[]> {
    const result = await db.execute(sql`
      SELECT 
        c.id, c.name, c.email, 
        c.first_name as "firstName", 
        c.last_name as "lastName", 
        c.phone, 
        c.country, c.street, 
        c.house_number as "houseNumber", 
        c.postal_code as "postalCode", 
        c.city,
        c.vat_number as "vatNumber", 
        c.is_admin as "isAdmin", 
        c.credit_balance as "creditBalance", 
        c.created_at as "createdAt", 
        c.status,
        c.customer_type as "customerType", 
        c.evc_customer_number as "evcCustomerNumber", 
        c.preferred_language as "preferredLanguage",
        c.requires_password_setup as "requiresPasswordSetup",
        c.evc_credits_balance as "evcCreditsBalance",
        c.mollie_customer_id as "mollieCustomerId",
        c.profile_picture as "profilePicture",
        c.migrated_at as "migratedAt",
        c.last_login_at as "lastLoginAt",
        lp.last_credit_purchase as "lastCreditPurchase"
      FROM companies c
      LEFT JOIN (
        SELECT company_id, MAX(created_at) AS last_credit_purchase
        FROM credit_transactions
        WHERE amount::numeric > 0
        GROUP BY company_id
      ) lp ON lp.company_id = c.id
      ORDER BY c.created_at DESC
    `);
    return result.rows as any;
  }

  async updateCompanyStatus(id: number, status: string): Promise<Company | undefined> {
    const [company] = await db
      .update(companies)
      .set({ status })
      .where(eq(companies.id, id))
      .returning();
    return company || undefined;
  }

  async updateCompanyProfile(id: number, data: Partial<Omit<Company, 'id' | 'password' | 'createdAt'>>): Promise<Company | undefined> {
    const normalizedData = data.country 
      ? { ...data, country: normalizeCountry(data.country) }
      : data;
    const [company] = await db
      .update(companies)
      .set(normalizedData)
      .where(eq(companies.id, id))
      .returning();
    return company || undefined;
  }

  async deleteCompany(id: number): Promise<boolean> {
    await db.delete(creditTransactions).where(eq(creditTransactions.companyId, id));
    await db.delete(fileOrders).where(eq(fileOrders.companyId, id));
    await db.delete(notifications).where(eq(notifications.companyId, id));
    const result = await db.delete(companies).where(eq(companies.id, id)).returning();
    return result.length > 0;
  }

  async fixCompanyCountryCodes(): Promise<{ fixed: number; companies: { id: number; email: string; oldCountry: string; newCountry: string }[] }> {
    const allCompanies = await db.select().from(companies);
    const fixedCompanies: { id: number; email: string; oldCountry: string; newCountry: string }[] = [];
    
    for (const company of allCompanies) {
      if (isTwoLetterCountryCode(company.country)) {
        const newCountry = countryCodeToName(company.country);
        if (newCountry) {
          await db
            .update(companies)
            .set({ country: newCountry })
            .where(eq(companies.id, company.id))
            .returning();
          fixedCompanies.push({
            id: company.id,
            email: company.email,
            oldCountry: company.country,
            newCountry: newCountry,
          });
        }
      }
    }
    
    return { fixed: fixedCompanies.length, companies: fixedCompanies };
  }

  async createCreditTransaction(insertTransaction: InsertCreditTransaction): Promise<CreditTransaction> {
    const [transaction] = await db
      .insert(creditTransactions)
      .values(insertTransaction)
      .returning();
    return transaction;
  }

  async getCompanyTransactions(companyId: number, limit: number = 50): Promise<CreditTransaction[]> {
    return await db
      .select()
      .from(creditTransactions)
      .where(eq(creditTransactions.companyId, companyId))
      .orderBy(desc(creditTransactions.createdAt))
      .limit(limit);
  }

  async getAllCreditTransactions(): Promise<CreditTransaction[]> {
    return await db
      .select()
      .from(creditTransactions)
      .orderBy(desc(creditTransactions.createdAt));
  }

  async createFileOrder(insertOrder: InsertFileOrder): Promise<FileOrder> {
    const [order] = await db
      .insert(fileOrders)
      .values(insertOrder)
      .returning();
    return order;
  }

  async getFileOrder(id: number): Promise<FileOrder | undefined> {
    const [order] = await db.select().from(fileOrders).where(eq(fileOrders.id, id));
    return order || undefined;
  }

  async getCompanyFileOrders(companyId: number): Promise<FileOrder[]> {
    return await db
      .select()
      .from(fileOrders)
      .where(eq(fileOrders.companyId, companyId))
      .orderBy(desc(fileOrders.createdAt));
  }

  async getAllFileOrders(): Promise<FileOrder[]> {
    return await db
      .select()
      .from(fileOrders)
      .orderBy(desc(fileOrders.createdAt));
  }

  async getFileOrdersWithCompany(): Promise<(FileOrder & { company: Company })[]> {
    const results = await db
      .select()
      .from(fileOrders)
      .innerJoin(companies, eq(fileOrders.companyId, companies.id))
      .orderBy(desc(fileOrders.createdAt));
    return results.map(r => ({ ...r.file_orders, company: r.companies }));
  }

  async getFileOrderWithCompany(id: number): Promise<(FileOrder & { company: Company }) | undefined> {
    const [result] = await db
      .select()
      .from(fileOrders)
      .innerJoin(companies, eq(fileOrders.companyId, companies.id))
      .where(eq(fileOrders.id, id));
    if (!result) return undefined;
    return { ...result.file_orders, company: result.companies };
  }

  async updateFileOrderStatus(id: number, status: string, modifiedFileUrl?: string): Promise<FileOrder | undefined> {
    const updateData: Partial<typeof fileOrders.$inferInsert> = { status };
    if (status === 'completed') {
      updateData.completedAt = new Date();
      if (modifiedFileUrl) {
        updateData.modifiedFileUrl = modifiedFileUrl;
      }
    }
    
    const [order] = await db
      .update(fileOrders)
      .set(updateData)
      .where(eq(fileOrders.id, id))
      .returning();
    return order || undefined;
  }

  async updateFileOrderAdminData(id: number, data: {
    modifiedFileUrl?: string;
    modifiedFileName?: string;
    extraFiles?: { name: string; url: string }[];
    dynographUrl?: string;
    dynographName?: string;
    adminRemarks?: string;
  }): Promise<FileOrder | undefined> {
    const updateData: Partial<typeof fileOrders.$inferInsert> = {};
    if (data.modifiedFileUrl !== undefined) updateData.modifiedFileUrl = data.modifiedFileUrl;
    if (data.modifiedFileName !== undefined) updateData.modifiedFileName = data.modifiedFileName;
    if (data.extraFiles !== undefined) updateData.extraFiles = data.extraFiles;
    if (data.dynographUrl !== undefined) updateData.dynographUrl = data.dynographUrl;
    if (data.dynographName !== undefined) updateData.dynographName = data.dynographName;
    if (data.adminRemarks !== undefined) updateData.adminRemarks = data.adminRemarks;
    
    const [order] = await db
      .update(fileOrders)
      .set(updateData)
      .where(eq(fileOrders.id, id))
      .returning();
    return order || undefined;
  }

  async getPricingConfig(): Promise<PricingConfig[]> {
    return await db.select().from(pricingConfig);
  }

  async createPricingConfig(insertConfig: InsertPricingConfig): Promise<PricingConfig> {
    const [config] = await db
      .insert(pricingConfig)
      .values(insertConfig)
      .returning();
    return config;
  }

  async getOpeningHours(): Promise<OpeningHours[]> {
    return await db.select().from(openingHours).orderBy(openingHours.dayOfWeek);
  }

  async upsertOpeningHours(hours: InsertOpeningHours): Promise<OpeningHours> {
    const existing = await db
      .select()
      .from(openingHours)
      .where(eq(openingHours.dayOfWeek, hours.dayOfWeek));
    
    if (existing.length > 0) {
      const [updated] = await db
        .update(openingHours)
        .set(hours)
        .where(eq(openingHours.dayOfWeek, hours.dayOfWeek))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(openingHours)
        .values(hours)
        .returning();
      return created;
    }
  }

  async getAllSystemUpdates(): Promise<SystemUpdate[]> {
    return await db.select().from(systemUpdates).orderBy(desc(systemUpdates.isHighlighted), desc(systemUpdates.publishedAt));
  }

  async getSystemUpdate(id: number): Promise<SystemUpdate | undefined> {
    const [update] = await db.select().from(systemUpdates).where(eq(systemUpdates.id, id));
    return update || undefined;
  }

  async createSystemUpdate(data: InsertSystemUpdate): Promise<SystemUpdate> {
    const [update] = await db.insert(systemUpdates).values(data).returning();
    return update;
  }

  async updateSystemUpdate(id: number, data: Partial<InsertSystemUpdate>): Promise<SystemUpdate | undefined> {
    const [update] = await db.update(systemUpdates).set(data).where(eq(systemUpdates.id, id)).returning();
    return update || undefined;
  }

  async deleteSystemUpdate(id: number): Promise<boolean> {
    const result = await db.delete(systemUpdates).where(eq(systemUpdates.id, id)).returning();
    return result.length > 0;
  }

  async getCompanyNotifications(companyId: number): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.companyId, companyId))
      .orderBy(desc(notifications.createdAt))
      .limit(50);
  }

  async getUnreadNotificationCount(companyId: number): Promise<number> {
    const result = await db
      .select()
      .from(notifications)
      .where(and(eq(notifications.companyId, companyId), eq(notifications.isRead, false)));
    return result.length;
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [created] = await db.insert(notifications).values(notification).returning();
    return created;
  }

  async createNotificationsForAllCompanies(notification: Omit<InsertNotification, 'companyId'>): Promise<void> {
    const allCompanies = await db.select({ id: companies.id }).from(companies).where(eq(companies.isAdmin, false));
    if (allCompanies.length > 0) {
      const notificationsToInsert = allCompanies.map(company => ({
        ...notification,
        companyId: company.id,
      }));
      await db.insert(notifications).values(notificationsToInsert);
    }
  }

  async getAdminCompanies(): Promise<Company[]> {
    return await db.select().from(companies).where(eq(companies.isAdmin, true));
  }

  async createNotificationsForAdmins(notification: Omit<InsertNotification, 'companyId'>): Promise<void> {
    const adminCompanies = await this.getAdminCompanies();
    if (adminCompanies.length > 0) {
      const notificationsToInsert = adminCompanies.map(company => ({
        ...notification,
        companyId: company.id,
      }));
      await db.insert(notifications).values(notificationsToInsert);
    }
  }

  async markNotificationAsRead(id: number, companyId: number): Promise<Notification | undefined> {
    const [updated] = await db
      .update(notifications)
      .set({ isRead: true })
      .where(and(eq(notifications.id, id), eq(notifications.companyId, companyId)))
      .returning();
    return updated || undefined;
  }

  async markAllNotificationsAsRead(companyId: number): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.companyId, companyId));
  }

  async getAllMemos(): Promise<Memo[]> {
    return await db.select().from(memos).orderBy(desc(memos.createdAt));
  }

  async getMemo(id: number): Promise<Memo | undefined> {
    const [memo] = await db.select().from(memos).where(eq(memos.id, id));
    return memo || undefined;
  }

  async createMemo(memo: InsertMemo): Promise<Memo> {
    const [created] = await db.insert(memos).values(memo).returning();
    return created;
  }

  async updateMemo(id: number, data: Partial<InsertMemo>): Promise<Memo | undefined> {
    const [updated] = await db.update(memos).set(data).where(eq(memos.id, id)).returning();
    return updated || undefined;
  }

  async deleteMemo(id: number): Promise<boolean> {
    const result = await db.delete(memos).where(eq(memos.id, id)).returning();
    return result.length > 0;
  }

  async getAllCreditPackages(): Promise<CreditPackage[]> {
    return await db.select().from(creditPackages).orderBy(creditPackages.sortOrder);
  }

  async getActiveCreditPackages(): Promise<CreditPackage[]> {
    return await db.select().from(creditPackages).where(eq(creditPackages.isActive, true)).orderBy(creditPackages.sortOrder);
  }

  async getCreditPackage(id: number): Promise<CreditPackage | undefined> {
    const [pkg] = await db.select().from(creditPackages).where(eq(creditPackages.id, id));
    return pkg || undefined;
  }

  async getCreditPackageByCredits(credits: number): Promise<CreditPackage | undefined> {
    const [pkg] = await db.select().from(creditPackages).where(eq(creditPackages.credits, credits));
    return pkg || undefined;
  }

  async createCreditPackage(pkg: InsertCreditPackage): Promise<CreditPackage> {
    const [created] = await db.insert(creditPackages).values(pkg).returning();
    return created;
  }

  async updateCreditPackage(id: number, data: Partial<InsertCreditPackage>): Promise<CreditPackage | undefined> {
    const [updated] = await db.update(creditPackages).set(data).where(eq(creditPackages.id, id)).returning();
    return updated || undefined;
  }

  async deleteCreditPackage(id: number): Promise<boolean> {
    const result = await db.delete(creditPackages).where(eq(creditPackages.id, id)).returning();
    return result.length > 0;
  }

  async getAllEvcCreditPackages(): Promise<EvcCreditPackage[]> {
    return await db.select().from(evcCreditPackages).orderBy(evcCreditPackages.sortOrder);
  }

  async getActiveEvcCreditPackages(): Promise<EvcCreditPackage[]> {
    return await db.select().from(evcCreditPackages).where(eq(evcCreditPackages.isActive, true)).orderBy(evcCreditPackages.sortOrder);
  }

  async getEvcCreditPackage(id: number): Promise<EvcCreditPackage | undefined> {
    const [pkg] = await db.select().from(evcCreditPackages).where(eq(evcCreditPackages.id, id));
    return pkg || undefined;
  }

  async createEvcCreditPackage(pkg: InsertEvcCreditPackage): Promise<EvcCreditPackage> {
    const [created] = await db.insert(evcCreditPackages).values(pkg).returning();
    return created;
  }

  async updateEvcCreditPackage(id: number, data: Partial<InsertEvcCreditPackage>): Promise<EvcCreditPackage | undefined> {
    const [updated] = await db.update(evcCreditPackages).set(data).where(eq(evcCreditPackages.id, id)).returning();
    return updated || undefined;
  }

  async deleteEvcCreditPackage(id: number): Promise<boolean> {
    const result = await db.delete(evcCreditPackages).where(eq(evcCreditPackages.id, id)).returning();
    return result.length > 0;
  }

  async getAllTuningGroups(): Promise<TuningGroup[]> {
    return await db.select().from(tuningGroups).orderBy(tuningGroups.sortOrder);
  }

  async getActiveTuningGroups(): Promise<TuningGroup[]> {
    return await db.select().from(tuningGroups).where(eq(tuningGroups.isActive, true)).orderBy(tuningGroups.sortOrder);
  }

  async getTuningGroup(id: number): Promise<TuningGroup | undefined> {
    const [group] = await db.select().from(tuningGroups).where(eq(tuningGroups.id, id));
    return group || undefined;
  }

  async createTuningGroup(group: InsertTuningGroup): Promise<TuningGroup> {
    const [created] = await db.insert(tuningGroups).values(group).returning();
    return created;
  }

  async updateTuningGroup(id: number, data: Partial<InsertTuningGroup>): Promise<TuningGroup | undefined> {
    const [updated] = await db.update(tuningGroups).set(data).where(eq(tuningGroups.id, id)).returning();
    return updated || undefined;
  }

  async deleteTuningGroup(id: number): Promise<boolean> {
    const result = await db.delete(tuningGroups).where(eq(tuningGroups.id, id)).returning();
    return result.length > 0;
  }

  async getAllTuningOptions(): Promise<TuningOption[]> {
    return await db.select().from(tuningOptions).orderBy(tuningOptions.sortOrder);
  }

  async getActiveTuningOptions(): Promise<TuningOption[]> {
    return await db.select().from(tuningOptions).where(eq(tuningOptions.isActive, true)).orderBy(tuningOptions.sortOrder);
  }

  async getTuningOption(id: number): Promise<TuningOption | undefined> {
    const [option] = await db.select().from(tuningOptions).where(eq(tuningOptions.id, id));
    return option || undefined;
  }

  async createTuningOption(option: InsertTuningOption): Promise<TuningOption> {
    const [created] = await db.insert(tuningOptions).values(option).returning();
    return created;
  }

  async updateTuningOption(id: number, data: Partial<InsertTuningOption>): Promise<TuningOption | undefined> {
    const [updated] = await db.update(tuningOptions).set(data).where(eq(tuningOptions.id, id)).returning();
    return updated || undefined;
  }

  async deleteTuningOption(id: number): Promise<boolean> {
    const result = await db.delete(tuningOptions).where(eq(tuningOptions.id, id)).returning();
    return result.length > 0;
  }

  async getTuningOptionGroups(tuningOptionId: number): Promise<TuningOptionGroup[]> {
    return await db.select().from(tuningOptionGroups).where(eq(tuningOptionGroups.tuningOptionId, tuningOptionId));
  }

  async setTuningOptionGroups(tuningOptionId: number, groupIds: number[]): Promise<void> {
    await db.delete(tuningOptionGroups).where(eq(tuningOptionGroups.tuningOptionId, tuningOptionId));
    if (groupIds.length > 0) {
      await db.insert(tuningOptionGroups).values(
        groupIds.map(groupId => ({ tuningOptionId, tuningGroupId: groupId }))
      );
    }
  }

  async getAllTuningOptionMappings(): Promise<TuningOptionGroup[]> {
    return await db.select().from(tuningOptionGroups);
  }

  async createPendingPayment(payment: InsertPendingPayment): Promise<PendingPayment> {
    const [created] = await db.insert(pendingPayments).values(payment).returning();
    return created;
  }

  async getPendingPaymentByMollieId(molliePaymentId: string): Promise<PendingPayment | undefined> {
    const [payment] = await db.select().from(pendingPayments).where(eq(pendingPayments.molliePaymentId, molliePaymentId));
    return payment || undefined;
  }

  async markPendingPaymentProcessed(molliePaymentId: string): Promise<PendingPayment | undefined> {
    const [updated] = await db
      .update(pendingPayments)
      .set({ status: "processed", processedAt: new Date() })
      .where(and(eq(pendingPayments.molliePaymentId, molliePaymentId), eq(pendingPayments.status, "pending")))
      .returning();
    return updated || undefined;
  }

  async getPendingPaymentById(id: number): Promise<PendingPayment | undefined> {
    const [payment] = await db.select().from(pendingPayments).where(eq(pendingPayments.id, id));
    return payment || undefined;
  }

  async getLatestPendingPaymentByCompanyId(companyId: number): Promise<PendingPayment | undefined> {
    const [payment] = await db
      .select()
      .from(pendingPayments)
      .where(eq(pendingPayments.companyId, companyId))
      .orderBy(desc(pendingPayments.createdAt))
      .limit(1);
    return payment || undefined;
  }

  async getPendingPaymentsByCompanyId(companyId: number): Promise<PendingPayment[]> {
    return await db
      .select()
      .from(pendingPayments)
      .where(eq(pendingPayments.companyId, companyId))
      .orderBy(desc(pendingPayments.createdAt));
  }

  async getAllPendingPayments(): Promise<PendingPayment[]> {
    return await db
      .select()
      .from(pendingPayments)
      .orderBy(desc(pendingPayments.createdAt));
  }

  async updatePendingPaymentMollieId(id: number, molliePaymentId: string): Promise<PendingPayment | undefined> {
    const [updated] = await db
      .update(pendingPayments)
      .set({ molliePaymentId, status: "pending" })
      .where(eq(pendingPayments.id, id))
      .returning();
    return updated || undefined;
  }

  async updatePendingPaymentStatus(molliePaymentId: string, status: string): Promise<PendingPayment | undefined> {
    const [updated] = await db
      .update(pendingPayments)
      .set({ status })
      .where(eq(pendingPayments.molliePaymentId, molliePaymentId))
      .returning();
    return updated || undefined;
  }

  async updatePendingPaymentFileOrderId(molliePaymentId: string, fileOrderId: number): Promise<PendingPayment | undefined> {
    const [updated] = await db
      .update(pendingPayments)
      .set({ fileOrderId })
      .where(eq(pendingPayments.molliePaymentId, molliePaymentId))
      .returning();
    return updated || undefined;
  }

  async createSupportTicket(ticket: InsertSupportTicket): Promise<SupportTicket> {
    const [created] = await db.insert(supportTickets).values(ticket).returning();
    return created;
  }

  async getSupportTicket(id: number): Promise<SupportTicket | undefined> {
    const [ticket] = await db.select().from(supportTickets).where(eq(supportTickets.id, id));
    return ticket || undefined;
  }

  async getTicketByFileOrderId(fileOrderId: number): Promise<SupportTicket | undefined> {
    const [ticket] = await db
      .select()
      .from(supportTickets)
      .where(eq(supportTickets.fileOrderId, fileOrderId))
      .orderBy(desc(supportTickets.createdAt))
      .limit(1);
    return ticket || undefined;
  }

  async getCompanySupportTickets(companyId: number): Promise<SupportTicket[]> {
    return await db
      .select()
      .from(supportTickets)
      .where(eq(supportTickets.companyId, companyId))
      .orderBy(desc(supportTickets.createdAt));
  }

  async getAllSupportTickets(): Promise<(SupportTicket & { company?: { id: number; name: string; email: string } })[]> {
    const tickets = await db.select().from(supportTickets).orderBy(desc(supportTickets.createdAt));
    
    const ticketsWithCompany = await Promise.all(
      tickets.map(async (ticket) => {
        const [company] = await db
          .select({ id: companies.id, name: companies.name, email: companies.email })
          .from(companies)
          .where(eq(companies.id, ticket.companyId));
        return { 
          ...ticket, 
          company: company ? { id: company.id, name: company.name || "Unknown", email: company.email } : undefined 
        };
      })
    );
    
    return ticketsWithCompany;
  }

  async getSupportTicketWithFileOrder(id: number): Promise<(SupportTicket & { fileOrder?: FileOrder }) | undefined> {
    const [ticket] = await db.select().from(supportTickets).where(eq(supportTickets.id, id));
    if (!ticket) return undefined;
    
    if (ticket.fileOrderId) {
      const [fileOrder] = await db.select().from(fileOrders).where(eq(fileOrders.id, ticket.fileOrderId));
      return { ...ticket, fileOrder: fileOrder || undefined };
    }
    return ticket;
  }

  async updateSupportTicketStatus(id: number, status: string): Promise<SupportTicket | undefined> {
    const existing = await db.select().from(supportTickets).where(eq(supportTickets.id, id)).limit(1);
    const currentTicket = existing[0];
    
    const updateData: any = { status, updatedAt: new Date() };
    
    if (currentTicket && (currentTicket.status === 'resolved' || currentTicket.status === 'closed') && status === 'open') {
      updateData.reopenedAt = new Date();
    }
    
    const [updated] = await db
      .update(supportTickets)
      .set(updateData)
      .where(eq(supportTickets.id, id))
      .returning();
    return updated || undefined;
  }

  async markTicketAsRead(id: number): Promise<SupportTicket | undefined> {
    const [updated] = await db
      .update(supportTickets)
      .set({ hasUnreadReply: false })
      .where(eq(supportTickets.id, id))
      .returning();
    return updated || undefined;
  }

  async markTicketHasUnreadReply(id: number, hasUnread: boolean): Promise<SupportTicket | undefined> {
    const [updated] = await db
      .update(supportTickets)
      .set({ hasUnreadReply: hasUnread, updatedAt: new Date() })
      .where(eq(supportTickets.id, id))
      .returning();
    return updated || undefined;
  }

  async createTicketMessage(message: InsertTicketMessage): Promise<TicketMessage> {
    const [created] = await db.insert(ticketMessages).values(message).returning();
    await db.update(supportTickets).set({ updatedAt: new Date() }).where(eq(supportTickets.id, message.ticketId));
    return created;
  }

  async getTicketMessages(ticketId: number): Promise<(TicketMessage & { senderName: string })[]> {
    const messages = await db
      .select()
      .from(ticketMessages)
      .where(eq(ticketMessages.ticketId, ticketId))
      .orderBy(ticketMessages.createdAt);
    
    const messagesWithSender = await Promise.all(
      messages.map(async (msg) => {
        const [sender] = await db
          .select({ name: companies.name })
          .from(companies)
          .where(eq(companies.id, msg.senderId));
        return { ...msg, senderName: sender?.name || 'Unknown' };
      })
    );
    
    return messagesWithSender;
  }

  async updateTicketMessage(id: number, message: string): Promise<TicketMessage | undefined> {
    const [updated] = await db
      .update(ticketMessages)
      .set({ message })
      .where(eq(ticketMessages.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteTicketMessage(id: number): Promise<boolean> {
    const result = await db.delete(ticketMessages).where(eq(ticketMessages.id, id));
    return true;
  }

  async getSupportTicketFull(id: number): Promise<(SupportTicket & { 
    company?: { id: number; name: string; email: string };
    fileOrder?: FileOrder & { company?: Company };
    messages: (TicketMessage & { senderName: string })[];
  }) | undefined> {
    const [ticket] = await db.select().from(supportTickets).where(eq(supportTickets.id, id));
    if (!ticket) return undefined;

    const [company] = await db
      .select({ id: companies.id, name: companies.name, email: companies.email })
      .from(companies)
      .where(eq(companies.id, ticket.companyId));

    let fileOrder: (FileOrder & { company?: Company }) | undefined;
    if (ticket.fileOrderId) {
      const [fo] = await db.select().from(fileOrders).where(eq(fileOrders.id, ticket.fileOrderId));
      if (fo) {
        const [foCompany] = await db.select().from(companies).where(eq(companies.id, fo.companyId));
        fileOrder = { ...fo, company: foCompany || undefined };
      }
    }

    const messages = await this.getTicketMessages(id);

    return {
      ...ticket,
      company: company ? { id: company.id, name: company.name || 'Unknown', email: company.email } : undefined,
      fileOrder,
      messages,
    };
  }

  async getAllEmailTemplates(): Promise<EmailTemplateWithTranslations[]> {
    const templates = await db.select().from(emailTemplates).orderBy(desc(emailTemplates.createdAt));
    const templatesWithTranslations = await Promise.all(
      templates.map(async (template) => {
        const translations = await db
          .select()
          .from(emailTemplateTranslations)
          .where(eq(emailTemplateTranslations.templateId, template.id));
        return { ...template, translations };
      })
    );
    return templatesWithTranslations;
  }

  async getEmailTemplate(id: number): Promise<EmailTemplateWithTranslations | undefined> {
    const [template] = await db.select().from(emailTemplates).where(eq(emailTemplates.id, id));
    if (!template) return undefined;
    
    const translations = await db
      .select()
      .from(emailTemplateTranslations)
      .where(eq(emailTemplateTranslations.templateId, template.id));
    
    return { ...template, translations };
  }

  async getEmailTemplateByType(emailType: string): Promise<EmailTemplateWithTranslations | undefined> {
    const [template] = await db.select().from(emailTemplates).where(eq(emailTemplates.emailType, emailType));
    if (!template) return undefined;
    
    const translations = await db
      .select()
      .from(emailTemplateTranslations)
      .where(eq(emailTemplateTranslations.templateId, template.id));
    
    return { ...template, translations };
  }

  async createEmailTemplate(
    template: InsertEmailTemplate, 
    translations: Omit<InsertEmailTemplateTranslation, 'templateId'>[]
  ): Promise<EmailTemplateWithTranslations> {
    const [created] = await db.insert(emailTemplates).values(template).returning();
    
    const createdTranslations: EmailTemplateTranslation[] = [];
    for (const trans of translations) {
      const [createdTrans] = await db
        .insert(emailTemplateTranslations)
        .values({ ...trans, templateId: created.id })
        .returning();
      createdTranslations.push(createdTrans);
    }
    
    return { ...created, translations: createdTranslations };
  }

  async updateEmailTemplate(
    id: number, 
    data: Partial<InsertEmailTemplate>,
    translations?: Omit<InsertEmailTemplateTranslation, 'templateId'>[]
  ): Promise<EmailTemplateWithTranslations | undefined> {
    const [updated] = await db
      .update(emailTemplates)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(emailTemplates.id, id))
      .returning();
    
    if (!updated) return undefined;
    
    if (translations) {
      await db.delete(emailTemplateTranslations).where(eq(emailTemplateTranslations.templateId, id));
      
      for (const trans of translations) {
        await db.insert(emailTemplateTranslations).values({ ...trans, templateId: id });
      }
    }
    
    const updatedTranslations = await db
      .select()
      .from(emailTemplateTranslations)
      .where(eq(emailTemplateTranslations.templateId, id));
    
    return { ...updated, translations: updatedTranslations };
  }

  async deleteEmailTemplate(id: number): Promise<boolean> {
    // First, set templateId to null in all sent_mails that reference this template
    await db.update(sentMails).set({ templateId: null }).where(eq(sentMails.templateId, id));
    // Then delete the template (translations will cascade delete)
    const result = await db.delete(emailTemplates).where(eq(emailTemplates.id, id)).returning();
    return result.length > 0;
  }

  async getTemplateTranslation(templateId: number, language: string): Promise<EmailTemplateTranslation | undefined> {
    const [translation] = await db
      .select()
      .from(emailTemplateTranslations)
      .where(
        and(
          eq(emailTemplateTranslations.templateId, templateId),
          eq(emailTemplateTranslations.language, language)
        )
      );
    return translation || undefined;
  }

  async getAllSentMails(): Promise<(SentMail & { templateName?: string; companyName?: string })[]> {
    const mails = await db.select().from(sentMails).orderBy(desc(sentMails.sentAt));
    
    const mailsWithDetails = await Promise.all(
      mails.map(async (mail) => {
        let templateName: string | undefined;
        let companyName: string | undefined;
        
        if (mail.templateId) {
          const [template] = await db
            .select({ name: emailTemplates.name })
            .from(emailTemplates)
            .where(eq(emailTemplates.id, mail.templateId));
          templateName = template?.name;
        }
        
        if (mail.companyId) {
          const [company] = await db
            .select({ name: companies.name })
            .from(companies)
            .where(eq(companies.id, mail.companyId));
          companyName = company?.name || undefined;
        }
        
        return { ...mail, templateName, companyName };
      })
    );
    
    return mailsWithDetails;
  }

  async getSentMail(id: number): Promise<SentMail | undefined> {
    const [mail] = await db.select().from(sentMails).where(eq(sentMails.id, id));
    return mail || undefined;
  }

  async createSentMail(mail: InsertSentMail): Promise<SentMail> {
    const [created] = await db.insert(sentMails).values(mail).returning();
    return created;
  }

  async createInvoice(invoice: InsertInvoice): Promise<Invoice> {
    const [created] = await db.insert(invoices).values(invoice).returning();
    return created;
  }

  async getInvoice(id: number): Promise<Invoice | undefined> {
    const [invoice] = await db.select().from(invoices).where(eq(invoices.id, id));
    return invoice || undefined;
  }

  async getCompanyInvoices(companyId: number): Promise<Invoice[]> {
    return await db.select().from(invoices).where(eq(invoices.companyId, companyId)).orderBy(desc(invoices.createdAt));
  }

  async getAllInvoices(): Promise<Invoice[]> {
    return await db.select().from(invoices).orderBy(desc(invoices.createdAt));
  }

  async getNextInvoiceNumber(): Promise<string> {
    // Use a database sequence to guarantee unique invoice numbers
    // NEXTVAL is atomic and concurrent-safe
    const result = await db.execute(sql`SELECT NEXTVAL('invoice_number_seq') as next_number`);
    const nextNumber = (result.rows[0] as any)?.next_number || 1;
    return `INV-${String(nextNumber).padStart(6, '0')}`;
  }

  async syncInvoiceSequence(): Promise<{ synced: boolean; previousValue: number; newValue: number }> {
    // Get current sequence value
    const seqResult = await db.execute(sql`SELECT last_value FROM invoice_number_seq`);
    const previousValue = parseInt((seqResult.rows[0] as any)?.last_value || '1');
    
    // Get max invoice number from existing invoices
    const maxResult = await db.execute(sql`
      SELECT COALESCE(MAX(CAST(SUBSTRING(invoice_number FROM 5) AS INTEGER)), 0) as max_num 
      FROM invoices 
      WHERE invoice_number LIKE 'INV-%'
    `);
    const maxInvoiceNum = parseInt((maxResult.rows[0] as any)?.max_num || '0');
    
    // If sequence is behind, sync it
    if (previousValue <= maxInvoiceNum) {
      const newValue = maxInvoiceNum + 1;
      await db.execute(sql`SELECT setval('invoice_number_seq', ${newValue}, false)`);
      return { synced: true, previousValue, newValue };
    }
    
    return { synced: false, previousValue, newValue: previousValue };
  }

  async setInvoiceSequence(nextValue: number): Promise<void> {
    await db.execute(sql`SELECT setval('invoice_number_seq', ${nextValue}, false)`);
  }

  async updateInvoicePdfUrl(id: number, pdfUrl: string): Promise<Invoice | undefined> {
    const [updated] = await db
      .update(invoices)
      .set({ pdfUrl, pdfStatus: 'generated', pdfError: null })
      .where(eq(invoices.id, id))
      .returning();
    return updated || undefined;
  }

  async updateInvoicePdfStatus(id: number, status: string, error?: string): Promise<Invoice | undefined> {
    const [updated] = await db
      .update(invoices)
      .set({ pdfStatus: status, pdfError: error || null })
      .where(eq(invoices.id, id))
      .returning();
    return updated || undefined;
  }

  async getInvoicesPendingPdf(): Promise<Invoice[]> {
    return await db.select().from(invoices).where(
      or(
        eq(invoices.pdfStatus, 'pending'),
        eq(invoices.pdfStatus, 'failed')
      )
    );
  }

  async getInvoiceByMolliePaymentId(molliePaymentId: string): Promise<Invoice | undefined> {
    const [invoice] = await db.select().from(invoices).where(eq(invoices.molliePaymentId, molliePaymentId));
    return invoice || undefined;
  }

  async getInvoiceByPdfUrl(pdfUrl: string): Promise<Invoice | undefined> {
    const [invoice] = await db.select().from(invoices).where(eq(invoices.pdfUrl, pdfUrl));
    return invoice || undefined;
  }

  async updateInvoice(id: number, data: Partial<InsertInvoice>): Promise<Invoice | undefined> {
    const [updated] = await db
      .update(invoices)
      .set(data)
      .where(eq(invoices.id, id))
      .returning();
    return updated || undefined;
  }

  async getBillingSettings(): Promise<BillingSettings | undefined> {
    const [settings] = await db.select().from(billingSettings).limit(1);
    return settings || undefined;
  }

  async updateBillingSettings(data: Partial<InsertBillingSettings>): Promise<BillingSettings | undefined> {
    const existing = await this.getBillingSettings();
    if (existing) {
      const [updated] = await db
        .update(billingSettings)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(billingSettings.id, existing.id))
        .returning();
      return updated || undefined;
    } else {
      const [created] = await db
        .insert(billingSettings)
        .values(data as InsertBillingSettings)
        .returning();
      return created;
    }
  }

  async getAllSubscriptionPackages(): Promise<SubscriptionPackage[]> {
    return db.select().from(subscriptionPackages).orderBy(subscriptionPackages.sortOrder);
  }

  async getSubscriptionPackage(id: number): Promise<SubscriptionPackage | undefined> {
    const [pkg] = await db.select().from(subscriptionPackages).where(eq(subscriptionPackages.id, id));
    return pkg || undefined;
  }

  async createSubscriptionPackage(pkg: InsertSubscriptionPackage): Promise<SubscriptionPackage> {
    const [created] = await db.insert(subscriptionPackages).values(pkg).returning();
    return created;
  }

  async updateSubscriptionPackage(id: number, data: Partial<InsertSubscriptionPackage>): Promise<SubscriptionPackage | undefined> {
    const [updated] = await db
      .update(subscriptionPackages)
      .set(data)
      .where(eq(subscriptionPackages.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteSubscriptionPackage(id: number): Promise<boolean> {
    const result = await db.delete(subscriptionPackages).where(eq(subscriptionPackages.id, id));
    return true;
  }

  async getCompanySubscription(companyId: number): Promise<CompanySubscription | undefined> {
    const now = new Date();
    const [sub] = await db
      .select()
      .from(companySubscriptions)
      .where(and(
        eq(companySubscriptions.companyId, companyId),
        eq(companySubscriptions.status, "active"),
        or(
          isNull(companySubscriptions.cancellationEffectiveDate),
          gt(companySubscriptions.cancellationEffectiveDate, now)
        )
      ))
      .orderBy(desc(companySubscriptions.createdAt))
      .limit(1);
    return sub || undefined;
  }

  async getCompanySubscriptionById(id: number): Promise<CompanySubscription | undefined> {
    const [sub] = await db
      .select()
      .from(companySubscriptions)
      .where(eq(companySubscriptions.id, id));
    return sub || undefined;
  }

  async getCompanySubscriptionByMollieId(mollieSubscriptionId: string): Promise<CompanySubscription | undefined> {
    const [sub] = await db
      .select()
      .from(companySubscriptions)
      .where(eq(companySubscriptions.mollieSubscriptionId, mollieSubscriptionId));
    return sub || undefined;
  }

  async getAllCompanySubscriptions(): Promise<CompanySubscription[]> {
    return db.select().from(companySubscriptions).orderBy(desc(companySubscriptions.createdAt));
  }

  async getSubscriptionsNeedingPaymentRetry(): Promise<CompanySubscription[]> {
    const now = new Date();
    return db
      .select()
      .from(companySubscriptions)
      .where(and(
        eq(companySubscriptions.paymentStatus, "past_due"),
        lte(companySubscriptions.nextPaymentRetryAt, now)
      ));
  }

  async createCompanySubscription(sub: InsertCompanySubscription): Promise<CompanySubscription> {
    const [created] = await db.insert(companySubscriptions).values(sub).returning();
    return created;
  }

  async updateCompanySubscription(id: number, data: Partial<InsertCompanySubscription>): Promise<CompanySubscription | undefined> {
    const [updated] = await db
      .update(companySubscriptions)
      .set(data)
      .where(eq(companySubscriptions.id, id))
      .returning();
    return updated || undefined;
  }

  async cancelCompanySubscription(id: number, effectiveDate: Date): Promise<CompanySubscription | undefined> {
    const [updated] = await db
      .update(companySubscriptions)
      .set({ 
        cancelledAt: new Date(),
        cancellationEffectiveDate: effectiveDate,
      })
      .where(eq(companySubscriptions.id, id))
      .returning();
    return updated || undefined;
  }

  async getSubscriptionInvoices(companyId: number): Promise<SubscriptionInvoice[]> {
    return db
      .select()
      .from(subscriptionInvoices)
      .where(eq(subscriptionInvoices.companyId, companyId))
      .orderBy(desc(subscriptionInvoices.createdAt));
  }

  async getAllSubscriptionInvoices(): Promise<SubscriptionInvoice[]> {
    return db.select().from(subscriptionInvoices).orderBy(desc(subscriptionInvoices.createdAt));
  }

  async createSubscriptionInvoice(invoice: InsertSubscriptionInvoice): Promise<SubscriptionInvoice> {
    const [created] = await db.insert(subscriptionInvoices).values(invoice).returning();
    return created;
  }

  async updateSubscriptionInvoice(id: number, data: Partial<InsertSubscriptionInvoice>): Promise<SubscriptionInvoice | undefined> {
    const [updated] = await db
      .update(subscriptionInvoices)
      .set(data)
      .where(eq(subscriptionInvoices.id, id))
      .returning();
    return updated || undefined;
  }

  async updateCompanyMollieCustomerId(companyId: number, mollieCustomerId: string): Promise<Company | undefined> {
    const [updated] = await db
      .update(companies)
      .set({ mollieCustomerId })
      .where(eq(companies.id, companyId))
      .returning();
    return updated || undefined;
  }

  async createPasswordResetToken(data: InsertPasswordResetToken): Promise<PasswordResetToken> {
    // Invalidate any existing unused tokens for this user
    await db
      .delete(passwordResetTokens)
      .where(and(
        eq(passwordResetTokens.companyId, data.companyId),
        isNull(passwordResetTokens.usedAt)
      ));
    const [created] = await db.insert(passwordResetTokens).values(data).returning();
    return created;
  }

  async getPasswordResetToken(token: string): Promise<PasswordResetToken | undefined> {
    const [result] = await db
      .select()
      .from(passwordResetTokens)
      .where(and(eq(passwordResetTokens.token, token), isNull(passwordResetTokens.usedAt)));
    return result;
  }

  async markPasswordResetTokenUsed(token: string): Promise<void> {
    await db
      .update(passwordResetTokens)
      .set({ usedAt: new Date() })
      .where(eq(passwordResetTokens.token, token));
  }

  async updateCompanyPassword(companyId: number, hashedPassword: string): Promise<Company | undefined> {
    const [updated] = await db
      .update(companies)
      .set({ password: hashedPassword })
      .where(eq(companies.id, companyId))
      .returning();
    return updated || undefined;
  }

  async completeMigration(companyId: number, hashedPassword: string): Promise<Company | undefined> {
    const [updated] = await db
      .update(companies)
      .set({ 
        password: hashedPassword, 
        requiresPasswordSetup: false,
        lastLoginAt: new Date()
      })
      .where(eq(companies.id, companyId))
      .returning();
    return updated || undefined;
  }

  async updateLastLogin(companyId: number): Promise<void> {
    await db
      .update(companies)
      .set({ lastLoginAt: new Date() })
      .where(eq(companies.id, companyId));
  }

  async getAllNewsCategories(): Promise<NewsCategory[]> {
    return db.select().from(newsCategories).orderBy(newsCategories.sortOrder);
  }

  async getActiveNewsCategories(): Promise<NewsCategory[]> {
    return db.select().from(newsCategories).where(eq(newsCategories.isActive, true)).orderBy(newsCategories.sortOrder);
  }

  async getNewsCategory(id: number): Promise<NewsCategory | undefined> {
    const [category] = await db.select().from(newsCategories).where(eq(newsCategories.id, id));
    return category;
  }

  async getNewsCategoryBySlug(slug: string): Promise<NewsCategory | undefined> {
    const [category] = await db.select().from(newsCategories).where(eq(newsCategories.slug, slug));
    return category;
  }

  async createNewsCategory(category: InsertNewsCategory): Promise<NewsCategory> {
    const [created] = await db.insert(newsCategories).values(category).returning();
    return created;
  }

  async updateNewsCategory(id: number, data: Partial<InsertNewsCategory>): Promise<NewsCategory | undefined> {
    const [updated] = await db.update(newsCategories).set(data).where(eq(newsCategories.id, id)).returning();
    return updated || undefined;
  }

  async deleteNewsCategory(id: number): Promise<boolean> {
    const result = await db.delete(newsCategories).where(eq(newsCategories.id, id));
    return true;
  }

  async getAllNewsArticles(): Promise<NewsArticleWithCategory[]> {
    const articles = await db
      .select({
        article: newsArticles,
        category: newsCategories,
      })
      .from(newsArticles)
      .leftJoin(newsCategories, eq(newsArticles.categoryId, newsCategories.id))
      .orderBy(desc(newsArticles.createdAt));
    return articles.map(({ article, category }) => ({ ...article, category }));
  }

  async getPublishedNewsArticles(): Promise<NewsArticleWithCategory[]> {
    const articles = await db
      .select({
        article: newsArticles,
        category: newsCategories,
      })
      .from(newsArticles)
      .leftJoin(newsCategories, eq(newsArticles.categoryId, newsCategories.id))
      .where(eq(newsArticles.isPublished, true))
      .orderBy(desc(newsArticles.publishedAt));
    return articles.map(({ article, category }) => ({ ...article, category }));
  }

  async getNewsArticle(id: number): Promise<NewsArticleWithCategory | undefined> {
    const [result] = await db
      .select({
        article: newsArticles,
        category: newsCategories,
      })
      .from(newsArticles)
      .leftJoin(newsCategories, eq(newsArticles.categoryId, newsCategories.id))
      .where(eq(newsArticles.id, id));
    if (!result) return undefined;
    return { ...result.article, category: result.category };
  }

  async getNewsArticleBySlug(slug: string): Promise<NewsArticleWithCategory | undefined> {
    const [result] = await db
      .select({
        article: newsArticles,
        category: newsCategories,
      })
      .from(newsArticles)
      .leftJoin(newsCategories, eq(newsArticles.categoryId, newsCategories.id))
      .where(eq(newsArticles.slug, slug));
    if (!result) return undefined;
    return { ...result.article, category: result.category };
  }

  async createNewsArticle(article: InsertNewsArticle): Promise<NewsArticle> {
    const [created] = await db.insert(newsArticles).values(article).returning();
    return created;
  }

  async updateNewsArticle(id: number, data: Partial<InsertNewsArticle>): Promise<NewsArticle | undefined> {
    const [updated] = await db
      .update(newsArticles)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(newsArticles.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteNewsArticle(id: number): Promise<boolean> {
    await db.delete(newsArticles).where(eq(newsArticles.id, id));
    return true;
  }

  async createUserSession(data: InsertUserSession): Promise<UserSession> {
    const [session] = await db.insert(userSessions).values(data).returning();
    return session;
  }

  async updateUserSession(id: number, data: Partial<UserSession>): Promise<UserSession | undefined> {
    const [session] = await db
      .update(userSessions)
      .set(data)
      .where(eq(userSessions.id, id))
      .returning();
    return session || undefined;
  }

  async getUserSessions(opts?: { search?: string; limit?: number; offset?: number }): Promise<UserSessionWithCompany[]> {
    const limit = opts?.limit || 100;
    const offset = opts?.offset || 0;
    const search = opts?.search?.trim();

    let query = db
      .select({
        session: userSessions,
        company: {
          id: companies.id,
          name: companies.name,
          email: companies.email,
          firstName: companies.firstName,
          lastName: companies.lastName,
          isAdmin: companies.isAdmin,
        },
      })
      .from(userSessions)
      .innerJoin(companies, eq(userSessions.companyId, companies.id))
      .orderBy(desc(userSessions.loginAt))
      .limit(limit)
      .offset(offset);

    if (search) {
      const results = await db
        .select({
          session: userSessions,
          company: {
            id: companies.id,
            name: companies.name,
            email: companies.email,
            firstName: companies.firstName,
            lastName: companies.lastName,
            isAdmin: companies.isAdmin,
          },
        })
        .from(userSessions)
        .innerJoin(companies, eq(userSessions.companyId, companies.id))
        .where(
          or(
            ilike(companies.email, `%${search}%`),
            ilike(companies.name, `%${search}%`),
            ilike(companies.firstName, `%${search}%`),
            ilike(companies.lastName, `%${search}%`)
          )
        )
        .orderBy(desc(userSessions.loginAt))
        .limit(limit)
        .offset(offset);

      return results.map(({ session, company }) => ({ ...session, company }));
    }

    const results = await query;
    return results.map(({ session, company }) => ({ ...session, company }));
  }

  async getActiveSessions(): Promise<UserSessionWithCompany[]> {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const results = await db
      .select({
        session: userSessions,
        company: {
          id: companies.id,
          name: companies.name,
          email: companies.email,
          firstName: companies.firstName,
          lastName: companies.lastName,
          isAdmin: companies.isAdmin,
        },
      })
      .from(userSessions)
      .innerJoin(companies, eq(userSessions.companyId, companies.id))
      .where(and(
        eq(userSessions.isActive, true),
        gt(userSessions.lastSeenAt, fiveMinutesAgo)
      ))
      .orderBy(desc(userSessions.lastSeenAt));

    return results.map(({ session, company }) => ({ ...session, company }));
  }

  async endSession(sessionId: string): Promise<void> {
    await db
      .update(userSessions)
      .set({ isActive: false, logoutAt: new Date() })
      .where(eq(userSessions.sessionId, sessionId));
  }

  async endAllSessionsForCompany(companyId: number): Promise<void> {
    await db
      .update(userSessions)
      .set({ isActive: false, logoutAt: new Date() })
      .where(and(eq(userSessions.companyId, companyId), eq(userSessions.isActive, true)));
  }

  // SEO Pages
  async getAllSeoPages(): Promise<SeoPageWithTranslations[]> {
    const pages = await db.select().from(seoPages).orderBy(desc(seoPages.createdAt));
    const result: SeoPageWithTranslations[] = [];
    for (const page of pages) {
      const translations = await db.select().from(seoPageTranslations).where(eq(seoPageTranslations.seoPageId, page.id));
      result.push({ ...page, translations });
    }
    return result;
  }

  async getSeoPage(id: number): Promise<SeoPageWithTranslations | undefined> {
    const [page] = await db.select().from(seoPages).where(eq(seoPages.id, id));
    if (!page) return undefined;
    const translations = await db.select().from(seoPageTranslations).where(eq(seoPageTranslations.seoPageId, id));
    return { ...page, translations };
  }

  async getSeoPageByKey(pageKey: string): Promise<SeoPageWithTranslations | undefined> {
    const [page] = await db.select().from(seoPages).where(eq(seoPages.pageKey, pageKey));
    if (!page) return undefined;
    const translations = await db.select().from(seoPageTranslations).where(eq(seoPageTranslations.seoPageId, page.id));
    return { ...page, translations };
  }

  async createSeoPage(page: InsertSeoPage, translations: Omit<InsertSeoPageTranslation, 'seoPageId'>[]): Promise<SeoPageWithTranslations> {
    const [created] = await db.insert(seoPages).values(page).returning();
    const translationsWithPageId = translations.map(t => ({ ...t, seoPageId: created.id }));
    const createdTranslations = await db.insert(seoPageTranslations).values(translationsWithPageId).returning();
    return { ...created, translations: createdTranslations };
  }

  async updateSeoPage(id: number, data: Partial<InsertSeoPage>, translations?: Omit<InsertSeoPageTranslation, 'seoPageId'>[]): Promise<SeoPageWithTranslations | undefined> {
    const [updated] = await db.update(seoPages).set({ ...data, updatedAt: new Date() }).where(eq(seoPages.id, id)).returning();
    if (!updated) return undefined;
    
    if (translations) {
      await db.delete(seoPageTranslations).where(eq(seoPageTranslations.seoPageId, id));
      const translationsWithPageId = translations.map(t => ({ ...t, seoPageId: id }));
      if (translationsWithPageId.length > 0) {
        await db.insert(seoPageTranslations).values(translationsWithPageId);
      }
    }
    
    const updatedTranslations = await db.select().from(seoPageTranslations).where(eq(seoPageTranslations.seoPageId, id));
    return { ...updated, translations: updatedTranslations };
  }

  async deleteSeoPage(id: number): Promise<boolean> {
    await db.delete(seoPages).where(eq(seoPages.id, id));
    return true;
  }

  async bulkUpdateSeoTranslations(updates: { seoPageId: number; language: string; data: Partial<InsertSeoPageTranslation> }[]): Promise<void> {
    for (const update of updates) {
      await db.update(seoPageTranslations)
        .set({ ...update.data, updatedAt: new Date() })
        .where(and(eq(seoPageTranslations.seoPageId, update.seoPageId), eq(seoPageTranslations.language, update.language)));
    }
  }

  // SEO Rich Snippets
  async getAllSeoRichSnippets(): Promise<SeoRichSnippet[]> {
    return await db.select().from(seoRichSnippets).orderBy(desc(seoRichSnippets.priority));
  }

  async getSeoRichSnippet(id: number): Promise<SeoRichSnippet | undefined> {
    const [snippet] = await db.select().from(seoRichSnippets).where(eq(seoRichSnippets.id, id));
    return snippet || undefined;
  }

  async createSeoRichSnippet(snippet: InsertSeoRichSnippet): Promise<SeoRichSnippet> {
    const [created] = await db.insert(seoRichSnippets).values(snippet).returning();
    return created;
  }

  async updateSeoRichSnippet(id: number, data: Partial<InsertSeoRichSnippet>): Promise<SeoRichSnippet | undefined> {
    const [updated] = await db.update(seoRichSnippets).set({ ...data, updatedAt: new Date() }).where(eq(seoRichSnippets.id, id)).returning();
    return updated || undefined;
  }

  async deleteSeoRichSnippet(id: number): Promise<boolean> {
    await db.delete(seoRichSnippets).where(eq(seoRichSnippets.id, id));
    return true;
  }

  // SEO Defaults
  async getAllSeoDefaults(): Promise<SeoDefault[]> {
    return await db.select().from(seoDefaults).orderBy(seoDefaults.language);
  }

  async getSeoDefault(id: number): Promise<SeoDefault | undefined> {
    const [result] = await db.select().from(seoDefaults).where(eq(seoDefaults.id, id));
    return result || undefined;
  }

  async getSeoDefaultByLanguage(language: string): Promise<SeoDefault | undefined> {
    const [result] = await db.select().from(seoDefaults).where(eq(seoDefaults.language, language));
    return result || undefined;
  }

  async createSeoDefault(defaults: InsertSeoDefault): Promise<SeoDefault> {
    const [created] = await db.insert(seoDefaults).values(defaults).returning();
    return created;
  }

  async updateSeoDefault(id: number, data: Partial<InsertSeoDefault>): Promise<SeoDefault | undefined> {
    const [updated] = await db.update(seoDefaults).set({ ...data, updatedAt: new Date() }).where(eq(seoDefaults.id, id)).returning();
    return updated || undefined;
  }

  async deleteSeoDefault(id: number): Promise<boolean> {
    await db.delete(seoDefaults).where(eq(seoDefaults.id, id));
    return true;
  }

  // SEO Sitemaps
  async getAllSeoSitemaps(): Promise<SeoSitemapWithEntries[]> {
    const sitemaps = await db.select().from(seoSitemaps).orderBy(seoSitemaps.language);
    const result: SeoSitemapWithEntries[] = [];
    for (const sitemap of sitemaps) {
      const entries = await db.select().from(seoSitemapEntries).where(eq(seoSitemapEntries.sitemapId, sitemap.id));
      result.push({ ...sitemap, entries });
    }
    return result;
  }

  async getSeoSitemap(id: number): Promise<SeoSitemapWithEntries | undefined> {
    const [sitemap] = await db.select().from(seoSitemaps).where(eq(seoSitemaps.id, id));
    if (!sitemap) return undefined;
    const entries = await db.select().from(seoSitemapEntries).where(eq(seoSitemapEntries.sitemapId, id));
    return { ...sitemap, entries };
  }

  async getSeoSitemapByLanguage(language: string): Promise<SeoSitemapWithEntries | undefined> {
    const [sitemap] = await db.select().from(seoSitemaps).where(eq(seoSitemaps.language, language));
    if (!sitemap) return undefined;
    const entries = await db.select().from(seoSitemapEntries).where(eq(seoSitemapEntries.sitemapId, sitemap.id));
    return { ...sitemap, entries };
  }

  async createSeoSitemap(sitemap: InsertSeoSitemap): Promise<SeoSitemap> {
    const [created] = await db.insert(seoSitemaps).values(sitemap).returning();
    return created;
  }

  async updateSeoSitemap(id: number, data: Partial<InsertSeoSitemap>): Promise<SeoSitemap | undefined> {
    const [updated] = await db.update(seoSitemaps).set({ ...data, updatedAt: new Date() }).where(eq(seoSitemaps.id, id)).returning();
    return updated || undefined;
  }

  async deleteSeoSitemap(id: number): Promise<boolean> {
    await db.delete(seoSitemaps).where(eq(seoSitemaps.id, id));
    return true;
  }

  // SEO Sitemap Entries
  async getSeoSitemapEntries(sitemapId: number): Promise<SeoSitemapEntry[]> {
    return await db.select().from(seoSitemapEntries).where(eq(seoSitemapEntries.sitemapId, sitemapId)).orderBy(desc(seoSitemapEntries.priority));
  }

  async createSeoSitemapEntry(entry: InsertSeoSitemapEntry): Promise<SeoSitemapEntry> {
    const [created] = await db.insert(seoSitemapEntries).values(entry).returning();
    return created;
  }

  async updateSeoSitemapEntry(id: number, data: Partial<InsertSeoSitemapEntry>): Promise<SeoSitemapEntry | undefined> {
    const [updated] = await db.update(seoSitemapEntries).set({ ...data, updatedAt: new Date() }).where(eq(seoSitemapEntries.id, id)).returning();
    return updated || undefined;
  }

  async deleteSeoSitemapEntry(id: number): Promise<boolean> {
    await db.delete(seoSitemapEntries).where(eq(seoSitemapEntries.id, id));
    return true;
  }

  async bulkUpdateSitemapEntries(entries: { id: number; data: Partial<InsertSeoSitemapEntry> }[]): Promise<void> {
    for (const entry of entries) {
      await db.update(seoSitemapEntries).set({ ...entry.data, updatedAt: new Date() }).where(eq(seoSitemapEntries.id, entry.id));
    }
  }

  // SEO Robots
  async getSeoRobots(): Promise<SeoRobots | undefined> {
    const [result] = await db.select().from(seoRobots).where(eq(seoRobots.isActive, true));
    return result || undefined;
  }

  async updateSeoRobots(data: Partial<InsertSeoRobots>): Promise<SeoRobots | undefined> {
    const existing = await this.getSeoRobots();
    if (existing) {
      const [updated] = await db.update(seoRobots).set({ ...data, updatedAt: new Date() }).where(eq(seoRobots.id, existing.id)).returning();
      return updated || undefined;
    } else {
      const [created] = await db.insert(seoRobots).values({ content: data.content || '', isActive: true }).returning();
      return created;
    }
  }

  // Analytics Sessions
  async createAnalyticsSession(session: InsertAnalyticsSession): Promise<AnalyticsSession> {
    const [created] = await db.insert(analyticsSessions).values(session).returning();
    return created;
  }

  async getAnalyticsSession(sessionId: string): Promise<AnalyticsSession | undefined> {
    const [session] = await db.select().from(analyticsSessions).where(eq(analyticsSessions.sessionId, sessionId));
    return session || undefined;
  }

  async updateAnalyticsSession(sessionId: string, data: Partial<InsertAnalyticsSession>): Promise<AnalyticsSession | undefined> {
    const [updated] = await db.update(analyticsSessions)
      .set({ ...data, lastActivityAt: new Date() })
      .where(eq(analyticsSessions.sessionId, sessionId))
      .returning();
    return updated || undefined;
  }

  async getActiveAnalyticsSessions(since: Date): Promise<AnalyticsSession[]> {
    return await db.select().from(analyticsSessions)
      .where(and(
        eq(analyticsSessions.isActive, true),
        gt(analyticsSessions.lastActivityAt, since)
      ))
      .orderBy(desc(analyticsSessions.lastActivityAt));
  }

  async markInactiveSessions(olderThan: Date): Promise<number> {
    const result = await db.update(analyticsSessions)
      .set({ isActive: false })
      .where(and(
        eq(analyticsSessions.isActive, true),
        lte(analyticsSessions.lastActivityAt, olderThan)
      ));
    return result.rowCount || 0;
  }

  // Analytics Events
  async createAnalyticsEvent(event: InsertAnalyticsEvent): Promise<AnalyticsEvent> {
    const [created] = await db.insert(analyticsEvents).values(event).returning();
    return created;
  }

  async getRecentEvents(since: Date, limit: number = 100): Promise<AnalyticsEvent[]> {
    return await db.select().from(analyticsEvents)
      .where(gt(analyticsEvents.createdAt, since))
      .orderBy(desc(analyticsEvents.createdAt))
      .limit(limit);
  }

  async getPageViewCounts(since: Date): Promise<{ pagePath: string; count: number }[]> {
    const result = await db.execute(sql`
      SELECT page_path, COUNT(*) as count 
      FROM analytics_events 
      WHERE event_type = 'page_view' AND created_at > ${since}
      GROUP BY page_path 
      ORDER BY count DESC 
      LIMIT 20
    `);
    return (result.rows as any[]).map(row => ({
      pagePath: row.page_path,
      count: parseInt(row.count)
    }));
  }

  async getCountryStats(since: Date): Promise<{ country: string; countryCode: string; count: number }[]> {
    const result = await db.execute(sql`
      SELECT country, country_code, COUNT(DISTINCT session_id) as count 
      FROM analytics_sessions 
      WHERE created_at > ${since} AND country IS NOT NULL
      GROUP BY country, country_code 
      ORDER BY count DESC 
      LIMIT 20
    `);
    return (result.rows as any[]).map(row => ({
      country: row.country || 'Unknown',
      countryCode: row.country_code || 'XX',
      count: parseInt(row.count)
    }));
  }

  async getLanguageStats(since: Date): Promise<{ language: string; count: number }[]> {
    const result = await db.execute(sql`
      SELECT language, COUNT(DISTINCT session_id) as count 
      FROM analytics_sessions 
      WHERE created_at > ${since} AND language IS NOT NULL
      GROUP BY language 
      ORDER BY count DESC 
      LIMIT 10
    `);
    return (result.rows as any[]).map(row => ({
      language: row.language || 'Unknown',
      count: parseInt(row.count)
    }));
  }

  async getDeviceStats(since: Date): Promise<{ deviceType: string; count: number }[]> {
    const result = await db.execute(sql`
      SELECT device_type, COUNT(DISTINCT session_id) as count 
      FROM analytics_sessions 
      WHERE created_at > ${since} AND device_type IS NOT NULL
      GROUP BY device_type 
      ORDER BY count DESC
    `);
    return (result.rows as any[]).map(row => ({
      deviceType: row.device_type || 'Unknown',
      count: parseInt(row.count)
    }));
  }

  async getBrowserStats(since: Date): Promise<{ browser: string; count: number }[]> {
    const result = await db.execute(sql`
      SELECT browser, COUNT(DISTINCT session_id) as count 
      FROM analytics_sessions 
      WHERE created_at > ${since} AND browser IS NOT NULL
      GROUP BY browser 
      ORDER BY count DESC 
      LIMIT 10
    `);
    return (result.rows as any[]).map(row => ({
      browser: row.browser || 'Unknown',
      count: parseInt(row.count)
    }));
  }

  // Pricing Flow Events
  async createPricingFlowEvent(event: InsertPricingFlowEvent): Promise<PricingFlowEvent> {
    const [created] = await db.insert(pricingFlowEvents).values(event).returning();
    return created;
  }

  async getPricingFlowFunnel(since: Date): Promise<{ stepName: string; stepNumber: number; count: number; bounceCount: number }[]> {
    const result = await db.execute(sql`
      SELECT 
        step_name, 
        step_number, 
        COUNT(*) FILTER (WHERE action = 'view') as view_count,
        COUNT(*) FILTER (WHERE action = 'bounce') as bounce_count
      FROM pricing_flow_events 
      WHERE created_at > ${since}
      GROUP BY step_name, step_number 
      ORDER BY step_number ASC
    `);
    return (result.rows as any[]).map(row => ({
      stepName: row.step_name,
      stepNumber: parseInt(row.step_number),
      count: parseInt(row.view_count || 0),
      bounceCount: parseInt(row.bounce_count || 0)
    }));
  }

  async getPricingFlowStats(since: Date): Promise<{ started: number; completed: number; conversionRate: number; avgStepsCompleted: number }> {
    // Get started count (sessions that viewed step 1)
    const startsResult = await db.execute(sql`
      SELECT COUNT(DISTINCT session_id) as total_starts
      FROM pricing_flow_events 
      WHERE created_at > ${since} AND step_number = 1 AND action = 'view'
    `);
    
    // Get completed count (sessions with complete action)
    const completesResult = await db.execute(sql`
      SELECT COUNT(DISTINCT session_id) as total_completes
      FROM pricing_flow_events 
      WHERE created_at > ${since} AND action = 'complete'
    `);
    
    // Get average steps completed per session
    const avgStepsResult = await db.execute(sql`
      SELECT AVG(max_step) as avg_steps
      FROM (
        SELECT session_id, MAX(step_number) as max_step
        FROM pricing_flow_events 
        WHERE created_at > ${since}
        GROUP BY session_id
      ) session_stats
    `);
    
    const started = parseInt((startsResult.rows[0] as any)?.total_starts || 0);
    const completed = parseInt((completesResult.rows[0] as any)?.total_completes || 0);
    const avgStepsCompleted = parseFloat((avgStepsResult.rows[0] as any)?.avg_steps || 0);
    
    return {
      started,
      completed,
      conversionRate: started > 0 ? (completed / started) * 100 : 0,
      avgStepsCompleted
    };
  }

  async getBundlePurchaseStats(since: Date): Promise<{ bundleName: string; credits: string; price: string; count: number }[]> {
    const result = await db.execute(sql`
      SELECT 
        bundle_name, 
        bundle_credits,
        bundle_price,
        COUNT(*) as count
      FROM pricing_flow_events 
      WHERE created_at > ${since} AND action = 'complete' AND bundle_name IS NOT NULL
      GROUP BY bundle_name, bundle_credits, bundle_price
      ORDER BY count DESC
    `);
    return (result.rows as any[]).map(row => ({
      bundleName: row.bundle_name || 'Unknown',
      credits: row.bundle_credits || '0',
      price: row.bundle_price || '0',
      count: parseInt(row.count)
    }));
  }

  async getFileServiceStats(since: Date): Promise<{ stage: string; count: number }[]> {
    const result = await db.execute(sql`
      SELECT tuning_stage, COUNT(*) as count 
      FROM file_orders 
      WHERE created_at > ${since}
      GROUP BY tuning_stage 
      ORDER BY count DESC
    `);
    return (result.rows as any[]).map(row => ({
      stage: row.tuning_stage || 'Unknown',
      count: parseInt(row.count)
    }));
  }

  async getHourlyVisitorStats(since: Date): Promise<{ hour: string; visitors: number; pageViews: number }[]> {
    const result = await db.execute(sql`
      SELECT 
        DATE_TRUNC('hour', created_at) as hour,
        TO_CHAR(DATE_TRUNC('hour', created_at), 'Mon DD HH24:00') as hour_label,
        COUNT(DISTINCT session_id) as visitors,
        COUNT(*) as page_views
      FROM analytics_events 
      WHERE event_type = 'page_view' AND created_at > ${since}
      GROUP BY hour 
      ORDER BY hour ASC
      LIMIT 168
    `);
    return (result.rows as any[]).map(row => ({
      hour: row.hour_label || new Date(row.hour).toLocaleString('en-US', { month: 'short', day: '2-digit', hour: '2-digit', hour12: false }),
      visitors: parseInt(row.visitors),
      pageViews: parseInt(row.page_views)
    }));
  }

  async getRealTimeVisitorCount(): Promise<number> {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const result = await db.execute(sql`
      SELECT COUNT(DISTINCT session_id) as count 
      FROM analytics_sessions 
      WHERE is_active = true AND last_activity_at > ${fiveMinutesAgo}
    `);
    return parseInt((result.rows[0] as any)?.count || 0);
  }

  async getActiveSessionsList(): Promise<AnalyticsSession[]> {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    return await db.select().from(analyticsSessions)
      .where(and(
        eq(analyticsSessions.isActive, true),
        gt(analyticsSessions.lastActivityAt, fiveMinutesAgo)
      ))
      .orderBy(desc(analyticsSessions.lastActivityAt))
      .limit(50);
  }

  // Changelog methods
  async getAllChangelogEntries(): Promise<ChangelogEntry[]> {
    return await db.select().from(changelogEntries).orderBy(desc(changelogEntries.publishedAt));
  }

  async getChangelogEntry(id: number): Promise<ChangelogEntry | undefined> {
    const [entry] = await db.select().from(changelogEntries).where(eq(changelogEntries.id, id));
    return entry || undefined;
  }

  async createChangelogEntry(entry: InsertChangelogEntry): Promise<ChangelogEntry> {
    const [created] = await db.insert(changelogEntries).values(entry).returning();
    return created;
  }

  async updateChangelogEntry(id: number, data: Partial<InsertChangelogEntry>): Promise<ChangelogEntry | undefined> {
    const [updated] = await db.update(changelogEntries)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(changelogEntries.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteChangelogEntry(id: number): Promise<boolean> {
    const result = await db.delete(changelogEntries).where(eq(changelogEntries.id, id)).returning();
    return result.length > 0;
  }

  // Changelog Suggestions methods
  async getPendingChangelogSuggestions(): Promise<ChangelogSuggestion[]> {
    return await db.select().from(changelogSuggestions)
      .where(eq(changelogSuggestions.status, "pending"))
      .orderBy(desc(changelogSuggestions.createdAt));
  }

  async getProcessedCommitHashes(): Promise<string[]> {
    const results = await db.select({ commitHash: changelogSuggestions.commitHash }).from(changelogSuggestions);
    return results.map(r => r.commitHash);
  }

  async createChangelogSuggestion(suggestion: InsertChangelogSuggestion): Promise<ChangelogSuggestion> {
    const [created] = await db.insert(changelogSuggestions).values(suggestion).returning();
    return created;
  }

  async updateChangelogSuggestionStatus(id: number, status: string): Promise<ChangelogSuggestion | undefined> {
    const [updated] = await db.update(changelogSuggestions)
      .set({ status })
      .where(eq(changelogSuggestions.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteChangelogSuggestion(id: number): Promise<boolean> {
    const result = await db.delete(changelogSuggestions).where(eq(changelogSuggestions.id, id)).returning();
    return result.length > 0;
  }
}

export const storage = new DatabaseStorage();

-- HP Chiptuningfiles Production Database Seed Script
-- Generated from development database on 2025-12-09
-- Run this script against your production database to populate reference data

-- ============================================
-- BILLING SETTINGS
-- ============================================
INSERT INTO billing_settings (id, company_name, vat_number, street, postal_code, city, country, email, phone, website, iban, bic, bank_name, invoice_prefix, invoice_footer, updated_at)
VALUES (1, 'ECU Group BV', 'BE1021559062', 'Jan Habexlaan 17/17', '3600', 'Genk', 'Belgium', '', '', '', '', '', '', 'INV', '', NOW())
ON CONFLICT (id) DO UPDATE SET
  company_name = EXCLUDED.company_name,
  vat_number = EXCLUDED.vat_number,
  street = EXCLUDED.street,
  postal_code = EXCLUDED.postal_code,
  city = EXCLUDED.city,
  country = EXCLUDED.country,
  invoice_prefix = EXCLUDED.invoice_prefix,
  updated_at = NOW();

-- ============================================
-- OPENING HOURS
-- ============================================
DELETE FROM opening_hours;
INSERT INTO opening_hours (id, day_of_week, open_time, close_time, is_closed) VALUES
(1, 1, '09:00', '18:00', false),
(2, 2, '09:00', '18:00', false),
(3, 3, '09:00', '18:00', false),
(4, 4, '09:00', '18:00', false),
(5, 5, '09:00', '18:00', false),
(6, 6, NULL, NULL, false),
(7, 0, NULL, NULL, true);

-- ============================================
-- TUNING GROUPS
-- ============================================
INSERT INTO tuning_groups (id, name, credits, description, is_active, sort_order, price_euro) VALUES
(1, 'Car Stage 1', 1.00, '', true, 0, 0.00),
(2, 'Car Stage 2', 2.00, '', true, 1, 0.00),
(3, 'Car Stage 3', 6.00, '', true, 2, 0.00),
(4, 'Car ECO Tuning', 1.00, '', true, 3, 0.00),
(5, 'Standalone options (DPF, AdBlue, EGR, ...)', 0.00, '', true, 4, 0.00),
(6, 'TCU Automatic Stage 1', 1.00, '', true, 5, 0.00),
(7, 'TCU Automatic Stage 2', 1.50, '', true, 6, 0.00),
(8, 'E85 Flexfuel', 2.00, '', true, 7, 0.00),
(9, 'Unlock NO READ ECU', 1.00, '', true, 8, 0.00),
(10, 'Immo Off', 1.00, '', true, 9, 0.00),
(11, 'Original file request', 0.50, '', true, 10, 0.00),
(12, 'Back to stock', 0.50, '', true, 11, 0.00)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  credits = EXCLUDED.credits,
  is_active = EXCLUDED.is_active,
  sort_order = EXCLUDED.sort_order,
  price_euro = EXCLUDED.price_euro;

-- Reset sequence for tuning_groups
SELECT setval('tuning_groups_id_seq', (SELECT MAX(id) FROM tuning_groups));

-- ============================================
-- TUNING OPTIONS
-- ============================================
INSERT INTO tuning_options (id, name, credits, price_euro, description, is_active, sort_order) VALUES
(1, 'DPF/OPF', 1.00, 55.00, 'DPF Removal. Please provide the complete DTC codes stored in the system. We need them to remove the DPF from the software correctly.', true, 0),
(2, 'EGR Block/Remove', 0.50, 27.50, 'Modify the ECU to disable or block the EGR system. Provide the complete list of DTCs currently stored in the ECU (full fault codes and descriptions) — we need them to finish the modification.', true, 1),
(3, 'DPF & EGR', 1.20, 66.00, 'DPF + EGR Removal. Please provide the full DTC codes stored on the system. We need them to complete the job.', true, 3),
(4, 'MAF Removal', 0.50, 27.50, 'If possible.', true, 4),
(5, 'Vmax', 0.50, 27.50, 'Removal of maximum speed limit. Vmax, If data is available please write down current Vmax.', true, 5),
(6, 'DTC/P-code remove', 0.50, 27.50, 'Clear DTC or P-code from the ECU. Please provide the full DTC/P-codes stored on the system. We need them to complete the job.', true, 6)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  credits = EXCLUDED.credits,
  price_euro = EXCLUDED.price_euro,
  description = EXCLUDED.description,
  is_active = EXCLUDED.is_active,
  sort_order = EXCLUDED.sort_order;

-- Reset sequence for tuning_options
SELECT setval('tuning_options_id_seq', (SELECT MAX(id) FROM tuning_options));

-- ============================================
-- CREDIT PACKAGES
-- ============================================
INSERT INTO credit_packages (id, credits, price_per_credit, total_price, is_popular, is_active, sort_order, discount_percent) VALUES
(1, 1, 55.00, 55.00, false, true, 0, 0),
(2, 2, 55.00, 110.00, false, true, 1, 5),
(3, 5, 55.00, 275.00, false, true, 2, 10),
(4, 10, 55.00, 550.00, true, true, 3, 15),
(5, 25, 55.00, 1375.00, false, true, 4, 20),
(6, 50, 55.00, 2750.00, false, true, 5, 25),
(7, 100, 55.00, 5500.00, false, true, 6, 30)
ON CONFLICT (id) DO UPDATE SET
  credits = EXCLUDED.credits,
  price_per_credit = EXCLUDED.price_per_credit,
  total_price = EXCLUDED.total_price,
  is_popular = EXCLUDED.is_popular,
  is_active = EXCLUDED.is_active,
  sort_order = EXCLUDED.sort_order,
  discount_percent = EXCLUDED.discount_percent;

-- Reset sequence for credit_packages
SELECT setval('credit_packages_id_seq', (SELECT MAX(id) FROM credit_packages));

-- ============================================
-- SUBSCRIPTION PACKAGES
-- ============================================
INSERT INTO subscription_packages (id, name, description, credits_per_month, monthly_price, included_services, is_popular, is_active, sort_order, regular_price, min_commitment_3_months, min_commitment_6_months, min_commitment_12_months, annual_discount_percent) VALUES
(1, 'Basic', 'Basic plan for hobby tuners', 10, 299.00, '{"Stage 1 tuning","Stage 2 tuning","Options (DPF, Adblue, Flexfuel, ...)"}', false, true, 0, 550.00, true, true, true, 10),
(2, 'Pro', 'Pro plan for existing tuning companies', 20, 549.00, '{"Stage 1 tuning","Stage 2 tuning","Options (DPF, Adblue, Flexfuel, ...)"}', false, true, 1, 1100.00, true, true, true, 10),
(3, 'Unlimited', 'Unlimited everything subscription', 200, 1499.00, '{"Stage 1 tuning","Stage 2 tuning","Options (DPF, Adblue, Flexfuel, ...)","Heavy Duty Vehicles included","Coding"}', true, true, 2, 11000.00, true, true, true, 10)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  credits_per_month = EXCLUDED.credits_per_month,
  monthly_price = EXCLUDED.monthly_price,
  included_services = EXCLUDED.included_services,
  is_popular = EXCLUDED.is_popular,
  is_active = EXCLUDED.is_active,
  sort_order = EXCLUDED.sort_order,
  regular_price = EXCLUDED.regular_price,
  min_commitment_3_months = EXCLUDED.min_commitment_3_months,
  min_commitment_6_months = EXCLUDED.min_commitment_6_months,
  min_commitment_12_months = EXCLUDED.min_commitment_12_months,
  annual_discount_percent = EXCLUDED.annual_discount_percent;

-- Reset sequence for subscription_packages
SELECT setval('subscription_packages_id_seq', (SELECT MAX(id) FROM subscription_packages));

-- ============================================
-- EMAIL TEMPLATES
-- ============================================
INSERT INTO email_templates (id, name, description, variables, is_active, default_language, email_type) VALUES
(1, 'Update support ticket voor admin', 'Dit wordt gebruikt wanneer een support ticket wordt aangepast.', '["ticketId", "ticketSubject", "customerName", "message"]', true, 'en', 'ticket_updated_admin'),
(2, 'Orderbevestiging', 'Wanneer een order geplaatst maar nog niet betaald is.', '["orderId", "customerName", "customerEmail", "vehicleMake", "vehicleModel", "engine", "ecuType"]', true, 'en', 'order_placed_admin'),
(3, 'Subscription Purchased - Customer', 'Sent to customer when they purchase a new subscription', '["customerName", "subscriptionName", "creditsPerMonth", "monthlyPrice", "commitmentMonths"]', true, 'en', 'subscription_purchased_customer'),
(4, 'Subscription Purchased - Admin', 'Sent to admin when a customer purchases a new subscription', '["customerName", "customerEmail", "subscriptionName", "creditsPerMonth", "monthlyPrice", "commitmentMonths"]', true, 'en', 'subscription_purchased_admin'),
(5, 'Subscription Cancelled - Customer', 'Sent to customer when they cancel their subscription', '["customerName", "subscriptionName", "endDate"]', true, 'en', 'subscription_cancelled_customer'),
(6, 'Subscription Cancelled - Admin', 'Sent to admin when a customer cancels their subscription', '["customerName", "customerEmail", "subscriptionName", "endDate"]', true, 'en', 'subscription_cancelled_admin'),
(7, 'Subscription Reactivated - Customer', 'Sent to customer when they reactivate their subscription', '["customerName", "subscriptionName"]', true, 'en', 'subscription_reactivated_customer'),
(8, 'Subscription Reactivated - Admin', 'Sent to admin when a customer reactivates their subscription', '["customerName", "customerEmail", "subscriptionName"]', true, 'en', 'subscription_reactivated_admin'),
(9, 'Welcome Email', 'Sent to new customers after registration', '["customerName", "loginUrl"]', true, 'en', 'welcome_customer'),
(10, 'Order Placed - Customer', 'Confirmation sent to customer when they submit a file order', '["customerName", "orderId", "vehicleMake", "vehicleModel", "engine", "ecuType", "creditsUsed"]', true, 'en', 'order_placed_customer'),
(11, 'Order Completed - Customer', 'Sent to customer when their tuning file is ready', '["customerName", "orderId", "vehicleMake", "vehicleModel", "downloadUrl"]', true, 'en', 'order_completed_customer'),
(12, 'Order Completed - Admin', 'Notification to admin when an order is marked as completed', '["orderId", "customerName", "customerEmail", "vehicleMake", "vehicleModel"]', true, 'en', 'order_completed_admin'),
(13, 'Credit Purchase - Customer', 'Confirmation sent to customer after purchasing credits (includes invoice)', '["customerName", "credits", "amount", "invoiceNumber", "paymentMethod"]', true, 'en', 'credit_purchase_customer'),
(14, 'Credit Purchase - Admin', 'Notification to admin when customer purchases credits', '["customerName", "customerEmail", "credits", "amount", "paymentMethod"]', true, 'en', 'credit_purchase_admin'),
(15, 'Ticket Created - Customer', 'Confirmation sent to customer when they create a support ticket', '["customerName", "ticketId", "ticketSubject"]', true, 'en', 'ticket_created_customer'),
(16, 'Ticket Created - Admin', 'Notification to admin when a new support ticket is created', '["customerName", "customerEmail", "ticketId", "ticketSubject", "message"]', true, 'en', 'ticket_created_admin'),
(17, 'Ticket Reply - Customer', 'Sent to customer when admin replies to their ticket', '["customerName", "ticketId", "ticketSubject", "replyMessage"]', true, 'en', 'ticket_updated_customer'),
(18, 'Password Reset', 'Password reset email with reset link', '["customerName", "resetLink", "expiryTime"]', true, 'en', 'password_reset'),
(19, 'Invoice Email', 'Invoice email sent with PDF attachment', '["customerName", "invoiceNumber", "amount", "invoiceDate", "dueDate"]', true, 'en', 'invoice_email'),
(20, 'Subscription Payment Failed', 'Sent when subscription payment fails', '["customerName", "subscriptionName", "retryDate"]', true, 'en', 'subscription_payment_failed_customer'),
(21, 'Subscription Renewed - Customer', 'Sent when subscription is successfully renewed', '["customerName", "subscriptionName", "creditsAdded", "nextBillingDate"]', true, 'en', 'subscription_renewed_customer'),
(22, 'Subscription Renewed - Admin', 'Admin notification when subscription renews', '["customerName", "customerEmail", "subscriptionName", "creditsAdded"]', true, 'en', 'subscription_renewed_admin'),
(23, 'VAT Number Updated', 'Sent when customer updates their VAT number', '["customerName", "vatNumber", "email"]', true, 'en', 'vat_number_submitted'),
(24, 'Ticket Status Changed', 'Email sent to customer when their support ticket status is changed by admin', '["customerName", "ticketId", "ticketSubject", "newStatus"]', true, 'en', 'ticket_status_changed'),
(25, 'Credits Added by Admin', 'Email sent to customer when admin adds credits to their account', '["customerName", "creditAmount", "newBalance", "reason"]', true, 'en', 'credits_added'),
(26, 'Credits Deducted by Admin', 'Email sent to customer when admin removes credits from their account', '["customerName", "creditAmount", "newBalance", "reason"]', true, 'en', 'credits_deducted'),
(27, 'Subscription Upgraded - Customer', 'Email sent to customer when subscription is upgraded', '[]', true, 'en', 'subscription_upgraded_customer'),
(28, 'Subscription Upgraded - Admin', 'Email sent to admin when customer upgrades subscription', '[]', true, 'en', 'subscription_upgraded_admin'),
(29, 'Subscription Downgraded - Customer', 'Email sent to customer when subscription downgrade is scheduled', '[]', true, 'en', 'subscription_downgraded_customer'),
(30, 'Subscription Downgraded - Admin', 'Email sent to admin when customer schedules subscription downgrade', '[]', true, 'en', 'subscription_downgraded_admin')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  variables = EXCLUDED.variables,
  is_active = EXCLUDED.is_active,
  default_language = EXCLUDED.default_language,
  email_type = EXCLUDED.email_type;

-- Reset sequence for email_templates
SELECT setval('email_templates_id_seq', (SELECT MAX(id) FROM email_templates));

-- ============================================
-- EMAIL TEMPLATE TRANSLATIONS
-- ============================================
-- First delete existing translations to avoid conflicts
DELETE FROM email_template_translations WHERE template_id IN (1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30);

INSERT INTO email_template_translations (template_id, language, subject, html_content) VALUES
-- Template 1: ticket_updated_admin
(1, 'en', 'Support ticket {{ticketId}} is updated (HP Chiptuningfiles)', 'A support ticket for {{ticketSubject}} has been created. <br><br>Customer: {{customerName}}<br>Message: {{message}}<br>Ticket ID: {{ticketId}}<br>Ticket Subject: {{ticketSubject}}'),

-- Template 2: order_placed_admin
(2, 'en', 'New Order #{{orderId}} - {{vehicleMake}} {{vehicleModel}}', '<h2>New Order Received</h2><p>A new tuning file order has been placed.</p><p><strong>Customer:</strong> {{customerName}} ({{customerEmail}})</p><p><strong>Order ID:</strong> #{{orderId}}</p><p><strong>Vehicle:</strong> {{vehicleMake}} {{vehicleModel}}</p><p><strong>Engine:</strong> {{engine}}</p><p><strong>ECU Type:</strong> {{ecuType}}</p><p><strong>Credits Used:</strong> {{creditsUsed}}</p>'),

-- Template 3: subscription_purchased_customer
(3, 'en', 'Welcome to {{subscriptionName}}!', '<h2>Welcome to your new subscription, {{customerName}}!</h2><p>Thank you for subscribing to <strong>{{subscriptionName}}</strong>.</p><p><strong>Subscription Details:</strong></p><ul><li>Plan: {{subscriptionName}}</li><li>Credits per month: {{creditsPerMonth}}</li><li>Monthly price: €{{monthlyPrice}}</li><li>Commitment: {{commitmentMonths}} months</li></ul><p>Your credits have been added to your account and are ready to use.</p><p>Thank you for choosing our services!</p>'),

-- Template 4: subscription_purchased_admin
(4, 'en', 'New Subscription: {{customerName}} - {{subscriptionName}}', '<h2>New Subscription Alert</h2><p>A new subscription has been purchased.</p><p><strong>Customer Details:</strong></p><ul><li>Name: {{customerName}}</li><li>Email: {{customerEmail}}</li></ul><p><strong>Subscription Details:</strong></p><ul><li>Plan: {{subscriptionName}}</li><li>Credits per month: {{creditsPerMonth}}</li><li>Monthly price: €{{monthlyPrice}}</li><li>Commitment: {{commitmentMonths}} months</li></ul>'),

-- Template 5: subscription_cancelled_customer
(5, 'en', 'Subscription Cancellation Confirmed', '<h2>Subscription Cancellation, {{customerName}}</h2><p>Your {{subscriptionName}} subscription has been scheduled for cancellation.</p><p>Your subscription will remain active until <strong>{{endDate}}</strong>.</p><p>You will continue to receive your monthly credits until this date. After this date, unused subscription credits will be removed from your account.</p><p>If you change your mind, you can reactivate your subscription before the end date.</p>'),

-- Template 6: subscription_cancelled_admin
(6, 'en', 'Subscription Cancelled: {{customerName}} - {{subscriptionName}}', '<h2>Subscription Cancellation Alert</h2><p>A subscription has been cancelled.</p><p><strong>Customer Details:</strong></p><ul><li>Name: {{customerName}}</li><li>Email: {{customerEmail}}</li></ul><p><strong>Subscription Details:</strong></p><ul><li>Plan: {{subscriptionName}}</li><li>End Date: {{endDate}}</li></ul>'),

-- Template 7: subscription_reactivated_customer
(7, 'en', 'Subscription Reactivated!', '<h2>Welcome Back, {{customerName}}!</h2><p>Great news! Your {{subscriptionName}} subscription has been successfully reactivated.</p><p>Your subscription will continue as before, and you will keep receiving your monthly credits.</p><p>Thank you for staying with us!</p>'),

-- Template 8: subscription_reactivated_admin
(8, 'en', 'Subscription Reactivated: {{customerName}} - {{subscriptionName}}', '<h2>Subscription Reactivation Alert</h2><p>A subscription has been reactivated.</p><p><strong>Customer Details:</strong></p><ul><li>Name: {{customerName}}</li><li>Email: {{customerEmail}}</li></ul><p><strong>Subscription Details:</strong></p><ul><li>Plan: {{subscriptionName}}</li></ul>'),

-- Template 9: welcome_customer (multiple languages)
(9, 'en', 'Welcome to HP Chiptuningfiles!', '<h2>Welcome {{customerName}}!</h2><p>Thank you for registering with HP Chiptuningfiles.</p><p>Your account has been created and you can now start using our premium tuning file services.</p><p><a href="{{loginUrl}}" style="display: inline-block; background-color: #c4a44d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">Login to Your Account</a></p><p>If you have any questions, our support team is here to help.</p><p>Best regards,<br>HP Chiptuningfiles Team</p>'),
(9, 'nl', 'Welkom bij HP Chiptuningfiles!', '<h2>Welkom {{customerName}}!</h2><p>Bedankt voor uw registratie bij HP Chiptuningfiles.</p><p>Uw account is aangemaakt en u kunt nu gebruik maken van onze premium chiptuning bestandsservice.</p><p><a href="{{loginUrl}}" style="display: inline-block; background-color: #c4a44d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">Inloggen op uw account</a></p><p>Heeft u vragen? Ons supportteam staat voor u klaar.</p><p>Met vriendelijke groet,<br>HP Chiptuningfiles Team</p>'),
(9, 'de', 'Willkommen bei HP Chiptuningfiles!', '<h2>Willkommen {{customerName}}!</h2><p>Vielen Dank für Ihre Registrierung bei HP Chiptuningfiles.</p><p>Ihr Konto wurde erstellt und Sie können jetzt unsere Premium-Tuning-Dateidienste nutzen.</p><p><a href="{{loginUrl}}" style="display: inline-block; background-color: #c4a44d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">Zu Ihrem Konto anmelden</a></p><p>Bei Fragen steht Ihnen unser Support-Team gerne zur Verfügung.</p><p>Mit freundlichen Grüßen,<br>HP Chiptuningfiles Team</p>'),
(9, 'fr', 'Bienvenue chez HP Chiptuningfiles!', '<h2>Bienvenue {{customerName}}!</h2><p>Merci de vous être inscrit chez HP Chiptuningfiles.</p><p>Votre compte a été créé et vous pouvez maintenant utiliser nos services de fichiers de reprogrammation premium.</p><p><a href="{{loginUrl}}" style="display: inline-block; background-color: #c4a44d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">Connectez-vous à votre compte</a></p><p>Si vous avez des questions, notre équipe support est là pour vous aider.</p><p>Cordialement,<br>L''équipe HP Chiptuningfiles</p>'),
(9, 'tr', 'HP Chiptuningfiles''e Hoş Geldiniz!', '<h2>Hoş geldiniz {{customerName}}!</h2><p>HP Chiptuningfiles''e kayıt olduğunuz için teşekkür ederiz.</p><p>Hesabınız oluşturuldu ve artık premium tuning dosya hizmetlerimizi kullanmaya başlayabilirsiniz.</p><p><a href="{{loginUrl}}" style="display: inline-block; background-color: #c4a44d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">Hesabınıza Giriş Yapın</a></p><p>Sorularınız varsa, destek ekibimiz size yardımcı olmak için burada.</p><p>Saygılarımızla,<br>HP Chiptuningfiles Ekibi</p>'),
(9, 'hr', 'Dobrodošli u HP Chiptuningfiles!', '<h2>Dobrodošli {{customerName}}!</h2><p>Hvala vam na registraciji kod HP Chiptuningfiles.</p><p>Vaš račun je kreiran i sada možete koristiti naše premium usluge tuning datoteka.</p><p><a href="{{loginUrl}}" style="display: inline-block; background-color: #c4a44d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">Prijavite se na svoj račun</a></p><p>Ako imate pitanja, naš tim za podršku je tu da vam pomogne.</p><p>S poštovanjem,<br>HP Chiptuningfiles Tim</p>'),
(9, 'sr', 'Добродошли у HP Chiptuningfiles!', '<h2>Добродошли {{customerName}}!</h2><p>Хвала вам што сте се регистровали код HP Chiptuningfiles.</p><p>Ваш налог је креиран и сада можете користити наше премиум услуге тунинг датотека.</p><p><a href="{{loginUrl}}" style="display: inline-block; background-color: #c4a44d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">Пријавите се на свој налог</a></p><p>Ако имате питања, наш тим за подршку је ту да вам помогне.</p><p>С поштовањем,<br>HP Chiptuningfiles Тим</p>'),

-- Template 10: order_placed_customer (multiple languages)
(10, 'en', 'Order #{{orderId}} Confirmed - {{vehicleMake}} {{vehicleModel}}', '<h2>Thank you for your order, {{customerName}}!</h2><p>Your tuning file request has been received and is being processed.</p><p><strong>Order Details:</strong></p><ul><li>Order ID: #{{orderId}}</li><li>Vehicle: {{vehicleMake}} {{vehicleModel}}</li><li>Engine: {{engine}}</li><li>ECU Type: {{ecuType}}</li><li>Credits Used: {{creditsUsed}}</li></ul><p>We will notify you as soon as your file is ready for download.</p><p>Best regards,<br>HP Chiptuningfiles Team</p>'),
(10, 'nl', 'Bestelling #{{orderId}} Bevestigd - {{vehicleMake}} {{vehicleModel}}', '<h2>Bedankt voor uw bestelling, {{customerName}}!</h2><p>Uw tuning bestandsaanvraag is ontvangen en wordt verwerkt.</p><p><strong>Bestelgegevens:</strong></p><ul><li>Bestelnummer: #{{orderId}}</li><li>Voertuig: {{vehicleMake}} {{vehicleModel}}</li><li>Motor: {{engine}}</li><li>ECU Type: {{ecuType}}</li><li>Gebruikte credits: {{creditsUsed}}</li></ul><p>We stellen u op de hoogte zodra uw bestand klaar is om te downloaden.</p><p>Met vriendelijke groet,<br>HP Chiptuningfiles Team</p>'),
(10, 'de', 'Bestellung #{{orderId}} Bestätigt - {{vehicleMake}} {{vehicleModel}}', '<h2>Vielen Dank für Ihre Bestellung, {{customerName}}!</h2><p>Ihre Tuning-Datei-Anfrage wurde erhalten und wird bearbeitet.</p><p><strong>Bestelldetails:</strong></p><ul><li>Bestellnummer: #{{orderId}}</li><li>Fahrzeug: {{vehicleMake}} {{vehicleModel}}</li><li>Motor: {{engine}}</li><li>Steuergerät: {{ecuType}}</li><li>Verwendete Credits: {{creditsUsed}}</li></ul><p>Wir benachrichtigen Sie, sobald Ihre Datei zum Download bereit ist.</p><p>Mit freundlichen Grüßen,<br>HP Chiptuningfiles Team</p>'),
(10, 'fr', 'Commande #{{orderId}} Confirmée - {{vehicleMake}} {{vehicleModel}}', '<h2>Merci pour votre commande, {{customerName}}!</h2><p>Votre demande de fichier de reprogrammation a été reçue et est en cours de traitement.</p><p><strong>Détails de la commande:</strong></p><ul><li>Numéro de commande: #{{orderId}}</li><li>Véhicule: {{vehicleMake}} {{vehicleModel}}</li><li>Moteur: {{engine}}</li><li>Type ECU: {{ecuType}}</li><li>Crédits utilisés: {{creditsUsed}}</li></ul><p>Nous vous informerons dès que votre fichier sera prêt à télécharger.</p><p>Cordialement,<br>L''équipe HP Chiptuningfiles</p>'),
(10, 'tr', 'Sipariş #{{orderId}} Onaylandı - {{vehicleMake}} {{vehicleModel}}', '<h2>Siparişiniz için teşekkürler, {{customerName}}!</h2><p>Tuning dosyası talebiniz alındı ve işleniyor.</p><p><strong>Sipariş Detayları:</strong></p><ul><li>Sipariş No: #{{orderId}}</li><li>Araç: {{vehicleMake}} {{vehicleModel}}</li><li>Motor: {{engine}}</li><li>ECU Tipi: {{ecuType}}</li><li>Kullanılan Kredi: {{creditsUsed}}</li></ul><p>Dosyanız indirilmeye hazır olduğunda sizi bilgilendireceğiz.</p><p>Saygılarımızla,<br>HP Chiptuningfiles Ekibi</p>'),
(10, 'hr', 'Narudžba #{{orderId}} Potvrđena - {{vehicleMake}} {{vehicleModel}}', '<h2>Hvala vam na narudžbi, {{customerName}}!</h2><p>Vaš zahtjev za tuning datoteku je primljen i obrađuje se.</p><p><strong>Detalji narudžbe:</strong></p><ul><li>Broj narudžbe: #{{orderId}}</li><li>Vozilo: {{vehicleMake}} {{vehicleModel}}</li><li>Motor: {{engine}}</li><li>ECU tip: {{ecuType}}</li><li>Iskorišteni krediti: {{creditsUsed}}</li></ul><p>Obavijestit ćemo vas čim vaša datoteka bude spremna za preuzimanje.</p><p>S poštovanjem,<br>HP Chiptuningfiles Tim</p>'),
(10, 'sr', 'Поруџбина #{{orderId}} Потврђена - {{vehicleMake}} {{vehicleModel}}', '<h2>Хвала вам на поруџбини, {{customerName}}!</h2><p>Ваш захтев за тунинг датотеку је примљен и обрађује се.</p><p><strong>Детаљи поруџбине:</strong></p><ul><li>Број поруџбине: #{{orderId}}</li><li>Возило: {{vehicleMake}} {{vehicleModel}}</li><li>Мотор: {{engine}}</li><li>ЕЦУ тип: {{ecuType}}</li><li>Искоришћени кредити: {{creditsUsed}}</li></ul><p>Обавестићемо вас чим ваша датотека буде спремна за преузимање.</p><p>С поштовањем,<br>HP Chiptuningfiles Тим</p>'),

-- Template 11: order_completed_customer (multiple languages)
(11, 'en', 'Your Tuning File is Ready! Order #{{orderId}}', '<h2>Great news, {{customerName}}!</h2><p>Your tuning file for <strong>{{vehicleMake}} {{vehicleModel}}</strong> is ready for download.</p><p><a href="{{downloadUrl}}" style="display: inline-block; background-color: #22c55e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">Download Your File</a></p><p>Thank you for choosing HP Chiptuningfiles!</p><p>Best regards,<br>HP Chiptuningfiles Team</p>'),
(11, 'nl', 'Uw Tuning Bestand is Klaar! Bestelling #{{orderId}}', '<h2>Geweldig nieuws, {{customerName}}!</h2><p>Uw tuning bestand voor <strong>{{vehicleMake}} {{vehicleModel}}</strong> is klaar om te downloaden.</p><p><a href="{{downloadUrl}}" style="display: inline-block; background-color: #22c55e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">Download Uw Bestand</a></p><p>Bedankt dat u voor HP Chiptuningfiles heeft gekozen!</p><p>Met vriendelijke groet,<br>HP Chiptuningfiles Team</p>'),
(11, 'de', 'Ihre Tuning-Datei ist fertig! Bestellung #{{orderId}}', '<h2>Tolle Neuigkeiten, {{customerName}}!</h2><p>Ihre Tuning-Datei für <strong>{{vehicleMake}} {{vehicleModel}}</strong> steht zum Download bereit.</p><p><a href="{{downloadUrl}}" style="display: inline-block; background-color: #22c55e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">Datei herunterladen</a></p><p>Vielen Dank, dass Sie sich für HP Chiptuningfiles entschieden haben!</p><p>Mit freundlichen Grüßen,<br>HP Chiptuningfiles Team</p>'),
(11, 'fr', 'Votre fichier de reprogrammation est prêt! Commande #{{orderId}}', '<h2>Excellentes nouvelles, {{customerName}}!</h2><p>Votre fichier de reprogrammation pour <strong>{{vehicleMake}} {{vehicleModel}}</strong> est prêt à être téléchargé.</p><p><a href="{{downloadUrl}}" style="display: inline-block; background-color: #22c55e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">Télécharger votre fichier</a></p><p>Merci d''avoir choisi HP Chiptuningfiles!</p><p>Cordialement,<br>L''équipe HP Chiptuningfiles</p>'),
(11, 'tr', 'Tuning Dosyanız Hazır! Sipariş #{{orderId}}', '<h2>Harika haberler, {{customerName}}!</h2><p><strong>{{vehicleMake}} {{vehicleModel}}</strong> için tuning dosyanız indirmeye hazır.</p><p><a href="{{downloadUrl}}" style="display: inline-block; background-color: #22c55e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">Dosyanızı İndirin</a></p><p>HP Chiptuningfiles''i tercih ettiğiniz için teşekkürler!</p><p>Saygılarımızla,<br>HP Chiptuningfiles Ekibi</p>'),
(11, 'hr', 'Vaša tuning datoteka je spremna! Narudžba #{{orderId}}', '<h2>Odlične vijesti, {{customerName}}!</h2><p>Vaša tuning datoteka za <strong>{{vehicleMake}} {{vehicleModel}}</strong> je spremna za preuzimanje.</p><p><a href="{{downloadUrl}}" style="display: inline-block; background-color: #22c55e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">Preuzmite datoteku</a></p><p>Hvala što ste odabrali HP Chiptuningfiles!</p><p>S poštovanjem,<br>HP Chiptuningfiles Tim</p>'),
(11, 'sr', 'Ваша тунинг датотека је спремна! Поруџбина #{{orderId}}', '<h2>Одличне вести, {{customerName}}!</h2><p>Ваша тунинг датотека за <strong>{{vehicleMake}} {{vehicleModel}}</strong> је спремна за преузимање.</p><p><a href="{{downloadUrl}}" style="display: inline-block; background-color: #22c55e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">Преузмите датотеку</a></p><p>Хвала што сте одабрали HP Chiptuningfiles!</p><p>С поштовањем,<br>HP Chiptuningfiles Тим</p>'),

-- Template 12: order_completed_admin
(12, 'en', 'Order #{{orderId}} Completed - {{vehicleMake}} {{vehicleModel}}', '<h2>Order Completed</h2><p>An order has been marked as completed.</p><p><strong>Order ID:</strong> #{{orderId}}</p><p><strong>Customer:</strong> {{customerName}} ({{customerEmail}})</p><p><strong>Vehicle:</strong> {{vehicleMake}} {{vehicleModel}}</p>'),

-- Template 13: credit_purchase_customer
(13, 'en', 'Credit Purchase Confirmed - {{credits}} Credits', '<h2>Thank you for your purchase, {{customerName}}!</h2><p>Your credit purchase has been confirmed.</p><p><strong>Purchase Details:</strong></p><ul><li>Credits: {{credits}}</li><li>Amount: €{{amount}}</li><li>Invoice Number: {{invoiceNumber}}</li><li>Payment Method: {{paymentMethod}}</li></ul><p>Your credits are now available in your account.</p><p>Best regards,<br>HP Chiptuningfiles Team</p>'),

-- Template 14: credit_purchase_admin
(14, 'en', 'Credit Purchase: {{customerName}} - {{credits}} Credits', '<h2>Credit Purchase Alert</h2><p>A customer has purchased credits.</p><p><strong>Customer:</strong> {{customerName}} ({{customerEmail}})</p><p><strong>Credits:</strong> {{credits}}</p><p><strong>Amount:</strong> €{{amount}}</p><p><strong>Payment Method:</strong> {{paymentMethod}}</p>'),

-- Template 15: ticket_created_customer
(15, 'en', 'Support Ticket #{{ticketId}} Created', '<h2>Your support ticket has been created, {{customerName}}</h2><p>We have received your support request.</p><p><strong>Ticket ID:</strong> #{{ticketId}}</p><p><strong>Subject:</strong> {{ticketSubject}}</p><p>Our team will respond to your ticket as soon as possible.</p><p>Best regards,<br>HP Chiptuningfiles Team</p>'),

-- Template 16: ticket_created_admin
(16, 'en', 'New Support Ticket #{{ticketId}} - {{ticketSubject}}', '<h2>New Support Ticket</h2><p>A new support ticket has been created.</p><p><strong>Customer:</strong> {{customerName}} ({{customerEmail}})</p><p><strong>Ticket ID:</strong> #{{ticketId}}</p><p><strong>Subject:</strong> {{ticketSubject}}</p><p><strong>Message:</strong></p><p>{{message}}</p>'),

-- Template 17: ticket_updated_customer
(17, 'en', 'Reply to Ticket #{{ticketId}} - {{ticketSubject}}', '<h2>You have a new reply, {{customerName}}</h2><p>Our team has replied to your support ticket.</p><p><strong>Ticket ID:</strong> #{{ticketId}}</p><p><strong>Subject:</strong> {{ticketSubject}}</p><p><strong>Reply:</strong></p><p>{{replyMessage}}</p><p>Best regards,<br>HP Chiptuningfiles Team</p>'),

-- Template 18: password_reset
(18, 'en', 'Password Reset Request - HP Chiptuningfiles', '<h2>Password Reset Request</h2><p>Hello {{customerName}},</p><p>We received a request to reset your password. Click the button below to reset it:</p><p><a href="{{resetLink}}" style="display: inline-block; background-color: #c4a44d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">Reset Password</a></p><p>This link will expire in {{expiryTime}}.</p><p>If you did not request a password reset, please ignore this email.</p><p>Best regards,<br>HP Chiptuningfiles Team</p>'),

-- Template 19: invoice_email
(19, 'en', 'Invoice {{invoiceNumber}} - HP Chiptuningfiles', '<h2>Invoice {{invoiceNumber}}</h2><p>Dear {{customerName}},</p><p>Please find attached your invoice.</p><p><strong>Invoice Details:</strong></p><ul><li>Invoice Number: {{invoiceNumber}}</li><li>Amount: €{{amount}}</li><li>Invoice Date: {{invoiceDate}}</li><li>Due Date: {{dueDate}}</li></ul><p>Thank you for your business!</p><p>Best regards,<br>HP Chiptuningfiles Team</p>'),

-- Template 20: subscription_payment_failed_customer
(20, 'en', 'Subscription Payment Failed', '<h2>Payment Failed, {{customerName}}</h2><p>We were unable to process the payment for your {{subscriptionName}} subscription.</p><p>We will automatically retry the payment on {{retryDate}}.</p><p>Please ensure your payment method is up to date to avoid service interruption.</p><p>Best regards,<br>HP Chiptuningfiles Team</p>'),

-- Template 21: subscription_renewed_customer
(21, 'en', 'Subscription Renewed Successfully', '<h2>Your subscription has been renewed, {{customerName}}!</h2><p>Your {{subscriptionName}} subscription has been successfully renewed.</p><p><strong>Credits Added:</strong> {{creditsAdded}}</p><p><strong>Next Billing Date:</strong> {{nextBillingDate}}</p><p>Thank you for your continued trust!</p><p>Best regards,<br>HP Chiptuningfiles Team</p>'),

-- Template 22: subscription_renewed_admin
(22, 'en', 'Subscription Renewed: {{customerName}} - {{subscriptionName}}', '<h2>Subscription Renewal</h2><p>A subscription has been renewed.</p><p><strong>Customer:</strong> {{customerName}} ({{customerEmail}})</p><p><strong>Plan:</strong> {{subscriptionName}}</p><p><strong>Credits Added:</strong> {{creditsAdded}}</p>'),

-- Template 23: vat_number_submitted
(23, 'en', 'VAT Number Updated - {{customerName}}', '<h2>VAT Number Updated</h2><p>A customer has updated their VAT number.</p><p><strong>Customer:</strong> {{customerName}}</p><p><strong>Email:</strong> {{email}}</p><p><strong>VAT Number:</strong> {{vatNumber}}</p>'),

-- Template 24: ticket_status_changed
(24, 'en', 'Ticket #{{ticketId}} Status Changed to {{newStatus}}', '<h2>Ticket Status Update, {{customerName}}</h2><p>The status of your support ticket has been updated.</p><p><strong>Ticket ID:</strong> #{{ticketId}}</p><p><strong>Subject:</strong> {{ticketSubject}}</p><p><strong>New Status:</strong> {{newStatus}}</p><p>Best regards,<br>HP Chiptuningfiles Team</p>'),

-- Template 25: credits_added
(25, 'en', 'Credits Added to Your Account', '<h2>Credits Added, {{customerName}}!</h2><p>Credits have been added to your account.</p><p><strong>Credits Added:</strong> {{creditAmount}}</p><p><strong>New Balance:</strong> {{newBalance}}</p><p><strong>Reason:</strong> {{reason}}</p><p>Best regards,<br>HP Chiptuningfiles Team</p>'),

-- Template 26: credits_deducted
(26, 'en', 'Credits Deducted from Your Account', '<h2>Credits Deducted, {{customerName}}</h2><p>Credits have been deducted from your account.</p><p><strong>Credits Deducted:</strong> {{creditAmount}}</p><p><strong>New Balance:</strong> {{newBalance}}</p><p><strong>Reason:</strong> {{reason}}</p><p>If you have questions about this, please contact support.</p><p>Best regards,<br>HP Chiptuningfiles Team</p>'),

-- Template 27: subscription_upgraded_customer
(27, 'en', 'Subscription Upgraded Successfully', '<h2>Your subscription has been upgraded!</h2><p>Your subscription upgrade has been processed successfully. Your new plan features are now active.</p><p>Thank you for your continued trust!</p><p>Best regards,<br>HP Chiptuningfiles Team</p>'),

-- Template 28: subscription_upgraded_admin
(28, 'en', 'Customer Upgraded Subscription', '<h2>Subscription Upgrade Alert</h2><p>A customer has upgraded their subscription.</p>'),

-- Template 29: subscription_downgraded_customer
(29, 'en', 'Your Subscription Downgrade Has Been Scheduled', '<h2>Subscription Downgrade Scheduled</h2><p>Your subscription downgrade has been scheduled. Your current plan will remain active until the end of your current billing period.</p><p>Best regards,<br>HP Chiptuningfiles Team</p>'),

-- Template 30: subscription_downgraded_admin
(30, 'en', 'Customer Scheduled Subscription Downgrade', '<h2>Subscription Downgrade Alert</h2><p>A customer has scheduled a subscription downgrade.</p>');

-- ============================================
-- DONE
-- ============================================
-- Script completed. All reference data has been seeded.

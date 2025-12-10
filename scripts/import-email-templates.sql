-- Import Email Templates Script
-- Run this in your production database to add the missing email templates

-- Template 31: Password Reset Confirmation
INSERT INTO email_templates (id, name, description, variables, is_active, created_at, updated_at, default_language, email_type)
SELECT 31, 'Password Reset Confirmation', 'Confirmation email sent after password has been successfully reset', '["customerName", "resetDate"]', true, NOW(), NOW(), 'en', 'password_reset_confirmation'
WHERE NOT EXISTS (SELECT 1 FROM email_templates WHERE id = 31);

-- Template 32: iFrame Purchase - Admin
INSERT INTO email_templates (id, name, description, variables, is_active, created_at, updated_at, default_language, email_type)
SELECT 32, 'iFrame Purchase - Admin', 'Notification to admin when customer purchases iFrame subscription', '["customerName", "customerEmail", "amount", "invoiceNumber"]', true, NOW(), NOW(), 'en', 'iframe_purchase_admin'
WHERE NOT EXISTS (SELECT 1 FROM email_templates WHERE id = 32);

-- Template 33: iFrame Purchase - Customer
INSERT INTO email_templates (id, name, description, variables, is_active, created_at, updated_at, default_language, email_type)
SELECT 33, 'iFrame Purchase - Customer', 'Confirmation sent to customer after iFrame subscription purchase', '["customerName", "amount", "invoiceNumber"]', true, NOW(), NOW(), 'en', 'iframe_purchase_customer'
WHERE NOT EXISTS (SELECT 1 FROM email_templates WHERE id = 33);

-- Template 31 Translation (English)
INSERT INTO email_template_translations (template_id, language, subject, html_content, created_at, updated_at)
SELECT 31, 'en', 'Your Password Has Been Reset', '<h2>Password Reset Confirmation</h2><p>Hello {{customerName}},</p><p>Your password was successfully reset on {{resetDate}}.</p><p>If you did not make this change, please contact our support team immediately.</p><p>Best regards,<br>HP Chiptuningfiles Team</p>', NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM email_template_translations WHERE template_id = 31 AND language = 'en');

-- Template 32 Translation (English)
INSERT INTO email_template_translations (template_id, language, subject, html_content, created_at, updated_at)
SELECT 32, 'en', 'New iFrame Subscription: {{customerName}}', '<h2>New iFrame Subscription Purchased</h2><p>A customer has purchased an iFrame subscription.</p><p><strong>Customer:</strong> {{customerName}} ({{customerEmail}})</p><p><strong>Details:</strong></p><ul><li>Amount: €{{amount}}</li><li>Invoice Number: {{invoiceNumber}}</li><li>Product: iFrame Car Database - 1 Year License</li></ul><p>Please contact the customer within 24 hours to set up their iFrame access.</p>', NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM email_template_translations WHERE template_id = 32 AND language = 'en');

-- Template 32 Translation (Dutch)
INSERT INTO email_template_translations (template_id, language, subject, html_content, created_at, updated_at)
SELECT 32, 'nl', 'Nieuwe iFrame Abonnement: {{customerName}}', '<h2>Nieuw iFrame Abonnement Gekocht</h2><p>Een klant heeft een iFrame abonnement gekocht.</p><p><strong>Klant:</strong> {{customerName}} ({{customerEmail}})</p><p><strong>Details:</strong></p><ul><li>Bedrag: €{{amount}}</li><li>Factuurnummer: {{invoiceNumber}}</li><li>Product: iFrame Auto Database - 1 Jaar Licentie</li></ul><p>Neem binnen 24 uur contact op met de klant om hun iFrame toegang in te stellen.</p>', NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM email_template_translations WHERE template_id = 32 AND language = 'nl');

-- Template 33 Translation (English)
INSERT INTO email_template_translations (template_id, language, subject, html_content, created_at, updated_at)
SELECT 33, 'en', 'Your iFrame Subscription Confirmation - Invoice {{invoiceNumber}}', '<h2>Thank you for your iFrame subscription!</h2><p>Dear {{customerName}},</p><p>Your iFrame Car Database subscription has been successfully purchased.</p><p><strong>Purchase Details:</strong></p><ul><li>Product: iFrame Car Database - 1 Year License</li><li>Amount: €{{amount}}</li><li>Invoice Number: {{invoiceNumber}}</li></ul><p>Our engineers will contact you within 24 hours to set up your iFrame integration.</p><p>Your invoice is attached to this email.</p><p>Best regards,<br>HP Chiptuningfiles Team</p>', NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM email_template_translations WHERE template_id = 33 AND language = 'en');

-- Template 33 Translation (Dutch)
INSERT INTO email_template_translations (template_id, language, subject, html_content, created_at, updated_at)
SELECT 33, 'nl', 'Uw iFrame Abonnement Bevestiging - Factuur {{invoiceNumber}}', '<h2>Bedankt voor uw iFrame abonnement!</h2><p>Beste {{customerName}},</p><p>Uw iFrame Auto Database abonnement is succesvol gekocht.</p><p><strong>Aankoop Details:</strong></p><ul><li>Product: iFrame Auto Database - 1 Jaar Licentie</li><li>Bedrag: €{{amount}}</li><li>Factuurnummer: {{invoiceNumber}}</li></ul><p>Onze engineers zullen binnen 24 uur contact met u opnemen om uw iFrame integratie in te stellen.</p><p>Uw factuur is bijgevoegd bij deze email.</p><p>Met vriendelijke groeten,<br>HP Chiptuningfiles Team</p>', NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM email_template_translations WHERE template_id = 33 AND language = 'nl');

-- Update sequence to avoid conflicts with future inserts
SELECT setval('email_templates_id_seq', GREATEST((SELECT MAX(id) FROM email_templates), 33));

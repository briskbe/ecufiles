-- Email Templates Migration Script
-- Run this in your production database to sync email templates from development

-- First, insert/update all email templates
INSERT INTO email_templates (name, description, variables, is_active, default_language, email_type)
VALUES
('Update support ticket voor admin', 'Dit wordt gebruikt wanneer een support ticket wordt aangepast.', '["ticketId", "ticketSubject", "customerName", "message"]', true, 'en', 'ticket_updated_admin'),
('Orderbevestiging', 'Wanneer een order geplaatst maar nog niet betaald is.', '["orderId", "customerName", "customerEmail", "vehicleMake", "vehicleModel", "engine", "ecuType"]', true, 'en', 'order_placed_admin'),
('Subscription Purchased - Customer', 'Sent to customer when they purchase a new subscription', '["customerName", "subscriptionName", "creditsPerMonth", "monthlyPrice", "commitmentMonths"]', true, 'en', 'subscription_purchased_customer'),
('Subscription Purchased - Admin', 'Sent to admin when a customer purchases a new subscription', '["customerName", "customerEmail", "subscriptionName", "creditsPerMonth", "monthlyPrice", "commitmentMonths"]', true, 'en', 'subscription_purchased_admin'),
('Subscription Cancelled - Customer', 'Sent to customer when they cancel their subscription', '["customerName", "subscriptionName", "endDate"]', true, 'en', 'subscription_cancelled_customer'),
('Subscription Cancelled - Admin', 'Sent to admin when a customer cancels their subscription', '["customerName", "customerEmail", "subscriptionName", "endDate"]', true, 'en', 'subscription_cancelled_admin'),
('Subscription Reactivated - Customer', 'Sent to customer when they reactivate their subscription', '["customerName", "subscriptionName"]', true, 'en', 'subscription_reactivated_customer'),
('Subscription Reactivated - Admin', 'Sent to admin when a customer reactivates their subscription', '["customerName", "customerEmail", "subscriptionName"]', true, 'en', 'subscription_reactivated_admin'),
('Welcome Email', 'Sent to new customers after registration', '["customerName", "loginUrl"]', true, 'en', 'welcome_customer'),
('Order Placed - Customer', 'Confirmation sent to customer when they submit a file order', '["customerName", "orderId", "vehicleMake", "vehicleModel", "engine", "ecuType", "creditsUsed"]', true, 'en', 'order_placed_customer'),
('Order Completed - Customer', 'Sent to customer when their tuning file is ready', '["customerName", "orderId", "vehicleMake", "vehicleModel", "downloadUrl"]', true, 'en', 'order_completed_customer'),
('Order Completed - Admin', 'Notification to admin when an order is marked as completed', '["orderId", "customerName", "customerEmail", "vehicleMake", "vehicleModel"]', true, 'en', 'order_completed_admin'),
('Credit Purchase - Customer', 'Confirmation sent to customer after purchasing credits (includes invoice)', '["customerName", "credits", "amount", "invoiceNumber", "paymentMethod"]', true, 'en', 'credit_purchase_customer'),
('Credit Purchase - Admin', 'Notification to admin when customer purchases credits', '["customerName", "customerEmail", "credits", "amount", "paymentMethod"]', true, 'en', 'credit_purchase_admin'),
('Ticket Created - Customer', 'Confirmation sent to customer when they create a support ticket', '["customerName", "ticketId", "ticketSubject"]', true, 'en', 'ticket_created_customer'),
('Ticket Created - Admin', 'Notification to admin when a new support ticket is created', '["customerName", "customerEmail", "ticketId", "ticketSubject", "message"]', true, 'en', 'ticket_created_admin'),
('Ticket Reply - Customer', 'Sent to customer when admin replies to their ticket', '["customerName", "ticketId", "ticketSubject", "replyMessage"]', true, 'en', 'ticket_updated_customer'),
('Password Reset', 'Password reset email with reset link', '["customerName", "resetLink", "expiryTime"]', true, 'en', 'password_reset'),
('Invoice Email', 'Invoice email sent with PDF attachment', '["customerName", "invoiceNumber", "amount", "invoiceDate", "dueDate"]', true, 'en', 'invoice_email'),
('Subscription Payment Failed', 'Sent when subscription payment fails', '["customerName", "subscriptionName", "retryDate"]', true, 'en', 'subscription_payment_failed_customer'),
('Subscription Renewed - Customer', 'Sent when subscription is successfully renewed', '["customerName", "subscriptionName", "creditsAdded", "nextBillingDate"]', true, 'en', 'subscription_renewed_customer'),
('Subscription Renewed - Admin', 'Admin notification when subscription renews', '["customerName", "customerEmail", "subscriptionName", "creditsAdded"]', true, 'en', 'subscription_renewed_admin'),
('VAT Number Updated', 'Sent when customer updates their VAT number', '["customerName", "vatNumber", "email"]', true, 'en', 'vat_number_submitted'),
('Ticket Status Changed', 'Email sent to customer when their support ticket status is changed by admin', '["customerName", "ticketId", "ticketSubject", "newStatus"]', true, 'en', 'ticket_status_changed'),
('Credits Added by Admin', 'Email sent to customer when admin adds credits to their account', '["customerName", "creditAmount", "newBalance", "reason"]', true, 'en', 'credits_added'),
('Credits Deducted by Admin', 'Email sent to customer when admin removes credits from their account', '["customerName", "creditAmount", "newBalance", "reason"]', true, 'en', 'credits_deducted'),
('Subscription Upgraded - Customer', 'Email sent to customer when subscription is upgraded', '[]', true, 'en', 'subscription_upgraded_customer'),
('Subscription Upgraded - Admin', 'Email sent to admin when customer upgrades subscription', '[]', true, 'en', 'subscription_upgraded_admin'),
('Subscription Downgraded - Customer', 'Email sent to customer when subscription downgrade is scheduled', '[]', true, 'en', 'subscription_downgraded_customer'),
('Subscription Downgraded - Admin', 'Email sent to admin when customer schedules subscription downgrade', '[]', true, 'en', 'subscription_downgraded_admin')
ON CONFLICT (email_type) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  variables = EXCLUDED.variables,
  is_active = EXCLUDED.is_active,
  default_language = EXCLUDED.default_language,
  updated_at = NOW();

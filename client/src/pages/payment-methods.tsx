import { motion } from "framer-motion";
import { 
  CreditCard,
  Building2,
  Shield,
  RefreshCcw,
  Euro,
  Lock,
  FileText,
  CheckCircle2
} from "lucide-react";
import LandingLayout from "@/components/layout/LandingLayout";
import { useI18n } from "@/lib/i18n";
import { usePageMeta } from "@/hooks/usePageMeta";
import { PageSEO, SEOHead, WebPageSchema } from "@/components/SEOHead";
import { useLocation } from "wouter";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 }
};

export default function PaymentMethodsPage() {
  const { t, language } = useI18n();
  const [location] = useLocation();
  const currentPath = location || "/payment-methods";
  
  usePageMeta({ titleKey: "paymentMethods" });

  const paymentMethods = [
    { name: "iDEAL", description: t("paymentIdealDesc") || "Direct bank transfers for Dutch customers" },
    { name: "Bancontact", description: t("paymentBancontactDesc") || "Popular payment method in Belgium" },
    { name: "Credit Card", description: t("paymentCreditCardDesc") || "Visa, Mastercard, and American Express" },
    { name: "PayPal", description: t("paymentPaypalDesc") || "Secure online payments via PayPal" },
    { name: "SEPA Bank Transfer", description: t("paymentSepaDesc") || "Direct bank transfer within the EU" },
    { name: "Sofort", description: t("paymentSofortDesc") || "Immediate bank transfer for German customers" },
    { name: "Giropay", description: t("paymentGiropayDesc") || "Online banking payment for Germany" },
    { name: "EPS", description: t("paymentEpsDesc") || "Austrian online bank transfer" }
  ];

  return (
    <LandingLayout>
      <PageSEO
        title="Payment Methods | HP Chiptuningfiles"
        description="Secure payment options for chiptuning files. Accept iDEAL, Bancontact, credit cards, PayPal, SEPA transfers. Processed by Mollie with SSL encryption."
        currentPath={currentPath}
        currentLang={language}
      />
      <SEOHead currentPath={currentPath} currentLang={language} />
      <WebPageSchema
        name="Payment Methods"
        description="Accepted payment methods and secure payment processing information for HP Chiptuningfiles chiptuning file service."
        url={`https://hp-chiptuningfiles.com${currentPath}`}
        pageType="WebPage"
      />
      <div className="min-h-screen bg-gradient-to-b from-black to-gray-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <motion.div
            initial="initial"
            animate="animate"
            variants={fadeInUp}
          >
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-4" data-testid="text-payment-methods-title">
              {t("paymentMethodsTitle") || "Payment Methods & Processing"}
            </h1>
            <p className="text-gray-400 mb-12">
              {t("paymentMethodsIntro") || "This page explains the payment options available on our platform and how we process your payments securely."}
            </p>

            {/* Accepted Payment Methods */}
            <section className="mb-12" data-testid="section-accepted-payments">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <CreditCard className="h-5 w-5 text-yellow-500" />
                </div>
                <h2 className="text-xl font-semibold text-white">
                  {t("acceptedPaymentMethods") || "Accepted Payment Methods"}
                </h2>
              </div>
              <div className="bg-white/5 rounded-xl border border-white/10 p-6">
                <p className="text-gray-300 mb-6">
                  {t("acceptedPaymentMethodsDesc") || "We accept a wide variety of payment methods to ensure convenient transactions for our customers across Europe and worldwide. All payments are processed securely through Mollie, a licensed payment service provider."}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {paymentMethods.map((method, index) => (
                    <div key={index} className="flex items-start gap-3" data-testid={`payment-method-${index}`}>
                      <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <span className="text-white font-medium">{method.name}</span>
                        <p className="text-gray-400 text-sm">{method.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Payment Processing */}
            <section className="mb-12" data-testid="section-payment-processing">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-yellow-500" />
                </div>
                <h2 className="text-xl font-semibold text-white">
                  {t("paymentProcessing") || "Payment Processing"}
                </h2>
              </div>
              <div className="bg-white/5 rounded-xl border border-white/10 p-6 space-y-4">
                <p className="text-gray-300">
                  {t("paymentProcessingDesc1") || "All payments on HP Chiptuningfiles are processed through Mollie B.V., a licensed Payment Service Provider regulated by De Nederlandsche Bank (DNB). Mollie is PCI-DSS Level 1 certified, ensuring the highest level of security for payment card transactions."}
                </p>
                <p className="text-gray-300">
                  {t("paymentProcessingDesc2") || "When you make a payment, you will be redirected to Mollie's secure payment environment. We never store your credit card details on our servers. After successful payment, you will be redirected back to our website and your credits will be added to your account immediately."}
                </p>
                <p className="text-gray-300">
                  {t("paymentProcessingDesc3") || "For bank transfers (SEPA), please note that it may take 1-3 business days for the payment to be processed and credits to be added to your account."}
                </p>
              </div>
            </section>

            {/* Security */}
            <section className="mb-12" data-testid="section-security">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <Shield className="h-5 w-5 text-yellow-500" />
                </div>
                <h2 className="text-xl font-semibold text-white">
                  {t("securityDataProtection") || "Security & Data Protection"}
                </h2>
              </div>
              <div className="bg-white/5 rounded-xl border border-white/10 p-6 space-y-4">
                <p className="text-gray-300">
                  {t("securityDesc1") || "Your security is our top priority. All connections to our website and payment pages are encrypted using TLS (Transport Layer Security) with 256-bit encryption. This ensures that your personal and payment information is protected during transmission."}
                </p>
                <p className="text-gray-300">
                  {t("securityDesc2") || "We comply with the General Data Protection Regulation (GDPR) and only collect personal data that is necessary for processing your orders and providing our services. Your payment information is handled exclusively by our payment provider and is never stored on our servers."}
                </p>
                <div className="flex items-center gap-2 mt-4 text-yellow-500">
                  <Lock className="h-4 w-4" />
                  <span className="text-sm font-medium">{t("securePayments") || "All payments are secured with SSL/TLS encryption"}</span>
                </div>
              </div>
            </section>

            {/* Refund Policy */}
            <section className="mb-12" data-testid="section-refunds">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <RefreshCcw className="h-5 w-5 text-yellow-500" />
                </div>
                <h2 className="text-xl font-semibold text-white">
                  {t("refundPolicy") || "Refund Policy"}
                </h2>
              </div>
              <div className="bg-white/5 rounded-xl border border-white/10 p-6 space-y-4">
                <p className="text-gray-300">
                  {t("refundDesc1") || "Due to the digital nature of our products (chiptuning files), we are unable to offer refunds once a tuning file has been delivered. Tuning files are custom-created for your specific vehicle and cannot be resold or reused."}
                </p>
                <p className="text-gray-300">
                  {t("refundDesc2") || "If you have purchased credits but have not yet used them, you may request a refund within 14 days of purchase in accordance with EU consumer protection laws. Please contact our support team to initiate a refund request."}
                </p>
                <p className="text-gray-300">
                  {t("refundDesc3") || "In case of technical issues with a delivered tuning file, our support team will work with you to resolve the issue at no additional cost. We guarantee the quality of our work and will provide corrections if needed."}
                </p>
              </div>
            </section>

            {/* Currency & Pricing */}
            <section className="mb-12" data-testid="section-currency">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <Euro className="h-5 w-5 text-yellow-500" />
                </div>
                <h2 className="text-xl font-semibold text-white">
                  {t("currencyPricing") || "Currency & Pricing"}
                </h2>
              </div>
              <div className="bg-white/5 rounded-xl border border-white/10 p-6 space-y-4">
                <p className="text-gray-300">
                  {t("currencyDesc1") || "All prices on our platform are displayed in Euros (EUR). This includes the prices for credits, subscriptions, and all services offered on our website."}
                </p>
                <p className="text-gray-300">
                  {t("currencyDesc2") || "If you are paying with a card in a different currency, your bank or payment provider will convert the amount at their current exchange rate. Additional currency conversion fees may apply depending on your financial institution."}
                </p>
                <p className="text-gray-300">
                  {t("currencyDesc3") || "Prices displayed on our website are exclusive of VAT (Value Added Tax) unless otherwise stated. VAT will be calculated and displayed at checkout based on your country of residence."}
                </p>
              </div>
            </section>

            {/* Invoicing */}
            <section className="mb-12" data-testid="section-invoicing">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <FileText className="h-5 w-5 text-yellow-500" />
                </div>
                <h2 className="text-xl font-semibold text-white">
                  {t("invoicing") || "Invoicing"}
                </h2>
              </div>
              <div className="bg-white/5 rounded-xl border border-white/10 p-6 space-y-4">
                <p className="text-gray-300">
                  {t("invoicingDesc1") || "A VAT-compliant invoice is automatically generated for every payment and can be downloaded from your account dashboard. Invoices are also sent to your registered email address."}
                </p>
                <p className="text-gray-300">
                  {t("invoicingDesc2") || "For business customers within the EU, reverse charge VAT rules may apply if you provide a valid VAT number during registration. Please ensure your company details and VAT number are correctly entered in your account settings."}
                </p>
              </div>
            </section>

            {/* Contact */}
            <section data-testid="section-contact">
              <div className="bg-gradient-to-r from-yellow-500/10 to-amber-500/10 rounded-xl border border-yellow-500/20 p-6">
                <h2 className="text-lg font-semibold text-white mb-3">
                  {t("paymentQuestions") || "Questions About Payments?"}
                </h2>
                <p className="text-gray-300">
                  {t("paymentContactDesc") || "If you have any questions about our payment methods, processing, or need assistance with a payment issue, please contact our support team. We are available 24/7 via WhatsApp or email."}
                </p>
                <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-400">
                  <span>Email: info@hp-chiptuningfiles.com</span>
                  <span>WhatsApp: +32 486 69 99 37</span>
                </div>
              </div>
            </section>

            {/* Legal Notice */}
            <div className="mt-12 pt-8 border-t border-white/10">
              <p className="text-gray-500 text-sm">
                {t("paymentLegalNotice") || "HP Chiptuningfiles is operated by ECU Group BV (BE1021559062), registered in Belgium. Last updated: December 2024."}
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </LandingLayout>
  );
}

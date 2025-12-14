import { motion } from "framer-motion";
import { 
  FileText,
  Building2,
  UserCheck,
  ShoppingCart,
  CreditCard,
  Scale,
  Shield,
  Gavel,
  RefreshCcw,
  Mail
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

export default function TermsPage() {
  const { t, language } = useI18n();
  const [location] = useLocation();
  const currentPath = location || "/terms";
  
  usePageMeta({ titleKey: "termsTitle" });

  return (
    <LandingLayout>
      <PageSEO
        title="Terms and Conditions | HP Chiptuningfiles"
        description="Read the terms and conditions for using HP Chiptuningfiles services. Professional chiptuning file service terms, account registration, payment, and intellectual property rights."
        currentPath={currentPath}
        currentLang={language}
      />
      <SEOHead currentPath={currentPath} currentLang={language} />
      <WebPageSchema
        name="Terms and Conditions"
        description="Terms and conditions governing the use of HP Chiptuningfiles platform and professional chiptuning file services."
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
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-4" data-testid="text-terms-title">
              {t("termsTitle") || "Terms and Conditions"}
            </h1>
            <p className="text-gray-400 mb-12">
              {t("termsIntro") || "Please read these terms and conditions carefully before using our services. By using HP Chiptuningfiles, you agree to be bound by these terms."}
            </p>

            {/* General Provisions */}
            <section className="mb-12" data-testid="section-general">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <FileText className="h-5 w-5 text-yellow-500" />
                </div>
                <h2 className="text-xl font-semibold text-white">
                  {t("termsGeneral") || "1. General Provisions"}
                </h2>
              </div>
              <div className="bg-white/5 rounded-xl border border-white/10 p-6 space-y-4">
                <p className="text-gray-300">
                  {t("termsGeneralDesc1") || "These Terms and Conditions govern the use of the HP Chiptuningfiles platform and services operated by ECU Group BV, a company registered in Belgium under registration number BE1021559062."}
                </p>
                <p className="text-gray-300">
                  {t("termsGeneralDesc2") || "By creating an account or using our services, you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions. If you do not agree to these terms, you may not use our services."}
                </p>
                <p className="text-gray-300">
                  {t("termsGeneralDesc3") || "We reserve the right to modify these terms at any time. Continued use of our services after any changes constitutes acceptance of the modified terms."}
                </p>
              </div>
            </section>

            {/* Services Description */}
            <section className="mb-12" data-testid="section-services">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-yellow-500" />
                </div>
                <h2 className="text-xl font-semibold text-white">
                  {t("termsServices") || "2. Services Description"}
                </h2>
              </div>
              <div className="bg-white/5 rounded-xl border border-white/10 p-6 space-y-4">
                <p className="text-gray-300">
                  {t("termsServicesDesc1") || "HP Chiptuningfiles provides professional chiptuning file services, including Stage 1, Stage 2, and original ECU file modifications. Our services are designed exclusively for automotive professionals and businesses."}
                </p>
                <p className="text-gray-300">
                  {t("termsServicesDesc2") || "Our platform operates on a credit-based system. Credits can be purchased through our website and used to order tuning files. The number of credits required for each service is displayed on our pricing page."}
                </p>
                <p className="text-gray-300">
                  {t("termsServicesDesc3") || "Delivery times for tuning files vary depending on the complexity of the request and our current workload. We strive to deliver files within our stated service hours, but cannot guarantee specific delivery times."}
                </p>
              </div>
            </section>

            {/* Account Registration */}
            <section className="mb-12" data-testid="section-account">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <UserCheck className="h-5 w-5 text-yellow-500" />
                </div>
                <h2 className="text-xl font-semibold text-white">
                  {t("termsAccount") || "3. Account Registration"}
                </h2>
              </div>
              <div className="bg-white/5 rounded-xl border border-white/10 p-6 space-y-4">
                <p className="text-gray-300">
                  {t("termsAccountDesc1") || "Our services are available exclusively to businesses and professional tuners. Personal or consumer accounts are not permitted. By registering, you confirm that you are acting on behalf of a registered business."}
                </p>
                <p className="text-gray-300">
                  {t("termsAccountDesc2") || "You are responsible for maintaining the confidentiality of your account credentials. You agree to notify us immediately of any unauthorized use of your account."}
                </p>
                <p className="text-gray-300">
                  {t("termsAccountDesc3") || "We reserve the right to suspend or terminate accounts that violate these terms, engage in fraudulent activity, or misuse our services."}
                </p>
              </div>
            </section>

            {/* Ordering and Delivery */}
            <section className="mb-12" data-testid="section-ordering">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <ShoppingCart className="h-5 w-5 text-yellow-500" />
                </div>
                <h2 className="text-xl font-semibold text-white">
                  {t("termsOrdering") || "4. Ordering and Delivery"}
                </h2>
              </div>
              <div className="bg-white/5 rounded-xl border border-white/10 p-6 space-y-4">
                <p className="text-gray-300">
                  {t("termsOrderingDesc1") || "To place an order, you must upload a valid original ECU file and provide accurate vehicle information. Incorrect information may result in an unusable tuning file."}
                </p>
                <p className="text-gray-300">
                  {t("termsOrderingDesc2") || "Credits are deducted from your account when you submit an order. The required credits depend on the service type and options selected."}
                </p>
                <p className="text-gray-300">
                  {t("termsOrderingDesc3") || "Modified files are delivered through your account dashboard. You will receive a notification when your file is ready for download."}
                </p>
              </div>
            </section>

            {/* Payment Terms */}
            <section className="mb-12" data-testid="section-payment">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <CreditCard className="h-5 w-5 text-yellow-500" />
                </div>
                <h2 className="text-xl font-semibold text-white">
                  {t("termsPayment") || "5. Payment Terms"}
                </h2>
              </div>
              <div className="bg-white/5 rounded-xl border border-white/10 p-6 space-y-4">
                <p className="text-gray-300">
                  {t("termsPaymentDesc1") || "All prices are displayed in Euros (EUR) and are exclusive of VAT unless otherwise stated. VAT will be calculated at checkout based on your location."}
                </p>
                <p className="text-gray-300">
                  {t("termsPaymentDesc2") || "Payments are processed securely through Mollie B.V. We accept various payment methods including credit cards, iDEAL, Bancontact, PayPal, and bank transfers."}
                </p>
                <p className="text-gray-300">
                  {t("termsPaymentDesc3") || "For detailed information about refunds, please refer to our Refund Policy on the Payment Methods page."}
                </p>
              </div>
            </section>

            {/* Intellectual Property */}
            <section className="mb-12" data-testid="section-ip">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <Scale className="h-5 w-5 text-yellow-500" />
                </div>
                <h2 className="text-xl font-semibold text-white">
                  {t("termsIP") || "6. Intellectual Property"}
                </h2>
              </div>
              <div className="bg-white/5 rounded-xl border border-white/10 p-6 space-y-4">
                <p className="text-gray-300">
                  {t("termsIPDesc1") || "All tuning files provided by HP Chiptuningfiles are created for the specific vehicle identified in your order. You receive a non-exclusive, non-transferable license to use the modified file on that specific vehicle only."}
                </p>
                <p className="text-gray-300">
                  {t("termsIPDesc2") || "You may not redistribute, resell, or share tuning files with third parties. Each file is licensed for single-vehicle use only."}
                </p>
                <p className="text-gray-300">
                  {t("termsIPDesc3") || "The HP Chiptuningfiles platform, including its software, design, and content, is protected by intellectual property laws. Unauthorized reproduction or use is prohibited."}
                </p>
              </div>
            </section>

            {/* Liability */}
            <section className="mb-12" data-testid="section-liability">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <Shield className="h-5 w-5 text-yellow-500" />
                </div>
                <h2 className="text-xl font-semibold text-white">
                  {t("termsLiability") || "7. Liability"}
                </h2>
              </div>
              <div className="bg-white/5 rounded-xl border border-white/10 p-6 space-y-4">
                <p className="text-gray-300">
                  {t("termsLiabilityDesc1") || "HP Chiptuningfiles provides tuning files based on the information you provide. We are not responsible for damages resulting from incorrect vehicle information or improper installation."}
                </p>
                <p className="text-gray-300">
                  {t("termsLiabilityDesc2") || "Chiptuning may affect vehicle warranty and emissions compliance. It is your responsibility to ensure that any modifications comply with local laws and regulations."}
                </p>
                <p className="text-gray-300">
                  {t("termsLiabilityDesc3") || "Our liability is limited to the value of credits used for the specific order in question. We are not liable for indirect, incidental, or consequential damages."}
                </p>
              </div>
            </section>

            {/* Dispute Resolution */}
            <section className="mb-12" data-testid="section-disputes">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <Gavel className="h-5 w-5 text-yellow-500" />
                </div>
                <h2 className="text-xl font-semibold text-white">
                  {t("termsDisputes") || "8. Dispute Resolution"}
                </h2>
              </div>
              <div className="bg-white/5 rounded-xl border border-white/10 p-6 space-y-4">
                <p className="text-gray-300">
                  {t("termsDisputesDesc1") || "These Terms and Conditions are governed by Belgian law. Any disputes arising from or relating to these terms shall be subject to the exclusive jurisdiction of the courts of Belgium."}
                </p>
                <p className="text-gray-300">
                  {t("termsDisputesDesc2") || "Before initiating legal proceedings, we encourage you to contact our support team to resolve any issues. Many disputes can be resolved through direct communication."}
                </p>
              </div>
            </section>

            {/* Changes to Terms */}
            <section className="mb-12" data-testid="section-changes">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <RefreshCcw className="h-5 w-5 text-yellow-500" />
                </div>
                <h2 className="text-xl font-semibold text-white">
                  {t("termsChanges") || "9. Changes to Terms"}
                </h2>
              </div>
              <div className="bg-white/5 rounded-xl border border-white/10 p-6 space-y-4">
                <p className="text-gray-300">
                  {t("termsChangesDesc1") || "We may update these Terms and Conditions from time to time. We will notify registered users of significant changes via email or through our platform."}
                </p>
                <p className="text-gray-300">
                  {t("termsChangesDesc2") || "Your continued use of our services after changes take effect constitutes acceptance of the modified terms. If you do not agree to the changes, you should stop using our services."}
                </p>
              </div>
            </section>

            {/* Contact */}
            <section data-testid="section-contact">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <Mail className="h-5 w-5 text-yellow-500" />
                </div>
                <h2 className="text-xl font-semibold text-white">
                  {t("termsContact") || "10. Contact Information"}
                </h2>
              </div>
              <div className="bg-gradient-to-r from-yellow-500/10 to-amber-500/10 rounded-xl border border-yellow-500/20 p-6">
                <p className="text-gray-300 mb-4">
                  {t("termsContactDesc") || "If you have any questions about these Terms and Conditions, please contact us:"}
                </p>
                <div className="space-y-2 text-gray-300">
                  <p><strong className="text-white">ECU Group BV</strong></p>
                  <p>{t("termsRegistration") || "Registration"}: BE1021559062</p>
                  <p>Email: info@hp-chiptuningfiles.com</p>
                  <p>WhatsApp: +32 486 69 99 37</p>
                </div>
              </div>
            </section>

            {/* Legal Notice */}
            <div className="mt-12 pt-8 border-t border-white/10">
              <p className="text-gray-500 text-sm">
                {t("termsLegalNotice") || "HP Chiptuningfiles is operated by ECU Group BV (BE1021559062), registered in Belgium. Last updated: December 2024."}
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </LandingLayout>
  );
}

import { motion } from "framer-motion";
import { 
  Shield,
  Building2,
  Database,
  Target,
  Scale,
  Users,
  Clock,
  UserCheck,
  Cookie,
  Lock,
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

export default function PrivacyPage() {
  const { t, language } = useI18n();
  const [location] = useLocation();
  const currentPath = location || "/privacy";
  
  usePageMeta({ titleKey: "privacyTitle" });

  return (
    <LandingLayout>
      <PageSEO
        title="Privacy Policy | HP Chiptuningfiles"
        description="Learn how HP Chiptuningfiles collects, uses, and protects your personal data. GDPR compliant privacy policy for our chiptuning file services."
        currentPath={currentPath}
        currentLang={language}
      />
      <SEOHead currentPath={currentPath} currentLang={language} />
      <WebPageSchema
        name="Privacy Policy"
        description="Privacy policy explaining how HP Chiptuningfiles handles personal data in compliance with GDPR regulations."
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
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-4" data-testid="text-privacy-title">
              {t("privacyTitle") || "Privacy Policy"}
            </h1>
            <p className="text-gray-400 mb-12">
              {t("privacyIntro") || "This Privacy Policy explains how HP Chiptuningfiles collects, uses, and protects your personal data in accordance with the General Data Protection Regulation (GDPR)."}
            </p>

            {/* Introduction */}
            <section className="mb-12" data-testid="section-introduction">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <Shield className="h-5 w-5 text-yellow-500" />
                </div>
                <h2 className="text-xl font-semibold text-white">
                  {t("privacyIntroSection") || "1. Introduction"}
                </h2>
              </div>
              <div className="bg-white/5 rounded-xl border border-white/10 p-6 space-y-4">
                <p className="text-gray-300">
                  {t("privacyIntroDesc1") || "At HP Chiptuningfiles, we take your privacy seriously. This Privacy Policy describes how we collect, use, store, and protect your personal information when you use our platform and services."}
                </p>
                <p className="text-gray-300">
                  {t("privacyIntroDesc2") || "We are committed to complying with the General Data Protection Regulation (GDPR) and other applicable data protection laws. By using our services, you consent to the data practices described in this policy."}
                </p>
              </div>
            </section>

            {/* Data Controller */}
            <section className="mb-12" data-testid="section-controller">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-yellow-500" />
                </div>
                <h2 className="text-xl font-semibold text-white">
                  {t("privacyController") || "2. Data Controller"}
                </h2>
              </div>
              <div className="bg-white/5 rounded-xl border border-white/10 p-6 space-y-4">
                <p className="text-gray-300">
                  {t("privacyControllerDesc1") || "The data controller responsible for your personal data is:"}
                </p>
                <div className="bg-white/5 rounded-lg p-4 space-y-1 text-gray-300">
                  <p><strong className="text-white">ECU Group BV</strong></p>
                  <p>{t("privacyRegistration") || "Company Registration"}: BE1021559062</p>
                  <p>{t("privacyCountry") || "Country"}: Belgium</p>
                  <p>Email: info@hp-chiptuningfiles.com</p>
                  <p>{t("privacyPhone") || "Phone"}: +32 486 69 99 37</p>
                </div>
              </div>
            </section>

            {/* Data We Collect */}
            <section className="mb-12" data-testid="section-data-collected">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <Database className="h-5 w-5 text-yellow-500" />
                </div>
                <h2 className="text-xl font-semibold text-white">
                  {t("privacyDataCollected") || "3. Personal Data We Collect"}
                </h2>
              </div>
              <div className="bg-white/5 rounded-xl border border-white/10 p-6 space-y-4">
                <p className="text-gray-300">
                  {t("privacyDataCollectedDesc1") || "We collect the following types of personal data:"}
                </p>
                <ul className="list-disc list-inside text-gray-300 space-y-2 ml-2">
                  <li>{t("privacyDataItem1") || "Account information: company name, contact person name, email address, phone number"}</li>
                  <li>{t("privacyDataItem2") || "Billing information: company address, VAT number, payment history"}</li>
                  <li>{t("privacyDataItem3") || "Order information: vehicle details, ECU files, tuning requests, order history"}</li>
                  <li>{t("privacyDataItem4") || "Technical data: IP address, browser type, device information, login timestamps"}</li>
                  <li>{t("privacyDataItem5") || "Communication data: support tickets, messages, and correspondence"}</li>
                </ul>
              </div>
            </section>

            {/* How We Use Data */}
            <section className="mb-12" data-testid="section-data-use">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <Target className="h-5 w-5 text-yellow-500" />
                </div>
                <h2 className="text-xl font-semibold text-white">
                  {t("privacyDataUse") || "4. How We Use Your Data"}
                </h2>
              </div>
              <div className="bg-white/5 rounded-xl border border-white/10 p-6 space-y-4">
                <p className="text-gray-300">
                  {t("privacyDataUseDesc1") || "We use your personal data for the following purposes:"}
                </p>
                <ul className="list-disc list-inside text-gray-300 space-y-2 ml-2">
                  <li>{t("privacyUseItem1") || "To provide our chiptuning file services and process your orders"}</li>
                  <li>{t("privacyUseItem2") || "To manage your account and provide customer support"}</li>
                  <li>{t("privacyUseItem3") || "To process payments and send invoices"}</li>
                  <li>{t("privacyUseItem4") || "To communicate with you about your orders and our services"}</li>
                  <li>{t("privacyUseItem5") || "To improve our platform and services"}</li>
                  <li>{t("privacyUseItem6") || "To comply with legal obligations"}</li>
                </ul>
              </div>
            </section>

            {/* Legal Basis */}
            <section className="mb-12" data-testid="section-legal-basis">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <Scale className="h-5 w-5 text-yellow-500" />
                </div>
                <h2 className="text-xl font-semibold text-white">
                  {t("privacyLegalBasis") || "5. Legal Basis for Processing"}
                </h2>
              </div>
              <div className="bg-white/5 rounded-xl border border-white/10 p-6 space-y-4">
                <p className="text-gray-300">
                  {t("privacyLegalBasisDesc1") || "We process your personal data based on the following legal grounds:"}
                </p>
                <ul className="list-disc list-inside text-gray-300 space-y-2 ml-2">
                  <li><strong className="text-white">{t("privacyBasisContract") || "Contract"}</strong>: {t("privacyBasisContractDesc") || "Processing necessary to fulfill our service agreement with you"}</li>
                  <li><strong className="text-white">{t("privacyBasisLegal") || "Legal obligation"}</strong>: {t("privacyBasisLegalDesc") || "Processing required by law, such as tax and accounting requirements"}</li>
                  <li><strong className="text-white">{t("privacyBasisInterest") || "Legitimate interest"}</strong>: {t("privacyBasisInterestDesc") || "Processing for our legitimate business interests, such as fraud prevention and platform improvement"}</li>
                  <li><strong className="text-white">{t("privacyBasisConsent") || "Consent"}</strong>: {t("privacyBasisConsentDesc") || "Where you have given specific consent for certain processing activities"}</li>
                </ul>
              </div>
            </section>

            {/* Data Sharing */}
            <section className="mb-12" data-testid="section-data-sharing">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <Users className="h-5 w-5 text-yellow-500" />
                </div>
                <h2 className="text-xl font-semibold text-white">
                  {t("privacyDataSharing") || "6. Data Sharing"}
                </h2>
              </div>
              <div className="bg-white/5 rounded-xl border border-white/10 p-6 space-y-4">
                <p className="text-gray-300">
                  {t("privacyDataSharingDesc1") || "We may share your personal data with the following third parties:"}
                </p>
                <ul className="list-disc list-inside text-gray-300 space-y-2 ml-2">
                  <li>{t("privacySharingItem1") || "Payment service providers (Mollie B.V.) to process your payments"}</li>
                  <li>{t("privacySharingItem2") || "Cloud service providers for hosting and data storage"}</li>
                  <li>{t("privacySharingItem3") || "Email service providers for communication"}</li>
                </ul>
                <p className="text-gray-300 mt-4">
                  {t("privacyDataSharingDesc2") || "We do not sell your personal data to third parties. All our service providers are bound by data processing agreements and are required to protect your data in accordance with GDPR."}
                </p>
              </div>
            </section>

            {/* Data Retention */}
            <section className="mb-12" data-testid="section-retention">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-yellow-500" />
                </div>
                <h2 className="text-xl font-semibold text-white">
                  {t("privacyRetention") || "7. Data Retention"}
                </h2>
              </div>
              <div className="bg-white/5 rounded-xl border border-white/10 p-6 space-y-4">
                <p className="text-gray-300">
                  {t("privacyRetentionDesc1") || "We retain your personal data only for as long as necessary to fulfill the purposes for which it was collected, including legal, accounting, or reporting requirements."}
                </p>
                <p className="text-gray-300">
                  {t("privacyRetentionDesc2") || "Account data is retained for the duration of your account plus 7 years after account closure for legal and tax purposes. Order and transaction data is retained for 7 years as required by Belgian law."}
                </p>
              </div>
            </section>

            {/* Your Rights */}
            <section className="mb-12" data-testid="section-rights">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <UserCheck className="h-5 w-5 text-yellow-500" />
                </div>
                <h2 className="text-xl font-semibold text-white">
                  {t("privacyRights") || "8. Your Rights"}
                </h2>
              </div>
              <div className="bg-white/5 rounded-xl border border-white/10 p-6 space-y-4">
                <p className="text-gray-300">
                  {t("privacyRightsDesc1") || "Under GDPR, you have the following rights regarding your personal data:"}
                </p>
                <ul className="list-disc list-inside text-gray-300 space-y-2 ml-2">
                  <li><strong className="text-white">{t("privacyRightAccess") || "Right of access"}</strong>: {t("privacyRightAccessDesc") || "Request a copy of your personal data"}</li>
                  <li><strong className="text-white">{t("privacyRightRectification") || "Right to rectification"}</strong>: {t("privacyRightRectificationDesc") || "Request correction of inaccurate data"}</li>
                  <li><strong className="text-white">{t("privacyRightErasure") || "Right to erasure"}</strong>: {t("privacyRightErasureDesc") || "Request deletion of your data in certain circumstances"}</li>
                  <li><strong className="text-white">{t("privacyRightRestriction") || "Right to restriction"}</strong>: {t("privacyRightRestrictionDesc") || "Request limited processing of your data"}</li>
                  <li><strong className="text-white">{t("privacyRightPortability") || "Right to data portability"}</strong>: {t("privacyRightPortabilityDesc") || "Receive your data in a portable format"}</li>
                  <li><strong className="text-white">{t("privacyRightObject") || "Right to object"}</strong>: {t("privacyRightObjectDesc") || "Object to certain types of processing"}</li>
                </ul>
                <p className="text-gray-300 mt-4">
                  {t("privacyRightsDesc2") || "To exercise any of these rights, please contact us using the information provided below."}
                </p>
              </div>
            </section>

            {/* Cookies */}
            <section className="mb-12" data-testid="section-cookies">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <Cookie className="h-5 w-5 text-yellow-500" />
                </div>
                <h2 className="text-xl font-semibold text-white">
                  {t("privacyCookies") || "9. Cookies"}
                </h2>
              </div>
              <div className="bg-white/5 rounded-xl border border-white/10 p-6 space-y-4">
                <p className="text-gray-300">
                  {t("privacyCookiesDesc1") || "Our website uses cookies to provide essential functionality and improve your experience. Cookies are small text files stored on your device."}
                </p>
                <p className="text-gray-300">
                  {t("privacyCookiesDesc2") || "We use essential cookies for authentication and session management. These are necessary for the website to function properly. We may also use analytics cookies to understand how visitors use our site."}
                </p>
                <p className="text-gray-300">
                  {t("privacyCookiesDesc3") || "You can control cookies through your browser settings. However, disabling essential cookies may affect the functionality of our website."}
                </p>
              </div>
            </section>

            {/* Security */}
            <section className="mb-12" data-testid="section-security">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <Lock className="h-5 w-5 text-yellow-500" />
                </div>
                <h2 className="text-xl font-semibold text-white">
                  {t("privacySecurity") || "10. Security Measures"}
                </h2>
              </div>
              <div className="bg-white/5 rounded-xl border border-white/10 p-6 space-y-4">
                <p className="text-gray-300">
                  {t("privacySecurityDesc1") || "We implement appropriate technical and organizational measures to protect your personal data against unauthorized access, alteration, disclosure, or destruction."}
                </p>
                <p className="text-gray-300">
                  {t("privacySecurityDesc2") || "These measures include SSL/TLS encryption for data transmission, secure password hashing, regular security audits, and access controls for our systems and data."}
                </p>
              </div>
            </section>

            {/* Changes to Policy */}
            <section className="mb-12" data-testid="section-changes">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <RefreshCcw className="h-5 w-5 text-yellow-500" />
                </div>
                <h2 className="text-xl font-semibold text-white">
                  {t("privacyChanges") || "11. Changes to This Policy"}
                </h2>
              </div>
              <div className="bg-white/5 rounded-xl border border-white/10 p-6 space-y-4">
                <p className="text-gray-300">
                  {t("privacyChangesDesc1") || "We may update this Privacy Policy from time to time to reflect changes in our practices or legal requirements. We will notify you of significant changes via email or through our platform."}
                </p>
                <p className="text-gray-300">
                  {t("privacyChangesDesc2") || "We encourage you to review this Privacy Policy periodically to stay informed about how we protect your data."}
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
                  {t("privacyContact") || "12. Contact for Privacy Matters"}
                </h2>
              </div>
              <div className="bg-gradient-to-r from-yellow-500/10 to-amber-500/10 rounded-xl border border-yellow-500/20 p-6">
                <p className="text-gray-300 mb-4">
                  {t("privacyContactDesc") || "If you have any questions about this Privacy Policy or wish to exercise your data protection rights, please contact us:"}
                </p>
                <div className="space-y-2 text-gray-300">
                  <p><strong className="text-white">ECU Group BV</strong></p>
                  <p>Email: info@hp-chiptuningfiles.com</p>
                  <p>WhatsApp: +32 486 69 99 37</p>
                </div>
                <p className="text-gray-300 mt-4">
                  {t("privacyComplaint") || "You also have the right to lodge a complaint with your local data protection authority if you believe your data protection rights have been violated."}
                </p>
              </div>
            </section>

            {/* Legal Notice */}
            <div className="mt-12 pt-8 border-t border-white/10">
              <p className="text-gray-500 text-sm">
                {t("privacyLegalNotice") || "HP Chiptuningfiles is operated by ECU Group BV (BE1021559062), registered in Belgium. Last updated: December 2024."}
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </LandingLayout>
  );
}

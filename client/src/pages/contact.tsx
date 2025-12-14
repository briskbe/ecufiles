import { useState, useMemo, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { useGoogleReCaptcha } from "react-google-recaptcha-v3";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  Send, 
  CheckCircle2, 
  MessageSquare,
  Headphones,
  Globe
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { usePageMeta } from "@/hooks/usePageMeta";
import LandingLayout from "@/components/layout/LandingLayout";
import { useToast } from "@/hooks/use-toast";

type ContactFormData = {
  name: string;
  email: string;
  company?: string;
  phone?: string;
  subject: string;
  message: string;
  honeypot: string;
};

export default function ContactPage() {
  const { t } = useI18n();
  const { toast } = useToast();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { executeRecaptcha } = useGoogleReCaptcha();

  usePageMeta({ titleKey: "pageTitleContact" });

  const contactFormSchema = useMemo(() => z.object({
    name: z.string().min(2, t("contactValidationNameMin") || "Name must be at least 2 characters"),
    email: z.string().email(t("contactValidationEmailInvalid") || "Please enter a valid email address"),
    company: z.string().optional(),
    phone: z.string().optional(),
    subject: z.string().min(3, t("contactValidationSubjectMin") || "Subject must be at least 3 characters"),
    message: z.string().min(10, t("contactValidationMessageMin") || "Message must be at least 10 characters"),
    honeypot: z.string().max(0, "Bot detected"),
  }), [t]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      honeypot: "",
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (data: ContactFormData) => {
      if (!executeRecaptcha) {
        throw new Error(t("contactRecaptchaNotReady") || "reCAPTCHA is loading. Please wait a moment and try again.");
      }
      
      const recaptchaToken = await executeRecaptcha("contact_form");
      
      const res = await fetch("/api/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, recaptchaToken }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to send message");
      }
      return res.json();
    },
    onSuccess: () => {
      setIsSubmitted(true);
      reset();
      toast({
        title: t("contactSuccess") || "Message Sent!",
        description: t("contactSuccessDesc") || "We'll get back to you as soon as possible.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: t("contactError") || "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ContactFormData) => {
    if (data.honeypot) {
      return;
    }
    submitMutation.mutate(data);
  };

  return (
    <LandingLayout>
      {/* Hero Section */}
      <section className="py-16 md:py-24 bg-gradient-to-b from-black via-gray-900 to-black relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-transparent to-transparent opacity-50"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-12">
            <Badge variant="outline" className="mb-4 border-primary/50 text-primary bg-primary/10">
              <MessageSquare className="h-3 w-3 mr-1" />
              {t("contactBadge") || "Get In Touch"}
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-white via-primary to-white bg-clip-text text-transparent leading-tight" data-testid="page-title">
              {t("contactTitle") || "Contact Us"}
            </h1>
            <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto">
              {t("contactSubtitle") || "Have questions? We're here to help. Reach out to our team and we'll get back to you as soon as possible."}
            </p>
          </div>

          {/* Contact Info Cards */}
          <div className="grid md:grid-cols-4 gap-4 max-w-5xl mx-auto mb-12">
            <div className="text-center p-6 bg-white/5 rounded-2xl border border-white/10 hover:border-primary/50 transition-all">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-amber-500/20 flex items-center justify-center mx-auto mb-3 border border-primary/30">
                <Mail className="h-6 w-6 text-primary" />
              </div>
              <p className="font-semibold text-white mb-1">{t("contactEmail") || "Email"}</p>
              <a href="mailto:info@hp-chiptuningfiles.com" className="text-sm text-primary hover:underline" data-testid="link-contact-email">
                info@hp-chiptuningfiles.com
              </a>
            </div>
            <div className="text-center p-6 bg-white/5 rounded-2xl border border-white/10 hover:border-green-500/50 transition-all">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center mx-auto mb-3 border border-green-500/30">
                <Phone className="h-6 w-6 text-green-500" />
              </div>
              <p className="font-semibold text-white mb-1">{t("contactWhatsApp") || "WhatsApp"}</p>
              <a href="https://wa.me/31622112555" className="text-sm text-green-400 hover:underline" data-testid="link-contact-whatsapp">
                +31 6 221 12 555
              </a>
            </div>
            <div className="text-center p-6 bg-white/5 rounded-2xl border border-white/10 hover:border-blue-500/50 transition-all">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center mx-auto mb-3 border border-blue-500/30">
                <Clock className="h-6 w-6 text-blue-500" />
              </div>
              <p className="font-semibold text-white mb-1">{t("contactHours") || "Support Hours"}</p>
              <p className="text-sm text-gray-400">24/7</p>
            </div>
            <div className="text-center p-6 bg-white/5 rounded-2xl border border-white/10 hover:border-purple-500/50 transition-all">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center mx-auto mb-3 border border-purple-500/30">
                <Globe className="h-6 w-6 text-purple-500" />
              </div>
              <p className="font-semibold text-white mb-1">{t("contactWorldwide") || "Worldwide"}</p>
              <p className="text-sm text-gray-400">{t("contactWorldwideDesc") || "25,000+ clients"}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Form Section */}
      <section className="py-16 bg-gradient-to-b from-gray-900 to-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            {/* Form */}
            <Card className="bg-gray-900/50 border-white/10 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-2xl text-white flex items-center gap-2">
                  <Send className="h-6 w-6 text-primary" />
                  {t("contactFormTitle") || "Send us a Message"}
                </CardTitle>
                <CardDescription className="text-gray-400">
                  {t("contactFormDesc") || "Fill out the form below and we'll respond within 24 hours."}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isSubmitted ? (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6 border border-green-500/30">
                      <CheckCircle2 className="h-10 w-10 text-green-500" />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">
                      {t("contactThankYou") || "Thank You!"}
                    </h3>
                    <p className="text-gray-400 mb-6">
                      {t("contactThankYouDesc") || "Your message has been sent successfully. We'll get back to you soon."}
                    </p>
                    <Button
                      onClick={() => setIsSubmitted(false)}
                      variant="outline"
                      className="border-primary/50 text-primary hover:bg-primary/10"
                      data-testid="button-contact-send-another"
                    >
                      {t("contactSendAnother") || "Send Another Message"}
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    {/* Honeypot field - hidden from users, visible to bots */}
                    <div className="absolute opacity-0 pointer-events-none" aria-hidden="true">
                      <Label htmlFor="honeypot">Leave this empty</Label>
                      <Input
                        id="honeypot"
                        {...register("honeypot")}
                        tabIndex={-1}
                        autoComplete="off"
                      />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name" className="text-gray-300">
                          {t("contactName") || "Full Name"} <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="name"
                          {...register("name")}
                          placeholder={t("contactNamePlaceholder") || "John Doe"}
                          className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus:border-primary"
                          data-testid="input-contact-name"
                        />
                        {errors.name && (
                          <p className="text-sm text-red-500">{errors.name.message}</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email" className="text-gray-300">
                          {t("contactEmailLabel") || "Email Address"} <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="email"
                          type="email"
                          {...register("email")}
                          placeholder={t("contactEmailPlaceholder") || "john@company.com"}
                          className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus:border-primary"
                          data-testid="input-contact-email"
                        />
                        {errors.email && (
                          <p className="text-sm text-red-500">{errors.email.message}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="company" className="text-gray-300">
                          {t("contactCompany") || "Company Name"}
                        </Label>
                        <Input
                          id="company"
                          {...register("company")}
                          placeholder={t("contactCompanyPlaceholder") || "Your Company Ltd."}
                          className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus:border-primary"
                          data-testid="input-contact-company"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone" className="text-gray-300">
                          {t("contactPhone") || "Phone Number"}
                        </Label>
                        <Input
                          id="phone"
                          type="tel"
                          {...register("phone")}
                          placeholder={t("contactPhonePlaceholder") || "+31 6 12345678"}
                          className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus:border-primary"
                          data-testid="input-contact-phone"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="subject" className="text-gray-300">
                        {t("contactSubject") || "Subject"} <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="subject"
                        {...register("subject")}
                        placeholder={t("contactSubjectPlaceholder") || "How can we help you?"}
                        className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus:border-primary"
                        data-testid="input-contact-subject"
                      />
                      {errors.subject && (
                        <p className="text-sm text-red-500">{errors.subject.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="message" className="text-gray-300">
                        {t("contactMessage") || "Message"} <span className="text-red-500">*</span>
                      </Label>
                      <Textarea
                        id="message"
                        {...register("message")}
                        placeholder={t("contactMessagePlaceholder") || "Tell us more about your inquiry..."}
                        rows={5}
                        className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus:border-primary resize-none"
                        data-testid="input-contact-message"
                      />
                      {errors.message && (
                        <p className="text-sm text-red-500">{errors.message.message}</p>
                      )}
                    </div>

                    <Button
                      type="submit"
                      disabled={submitMutation.isPending}
                      className="w-full bg-gradient-to-r from-primary to-amber-500 hover:from-primary/90 hover:to-amber-500/90 text-black font-semibold"
                      size="lg"
                      data-testid="button-contact-submit"
                    >
                      {submitMutation.isPending ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-black border-t-transparent mr-2" />
                          {t("contactSending") || "Sending..."}
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4 mr-2" />
                          {t("contactSendMessage") || "Send Message"}
                        </>
                      )}
                    </Button>
                    <p className="text-xs text-gray-500 text-center mt-3">
                      {t("contactRecaptchaProtected") || "This site is protected by reCAPTCHA and the Google"}{" "}
                      <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                        {t("contactPrivacyPolicy") || "Privacy Policy"}
                      </a>{" "}
                      {t("contactAnd") || "and"}{" "}
                      <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                        {t("contactTermsOfService") || "Terms of Service"}
                      </a>{" "}
                      {t("contactApply") || "apply."}
                    </p>
                  </form>
                )}
              </CardContent>
            </Card>

            {/* Info Section */}
            <div className="space-y-8">
              <div>
                <h2 className="text-3xl font-bold text-white mb-4">
                  {t("contactWhyTitle") || "Why Choose HP Chiptuningfiles?"}
                </h2>
                <p className="text-gray-400 leading-relaxed">
                  {t("contactWhyDesc") || "With over 25 years of experience in the chiptuning industry, we've helped more than 25,000 professional tuners worldwide. Our team of certified WinOLS engineers is ready to assist you with any questions."}
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-4 p-4 bg-white/5 rounded-xl border border-white/10">
                  <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                    <Headphones className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white mb-1">
                      {t("contactSupport247") || "24/7 WhatsApp Support"}
                    </h3>
                    <p className="text-sm text-gray-400">
                      {t("contactSupport247Desc") || "Get instant help anytime, anywhere. Our support team is always available."}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-white/5 rounded-xl border border-white/10">
                  <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center flex-shrink-0">
                    <Clock className="h-5 w-5 text-green-500" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white mb-1">
                      {t("contactFastResponse") || "Fast Response Time"}
                    </h3>
                    <p className="text-sm text-gray-400">
                      {t("contactFastResponseDesc") || "We aim to respond to all inquiries within 24 hours or less."}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-white/5 rounded-xl border border-white/10">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                    <Globe className="h-5 w-5 text-blue-500" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white mb-1">
                      {t("contactMultilingual") || "Multilingual Support"}
                    </h3>
                    <p className="text-sm text-gray-400">
                      {t("contactMultilingualDesc") || "We speak multiple languages to serve our global customer base."}
                    </p>
                  </div>
                </div>
              </div>

              {/* Location */}
              <div className="p-6 bg-gradient-to-br from-primary/10 to-amber-500/10 rounded-2xl border border-primary/30">
                <div className="flex items-center gap-3 mb-4">
                  <MapPin className="h-6 w-6 text-primary" />
                  <h3 className="text-xl font-semibold text-white">
                    {t("contactLocation") || "Our Location"}
                  </h3>
                </div>
                <p className="text-gray-300">
                  HP Chiptuningfiles<br />
                  The Netherlands<br />
                  Europe
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </LandingLayout>
  );
}

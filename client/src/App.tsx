import { Switch, Route, Redirect, useLocation } from "wouter";
import React, { useEffect, useState, lazy, Suspense } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { AuthProvider, RequireAuth } from "@/lib/auth";
import { I18nProvider } from "@/lib/i18n";
import { ThemeProvider } from "@/lib/theme";
import { initGA } from "@/lib/analytics";
import { useAnalytics } from "@/hooks/use-analytics";

const NotFound = lazy(() => import("@/pages/not-found"));
const LazyToaster = lazy(() => import("@/components/ui/toaster").then(m => ({ default: m.Toaster })));
const LazyTooltipProvider = lazy(() => import("@/components/ui/tooltip").then(m => {
  const Wrapper = ({ children }: { children: React.ReactNode }) => <m.TooltipProvider>{children}</m.TooltipProvider>;
  Wrapper.displayName = 'TooltipProvider';
  return { default: Wrapper };
}));

const LazyCookieConsent = lazy(() => import("@/components/CookieConsent").then(m => ({ default: m.CookieConsentProvider })));
const LazySonnerToaster = lazy(() => import("sonner").then(m => {
  const SonnerWrapper = () => <m.Toaster position="top-center" richColors />;
  SonnerWrapper.displayName = 'SonnerToaster';
  return { default: SonnerWrapper };
}));

const LandingPage = lazy(() => import("@/pages/landing"));
const AuthPage = lazy(() => import("@/pages/auth"));
const ForgotPassword = lazy(() => import("@/pages/forgot-password"));
const ResetPassword = lazy(() => import("@/pages/reset-password"));
const Dashboard = lazy(() => import("@/pages/dashboard"));
const NewFile = lazy(() => import("@/pages/new-file"));
const FileHistory = lazy(() => import("@/pages/files"));
const BuyCredits = lazy(() => import("@/pages/credits"));
const ValentineCheckout = lazy(() => import("@/pages/valentine-checkout"));
const PreSummerCheckout = lazy(() => import("@/pages/pre-summer-checkout"));
const AdminDashboard = lazy(() => import("@/pages/admin-dashboard"));
const AdminOpeningHours = lazy(() => import("@/pages/admin-opening-hours"));
const AdminUpdates = lazy(() => import("@/pages/admin-updates"));
const AdminMemos = lazy(() => import("@/pages/admin-memos"));
const AdminCreditPrices = lazy(() => import("@/pages/admin-credit-prices"));
const AdminTuningGroups = lazy(() => import("@/pages/admin-tuning-groups"));
const AdminTuningOptions = lazy(() => import("@/pages/admin-tuning-options"));
const AdminCompanies = lazy(() => import("@/pages/admin-companies"));
const AdminFileServices = lazy(() => import("@/pages/admin-file-services"));
const AdminCompanyDetail = lazy(() => import("@/pages/admin-company-detail"));
const AdminOrderDetail = lazy(() => import("@/pages/admin-order-detail"));
const AdminOrders = lazy(() => import("@/pages/admin-orders"));
const AdminTickets = lazy(() => import("@/pages/admin-tickets"));
const AdminTicketDetail = lazy(() => import("@/pages/admin-ticket-detail"));
const AdminEmailTemplates = lazy(() => import("@/pages/admin-email-templates"));
const AdminSentMails = lazy(() => import("@/pages/admin-sent-mails"));
const AdminInvoices = lazy(() => import("@/pages/admin-invoices"));
const AdminProfile = lazy(() => import("@/pages/admin-profile"));
const AdminBilling = lazy(() => import("@/pages/admin-billing"));
const AdminSubscriptions = lazy(() => import("@/pages/admin-subscriptions"));
const AdminIframes = lazy(() => import("@/pages/admin-iframes"));
const AdminEvcCreditPackages = lazy(() => import("@/pages/admin-evc-credit-packages"));
const PlaceholderPage = lazy(() => import("@/pages/placeholder"));
const IframeLanding = lazy(() => import("@/pages/iframe-landing"));
const Orders = lazy(() => import("@/pages/orders"));
const OrderDetail = lazy(() => import("@/pages/order-detail"));
const Tickets = lazy(() => import("@/pages/tickets"));
const CreateTicket = lazy(() => import("@/pages/create-ticket"));
const TicketDetail = lazy(() => import("@/pages/ticket-detail"));
const PaymentStatus = lazy(() => import("@/pages/payment-status"));
const Subscriptions = lazy(() => import("@/pages/subscriptions"));
const SubscriptionsLanding = lazy(() => import("@/pages/subscriptions-landing"));
const SubscriptionSuccess = lazy(() => import("@/pages/subscription-success"));
const Profile = lazy(() => import("@/pages/profile"));
const Billing = lazy(() => import("@/pages/billing"));
const DTCDatabase = lazy(() => import("@/pages/dtc-database"));
const VehicleDetails = lazy(() => import("@/pages/vehicle-details"));
const TuningSpecsBrand = lazy(() => import("@/pages/tuning-specs-brand"));
const TuningSpecsModel = lazy(() => import("@/pages/tuning-specs-model"));
const TuningSpecsGeneration = lazy(() => import("@/pages/tuning-specs-generation"));
const TuningSpecsOverview = lazy(() => import("@/pages/tuning-specs-overview"));
const AdminAccounts = lazy(() => import("@/pages/admin-accounts"));
const AdminOnlineActivity = lazy(() => import("@/pages/admin-online-activity"));
const AdminAnalytics = lazy(() => import("@/pages/admin-analytics"));
const AdminNewsArticles = lazy(() => import("@/pages/admin-news-articles"));
const AdminArticleEditor = lazy(() => import("@/pages/admin-article-editor"));
const AdminSeo = lazy(() => import("@/pages/admin-seo"));
const AdminMailerLite = lazy(() => import("@/pages/admin-mailerlite"));
const PricingPage = lazy(() => import("@/pages/pricing"));
const ContactPage = lazy(() => import("@/pages/contact"));
const NewsPage = lazy(() => import("@/pages/news"));
const NewsArticlePage = lazy(() => import("@/pages/news-article"));
const DemoEVTuning = lazy(() => import("@/pages/demo-ev-tuning"));
const AboutPage = lazy(() => import("@/pages/about"));
const ResellerPage = lazy(() => import("@/pages/reseller"));
const TunerWebsitesPage = lazy(() => import("@/pages/tuner-websites"));
const FileservicePlatformPage = lazy(() => import("@/pages/fileservice-platform"));
const PaymentMethodsPage = lazy(() => import("@/pages/payment-methods"));
const TermsPage = lazy(() => import("@/pages/terms"));
const PrivacyPage = lazy(() => import("@/pages/privacy"));
const ChangelogPage = lazy(() => import("@/pages/changelog"));
const AdminChangelog = lazy(() => import("@/pages/admin-changelog"));
const PromoPage = lazy(() => import("@/pages/promo"));

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>
  );
}

function ScrollToTop() {
  const [location] = useLocation();
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);
  
  return null;
}

function Router() {
  useAnalytics();
  
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<PageLoader />}>
      <Switch>
      <Route path="/promo" component={PromoPage} />
      <Route path="/" component={LandingPage} />
      <Route path="/chiptuning-files" component={TuningSpecsOverview} />
      <Route path="/de/chiptuning-dateien" component={TuningSpecsOverview} />
      <Route path="/nl/chiptuning-bestanden" component={TuningSpecsOverview} />
      <Route path="/fr/fichiers-de-reglage" component={TuningSpecsOverview} />
      <Route path="/tr/cip-tuning-dosyalari" component={TuningSpecsOverview} />
      <Route path="/bs/chiptuning-datoteke" component={TuningSpecsOverview} />
      <Route path="/sr/chiptuning-datoteke" component={TuningSpecsOverview} />
      <Route path="/chiptuning-files/:make/:model/:generation/:engine" component={VehicleDetails} />
      <Route path="/de/chiptuning-dateien/:make/:model/:generation/:engine" component={VehicleDetails} />
      <Route path="/nl/chiptuning-bestanden/:make/:model/:generation/:engine" component={VehicleDetails} />
      <Route path="/fr/fichiers-de-reglage/:make/:model/:generation/:engine" component={VehicleDetails} />
      <Route path="/tr/cip-tuning-dosyalari/:make/:model/:generation/:engine" component={VehicleDetails} />
      <Route path="/bs/chiptuning-datoteke/:make/:model/:generation/:engine" component={VehicleDetails} />
      <Route path="/sr/chiptuning-datoteke/:make/:model/:generation/:engine" component={VehicleDetails} />
      <Route path="/chiptuning-files/:make" component={TuningSpecsBrand} />
      <Route path="/de/chiptuning-dateien/:make" component={TuningSpecsBrand} />
      <Route path="/nl/chiptuning-bestanden/:make" component={TuningSpecsBrand} />
      <Route path="/fr/fichiers-de-reglage/:make" component={TuningSpecsBrand} />
      <Route path="/tr/cip-tuning-dosyalari/:make" component={TuningSpecsBrand} />
      <Route path="/bs/chiptuning-datoteke/:make" component={TuningSpecsBrand} />
      <Route path="/sr/chiptuning-datoteke/:make" component={TuningSpecsBrand} />
      <Route path="/chiptuning-files/:make/:model" component={TuningSpecsModel} />
      <Route path="/de/chiptuning-dateien/:make/:model" component={TuningSpecsModel} />
      <Route path="/nl/chiptuning-bestanden/:make/:model" component={TuningSpecsModel} />
      <Route path="/fr/fichiers-de-reglage/:make/:model" component={TuningSpecsModel} />
      <Route path="/tr/cip-tuning-dosyalari/:make/:model" component={TuningSpecsModel} />
      <Route path="/bs/chiptuning-datoteke/:make/:model" component={TuningSpecsModel} />
      <Route path="/sr/chiptuning-datoteke/:make/:model" component={TuningSpecsModel} />
      <Route path="/chiptuning-files/:make/:model/:generation" component={TuningSpecsGeneration} />
      <Route path="/de/chiptuning-dateien/:make/:model/:generation" component={TuningSpecsGeneration} />
      <Route path="/nl/chiptuning-bestanden/:make/:model/:generation" component={TuningSpecsGeneration} />
      <Route path="/fr/fichiers-de-reglage/:make/:model/:generation" component={TuningSpecsGeneration} />
      <Route path="/tr/cip-tuning-dosyalari/:make/:model/:generation" component={TuningSpecsGeneration} />
      <Route path="/bs/chiptuning-datoteke/:make/:model/:generation" component={TuningSpecsGeneration} />
      <Route path="/sr/chiptuning-datoteke/:make/:model/:generation" component={TuningSpecsGeneration} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/forgot-password" component={ForgotPassword} />
      <Route path="/reset-password" component={ResetPassword} />
      
      <Route path="/dashboard">
        <RequireAuth>
          <Dashboard />
        </RequireAuth>
      </Route>
      
      <Route path="/files/new">
        <RequireAuth>
          <NewFile />
        </RequireAuth>
      </Route>
      
      <Route path="/files">
        <RequireAuth>
          <FileHistory />
        </RequireAuth>
      </Route>
      
      <Route path="/files/:id">
        <RequireAuth>
          <OrderDetail />
        </RequireAuth>
      </Route>
      
      <Route path="/credits">
        <RequireAuth>
          <BuyCredits />
        </RequireAuth>
      </Route>
      <Route path="/promo/pre-summer">
        <RequireAuth>
          <PreSummerCheckout />
        </RequireAuth>
      </Route>
      <Route path="/valentine-deal">
        <RequireAuth>
          <ValentineCheckout />
        </RequireAuth>
      </Route>
      
      <Route path="/pricing" component={PricingPage} />
      <Route path="/news" component={NewsPage} />
      <Route path="/news/:id" component={NewsArticlePage} />
      <Route path="/demo/ev-tuning" component={DemoEVTuning} />
      
      <Route path="/subscriptions" component={SubscriptionsLanding} />
      <Route path="/contact" component={ContactPage} />
      <Route path="/about" component={AboutPage} />
      <Route path="/payment-methods" component={PaymentMethodsPage} />
      <Route path="/reseller" component={ResellerPage} />
      <Route path="/tuner-websites" component={TunerWebsitesPage} />
      <Route path="/fileservice-platform" component={FileservicePlatformPage} />
      <Route path="/terms" component={TermsPage} />
      <Route path="/privacy" component={PrivacyPage} />
      <Route path="/changelog" component={ChangelogPage} />
      
      <Route path="/dashboard/subscriptions">
        <RequireAuth>
          <Subscriptions />
        </RequireAuth>
      </Route>
      
      <Route path="/subscription-success">
        <RequireAuth>
          <SubscriptionSuccess />
        </RequireAuth>
      </Route>
      
      <Route path="/admin">
        <RequireAuth adminOnly>
          <AdminDashboard />
        </RequireAuth>
      </Route>
      
      <Route path="/admin/companies/:id">
        <RequireAuth adminOnly>
          <AdminCompanyDetail />
        </RequireAuth>
      </Route>
      
      <Route path="/admin/companies">
        <RequireAuth adminOnly>
          <AdminCompanies />
        </RequireAuth>
      </Route>
      
      <Route path="/admin/orders">
        <RequireAuth adminOnly>
          <AdminOrders />
        </RequireAuth>
      </Route>

      <Route path="/admin/opening-hours">
        <RequireAuth adminOnly>
          <AdminOpeningHours />
        </RequireAuth>
      </Route>

      <Route path="/admin/file-services">
        <RequireAuth adminOnly>
          <AdminFileServices />
        </RequireAuth>
      </Route>

      <Route path="/admin/file-services/:id">
        <RequireAuth adminOnly>
          <AdminOrderDetail />
        </RequireAuth>
      </Route>

      <Route path="/admin/updates">
        <RequireAuth adminOnly>
          <AdminUpdates />
        </RequireAuth>
      </Route>

      <Route path="/admin/memos">
        <RequireAuth adminOnly>
          <AdminMemos />
        </RequireAuth>
      </Route>

      <Route path="/admin/credit-prices">
        <RequireAuth adminOnly>
          <AdminCreditPrices />
        </RequireAuth>
      </Route>

      <Route path="/admin/evc-credits">
        <RequireAuth adminOnly>
          <AdminEvcCreditPackages />
        </RequireAuth>
      </Route>

      <Route path="/admin/tuning-groups">
        <RequireAuth adminOnly>
          <AdminTuningGroups />
        </RequireAuth>
      </Route>

      <Route path="/admin/tuning-options">
        <RequireAuth adminOnly>
          <AdminTuningOptions />
        </RequireAuth>
      </Route>

      <Route path="/admin/tickets/:id">
        <RequireAuth adminOnly>
          <AdminTicketDetail />
        </RequireAuth>
      </Route>

      <Route path="/admin/tickets">
        <RequireAuth adminOnly>
          <AdminTickets />
        </RequireAuth>
      </Route>

      <Route path="/admin/email-templates">
        <RequireAuth adminOnly>
          <AdminEmailTemplates />
        </RequireAuth>
      </Route>

      <Route path="/admin/sent-mails">
        <RequireAuth adminOnly>
          <AdminSentMails />
        </RequireAuth>
      </Route>

      <Route path="/admin/invoices">
        <RequireAuth adminOnly>
          <AdminInvoices />
        </RequireAuth>
      </Route>

      <Route path="/admin/subscriptions">
        <RequireAuth adminOnly>
          <AdminSubscriptions />
        </RequireAuth>
      </Route>

      <Route path="/admin/iframes">
        <RequireAuth adminOnly>
          <AdminIframes />
        </RequireAuth>
      </Route>

      <Route path="/admin/profile">
        <RequireAuth adminOnly>
          <AdminProfile />
        </RequireAuth>
      </Route>

      <Route path="/admin/billing">
        <RequireAuth adminOnly>
          <AdminBilling />
        </RequireAuth>
      </Route>

      <Route path="/admin/seo">
        <RequireAuth adminOnly>
          <AdminSeo />
        </RequireAuth>
      </Route>

      <Route path="/admin/mailerlite">
        <RequireAuth adminOnly>
          <AdminMailerLite />
        </RequireAuth>
      </Route>

      <Route path="/admin/changelog">
        <RequireAuth adminOnly>
          <AdminChangelog />
        </RequireAuth>
      </Route>

      <Route path="/orders">
        <RequireAuth>
          <Orders />
        </RequireAuth>
      </Route>
      
      <Route path="/database">
        <RequireAuth>
          <PlaceholderPage />
        </RequireAuth>
      </Route>
      
      <Route path="/tools/iframe">
        <RequireAuth>
          <IframeLanding />
        </RequireAuth>
      </Route>
      
      <Route path="/tools/api">
        <RequireAuth>
          <PlaceholderPage />
        </RequireAuth>
      </Route>
      
      <Route path="/account">
        <RequireAuth>
          <PlaceholderPage />
        </RequireAuth>
      </Route>

      <Route path="/profile">
        <RequireAuth>
          <Profile />
        </RequireAuth>
      </Route>

      <Route path="/billing">
        <RequireAuth>
          <Billing />
        </RequireAuth>
      </Route>

      <Route path="/dtc-database">
        <RequireAuth>
          <DTCDatabase />
        </RequireAuth>
      </Route>

      <Route path="/admin/dtc-database">
        <RequireAuth adminOnly>
          <DTCDatabase />
        </RequireAuth>
      </Route>

      <Route path="/admin/admin-accounts">
        <RequireAuth adminOnly>
          <AdminAccounts />
        </RequireAuth>
      </Route>

      <Route path="/admin/online-activity">
        <RequireAuth adminOnly>
          <AdminOnlineActivity />
        </RequireAuth>
      </Route>

      <Route path="/admin/analytics">
        <RequireAuth adminOnly>
          <AdminAnalytics />
        </RequireAuth>
      </Route>

      <Route path="/admin/news-articles">
        <RequireAuth adminOnly>
          <AdminNewsArticles />
        </RequireAuth>
      </Route>

      <Route path="/admin/news-articles/new">
        <RequireAuth adminOnly>
          <AdminArticleEditor />
        </RequireAuth>
      </Route>

      <Route path="/admin/news-articles/:id/edit">
        <RequireAuth adminOnly>
          <AdminArticleEditor />
        </RequireAuth>
      </Route>

      <Route path="/tickets/new">
        <RequireAuth>
          <CreateTicket />
        </RequireAuth>
      </Route>

      <Route path="/tickets/:id">
        <RequireAuth>
          <TicketDetail />
        </RequireAuth>
      </Route>
      
      <Route path="/tickets">
        <RequireAuth>
          <Tickets />
        </RequireAuth>
      </Route>

      <Route path="/payment-status">
        <RequireAuth>
          <PaymentStatus />
        </RequireAuth>
      </Route>
      
      <Route component={NotFound} />
    </Switch>
    </Suspense>
    </>
  );
}

function DeferredProviders({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  if (!ready) return <>{children}</>;

  return (
    <Suspense fallback={<>{children}</>}>
      <LazyTooltipProvider>
        <LazyToaster />
        <LazyCookieConsent>
          {children}
          <LazySonnerToaster />
        </LazyCookieConsent>
      </LazyTooltipProvider>
    </Suspense>
  );
}

function App() {
  useEffect(() => {
    if (import.meta.env.VITE_GA_MEASUREMENT_ID) {
      initGA();
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <I18nProvider>
          <AuthProvider>
            <DeferredProviders>
              <Router />
            </DeferredProviders>
          </AuthProvider>
        </I18nProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;

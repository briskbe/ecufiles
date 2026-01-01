import { Switch, Route, Redirect, useLocation } from "wouter";
import { useEffect, useState } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, RequireAuth } from "@/lib/auth";
import { I18nProvider } from "@/lib/i18n";
import { ThemeProvider } from "@/lib/theme";
import { initGA } from "@/lib/analytics";
import { useAnalytics } from "@/hooks/use-analytics";
import NotFound from "@/pages/not-found";

import LandingPage from "@/pages/landing";
import AuthPage from "@/pages/auth";
import ForgotPassword from "@/pages/forgot-password";
import ResetPassword from "@/pages/reset-password";
import Dashboard from "@/pages/dashboard";
import NewFile from "@/pages/new-file";
import FileHistory from "@/pages/files";
import BuyCredits from "@/pages/credits";
import AdminDashboard from "@/pages/admin-dashboard";
import AdminOpeningHours from "@/pages/admin-opening-hours";
import AdminUpdates from "@/pages/admin-updates";
import AdminMemos from "@/pages/admin-memos";
import AdminCreditPrices from "@/pages/admin-credit-prices";
import AdminTuningGroups from "@/pages/admin-tuning-groups";
import AdminTuningOptions from "@/pages/admin-tuning-options";
import AdminCompanies from "@/pages/admin-companies";
import AdminFileServices from "@/pages/admin-file-services";
import AdminCompanyDetail from "@/pages/admin-company-detail";
import AdminOrderDetail from "@/pages/admin-order-detail";
import AdminOrders from "@/pages/admin-orders";
import AdminTickets from "@/pages/admin-tickets";
import AdminTicketDetail from "@/pages/admin-ticket-detail";
import AdminEmailTemplates from "@/pages/admin-email-templates";
import AdminSentMails from "@/pages/admin-sent-mails";
import AdminInvoices from "@/pages/admin-invoices";
import AdminProfile from "@/pages/admin-profile";
import AdminBilling from "@/pages/admin-billing";
import AdminSubscriptions from "@/pages/admin-subscriptions";
import AdminIframes from "@/pages/admin-iframes";
import AdminEvcCreditPackages from "@/pages/admin-evc-credit-packages";
import PlaceholderPage from "@/pages/placeholder";
import IframeLanding from "@/pages/iframe-landing";
import Orders from "@/pages/orders";
import OrderDetail from "@/pages/order-detail";
import Tickets from "@/pages/tickets";
import CreateTicket from "@/pages/create-ticket";
import TicketDetail from "@/pages/ticket-detail";
import PaymentStatus from "@/pages/payment-status";
import Subscriptions from "@/pages/subscriptions";
import SubscriptionsLanding from "@/pages/subscriptions-landing";
import SubscriptionSuccess from "@/pages/subscription-success";
import Profile from "@/pages/profile";
import Billing from "@/pages/billing";
import DTCDatabase from "@/pages/dtc-database";
import VehicleDetails from "@/pages/vehicle-details";
import TuningSpecsBrand from "@/pages/tuning-specs-brand";
import TuningSpecsModel from "@/pages/tuning-specs-model";
import TuningSpecsGeneration from "@/pages/tuning-specs-generation";
import TuningSpecsOverview from "@/pages/tuning-specs-overview";
import AdminAccounts from "@/pages/admin-accounts";
import AdminOnlineActivity from "@/pages/admin-online-activity";
import AdminAnalytics from "@/pages/admin-analytics";
import AdminNewsArticles from "@/pages/admin-news-articles";
import AdminArticleEditor from "@/pages/admin-article-editor";
import AdminSeo from "@/pages/admin-seo";
import AdminMailerLite from "@/pages/admin-mailerlite";
import PricingPage from "@/pages/pricing";
import ContactPage from "@/pages/contact";
import NewsPage from "@/pages/news";
import NewsArticlePage from "@/pages/news-article";
import DemoEVTuning from "@/pages/demo-ev-tuning";
import AboutPage from "@/pages/about";
import ResellerPage from "@/pages/reseller";
import TunerWebsitesPage from "@/pages/tuner-websites";
import FileservicePlatformPage from "@/pages/fileservice-platform";
import PaymentMethodsPage from "@/pages/payment-methods";
import TermsPage from "@/pages/terms";
import PrivacyPage from "@/pages/privacy";
import ChangelogPage from "@/pages/changelog";
import AdminChangelog from "@/pages/admin-changelog";
import { CookieConsentProvider } from "@/components/CookieConsent";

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
      <Switch>
      <Route path="/" component={LandingPage} />
      {/* Overview pages - All Brands */}
      <Route path="/chiptuning-files" component={TuningSpecsOverview} />
      <Route path="/de/chiptuning-dateien" component={TuningSpecsOverview} />
      <Route path="/nl/chiptuning-bestanden" component={TuningSpecsOverview} />
      <Route path="/fr/fichiers-de-reglage" component={TuningSpecsOverview} />
      <Route path="/tr/cip-tuning-dosyalari" component={TuningSpecsOverview} />
      <Route path="/bs/chiptuning-datoteke" component={TuningSpecsOverview} />
      <Route path="/sr/chiptuning-datoteke" component={TuningSpecsOverview} />
      {/* English (default) */}
      <Route path="/chiptuning-files/:make/:model/:generation/:engine" component={VehicleDetails} />
      {/* German */}
      <Route path="/de/chiptuning-dateien/:make/:model/:generation/:engine" component={VehicleDetails} />
      {/* Dutch */}
      <Route path="/nl/chiptuning-bestanden/:make/:model/:generation/:engine" component={VehicleDetails} />
      {/* French */}
      <Route path="/fr/fichiers-de-reglage/:make/:model/:generation/:engine" component={VehicleDetails} />
      {/* Turkish */}
      <Route path="/tr/cip-tuning-dosyalari/:make/:model/:generation/:engine" component={VehicleDetails} />
      {/* Bosnian */}
      <Route path="/bs/chiptuning-datoteke/:make/:model/:generation/:engine" component={VehicleDetails} />
      {/* Serbian */}
      <Route path="/sr/chiptuning-datoteke/:make/:model/:generation/:engine" component={VehicleDetails} />
      {/* Brand pages - English (default) */}
      <Route path="/chiptuning-files/:make" component={TuningSpecsBrand} />
      {/* Brand pages - German */}
      <Route path="/de/chiptuning-dateien/:make" component={TuningSpecsBrand} />
      {/* Brand pages - Dutch */}
      <Route path="/nl/chiptuning-bestanden/:make" component={TuningSpecsBrand} />
      {/* Brand pages - French */}
      <Route path="/fr/fichiers-de-reglage/:make" component={TuningSpecsBrand} />
      {/* Brand pages - Turkish */}
      <Route path="/tr/cip-tuning-dosyalari/:make" component={TuningSpecsBrand} />
      {/* Brand pages - Bosnian */}
      <Route path="/bs/chiptuning-datoteke/:make" component={TuningSpecsBrand} />
      {/* Brand pages - Serbian */}
      <Route path="/sr/chiptuning-datoteke/:make" component={TuningSpecsBrand} />
      {/* Model pages - English (default) */}
      <Route path="/chiptuning-files/:make/:model" component={TuningSpecsModel} />
      {/* Model pages - German */}
      <Route path="/de/chiptuning-dateien/:make/:model" component={TuningSpecsModel} />
      {/* Model pages - Dutch */}
      <Route path="/nl/chiptuning-bestanden/:make/:model" component={TuningSpecsModel} />
      {/* Model pages - French */}
      <Route path="/fr/fichiers-de-reglage/:make/:model" component={TuningSpecsModel} />
      {/* Model pages - Turkish */}
      <Route path="/tr/cip-tuning-dosyalari/:make/:model" component={TuningSpecsModel} />
      {/* Model pages - Bosnian */}
      <Route path="/bs/chiptuning-datoteke/:make/:model" component={TuningSpecsModel} />
      {/* Model pages - Serbian */}
      <Route path="/sr/chiptuning-datoteke/:make/:model" component={TuningSpecsModel} />
      {/* Generation pages - English (default) */}
      <Route path="/chiptuning-files/:make/:model/:generation" component={TuningSpecsGeneration} />
      {/* Generation pages - German */}
      <Route path="/de/chiptuning-dateien/:make/:model/:generation" component={TuningSpecsGeneration} />
      {/* Generation pages - Dutch */}
      <Route path="/nl/chiptuning-bestanden/:make/:model/:generation" component={TuningSpecsGeneration} />
      {/* Generation pages - French */}
      <Route path="/fr/fichiers-de-reglage/:make/:model/:generation" component={TuningSpecsGeneration} />
      {/* Generation pages - Turkish */}
      <Route path="/tr/cip-tuning-dosyalari/:make/:model/:generation" component={TuningSpecsGeneration} />
      {/* Generation pages - Bosnian */}
      <Route path="/bs/chiptuning-datoteke/:make/:model/:generation" component={TuningSpecsGeneration} />
      {/* Generation pages - Serbian */}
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
    </>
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
            <CookieConsentProvider>
              <TooltipProvider>
                <Toaster />
                <SonnerToaster position="top-center" richColors />
                <Router />
              </TooltipProvider>
            </CookieConsentProvider>
          </AuthProvider>
        </I18nProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;

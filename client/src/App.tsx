import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import AuthPage from "@/pages/auth";
import Dashboard from "@/pages/dashboard";
import NewFile from "@/pages/new-file";
import FileHistory from "@/pages/files";
import BuyCredits from "@/pages/credits";
import AdminDashboard from "@/pages/admin-dashboard";
import PlaceholderPage from "@/pages/placeholder";

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/files/new" component={NewFile} />
      <Route path="/files" component={FileHistory} />
      <Route path="/credits" component={BuyCredits} />
      
      {/* Admin Routes */}
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/companies" component={AdminDashboard} />
      <Route path="/admin/billing" component={AdminDashboard} />

      {/* Placeholders for remaining nav items */}
      <Route path="/orders" component={PlaceholderPage} />
      <Route path="/database" component={PlaceholderPage} />
      <Route path="/tools/iframe" component={PlaceholderPage} />
      <Route path="/tools/api" component={PlaceholderPage} />
      <Route path="/account" component={PlaceholderPage} />

      {/* Redirects */}
      <Route path="/" component={() => <Redirect to="/auth" />} />
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
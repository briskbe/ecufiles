import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { ArrowLeft, Save, Plus, Minus, CheckCircle, XCircle, Building2, CreditCard, FileCode, History, Loader2, ChevronsUpDown, Check, Trash2, AlertTriangle, Calendar, ShoppingCart, Wallet, Clock, MessageSquare, Activity, FileText, Download, UserCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useTuningGroupResolver } from "@/lib/tuning-utils";
import { formatDate } from "@/lib/date-utils";
import { useToast } from "@/hooks/use-toast";

const COUNTRIES = [
  { name: "Afghanistan", code: "AF" },
  { name: "Albania", code: "AL" },
  { name: "Algeria", code: "DZ" },
  { name: "Andorra", code: "AD" },
  { name: "Angola", code: "AO" },
  { name: "Argentina", code: "AR" },
  { name: "Armenia", code: "AM" },
  { name: "Australia", code: "AU" },
  { name: "Austria", code: "AT" },
  { name: "Azerbaijan", code: "AZ" },
  { name: "Bahamas", code: "BS" },
  { name: "Bahrain", code: "BH" },
  { name: "Bangladesh", code: "BD" },
  { name: "Barbados", code: "BB" },
  { name: "Belarus", code: "BY" },
  { name: "Belgium", code: "BE" },
  { name: "Belize", code: "BZ" },
  { name: "Benin", code: "BJ" },
  { name: "Bhutan", code: "BT" },
  { name: "Bolivia", code: "BO" },
  { name: "Bosnia and Herzegovina", code: "BA" },
  { name: "Botswana", code: "BW" },
  { name: "Brazil", code: "BR" },
  { name: "Brunei", code: "BN" },
  { name: "Bulgaria", code: "BG" },
  { name: "Burkina Faso", code: "BF" },
  { name: "Burundi", code: "BI" },
  { name: "Cambodia", code: "KH" },
  { name: "Cameroon", code: "CM" },
  { name: "Canada", code: "CA" },
  { name: "Cape Verde", code: "CV" },
  { name: "Central African Republic", code: "CF" },
  { name: "Chad", code: "TD" },
  { name: "Chile", code: "CL" },
  { name: "China", code: "CN" },
  { name: "Colombia", code: "CO" },
  { name: "Comoros", code: "KM" },
  { name: "Congo", code: "CG" },
  { name: "Costa Rica", code: "CR" },
  { name: "Croatia", code: "HR" },
  { name: "Cuba", code: "CU" },
  { name: "Cyprus", code: "CY" },
  { name: "Czech Republic", code: "CZ" },
  { name: "Denmark", code: "DK" },
  { name: "Djibouti", code: "DJ" },
  { name: "Dominican Republic", code: "DO" },
  { name: "Ecuador", code: "EC" },
  { name: "Egypt", code: "EG" },
  { name: "El Salvador", code: "SV" },
  { name: "Equatorial Guinea", code: "GQ" },
  { name: "Eritrea", code: "ER" },
  { name: "Estonia", code: "EE" },
  { name: "Eswatini", code: "SZ" },
  { name: "Ethiopia", code: "ET" },
  { name: "Fiji", code: "FJ" },
  { name: "Finland", code: "FI" },
  { name: "France", code: "FR" },
  { name: "Gabon", code: "GA" },
  { name: "Gambia", code: "GM" },
  { name: "Georgia", code: "GE" },
  { name: "Germany", code: "DE" },
  { name: "Ghana", code: "GH" },
  { name: "Greece", code: "GR" },
  { name: "Grenada", code: "GD" },
  { name: "Guatemala", code: "GT" },
  { name: "Guinea", code: "GN" },
  { name: "Guinea-Bissau", code: "GW" },
  { name: "Guyana", code: "GY" },
  { name: "Haiti", code: "HT" },
  { name: "Honduras", code: "HN" },
  { name: "Hungary", code: "HU" },
  { name: "Iceland", code: "IS" },
  { name: "India", code: "IN" },
  { name: "Indonesia", code: "ID" },
  { name: "Iran", code: "IR" },
  { name: "Iraq", code: "IQ" },
  { name: "Ireland", code: "IE" },
  { name: "Israel", code: "IL" },
  { name: "Italy", code: "IT" },
  { name: "Ivory Coast", code: "CI" },
  { name: "Jamaica", code: "JM" },
  { name: "Japan", code: "JP" },
  { name: "Jordan", code: "JO" },
  { name: "Kazakhstan", code: "KZ" },
  { name: "Kenya", code: "KE" },
  { name: "Kiribati", code: "KI" },
  { name: "Kuwait", code: "KW" },
  { name: "Kyrgyzstan", code: "KG" },
  { name: "Laos", code: "LA" },
  { name: "Latvia", code: "LV" },
  { name: "Lebanon", code: "LB" },
  { name: "Lesotho", code: "LS" },
  { name: "Liberia", code: "LR" },
  { name: "Libya", code: "LY" },
  { name: "Liechtenstein", code: "LI" },
  { name: "Lithuania", code: "LT" },
  { name: "Luxembourg", code: "LU" },
  { name: "Madagascar", code: "MG" },
  { name: "Malawi", code: "MW" },
  { name: "Malaysia", code: "MY" },
  { name: "Maldives", code: "MV" },
  { name: "Mali", code: "ML" },
  { name: "Malta", code: "MT" },
  { name: "Marshall Islands", code: "MH" },
  { name: "Mauritania", code: "MR" },
  { name: "Mauritius", code: "MU" },
  { name: "Mexico", code: "MX" },
  { name: "Micronesia", code: "FM" },
  { name: "Moldova", code: "MD" },
  { name: "Monaco", code: "MC" },
  { name: "Mongolia", code: "MN" },
  { name: "Montenegro", code: "ME" },
  { name: "Morocco", code: "MA" },
  { name: "Mozambique", code: "MZ" },
  { name: "Myanmar", code: "MM" },
  { name: "Namibia", code: "NA" },
  { name: "Nauru", code: "NR" },
  { name: "Nepal", code: "NP" },
  { name: "Netherlands", code: "NL" },
  { name: "New Zealand", code: "NZ" },
  { name: "Nicaragua", code: "NI" },
  { name: "Niger", code: "NE" },
  { name: "Nigeria", code: "NG" },
  { name: "North Korea", code: "KP" },
  { name: "North Macedonia", code: "MK" },
  { name: "Norway", code: "NO" },
  { name: "Oman", code: "OM" },
  { name: "Pakistan", code: "PK" },
  { name: "Palau", code: "PW" },
  { name: "Palestine", code: "PS" },
  { name: "Panama", code: "PA" },
  { name: "Papua New Guinea", code: "PG" },
  { name: "Paraguay", code: "PY" },
  { name: "Peru", code: "PE" },
  { name: "Philippines", code: "PH" },
  { name: "Poland", code: "PL" },
  { name: "Portugal", code: "PT" },
  { name: "Qatar", code: "QA" },
  { name: "Romania", code: "RO" },
  { name: "Russia", code: "RU" },
  { name: "Rwanda", code: "RW" },
  { name: "Saint Kitts and Nevis", code: "KN" },
  { name: "Saint Lucia", code: "LC" },
  { name: "Saint Vincent and the Grenadines", code: "VC" },
  { name: "Samoa", code: "WS" },
  { name: "San Marino", code: "SM" },
  { name: "Sao Tome and Principe", code: "ST" },
  { name: "Saudi Arabia", code: "SA" },
  { name: "Senegal", code: "SN" },
  { name: "Serbia", code: "RS" },
  { name: "Seychelles", code: "SC" },
  { name: "Sierra Leone", code: "SL" },
  { name: "Singapore", code: "SG" },
  { name: "Slovakia", code: "SK" },
  { name: "Slovenia", code: "SI" },
  { name: "Solomon Islands", code: "SB" },
  { name: "Somalia", code: "SO" },
  { name: "South Africa", code: "ZA" },
  { name: "South Korea", code: "KR" },
  { name: "South Sudan", code: "SS" },
  { name: "Spain", code: "ES" },
  { name: "Sri Lanka", code: "LK" },
  { name: "Sudan", code: "SD" },
  { name: "Suriname", code: "SR" },
  { name: "Sweden", code: "SE" },
  { name: "Switzerland", code: "CH" },
  { name: "Syria", code: "SY" },
  { name: "Taiwan", code: "TW" },
  { name: "Tajikistan", code: "TJ" },
  { name: "Tanzania", code: "TZ" },
  { name: "Thailand", code: "TH" },
  { name: "Timor-Leste", code: "TL" },
  { name: "Togo", code: "TG" },
  { name: "Tonga", code: "TO" },
  { name: "Trinidad and Tobago", code: "TT" },
  { name: "Tunisia", code: "TN" },
  { name: "Turkey", code: "TR" },
  { name: "Turkmenistan", code: "TM" },
  { name: "Tuvalu", code: "TV" },
  { name: "Uganda", code: "UG" },
  { name: "Ukraine", code: "UA" },
  { name: "United Arab Emirates", code: "AE" },
  { name: "United Kingdom", code: "GB" },
  { name: "United States", code: "US" },
  { name: "Uruguay", code: "UY" },
  { name: "Uzbekistan", code: "UZ" },
  { name: "Vanuatu", code: "VU" },
  { name: "Vatican City", code: "VA" },
  { name: "Venezuela", code: "VE" },
  { name: "Vietnam", code: "VN" },
  { name: "Yemen", code: "YE" },
  { name: "Zambia", code: "ZM" },
  { name: "Zimbabwe", code: "ZW" },
];

function getFlagUrl(code: string) {
  return `https://flagcdn.com/24x18/${code.toLowerCase()}.png`;
}

interface Company {
  id: number;
  customerType: string;
  name: string | null;
  vatNumber: string | null;
  email: string;
  firstName: string;
  lastName: string;
  country: string;
  street: string;
  houseNumber: string;
  postalCode: string;
  city: string;
  phone: string | null;
  isAdmin: boolean;
  status: string;
  creditBalance: number;
  createdAt: string;
  profilePicture: string | null;
  evcCustomerNumber: string | null;
  evcCreditsBalance: number | null;
}

interface CreditTransaction {
  id: number;
  amount: number;
  type: string;
  description: string | null;
  balanceAfter: number;
  createdAt: string;
}

const getTransactionDescription = (tx: CreditTransaction, t: (key: any) => string): string => {
  if (tx.type === 'usage' && tx.description?.startsWith('File order:')) {
    const details = tx.description.replace('File order:', '').trim();
    return `${t("fileOrder")}: ${details}`;
  }
  if (tx.type === 'purchase') {
    return tx.description || `${t("creditPurchase")}: +${tx.amount}`;
  }
  if (tx.type === 'admin_grant') {
    return tx.description || t("adminCreditAddition");
  }
  if (tx.type === 'admin_deduction') {
    return tx.description || t("adminCreditDeduction");
  }
  return tx.description || `${tx.amount > 0 ? '+' : ''}${tx.amount} ${t("credits").toLowerCase()}`;
};

interface FileOrder {
  id: number;
  vehicleMake: string;
  vehicleModel: string;
  tuningStage: string;
  options: string[];
  status: string;
  creditsUsed: number;
  createdAt: string;
}

interface SupportTicket {
  id: number;
  subject: string;
  category: string;
  status: string;
  createdAt: string;
}

interface Invoice {
  id: number;
  invoiceNumber: string;
  credits: number;
  subtotalAmount: string;
  vatPercentage: string;
  vatAmount: string;
  totalAmount: string;
  vatExempted: boolean;
  status: string;
  pdfUrl: string | null;
  description: string | null;
  createdAt: string;
}

export default function AdminCompanyDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { t } = useI18n();
  const { toast } = useToast();
  const { resolveStage } = useTuningGroupResolver();
  
  const [company, setCompany] = useState<Company | null>(null);
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [orders, setOrders] = useState<FileOrder[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [liveEvcBalance, setLiveEvcBalance] = useState<number | null>(null);
  
  const [editedCompany, setEditedCompany] = useState<Partial<Company>>({});
  
  const [creditDialogOpen, setCreditDialogOpen] = useState(false);
  const [creditAmount, setCreditAmount] = useState("");
  const [creditDescription, setCreditDescription] = useState("");
  const [creditOperation, setCreditOperation] = useState<"add" | "remove">("add");
  const [countryOpen, setCountryOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  
  // EVC Credits management state
  const [evcCreditDialogOpen, setEvcCreditDialogOpen] = useState(false);
  const [evcCreditAmount, setEvcCreditAmount] = useState("");
  const [evcCreditOperation, setEvcCreditOperation] = useState<"add" | "deduct">("add");
  const [isEvcLoading, setIsEvcLoading] = useState(false);

  usePageMeta({ titleKey: "pageTitleAdminCompanyDetail", indexable: false });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [companyRes, transactionsRes, ordersRes, ticketsRes, invoicesRes] = await Promise.all([
          fetch(`/api/admin/companies/${id}`, { credentials: "include" }),
          fetch(`/api/admin/companies/${id}/transactions`, { credentials: "include" }),
          fetch(`/api/admin/companies/${id}/orders`, { credentials: "include" }),
          fetch(`/api/admin/companies/${id}/tickets`, { credentials: "include" }),
          fetch(`/api/admin/companies/${id}/invoices`, { credentials: "include" }),
        ]);

        if (companyRes.ok) {
          const companyData = await companyRes.json();
          setCompany(companyData);
          setEditedCompany(companyData);
        }
        if (transactionsRes.ok) {
          const transactionsData = await transactionsRes.json();
          setTransactions(transactionsData);
        }
        if (ordersRes.ok) {
          const ordersData = await ordersRes.json();
          setOrders(ordersData);
        }
        if (ticketsRes.ok) {
          const ticketsData = await ticketsRes.json();
          setTickets(ticketsData);
        }
        if (invoicesRes.ok) {
          const invoicesData = await invoicesRes.json();
          setInvoices(invoicesData);
        }
        
        // Fetch live EVC balance
        try {
          const evcRes = await fetch(`/api/admin/companies/${id}/evc-balance`, { credentials: "include" });
          if (evcRes.ok) {
            const evcData = await evcRes.json();
            if (evcData.linked) {
              setLiveEvcBalance(evcData.balance);
            }
          }
        } catch (evcError) {
          console.error("Failed to fetch EVC balance:", evcError);
        }
      } catch (error) {
        console.error("Failed to fetch company data:", error);
        toast({ title: t("error"), description: "Failed to load company data", variant: "destructive" });
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchData();
    }
  }, [id]);


  const handleSaveProfile = async () => {
    if (!company) return;
    setIsSaving(true);
    
    try {
      const updateData: Record<string, string> = {};
      if (editedCompany.name !== undefined && editedCompany.name !== null) updateData.name = editedCompany.name;
      if (editedCompany.firstName) updateData.firstName = editedCompany.firstName;
      if (editedCompany.lastName) updateData.lastName = editedCompany.lastName;
      if (editedCompany.email) updateData.email = editedCompany.email;
      if (editedCompany.phone !== undefined && editedCompany.phone !== null) updateData.phone = editedCompany.phone;
      if (editedCompany.country) updateData.country = editedCompany.country;
      if (editedCompany.street) updateData.street = editedCompany.street;
      if (editedCompany.houseNumber) updateData.houseNumber = editedCompany.houseNumber;
      if (editedCompany.postalCode) updateData.postalCode = editedCompany.postalCode;
      if (editedCompany.city) updateData.city = editedCompany.city;
      if (editedCompany.vatNumber !== undefined && editedCompany.vatNumber !== null) updateData.vatNumber = editedCompany.vatNumber;

      const res = await fetch(`/api/admin/companies/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(updateData),
      });

      if (res.ok) {
        const updated = await res.json();
        setCompany(updated);
        toast({ title: t("success"), description: "Company profile updated successfully" });
      } else {
        const error = await res.json();
        toast({ title: t("error"), description: error.message || "Failed to update profile", variant: "destructive" });
      }
    } catch (error) {
      console.error("Failed to update profile:", error);
      toast({ title: t("error"), description: "Failed to update profile", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!company) return;
    
    try {
      const res = await fetch(`/api/admin/companies/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        setCompany({ ...company, status: newStatus });
        toast({ 
          title: t("success"), 
          description: `Company ${newStatus === 'active' ? 'activated' : 'suspended'} successfully` 
        });
      }
    } catch (error) {
      console.error("Failed to update status:", error);
      toast({ title: t("error"), description: "Failed to update status", variant: "destructive" });
    }
  };

  const openCreditDialog = (operation: "add" | "remove") => {
    setCreditOperation(operation);
    setCreditAmount("");
    setCreditDescription("");
    setCreditDialogOpen(true);
  };

  const handleCreditChange = async () => {
    if (!company || !creditAmount) return;
    
    const amount = parseInt(creditAmount);
    if (isNaN(amount) || amount <= 0) {
      toast({ title: t("error"), description: "Please enter a valid amount", variant: "destructive" });
      return;
    }

    try {
      const res = await fetch(`/api/admin/companies/${id}/credits`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ 
          amount: creditOperation === "add" ? amount : -amount,
          description: creditDescription || (creditOperation === "add" ? "Admin credit addition" : "Admin credit deduction")
        }),
      });
      
      if (res.ok) {
        const data = await res.json();
        setCompany({ ...company, creditBalance: data.newBalance });
        
        const transactionsRes = await fetch(`/api/admin/companies/${id}/transactions`, { credentials: "include" });
        if (transactionsRes.ok) {
          setTransactions(await transactionsRes.json());
        }
        
        toast({ 
          title: t("success"), 
          description: `${creditOperation === "add" ? "Added" : "Removed"} ${amount} credits` 
        });
        setCreditDialogOpen(false);
      } else {
        const error = await res.json();
        toast({ title: t("error"), description: error.message || "Failed to update credits", variant: "destructive" });
      }
    } catch (error) {
      console.error("Failed to update credits:", error);
      toast({ title: t("error"), description: "Failed to update credits", variant: "destructive" });
    }
  };

  const handleDeleteCompany = async () => {
    if (!company || deleteConfirmText !== "DELETE") return;
    
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/companies/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      
      if (res.ok) {
        toast({ title: t("success"), description: t("userDeleted") });
        setDeleteDialogOpen(false);
        setDeleteConfirmText("");
        navigate("/admin/companies");
      } else {
        const error = await res.json();
        toast({ title: t("error"), description: error.message || "Failed to delete user", variant: "destructive" });
      }
    } catch (error) {
      console.error("Failed to delete company:", error);
      toast({ title: t("error"), description: "Failed to delete user", variant: "destructive" });
    } finally {
      setIsDeleting(false);
    }
  };

  const openEvcCreditDialog = (operation: "add" | "deduct") => {
    setEvcCreditOperation(operation);
    setEvcCreditAmount("");
    setEvcCreditDialogOpen(true);
  };

  const handleEvcCreditChange = async () => {
    if (!company || !evcCreditAmount || !company.evcCustomerNumber) return;
    
    const amount = parseInt(evcCreditAmount);
    if (isNaN(amount) || amount <= 0) {
      toast({ title: t("error"), description: "Please enter a valid amount", variant: "destructive" });
      return;
    }

    setIsEvcLoading(true);
    try {
      const res = await fetch(`/api/admin/companies/${id}/evc-credits`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ 
          amount: evcCreditOperation === "add" ? amount : -amount,
        }),
      });
      
      if (res.ok) {
        const data = await res.json();
        setLiveEvcBalance(data.newBalance);
        
        toast({ 
          title: t("success"), 
          description: `${evcCreditOperation === "add" ? "Added" : "Deducted"} ${amount} EVC credits` 
        });
        setEvcCreditDialogOpen(false);
      } else {
        const error = await res.json();
        toast({ title: t("error"), description: error.message || "Failed to update EVC credits", variant: "destructive" });
      }
    } catch (error) {
      console.error("Failed to update EVC credits:", error);
      toast({ title: t("error"), description: "Failed to update EVC credits", variant: "destructive" });
    } finally {
      setIsEvcLoading(false);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  if (!company) {
    return (
      <DashboardLayout>
        <div className="text-center py-16">
          <p className="text-muted-foreground">Company not found</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate("/admin/companies")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Companies
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/admin/companies")} data-testid="button-back">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          {company.profilePicture ? (
            <Avatar className="h-14 w-14 border-2 border-primary/20">
              <AvatarImage src={company.profilePicture} alt={company.name || `${company.firstName} ${company.lastName}`} />
              <AvatarFallback className="text-lg font-semibold bg-primary/10 text-primary">
                {(company.name || `${company.firstName} ${company.lastName}`).split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
              </AvatarFallback>
            </Avatar>
          ) : null}
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl md:text-3xl font-bold" data-testid="page-title">
                {company.name || `${company.firstName} ${company.lastName}`}
              </h1>
              <Badge variant={company.status === 'active' ? 'default' : 'destructive'}>
                {t(company.status as any)}
              </Badge>
            </div>
            <p className="text-muted-foreground mt-1 text-sm">{company.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={async () => {
              try {
                const res = await fetch(`/api/admin/impersonate/${company.id}`, {
                  method: 'POST',
                  credentials: 'include',
                });
                if (res.ok) {
                  window.location.href = '/dashboard';
                } else {
                  const data = await res.json();
                  toast({ title: "Error", description: data.message, variant: "destructive" });
                }
              } catch (error) {
                toast({ title: "Error", description: "Failed to impersonate user", variant: "destructive" });
              }
            }}
            className="bg-blue-500/10 border-blue-500/30 text-blue-500 hover:bg-blue-500/20"
            data-testid="button-impersonate"
          >
            <UserCheck className="h-4 w-4 mr-1" />
            Impersonate
          </Button>
          {company.status === 'active' ? (
            <Button 
              variant="destructive" 
              size="sm"
              onClick={() => handleStatusChange('suspended')}
              data-testid="button-suspend"
            >
              <XCircle className="h-4 w-4 mr-1" />
              {t("suspend")}
            </Button>
          ) : (
            <Button 
              variant="default" 
              size="sm"
              onClick={() => handleStatusChange('active')}
              data-testid="button-activate"
            >
              <CheckCircle className="h-4 w-4 mr-1" />
              {t("activate")}
            </Button>
          )}
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setDeleteDialogOpen(true)}
            className="text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground"
            data-testid="button-delete-user"
          >
            <Trash2 className="h-4 w-4 mr-1" />
            {t("delete")}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="profile" className="space-y-4">
        <TabsList>
          <TabsTrigger value="profile">
            <Building2 className="h-4 w-4 mr-1" />
            {t("profile")}
          </TabsTrigger>
          <TabsTrigger value="credits">
            <CreditCard className="h-4 w-4 mr-1" />
            {t("credits")} ({company.creditBalance})
          </TabsTrigger>
          <TabsTrigger value="transactions">
            <History className="h-4 w-4 mr-1" />
            {t("transactions")} ({transactions.length})
          </TabsTrigger>
          <TabsTrigger value="orders">
            <FileCode className="h-4 w-4 mr-1" />
            {t("fileOrders")} ({orders.length})
          </TabsTrigger>
          <TabsTrigger value="invoices">
            <FileText className="h-4 w-4 mr-1" />
            {t("invoices")} ({invoices.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("companyInformation")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>{t("companyName2")}</Label>
                  <Input
                    value={editedCompany.name || ""}
                    onChange={(e) => setEditedCompany({ ...editedCompany, name: e.target.value })}
                    data-testid="input-company-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t("vatNumber")}</Label>
                  <Input
                    value={editedCompany.vatNumber || ""}
                    onChange={(e) => setEditedCompany({ ...editedCompany, vatNumber: e.target.value })}
                    data-testid="input-vat-number"
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>{t("firstName")}</Label>
                  <Input
                    value={editedCompany.firstName || ""}
                    onChange={(e) => setEditedCompany({ ...editedCompany, firstName: e.target.value })}
                    data-testid="input-first-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t("lastName")}</Label>
                  <Input
                    value={editedCompany.lastName || ""}
                    onChange={(e) => setEditedCompany({ ...editedCompany, lastName: e.target.value })}
                    data-testid="input-last-name"
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>{t("email")}</Label>
                  <Input
                    type="email"
                    value={editedCompany.email || ""}
                    onChange={(e) => setEditedCompany({ ...editedCompany, email: e.target.value })}
                    data-testid="input-email"
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t("phone")}</Label>
                  <Input
                    value={editedCompany.phone || ""}
                    onChange={(e) => setEditedCompany({ ...editedCompany, phone: e.target.value })}
                    data-testid="input-phone"
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label>{t("street")}</Label>
                  <Input
                    value={editedCompany.street || ""}
                    onChange={(e) => setEditedCompany({ ...editedCompany, street: e.target.value })}
                    data-testid="input-street"
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t("houseNumber")}</Label>
                  <Input
                    value={editedCompany.houseNumber || ""}
                    onChange={(e) => setEditedCompany({ ...editedCompany, houseNumber: e.target.value })}
                    data-testid="input-house-number"
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t("postalCode")}</Label>
                  <Input
                    value={editedCompany.postalCode || ""}
                    onChange={(e) => setEditedCompany({ ...editedCompany, postalCode: e.target.value })}
                    data-testid="input-postal-code"
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>{t("city")}</Label>
                  <Input
                    value={editedCompany.city || ""}
                    onChange={(e) => setEditedCompany({ ...editedCompany, city: e.target.value })}
                    data-testid="input-city"
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t("country")}</Label>
                  <Popover open={countryOpen} onOpenChange={setCountryOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={countryOpen}
                        className="w-full justify-between bg-muted/50 font-normal"
                        data-testid="select-country"
                      >
                        {editedCompany.country ? (
                          <span className="flex items-center gap-2">
                            <img 
                              src={getFlagUrl(COUNTRIES.find(c => c.name === editedCompany.country)?.code || '')} 
                              alt="" 
                              className="h-4 w-6 object-cover rounded-sm"
                            />
                            {editedCompany.country}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">{t("selectCountry")}</span>
                        )}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0" align="start">
                      <Command>
                        <CommandInput placeholder={t("searchCountry")} data-testid="input-country-search" />
                        <CommandList>
                          <CommandEmpty>{t("noCountryFound")}</CommandEmpty>
                          <CommandGroup>
                            {COUNTRIES.map((c) => (
                              <CommandItem
                                key={c.code}
                                value={c.name}
                                onSelect={(currentValue) => {
                                  setEditedCompany({ ...editedCompany, country: currentValue === editedCompany.country ? "" : currentValue });
                                  setCountryOpen(false);
                                }}
                                className="flex items-center gap-2"
                                data-testid={`option-country-${c.name.toLowerCase().replace(/\s+/g, '-')}`}
                              >
                                <img 
                                  src={getFlagUrl(c.code)}
                                  alt={c.name}
                                  className="h-4 w-6 object-cover rounded-sm"
                                />
                                <span className={cn(editedCompany.country === c.name && "font-medium")}>{c.name}</span>
                                {editedCompany.country === c.name && <Check className="ml-auto h-4 w-4" />}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <Button onClick={handleSaveProfile} disabled={isSaving} data-testid="button-save-profile">
                  {isSaving ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Save className="h-4 w-4 mr-1" />}
                  {t("saveChanges")}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Customer History Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                {t("customerHistory")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {(() => {
                const completedOrders = orders.filter(o => o.status === 'completed');
                // Convert creditsUsed to number to avoid string concatenation
                const totalCreditsSpent = orders.reduce((sum, o) => sum + (Number(o.creditsUsed) || 0), 0);
                
                // Calculate last activity from all sources: orders, transactions, invoices
                const allDates: Date[] = [
                  ...orders.map(o => new Date(o.createdAt)),
                  ...transactions.map(tx => new Date(tx.createdAt)),
                  ...invoices.map(inv => new Date(inv.createdAt)),
                ];
                const lastActivityDate = allDates.length > 0 
                  ? allDates.sort((a, b) => b.getTime() - a.getTime())[0].toISOString()
                  : null;
                  
                const avgCreditsPerOrder = orders.length > 0 ? Math.round(totalCreditsSpent / orders.length) : 0;
                const creditPurchases = transactions.filter(tx => tx.type === 'purchase' || tx.type === 'admin_grant');
                // Convert tx.amount to number to avoid string concatenation
                const totalCreditsPurchased = creditPurchases.reduce((sum, tx) => sum + (Number(tx.amount) > 0 ? Number(tx.amount) : 0), 0);
                const openTickets = tickets.filter(t => t.status === 'open').length;
                const totalTickets = tickets.length;

                return (
                  <div className="space-y-6">
                    {/* Statistics Grid */}
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="p-4 rounded-lg bg-muted/50 space-y-1">
                        <div className="flex items-center gap-2 text-muted-foreground text-sm">
                          <Calendar className="h-4 w-4" />
                          {t("memberSince")}
                        </div>
                        <p className="text-lg font-semibold">{formatDate(company.createdAt)}</p>
                      </div>
                      
                      <div className="p-4 rounded-lg bg-muted/50 space-y-1">
                        <div className="flex items-center gap-2 text-muted-foreground text-sm">
                          <ShoppingCart className="h-4 w-4" />
                          {t("totalOrders")}
                        </div>
                        <p className="text-lg font-semibold">{orders.length}</p>
                        <p className="text-xs text-muted-foreground">{completedOrders.length} {t("completed").toLowerCase()}</p>
                      </div>
                      
                      <div className="p-4 rounded-lg bg-muted/50 space-y-1">
                        <div className="flex items-center gap-2 text-muted-foreground text-sm">
                          <Wallet className="h-4 w-4" />
                          {t("creditsSpent")}
                        </div>
                        <p className="text-lg font-semibold text-primary">{totalCreditsSpent}</p>
                        <p className="text-xs text-muted-foreground">{t("avgPerOrder")}: {avgCreditsPerOrder}</p>
                      </div>
                      
                      <div className="p-4 rounded-lg bg-muted/50 space-y-1">
                        <div className="flex items-center gap-2 text-muted-foreground text-sm">
                          <Clock className="h-4 w-4" />
                          {t("lastActivity")}
                        </div>
                        <p className="text-lg font-semibold">{lastActivityDate ? formatDate(lastActivityDate) : '-'}</p>
                      </div>
                    </div>

                    {/* Additional Stats */}
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="p-4 rounded-lg border space-y-1">
                        <div className="flex items-center gap-2 text-muted-foreground text-sm">
                          <CreditCard className="h-4 w-4" />
                          {t("totalCreditsPurchased")}
                        </div>
                        <p className="text-2xl font-bold text-green-500">{totalCreditsPurchased}</p>
                        <p className="text-xs text-muted-foreground">{creditPurchases.length} {t("transactions").toLowerCase()}</p>
                      </div>
                      
                      <div className="p-4 rounded-lg border space-y-1">
                        <div className="flex items-center gap-2 text-muted-foreground text-sm">
                          <MessageSquare className="h-4 w-4" />
                          {t("supportTickets")}
                        </div>
                        <p className="text-2xl font-bold">{totalTickets}</p>
                        <p className="text-xs text-muted-foreground">
                          {openTickets > 0 && <span className="text-orange-500">{openTickets} {t("open").toLowerCase()}</span>}
                          {openTickets === 0 && <span>{t("noOpenTickets")}</span>}
                        </p>
                      </div>
                      
                      <div className="p-4 rounded-lg border space-y-1">
                        <div className="flex items-center gap-2 text-muted-foreground text-sm">
                          <Wallet className="h-4 w-4" />
                          {t("currentBalance")}
                        </div>
                        <p className={`text-2xl font-bold ${company.creditBalance > 50 ? 'text-green-500' : company.creditBalance > 10 ? 'text-primary' : 'text-orange-500'}`}>
                          {company.creditBalance}
                        </p>
                        <p className="text-xs text-muted-foreground">{t("creditsAvailable")}</p>
                      </div>
                      
                      {company.evcCustomerNumber && (
                        <div className="p-4 rounded-lg border border-cyan-500/30 bg-cyan-500/5 space-y-1">
                          <div className="flex items-center gap-2 text-cyan-400 text-sm">
                            <Wallet className="h-4 w-4" />
                            EVC {t("credits")}
                          </div>
                          <p className="text-2xl font-bold text-cyan-400">
                            {liveEvcBalance ?? company.evcCreditsBalance ?? 0}
                          </p>
                          <p className="text-xs text-muted-foreground">EVC #{company.evcCustomerNumber}</p>
                        </div>
                      )}
                    </div>

                    {/* Event History Timeline */}
                    <div className="space-y-3">
                      <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">{t("recentActivity")}</h4>
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {(() => {
                          type EventItem = {
                            id: string;
                            type: 'order' | 'transaction' | 'ticket' | 'evc_purchase';
                            date: string;
                            description: string;
                            icon: typeof ShoppingCart;
                            variant: 'default' | 'success' | 'warning' | 'cyan';
                          };

                          const evcPurchases = invoices
                            .filter(inv => inv.status === 'paid' && inv.description?.toLowerCase().includes('evc'))
                            .map(inv => ({
                              id: `evc-${inv.id}`,
                              type: 'evc_purchase' as const,
                              date: inv.createdAt,
                              description: `EVC ${t("credits")}: +${inv.credits} (€${inv.totalAmount})`,
                              icon: Wallet,
                              variant: 'cyan' as const,
                            }));

                          const events: EventItem[] = [
                            ...orders.map(o => ({
                              id: `order-${o.id}`,
                              type: 'order' as const,
                              date: o.createdAt,
                              description: `${t("fileOrder")}: ${o.vehicleMake} ${o.vehicleModel} (${resolveStage(o.tuningStage)})`,
                              icon: FileCode,
                              variant: (o.status === 'completed' ? 'success' : 'default') as 'success' | 'default',
                            })),
                            ...transactions.slice(0, 20).map(tx => ({
                              id: `tx-${tx.id}`,
                              type: 'transaction' as const,
                              date: tx.createdAt,
                              description: getTransactionDescription(tx, t),
                              icon: CreditCard,
                              variant: (tx.amount > 0 ? 'success' : 'warning') as 'success' | 'warning',
                            })),
                            ...tickets.map(t => ({
                              id: `ticket-${t.id}`,
                              type: 'ticket' as const,
                              date: t.createdAt,
                              description: `${t.category}: ${t.subject}`,
                              icon: MessageSquare,
                              variant: 'default' as const,
                            })),
                            ...evcPurchases,
                          ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 15);

                          if (events.length === 0) {
                            return (
                              <div className="text-center py-6 text-muted-foreground">
                                <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                <p className="text-sm">{t("noActivityYet")}</p>
                              </div>
                            );
                          }

                          return events.map((event) => (
                            <div key={event.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50" data-testid={`event-${event.id}`}>
                              <div className={`p-1.5 rounded-full ${
                                event.variant === 'success' ? 'bg-green-500/20 text-green-500' :
                                event.variant === 'warning' ? 'bg-orange-500/20 text-orange-500' :
                                event.variant === 'cyan' ? 'bg-cyan-500/20 text-cyan-400' :
                                'bg-muted text-muted-foreground'
                              }`}>
                                <event.icon className="h-3.5 w-3.5" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm truncate">{event.description}</p>
                                <p className="text-xs text-muted-foreground">{formatDate(event.date)}</p>
                              </div>
                            </div>
                          ));
                        })()}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="credits" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>{t("currentBalance")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold text-primary">{company.creditBalance}</div>
                <p className="text-muted-foreground">{t("creditsAvailable")}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>{t("manageCredits")}</CardTitle>
              </CardHeader>
              <CardContent className="flex gap-3">
                <Button onClick={() => openCreditDialog("add")} className="flex-1" data-testid="button-add-credits">
                  <Plus className="h-4 w-4 mr-1" />
                  {t("addCredits")}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => openCreditDialog("remove")} 
                  className="flex-1"
                  data-testid="button-remove-credits"
                >
                  <Minus className="h-4 w-4 mr-1" />
                  {t("removeCredits")}
                </Button>
              </CardContent>
            </Card>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>{t("recentCreditChanges")}</CardTitle>
            </CardHeader>
            <CardContent>
              {(() => {
                const adminTransactions = transactions.filter(tx => 
                  tx.type === 'admin_grant' || tx.type === 'admin_deduction'
                ).slice(0, 10);
                
                if (adminTransactions.length === 0) {
                  return (
                    <div className="text-center py-8 text-muted-foreground">
                      <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>{t("noAdminCreditHistory")}</p>
                    </div>
                  );
                }
                
                return (
                  <div className="space-y-3">
                    {adminTransactions.map(tx => (
                      <div key={tx.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50" data-testid={`admin-tx-${tx.id}`}>
                        <div className="flex-1">
                          <p className="text-sm font-medium">{tx.description || (tx.amount > 0 ? t("adminCreditAddition") : t("adminCreditDeduction"))}</p>
                          <p className="text-xs text-muted-foreground">{formatDate(tx.createdAt)}</p>
                        </div>
                        <div className={`font-mono font-bold ${tx.amount > 0 ? 'text-green-500' : 'text-red-500'}`}>
                          {tx.amount > 0 ? '+' : ''}{tx.amount}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </CardContent>
          </Card>

          {/* EVC Credits Section */}
          {company.evcCustomerNumber && (
            <div className="grid gap-4 md:grid-cols-2">
              <Card className="border-cyan-500/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-cyan-400">
                    <Wallet className="h-5 w-5" />
                    EVC Credits
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold text-cyan-400">{liveEvcBalance ?? company.evcCreditsBalance ?? 0}</div>
                  <p className="text-muted-foreground">EVC #{company.evcCustomerNumber}</p>
                </CardContent>
              </Card>
              <Card className="border-cyan-500/30">
                <CardHeader>
                  <CardTitle className="text-cyan-400">{t("manageCredits")} (EVC)</CardTitle>
                </CardHeader>
                <CardContent className="flex gap-3">
                  <Button 
                    onClick={() => openEvcCreditDialog("add")} 
                    className="flex-1 bg-cyan-600 hover:bg-cyan-700" 
                    data-testid="button-add-evc-credits"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    {t("addCredits")}
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => openEvcCreditDialog("deduct")} 
                    className="flex-1 border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10"
                    data-testid="button-deduct-evc-credits"
                  >
                    <Minus className="h-4 w-4 mr-1" />
                    {t("removeCredits")}
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="transactions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("transactionHistory")}</CardTitle>
            </CardHeader>
            <CardContent>
              {transactions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>{t("noTransactions")}</p>
                </div>
              ) : (
                <div className="rounded-md border overflow-x-auto">
                  <Table className="min-w-[600px]">
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t("date")}</TableHead>
                        <TableHead>{t("type")}</TableHead>
                        <TableHead>{t("description")}</TableHead>
                        <TableHead className="text-right">{t("amount")}</TableHead>
                        <TableHead className="text-right">{t("balance")}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {transactions.map(tx => (
                        <TableRow key={tx.id} data-testid={`transaction-row-${tx.id}`}>
                          <TableCell className="text-muted-foreground">{formatDate(tx.createdAt)}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{tx.type}</Badge>
                          </TableCell>
                          <TableCell>{tx.description || '-'}</TableCell>
                          <TableCell className={`text-right font-mono font-bold ${tx.amount > 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {tx.amount > 0 ? '+' : ''}{tx.amount}
                          </TableCell>
                          <TableCell className="text-right font-mono">{tx.balanceAfter}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("fileOrders")}</CardTitle>
            </CardHeader>
            <CardContent>
              {orders.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <FileCode className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>{t("noOrdersYet")}</p>
                </div>
              ) : (
                <div className="rounded-md border overflow-x-auto">
                  <Table className="min-w-[700px]">
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t("id")}</TableHead>
                        <TableHead>{t("vehicle")}</TableHead>
                        <TableHead>{t("service")}</TableHead>
                        <TableHead>{t("credits")}</TableHead>
                        <TableHead>{t("status")}</TableHead>
                        <TableHead>{t("date")}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orders.map(order => (
                        <TableRow 
                          key={order.id} 
                          data-testid={`order-row-${order.id}`}
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => navigate(`/admin/file-services/${order.id}`)}
                        >
                          <TableCell className="font-mono text-xs">#{order.id}</TableCell>
                          <TableCell className="font-medium">{order.vehicleMake} {order.vehicleModel}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">
                              {resolveStage(order.tuningStage)}{order.options?.length > 0 ? ` + ${order.options.length}` : ''}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-mono">{order.creditsUsed}</TableCell>
                          <TableCell>
                            <Badge variant={order.status === 'completed' ? 'default' : order.status === 'pending' ? 'secondary' : 'outline'}>
                              {t(order.status as any)}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-muted-foreground">{formatDate(order.createdAt)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="invoices" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("invoices")}</CardTitle>
            </CardHeader>
            <CardContent>
              {invoices.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>{t("noInvoicesYet")}</p>
                </div>
              ) : (
                <div className="rounded-md border overflow-x-auto">
                  <Table className="min-w-[900px]">
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t("invoiceNumber")}</TableHead>
                        <TableHead>{t("credits")}</TableHead>
                        <TableHead>{t("subtotal")}</TableHead>
                        <TableHead>{t("vat")}</TableHead>
                        <TableHead>{t("total")}</TableHead>
                        <TableHead>{t("status")}</TableHead>
                        <TableHead>{t("date")}</TableHead>
                        <TableHead></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {invoices.map(invoice => (
                        <TableRow key={invoice.id} data-testid={`invoice-row-${invoice.id}`}>
                          <TableCell className="font-mono text-xs">{invoice.invoiceNumber}</TableCell>
                          <TableCell className="font-mono">{invoice.credits}</TableCell>
                          <TableCell className="font-mono">€{invoice.subtotalAmount}</TableCell>
                          <TableCell className="font-mono">
                            {invoice.vatExempted ? (
                              <span className="text-muted-foreground">{t("vatExempted")}</span>
                            ) : (
                              <>€{invoice.vatAmount} ({invoice.vatPercentage}%)</>
                            )}
                          </TableCell>
                          <TableCell className="font-mono font-bold">€{invoice.totalAmount}</TableCell>
                          <TableCell>
                            <Badge variant={invoice.status === 'paid' ? 'default' : 'secondary'}>
                              {t(invoice.status as any)}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-muted-foreground">{formatDate(invoice.createdAt)}</TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => window.open(`/api/invoices/${invoice.id}/download`, '_blank')}
                              data-testid={`button-download-invoice-${invoice.id}`}
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={creditDialogOpen} onOpenChange={setCreditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {creditOperation === "add" ? t("addCredits") : t("removeCredits")}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>{t("amount")}</Label>
              <Input
                type="number"
                min="1"
                value={creditAmount}
                onChange={(e) => setCreditAmount(e.target.value)}
                placeholder="Enter amount"
                data-testid="input-credit-amount"
              />
            </div>
            <div className="space-y-2">
              <Label>{t("description")} ({t("optional")})</Label>
              <Input
                value={creditDescription}
                onChange={(e) => setCreditDescription(e.target.value)}
                placeholder="Enter description"
                data-testid="input-credit-description"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreditDialogOpen(false)}>
              {t("cancel")}
            </Button>
            <Button 
              onClick={handleCreditChange}
              variant={creditOperation === "remove" ? "destructive" : "default"}
              data-testid="button-confirm-credit"
            >
              {creditOperation === "add" ? t("addCredits") : t("removeCredits")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* EVC Credits Dialog */}
      <Dialog open={evcCreditDialogOpen} onOpenChange={setEvcCreditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-cyan-400">
              <Wallet className="h-5 w-5" />
              {evcCreditOperation === "add" ? t("addCredits") : t("removeCredits")} (EVC)
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>{t("amount")}</Label>
              <Input
                type="number"
                min="1"
                value={evcCreditAmount}
                onChange={(e) => setEvcCreditAmount(e.target.value)}
                placeholder="Enter EVC credit amount"
                data-testid="input-evc-credit-amount"
              />
            </div>
            <div className="text-sm text-muted-foreground">
              {evcCreditOperation === "add" 
                ? "Credits will be added to the customer's EVC account directly."
                : "Credits will be deducted from the customer's EVC account directly."}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEvcCreditDialogOpen(false)}>
              {t("cancel")}
            </Button>
            <Button 
              onClick={handleEvcCreditChange}
              disabled={isEvcLoading}
              className={evcCreditOperation === "deduct" ? "bg-red-600 hover:bg-red-700" : "bg-cyan-600 hover:bg-cyan-700"}
              data-testid="button-confirm-evc-credit"
            >
              {isEvcLoading && <Loader2 className="h-4 w-4 mr-1 animate-spin" />}
              {evcCreditOperation === "add" ? t("addCredits") : t("removeCredits")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              {t("deleteUser")}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
              <p className="text-sm text-destructive font-medium">{t("deleteUserWarning")}</p>
            </div>
            <p className="text-sm text-muted-foreground">{t("deleteUserConfirm")}</p>
            <div className="space-y-2">
              <Label>{t("typeDeleteToConfirm")}</Label>
              <Input
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="DELETE"
                data-testid="input-delete-confirm"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setDeleteDialogOpen(false); setDeleteConfirmText(""); }}>
              {t("cancel")}
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDeleteCompany}
              disabled={deleteConfirmText !== "DELETE" || isDeleting}
              data-testid="button-confirm-delete"
            >
              {isDeleting ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Trash2 className="h-4 w-4 mr-1" />}
              {t("delete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}

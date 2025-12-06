import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { ArrowLeft, Save, Plus, Minus, CheckCircle, XCircle, Building2, CreditCard, FileCode, History, Loader2 } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useToast } from "@/hooks/use-toast";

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
}

interface CreditTransaction {
  id: number;
  amount: number;
  type: string;
  description: string | null;
  balanceAfter: number;
  createdAt: string;
}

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

export default function AdminCompanyDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { t } = useI18n();
  const { toast } = useToast();
  
  const [company, setCompany] = useState<Company | null>(null);
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [orders, setOrders] = useState<FileOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const [editedCompany, setEditedCompany] = useState<Partial<Company>>({});
  
  const [creditDialogOpen, setCreditDialogOpen] = useState(false);
  const [creditAmount, setCreditAmount] = useState("");
  const [creditDescription, setCreditDescription] = useState("");
  const [creditOperation, setCreditOperation] = useState<"add" | "remove">("add");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [companyRes, transactionsRes, ordersRes] = await Promise.all([
          fetch(`/api/admin/companies/${id}`, { credentials: "include" }),
          fetch(`/api/admin/companies/${id}/transactions`, { credentials: "include" }),
          fetch(`/api/admin/companies/${id}/orders`, { credentials: "include" }),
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

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', { 
      month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' 
    });
  };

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
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl md:text-3xl font-bold" data-testid="page-title">
                {company.name || `${company.firstName} ${company.lastName}`}
              </h1>
              <Badge variant={company.status === 'active' ? 'default' : 'destructive'}>
                {company.status}
              </Badge>
            </div>
            <p className="text-muted-foreground mt-1 text-sm">{company.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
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
                  <Input
                    value={editedCompany.country || ""}
                    onChange={(e) => setEditedCompany({ ...editedCompany, country: e.target.value })}
                    data-testid="input-country"
                  />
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
                  <Table>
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
                  <Table>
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
                        <TableRow key={order.id} data-testid={`order-row-${order.id}`}>
                          <TableCell className="font-mono text-xs">#{order.id}</TableCell>
                          <TableCell className="font-medium">{order.vehicleMake} {order.vehicleModel}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">
                              {order.tuningStage}{order.options?.length > 0 ? ` + ${order.options.length}` : ''}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-mono">{order.creditsUsed}</TableCell>
                          <TableCell>
                            <Badge variant={order.status === 'completed' ? 'default' : order.status === 'pending' ? 'secondary' : 'outline'}>
                              {order.status}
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
    </DashboardLayout>
  );
}

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Mail, Users, RefreshCw, Plus, CheckCircle, XCircle, Loader2, Send, AlertCircle, Gift, Sparkles, Clock } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { usePageMeta } from "@/hooks/usePageMeta";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface MailerLiteGroup {
  id: string;
  name: string;
  active_count: number;
  sent_count: number;
  opens_count: number;
  open_rate: { float: number; string: string };
  clicks_count: number;
  click_rate: { float: number; string: string };
  unsubscribed_count: number;
  unconfirmed_count: number;
  bounced_count: number;
  junk_count: number;
  created_at: string;
}

interface ExportPreview {
  count: number;
  preview: {
    email: string;
    name: string;
    company: string;
    phone: string;
    creditBalance: number;
    createdAt: string;
  }[];
}

interface SyncResult {
  message: string;
  success: number;
  failed: number;
  errors: string[];
}

export default function AdminMailerLite() {
  const { t } = useI18n();
  const { toast } = useToast();
  usePageMeta({ titleKey: "pageTitleAdminMailerLite", indexable: false });

  const [isConfigured, setIsConfigured] = useState<boolean | null>(null);
  const [groups, setGroups] = useState<MailerLiteGroup[]>([]);
  const [exportPreview, setExportPreview] = useState<ExportPreview | null>(null);
  const [selectedGroupId, setSelectedGroupId] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<SyncResult | null>(null);
  const [showSyncDialog, setShowSyncDialog] = useState(false);
  const [showCreateGroupDialog, setShowCreateGroupDialog] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const [isCreatingCampaign, setIsCreatingCampaign] = useState(false);
  const [campaignResult, setCampaignResult] = useState<{ success: boolean; message: string } | null>(null);
  const [isCreatingLastCallCampaign, setIsCreatingLastCallCampaign] = useState(false);
  const [lastCallCampaignResult, setLastCallCampaignResult] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const statusRes = await apiRequest("GET", "/api/admin/mailerlite/status");
      const statusData = await statusRes.json();
      setIsConfigured(statusData.configured);

      if (statusData.configured) {
        const [groupsRes, previewRes] = await Promise.all([
          apiRequest("GET", "/api/admin/mailerlite/groups"),
          apiRequest("GET", "/api/admin/mailerlite/export-preview"),
        ]);
        
        const groupsData = await groupsRes.json();
        const previewData = await previewRes.json();
        
        setGroups(groupsData);
        setExportPreview(previewData);
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to load MailerLite data",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSyncAll = async () => {
    if (!selectedGroupId) {
      toast({
        title: "Select a group",
        description: "Please select a MailerLite group to sync customers to",
        variant: "destructive",
      });
      return;
    }

    setIsSyncing(true);
    setSyncResult(null);
    try {
      const res = await apiRequest("POST", "/api/admin/mailerlite/sync-all", {
        groupId: selectedGroupId,
      });
      const data = await res.json();
      setSyncResult(data);
      toast({
        title: "Sync Complete",
        description: data.message,
      });
    } catch (error: any) {
      toast({
        title: "Sync Failed",
        description: error.message || "Failed to sync customers",
        variant: "destructive",
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) return;

    setIsCreatingGroup(true);
    try {
      await apiRequest("POST", "/api/admin/mailerlite/groups", {
        name: newGroupName.trim(),
      });
      toast({
        title: "Group Created",
        description: `Group "${newGroupName}" created successfully`,
      });
      setNewGroupName("");
      setShowCreateGroupDialog(false);
      loadData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create group",
        variant: "destructive",
      });
    } finally {
      setIsCreatingGroup(false);
    }
  };

  const handleCreateChristmasCampaign = async () => {
    setIsCreatingCampaign(true);
    setCampaignResult(null);
    try {
      const res = await apiRequest("POST", "/api/admin/mailerlite/create-christmas-campaign");
      const data = await res.json();
      setCampaignResult({ success: true, message: data.message });
      toast({
        title: "Campaign Created!",
        description: "Christmas Double Credits campaign is now in your MailerLite drafts",
      });
    } catch (error: any) {
      setCampaignResult({ success: false, message: error.message || "Failed to create campaign" });
      toast({
        title: "Error",
        description: error.message || "Failed to create campaign",
        variant: "destructive",
      });
    } finally {
      setIsCreatingCampaign(false);
    }
  };

  const handleCreateLastCallCampaign = async () => {
    setIsCreatingLastCallCampaign(true);
    setLastCallCampaignResult(null);
    try {
      const res = await apiRequest("POST", "/api/admin/mailerlite/create-last-call-campaign");
      const data = await res.json();
      setLastCallCampaignResult({ success: true, message: data.message });
      toast({
        title: "Campaign Created!",
        description: "Last Call campaign is now in your MailerLite drafts - ready to send!",
      });
    } catch (error: any) {
      setLastCallCampaignResult({ success: false, message: error.message || "Failed to create campaign" });
      toast({
        title: "Error",
        description: error.message || "Failed to create campaign",
        variant: "destructive",
      });
    } finally {
      setIsCreatingLastCallCampaign(false);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  if (!isConfigured) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold">MailerLite Integration</h1>
            <p className="text-muted-foreground">Sync your customers with MailerLite for email campaigns</p>
          </div>

          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              MailerLite is not configured. Please add your MAILERLITE_API_KEY to the environment secrets.
            </AlertDescription>
          </Alert>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">MailerLite Integration</h1>
            <p className="text-muted-foreground">Sync your customers with MailerLite for email campaigns</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={loadData} disabled={isLoading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button onClick={() => setShowCreateGroupDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              New Group
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Connection Status</CardTitle>
              <Mail className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span className="text-lg font-semibold">Connected</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Groups</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{groups.length}</div>
              <p className="text-xs text-muted-foreground">Available groups</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Ready to Sync</CardTitle>
              <Send className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{exportPreview?.count || 0}</div>
              <p className="text-xs text-muted-foreground">Active customers</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Sync All Customers</CardTitle>
            <CardDescription>
              Export all active customers to a MailerLite group. This will add or update {exportPreview?.count || 0} subscribers.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <Label htmlFor="group-select">Select Target Group</Label>
                <Select value={selectedGroupId} onValueChange={setSelectedGroupId}>
                  <SelectTrigger id="group-select" data-testid="select-mailerlite-group">
                    <SelectValue placeholder="Choose a group..." />
                  </SelectTrigger>
                  <SelectContent>
                    {groups.map((group) => (
                      <SelectItem key={group.id} value={group.id}>
                        {group.name} ({group.active_count} subscribers)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button 
                  onClick={() => setShowSyncDialog(true)} 
                  disabled={!selectedGroupId || isSyncing}
                  data-testid="button-sync-all"
                >
                  {isSyncing ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Syncing...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Sync All Customers
                    </>
                  )}
                </Button>
              </div>
            </div>

            {syncResult && (
              <Alert className={syncResult.failed > 0 ? "border-yellow-500" : "border-green-500"}>
                <div className="flex items-center gap-2">
                  {syncResult.failed > 0 ? (
                    <AlertCircle className="h-4 w-4 text-yellow-500" />
                  ) : (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  )}
                  <AlertDescription>
                    {syncResult.message}
                    {syncResult.failed > 0 && (
                      <span className="block text-sm mt-1">
                        {syncResult.failed} failed. Errors: {syncResult.errors.slice(0, 3).join(", ")}
                        {syncResult.errors.length > 3 && ` and ${syncResult.errors.length - 3} more...`}
                      </span>
                    )}
                  </AlertDescription>
                </div>
              </Alert>
            )}
          </CardContent>
        </Card>

        <Card className="border-2 border-red-500 bg-gradient-to-br from-red-950/40 to-orange-950/30 shadow-lg shadow-red-500/10">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center animate-pulse">
                <Clock className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="flex items-center gap-2 text-red-400">
                  LAST CALL - Double Credits Ends Tonight!
                  <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded-full animate-pulse">URGENT</span>
                </CardTitle>
                <CardDescription>
                  Send the final reminder email - offer expires at midnight CET
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 rounded-lg bg-red-950/30 border border-red-500/30">
              <p className="text-sm text-muted-foreground mb-2">This will create a draft campaign with:</p>
              <ul className="text-sm space-y-1">
                <li className="flex items-center gap-2"><CheckCircle className="h-3 w-3 text-green-500" /> Subject: "FINAL HOURS: Double Credits Ends at MIDNIGHT Tonight!"</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-3 w-3 text-green-500" /> "Less than 24 hours" urgency messaging</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-3 w-3 text-green-500" /> Clear credit package breakdown</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-3 w-3 text-green-500" /> Warning that offer will NOT return this year</li>
              </ul>
            </div>
            
            <div className="flex items-center gap-4">
              <Button 
                onClick={handleCreateLastCallCampaign}
                disabled={isCreatingLastCallCampaign}
                className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                data-testid="button-create-last-call-campaign"
              >
                {isCreatingLastCallCampaign ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Clock className="h-4 w-4 mr-2" />
                    Push Last Call to MailerLite
                  </>
                )}
              </Button>
            </div>

            {lastCallCampaignResult && (
              <Alert className={lastCallCampaignResult.success ? "border-green-500" : "border-red-500"}>
                <div className="flex items-center gap-2">
                  {lastCallCampaignResult.success ? (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-500" />
                  )}
                  <AlertDescription>
                    {lastCallCampaignResult.message}
                    {lastCallCampaignResult.success && (
                      <span className="block text-sm mt-1 text-muted-foreground">
                        Go to MailerLite → Campaigns → Drafts to review and send
                      </span>
                    )}
                  </AlertDescription>
                </div>
              </Alert>
            )}
          </CardContent>
        </Card>

        <Card className="border-2 border-red-500/30 bg-gradient-to-br from-red-950/20 to-green-950/20">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-red-500 to-green-500 flex items-center justify-center">
                <Gift className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="flex items-center gap-2">
                  Christmas Double Credits Campaign
                  <Sparkles className="h-4 w-4 text-yellow-500" />
                </CardTitle>
                <CardDescription>
                  Push the Christmas promo email template to MailerLite as a draft campaign
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 rounded-lg bg-muted/50 border">
              <p className="text-sm text-muted-foreground mb-2">This will create a draft campaign with:</p>
              <ul className="text-sm space-y-1">
                <li className="flex items-center gap-2"><CheckCircle className="h-3 w-3 text-green-500" /> Subject: "DOUBLE CREDITS - Our Christmas Gift to You!"</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-3 w-3 text-green-500" /> Full HTML template with all credit packages</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-3 w-3 text-green-500" /> Plain text version for compatibility</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-3 w-3 text-green-500" /> FOMO elements and urgency messaging</li>
              </ul>
            </div>
            
            <div className="flex items-center gap-4">
              <Button 
                onClick={handleCreateChristmasCampaign}
                disabled={isCreatingCampaign}
                className="bg-gradient-to-r from-red-600 to-green-600 hover:from-red-700 hover:to-green-700"
                data-testid="button-create-christmas-campaign"
              >
                {isCreatingCampaign ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Gift className="h-4 w-4 mr-2" />
                    Push to MailerLite
                  </>
                )}
              </Button>
              <a 
                href="/api/public/email-preview/christmas-double-credits" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm text-primary hover:underline"
              >
                Preview Template
              </a>
            </div>

            {campaignResult && (
              <Alert className={campaignResult.success ? "border-green-500" : "border-red-500"}>
                <div className="flex items-center gap-2">
                  {campaignResult.success ? (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-500" />
                  )}
                  <AlertDescription>
                    {campaignResult.message}
                    {campaignResult.success && (
                      <span className="block text-sm mt-1 text-muted-foreground">
                        Go to MailerLite → Campaigns → Drafts to review and send
                      </span>
                    )}
                  </AlertDescription>
                </div>
              </Alert>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>MailerLite Groups</CardTitle>
            <CardDescription>Your available groups in MailerLite</CardDescription>
          </CardHeader>
          <CardContent>
            {groups.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No groups found. Create your first group to get started.</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead className="text-right">Subscribers</TableHead>
                    <TableHead className="text-right">Open Rate</TableHead>
                    <TableHead className="text-right">Click Rate</TableHead>
                    <TableHead className="text-right">Unsubscribed</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {groups.map((group) => (
                    <TableRow key={group.id}>
                      <TableCell className="font-medium">{group.name}</TableCell>
                      <TableCell className="text-right">
                        <Badge variant="secondary">{group.active_count}</Badge>
                      </TableCell>
                      <TableCell className="text-right">{group.open_rate?.string || "0%"}</TableCell>
                      <TableCell className="text-right">{group.click_rate?.string || "0%"}</TableCell>
                      <TableCell className="text-right">{group.unsubscribed_count}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Preview Export Data</CardTitle>
            <CardDescription>First 10 customers that will be synced</CardDescription>
          </CardHeader>
          <CardContent>
            {exportPreview && exportPreview.preview.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Email</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Company</TableHead>
                    <TableHead>Phone</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {exportPreview.preview.map((customer, index) => (
                    <TableRow key={index}>
                      <TableCell>{customer.email}</TableCell>
                      <TableCell>{customer.name || "-"}</TableCell>
                      <TableCell>{customer.company || "-"}</TableCell>
                      <TableCell>{customer.phone || "-"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="text-muted-foreground text-center py-4">No customers to export</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={showSyncDialog} onOpenChange={setShowSyncDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Sync</DialogTitle>
            <DialogDescription>
              You are about to sync {exportPreview?.count || 0} customers to MailerLite group "{groups.find(g => g.id === selectedGroupId)?.name}".
              This will add new subscribers and update existing ones.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSyncDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={() => {
                setShowSyncDialog(false);
                handleSyncAll();
              }}
              disabled={isSyncing}
            >
              {isSyncing ? "Syncing..." : "Start Sync"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showCreateGroupDialog} onOpenChange={setShowCreateGroupDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Group</DialogTitle>
            <DialogDescription>
              Create a new subscriber group in MailerLite
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="group-name">Group Name</Label>
              <Input
                id="group-name"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder="e.g., HP Chiptuningfiles Customers"
                data-testid="input-group-name"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateGroupDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleCreateGroup}
              disabled={isCreatingGroup || !newGroupName.trim()}
              data-testid="button-create-group"
            >
              {isCreatingGroup ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Group"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}

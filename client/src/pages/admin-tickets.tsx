import { useEffect, useState, useMemo } from "react";
import { Link } from "wouter";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { 
  Ticket, 
  Search, 
  Clock, 
  CheckCircle2, 
  XCircle,
  Eye,
  Building2,
  FileText,
  MessageSquare,
  Loader2,
  AlertCircle,
  RotateCcw
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { usePageMeta } from "@/hooks/usePageMeta";
import { formatDate } from "@/lib/date-utils";
import { useToast } from "@/hooks/use-toast";
import { useAdminTicketsRealtime } from "@/hooks/useAdminRealtimeUpdates";

interface SupportTicket {
  id: number;
  companyId: number;
  category: string;
  subject: string;
  message: string;
  fileOrderId: number | null;
  attachments: { name: string; url: string }[];
  status: string;
  adminReply: string | null;
  createdAt: string;
  resolvedAt: string | null;
  reopenedAt: string | null;
  company?: {
    id: number;
    name: string;
    email: string;
  };
  fileOrder?: {
    id: number;
    vehicleMake: string;
    vehicleModel: string;
  } | null;
}

export default function AdminTickets() {
  const { t } = useI18n();
  const { toast } = useToast();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyMessage, setReplyMessage] = useState("");
  const [newStatus, setNewStatus] = useState<string>("");
  const [isUpdating, setIsUpdating] = useState(false);

  usePageMeta({ titleKey: "pageTitleAdminTickets", indexable: false });

  useEffect(() => {
    fetchTickets();
  }, []);

  // Real-time updates via unified admin WebSocket hook (for query invalidation)
  useAdminTicketsRealtime();

  // Listen for window events dispatched by DashboardLayout's socket
  useEffect(() => {
    const handleTicketUpdate = () => {
      console.log("Ticket update received via window event, refreshing...");
      fetchTickets();
    };
    window.addEventListener("admin-ticket-update", handleTicketUpdate);
    return () => window.removeEventListener("admin-ticket-update", handleTicketUpdate);
  }, []);

  const fetchTickets = async () => {
    try {
      const res = await fetch("/api/admin/tickets", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setTickets(data);
      }
    } catch (error) {
      console.error("Failed to fetch tickets:", error);
    } finally {
      setIsLoading(false);
    }
  };


  const stats = useMemo(() => {
    const open = tickets.filter(t => t.status === 'open').length;
    const inProgress = tickets.filter(t => t.status === 'in_progress').length;
    const resolved = tickets.filter(t => t.status === 'resolved').length;
    
    return { open, inProgress, resolved, total: tickets.length };
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    let result = tickets;

    if (statusFilter !== "all") {
      result = result.filter(t => t.status === statusFilter);
    }

    if (categoryFilter !== "all") {
      result = result.filter(t => t.category === categoryFilter);
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(t => 
        t.subject.toLowerCase().includes(term) ||
        t.message.toLowerCase().includes(term) ||
        t.company?.name.toLowerCase().includes(term) ||
        t.company?.email.toLowerCase().includes(term) ||
        t.id.toString().includes(term)
      );
    }

    return result.sort((a, b) => {
      const aReopened = a.reopenedAt ? new Date(a.reopenedAt).getTime() : 0;
      const bReopened = b.reopenedAt ? new Date(b.reopenedAt).getTime() : 0;
      if (aReopened !== bReopened) return bReopened - aReopened;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [tickets, statusFilter, categoryFilter, searchTerm]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "open":
        return <Badge className="bg-yellow-500 hover:bg-yellow-600"><AlertCircle className="h-3 w-3 mr-1" />{t("ticketStatusOpen")}</Badge>;
      case "in_progress":
        return <Badge className="bg-blue-500 hover:bg-blue-600"><Clock className="h-3 w-3 mr-1" />{t("ticketStatusInprogress")}</Badge>;
      case "resolved":
        return <Badge className="bg-green-500 hover:bg-green-600"><CheckCircle2 className="h-3 w-3 mr-1" />{t("ticketStatusResolved")}</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case "fileservice": return t("ticketCategoryFileservice");
      case "technical": return t("ticketCategoryTechnical");
      case "billing": return t("ticketCategoryBilling");
      case "general": return t("ticketCategoryGeneral");
      default: return category;
    }
  };

  const openDetails = (ticket: SupportTicket) => {
    setSelectedTicket(ticket);
    setDetailsOpen(true);
  };

  const openReplyDialog = (ticket: SupportTicket) => {
    setSelectedTicket(ticket);
    setReplyMessage(ticket.adminReply || "");
    setNewStatus(ticket.status);
    setReplyOpen(true);
  };

  const handleUpdateTicket = async () => {
    if (!selectedTicket) return;
    
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/admin/tickets/${selectedTicket.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ 
          status: newStatus,
          adminReply: replyMessage || null
        })
      });

      if (res.ok) {
        toast({
          title: t("success"),
          description: t("ticketUpdated"),
        });
        fetchTickets();
        setReplyOpen(false);
      } else {
        throw new Error("Failed to update ticket");
      }
    } catch (error) {
      toast({
        title: t("error"),
        description: t("failedToUpdateTicket"),
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="p-4 md:p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2" data-testid="text-admin-tickets-title">
              <Ticket className="h-8 w-8" />
              {t("supportTickets")}
            </h1>
            <p className="text-muted-foreground mt-1">{t("manageCustomerSupportTickets")}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card 
            className={`cursor-pointer transition-all hover:bg-muted/50 ${statusFilter === 'all' ? 'ring-2 ring-primary' : ''}`}
            onClick={() => setStatusFilter('all')}
            data-testid="card-filter-all"
          >
            <CardContent className="pt-4">
              <div className="text-2xl font-bold" data-testid="text-total-tickets">{stats.total}</div>
              <p className="text-xs text-muted-foreground">{t("totalTickets")}</p>
            </CardContent>
          </Card>
          <Card 
            className={`cursor-pointer transition-all hover:bg-yellow-500/10 border-yellow-500/50 ${statusFilter === 'open' ? 'ring-2 ring-yellow-500' : ''}`}
            onClick={() => setStatusFilter('open')}
            data-testid="card-filter-open"
          >
            <CardContent className="pt-4">
              <div className="text-2xl font-bold text-yellow-500" data-testid="text-open-tickets">{stats.open}</div>
              <p className="text-xs text-muted-foreground">{t("ticketStatusOpen")}</p>
            </CardContent>
          </Card>
          <Card 
            className={`cursor-pointer transition-all hover:bg-blue-500/10 border-blue-500/50 ${statusFilter === 'in_progress' ? 'ring-2 ring-blue-500' : ''}`}
            onClick={() => setStatusFilter('in_progress')}
            data-testid="card-filter-in-progress"
          >
            <CardContent className="pt-4">
              <div className="text-2xl font-bold text-blue-500" data-testid="text-in-progress-tickets">{stats.inProgress}</div>
              <p className="text-xs text-muted-foreground">{t("ticketStatusInprogress")}</p>
            </CardContent>
          </Card>
          <Card 
            className={`cursor-pointer transition-all hover:bg-green-500/10 border-green-500/50 ${statusFilter === 'resolved' ? 'ring-2 ring-green-500' : ''}`}
            onClick={() => setStatusFilter('resolved')}
            data-testid="card-filter-resolved"
          >
            <CardContent className="pt-4">
              <div className="text-2xl font-bold text-green-500" data-testid="text-resolved-tickets">{stats.resolved}</div>
              <p className="text-xs text-muted-foreground">{t("ticketStatusResolved")}</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t("searchTickets")}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-tickets"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-40" data-testid="select-status-filter">
                  <SelectValue placeholder={t("status")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("allStatuses")}</SelectItem>
                  <SelectItem value="open">{t("ticketStatusOpen")}</SelectItem>
                  <SelectItem value="in_progress">{t("ticketStatusInprogress")}</SelectItem>
                  <SelectItem value="resolved">{t("ticketStatusResolved")}</SelectItem>
                </SelectContent>
              </Select>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full md:w-40" data-testid="select-category-filter">
                  <SelectValue placeholder={t("ticketCategory")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("allCategories")}</SelectItem>
                  <SelectItem value="fileservice">{t("ticketCategoryFileservice")}</SelectItem>
                  <SelectItem value="technical">{t("ticketCategoryTechnical")}</SelectItem>
                  <SelectItem value="billing">{t("ticketCategoryBilling")}</SelectItem>
                  <SelectItem value="general">{t("ticketCategoryGeneral")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : filteredTickets.length === 0 ? (
              <div className="text-center py-12">
                <Ticket className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">{t("noTicketsFound")}</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table className="min-w-[800px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("id")}</TableHead>
                      <TableHead>{t("company")}</TableHead>
                      <TableHead>{t("ticketCategory")}</TableHead>
                      <TableHead>{t("ticketSubject")}</TableHead>
                      <TableHead>{t("status")}</TableHead>
                      <TableHead>{t("created")}</TableHead>
                      <TableHead className="text-right">{t("actions")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTickets.map((ticket) => (
                      <TableRow 
                        key={ticket.id} 
                        data-testid={`row-ticket-${ticket.id}`}
                        className={ticket.reopenedAt ? "bg-orange-500/10 border-l-4 border-l-orange-500" : ""}
                      >
                        <TableCell className="font-mono">#{ticket.id}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Building2 className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <div className="font-medium">{ticket.company?.name || "Unknown"}</div>
                              <div className="text-xs text-muted-foreground">{ticket.company?.email}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{getCategoryLabel(ticket.category)}</TableCell>
                        <TableCell className="max-w-[200px] truncate">{ticket.subject}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            {getStatusBadge(ticket.status)}
                            {ticket.reopenedAt && (
                              <Badge variant="outline" className="bg-orange-500/10 text-orange-500 border-orange-500/30 text-[10px] px-1.5">
                                <RotateCcw className="h-2.5 w-2.5 mr-0.5" />
                                {t("reopened")}
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">{formatDate(ticket.createdAt)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Link href={`/admin/tickets/${ticket.id}`}>
                              <Button 
                                variant="outline" 
                                size="sm"
                                data-testid={`button-view-ticket-${ticket.id}`}
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                {t("view")}
                              </Button>
                            </Link>
                            <Link href={`/admin/tickets/${ticket.id}`}>
                              <Button 
                                size="sm"
                                data-testid={`button-reply-ticket-${ticket.id}`}
                              >
                                <MessageSquare className="h-4 w-4 mr-1" />
                                {t("replyToTicket")}
                              </Button>
                            </Link>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Ticket className="h-5 w-5" />
                {t("ticketDetails")} #{selectedTicket?.id}
              </DialogTitle>
            </DialogHeader>
            {selectedTicket && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">{t("company")}</p>
                    <p className="font-medium">{selectedTicket.company?.name}</p>
                    <p className="text-sm text-muted-foreground">{selectedTicket.company?.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t("status")}</p>
                    {getStatusBadge(selectedTicket.status)}
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t("ticketCategory")}</p>
                  <p className="font-medium">{getCategoryLabel(selectedTicket.category)}</p>
                </div>
                {selectedTicket.fileOrder && (
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <FileText className="h-4 w-4" />
                      {t("linkedFileOrder")}
                    </p>
                    <p className="font-medium">
                      #{selectedTicket.fileOrder.id} - {selectedTicket.fileOrder.vehicleMake} {selectedTicket.fileOrder.vehicleModel}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-muted-foreground">{t("ticketSubject")}</p>
                  <p className="font-medium">{selectedTicket.subject}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t("ticketMessage")}</p>
                  <div 
                    className="prose prose-sm max-w-none mt-1 p-3 bg-muted rounded-lg"
                    dangerouslySetInnerHTML={{ __html: selectedTicket.message }}
                  />
                </div>
                {selectedTicket.attachments && selectedTicket.attachments.length > 0 && (
                  <div>
                    <p className="text-sm text-muted-foreground">{t("attachments")}</p>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {selectedTicket.attachments.map((att, idx) => (
                        <a 
                          key={idx}
                          href={`/api/tickets/attachment/download?url=${encodeURIComponent(att.url)}&name=${encodeURIComponent(att.name)}`}
                          download={att.name}
                          className="flex items-center gap-1 px-2 py-1 bg-muted rounded text-sm hover:bg-muted/80"
                        >
                          <FileText className="h-4 w-4" />
                          {att.name}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
                {selectedTicket.adminReply && (
                  <div className="p-3 bg-primary/10 border border-primary/20 rounded-lg">
                    <p className="text-sm text-muted-foreground">{t("adminReply")}</p>
                    <p className="mt-1">{selectedTicket.adminReply}</p>
                  </div>
                )}
                <div className="text-sm text-muted-foreground">
                  {t("created")}: {formatDate(selectedTicket.createdAt)}
                  {selectedTicket.resolvedAt && (
                    <> | {t("ticketStatusResolved")}: {formatDate(selectedTicket.resolvedAt)}</>
                  )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        <Dialog open={replyOpen} onOpenChange={setReplyOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                {t("replyToTicket")} #{selectedTicket?.id}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">{t("ticketSubject")}</p>
                <p className="font-medium">{selectedTicket?.subject}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">{t("updateStatus")}</p>
                <Select value={newStatus} onValueChange={setNewStatus}>
                  <SelectTrigger data-testid="select-new-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">{t("ticketStatusOpen")}</SelectItem>
                    <SelectItem value="in_progress">{t("ticketStatusInprogress")}</SelectItem>
                    <SelectItem value="resolved">{t("ticketStatusResolved")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">{t("adminReply")}</p>
                <Textarea
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  placeholder={t("enterReplyMessage")}
                  rows={4}
                  data-testid="textarea-admin-reply"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setReplyOpen(false)}>
                {t("cancel")}
              </Button>
              <Button onClick={handleUpdateTicket} disabled={isUpdating} data-testid="button-submit-reply">
                {isUpdating && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {t("updateTicket")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}

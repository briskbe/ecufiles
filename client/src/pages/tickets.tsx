import { useState, useEffect } from "react";
import { Link } from "wouter";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Ticket, MessageCircle, Clock, FileText, RefreshCw, Bell } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { useQuery } from "@tanstack/react-query";
import type { SupportTicket } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { useRealtimeUpdates, playNotificationChime } from "@/hooks/useFileOrderUpdates";
import { usePageMeta } from "@/hooks/usePageMeta";

const statusColors: Record<string, string> = {
  open: "bg-blue-500",
  in_progress: "bg-yellow-500",
  resolved: "bg-green-500",
  closed: "bg-gray-500",
};

const statusTranslations: Record<string, string> = {
  open: "ticketStatusOpen",
  in_progress: "ticketStatusInprogress",
  resolved: "ticketStatusResolved",
  closed: "ticketStatusClosed",
};

const categoryLabels: Record<string, string> = {
  general: "ticketCategoryGeneral",
  technical: "ticketCategoryTechnical",
  billing: "ticketCategoryBilling",
  fileservice: "ticketCategoryFileservice",
};

export default function Tickets() {
  const { user } = useAuth();
  const { t } = useI18n();

  usePageMeta({ titleKey: "pageTitleTickets", indexable: false });

  // Real-time updates for ticket events - query invalidation is automatic via the hook
  // Just play notification chime on events, data refresh is handled by the hook
  useRealtimeUpdates(playNotificationChime, ["ticket_reply", "ticket_status_changed"]);

  const { data: tickets = [], isLoading } = useQuery<SupportTicket[]>({
    queryKey: ["/api/tickets"],
    queryFn: async () => {
      const res = await fetch("/api/tickets", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch tickets");
      return res.json();
    },
    enabled: !!user,
  });

  return (
    <DashboardLayout>
      <div className="p-4 md:p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold" data-testid="text-page-title">{t("allTickets")}</h1>
            <p className="text-muted-foreground mt-1">{t("allTicketsDescription")}</p>
          </div>
          <Link href="/tickets/new">
            <Button data-testid="button-create-ticket">
              <Plus className="h-4 w-4 mr-2" />
              {t("createTicket")}
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        ) : tickets.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Ticket className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">{t("noTickets")}</h3>
              <p className="text-muted-foreground text-center mb-4">{t("noTicketsDescription")}</p>
              <Link href="/tickets/new">
                <Button data-testid="button-create-first-ticket">
                  <Plus className="h-4 w-4 mr-2" />
                  {t("createFirstTicket")}
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {tickets.map((ticket) => (
              <Card key={ticket.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <Badge variant="outline" className="text-xs">
                          #{ticket.id}
                        </Badge>
                        <Badge className={`${statusColors[ticket.status] || "bg-blue-500"} text-white text-xs`}>
                          {statusTranslations[ticket.status] ? t(statusTranslations[ticket.status] as any) : ticket.status}
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          {categoryLabels[ticket.category] ? t(categoryLabels[ticket.category] as any) : ticket.category}
                        </Badge>
                        {(ticket as any).hasUnreadReply && (
                          <Badge className="bg-red-500 text-white text-xs animate-pulse">
                            <Bell className="h-3 w-3 mr-1" />
                            {t("newReply")}
                          </Badge>
                        )}
                      </div>
                      <h3 className="font-medium text-lg truncate" data-testid={`text-ticket-subject-${ticket.id}`}>
                        {ticket.subject}
                      </h3>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground flex-wrap">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true })}
                        </span>
                        {ticket.updatedAt && new Date(ticket.updatedAt).getTime() > new Date(ticket.createdAt).getTime() + 60000 && (
                          <span className="flex items-center gap-1">
                            <RefreshCw className="h-3 w-3" />
                            {t("lastUpdated")}: {formatDistanceToNow(new Date(ticket.updatedAt), { addSuffix: true })}
                          </span>
                        )}
                        {ticket.fileOrderId && (
                          <span className="flex items-center gap-1">
                            <FileText className="h-3 w-3" />
                            {t("linkedToOrder")} #{ticket.fileOrderId}
                          </span>
                        )}
                      </div>
                    </div>
                    <Link href={`/tickets/${ticket.id}`}>
                      <Button variant="outline" size="sm" data-testid={`button-view-ticket-${ticket.id}`}>
                        {t("viewDetails")}
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

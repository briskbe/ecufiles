import { useState, useRef, useCallback } from "react";
import { useParams, Link } from "wouter";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useRealtimeUpdates, playNotificationChime, type CustomerEvent } from "@/hooks/useFileOrderUpdates";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Clock, FileText, Paperclip, Send, Download, User, Shield, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { usePageMeta } from "@/hooks/usePageMeta";
import { formatDate } from "@/lib/date-utils";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow, format } from "date-fns";
import { toast } from "sonner";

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

interface TicketMessage {
  id: number;
  ticketId: number;
  senderId: number;
  isAdmin: boolean;
  message: string;
  attachments: { name: string; url: string }[];
  createdAt: string;
  senderName: string;
}

interface TicketFull {
  id: number;
  companyId: number;
  fileOrderId: number | null;
  category: string;
  subject: string;
  message: string;
  attachments: { name: string; url: string }[];
  status: string;
  createdAt: string;
  updatedAt: string;
  company?: {
    id: number;
    name: string;
    email: string;
  };
  fileOrder?: {
    id: number;
    vehicleMake: string;
    vehicleModel: string;
    vehicleYear: string;
    status: string;
    fileName: string;
    fileUrl: string;
    modifiedFileUrl?: string;
    modifiedFileName?: string;
    createdAt: string;
    completedAt?: string;
  };
  messages: TicketMessage[];
}

export default function TicketDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [newMessage, setNewMessage] = useState("");
  const [attachments, setAttachments] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  usePageMeta({ titleKey: "pageTitleTicketDetail", indexable: false });

  const { data: ticket, isLoading } = useQuery<TicketFull>({
    queryKey: [`/api/tickets/${id}/full`],
    queryFn: async () => {
      const res = await fetch(`/api/tickets/${id}/full`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch ticket");
      return res.json();
    },
    enabled: !!user && !!id,
    staleTime: 0,
    refetchOnMount: "always",
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (data: { message: string; files: File[] }) => {
      const formData = new FormData();
      formData.append("message", data.message);
      data.files.forEach(file => formData.append("attachments", file));
      
      const res = await fetch(`/api/tickets/${id}/messages`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      
      if (!res.ok) throw new Error("Failed to send message");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/tickets/${id}/full`] });
      setNewMessage("");
      setAttachments([]);
      toast.success(t("messageSent"));
    },
    onError: () => {
      toast.error(t("errorSendingMessage"));
    },
  });

  // Real-time updates for ticket events - query invalidation is automatic via the hook
  const handleTicketEvent = useCallback((event: CustomerEvent) => {
    if (event.ticketId === parseInt(id)) {
      playNotificationChime();
    }
  }, [id]);
  
  useRealtimeUpdates(handleTicketEvent, ["ticket_reply", "ticket_status_changed"]);

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;
    sendMessageMutation.mutate({ message: newMessage, files: attachments });
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setAttachments(prev => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      </DashboardLayout>
    );
  }

  if (!ticket) {
    return (
      <DashboardLayout>
        <div className="p-4 md:p-6">
          <div className="text-center py-12">
            <h2 className="text-xl font-semibold">{t("ticketNotFound")}</h2>
            <Link href="/tickets">
              <Button className="mt-4">{t("backToTickets")}</Button>
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const allMessages = [
    {
      id: 0,
      ticketId: ticket.id,
      senderId: ticket.companyId,
      isAdmin: false,
      message: ticket.message,
      attachments: ticket.attachments || [],
      createdAt: ticket.createdAt,
      senderName: ticket.company?.name || "You",
    },
    ...ticket.messages,
  ];

  return (
    <DashboardLayout>
      <div className="p-4 md:p-6 max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/tickets">
            <Button variant="outline" size="icon" data-testid="button-back">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="outline" className="text-xs">#{ticket.id}</Badge>
              <Badge className={`${statusColors[ticket.status] || "bg-blue-500"} text-white text-xs`}>
                {statusTranslations[ticket.status] ? t(statusTranslations[ticket.status] as any) : ticket.status}
              </Badge>
              <Badge variant="secondary" className="text-xs">
                {categoryLabels[ticket.category] ? t(categoryLabels[ticket.category] as any) : ticket.category}
              </Badge>
            </div>
            <h1 className="text-xl md:text-2xl font-bold" data-testid="text-ticket-subject">
              {ticket.subject}
            </h1>
          </div>
        </div>

        {ticket.fileOrder && (
          <Card className="mb-6">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="h-5 w-5" />
                {t("linkedFileOrder")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">{t("orderId")}:</span>
                  <p className="font-medium">#{ticket.fileOrder.id}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">{t("vehicle")}:</span>
                  <p className="font-medium">{ticket.fileOrder.vehicleMake} {ticket.fileOrder.vehicleModel}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">{t("year")}:</span>
                  <p className="font-medium">{ticket.fileOrder.vehicleYear}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">{t("status")}:</span>
                  <Badge variant="outline" className="font-medium">{t(ticket.fileOrder.status as any)}</Badge>
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <Link href={`/files/${ticket.fileOrder.id}`}>
                  <Button variant="outline" size="sm" data-testid="button-view-order">
                    {t("viewOrder")}
                  </Button>
                </Link>
                {ticket.fileOrder.fileUrl && (
                  <a href={ticket.fileOrder.fileUrl} download={ticket.fileOrder.fileName}>
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      {t("originalFile")}
                    </Button>
                  </a>
                )}
                {ticket.fileOrder.modifiedFileUrl && (
                  <a href={ticket.fileOrder.modifiedFileUrl} download={ticket.fileOrder.modifiedFileName}>
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      {t("modifiedFile")}
                    </Button>
                  </a>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="mb-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">{t("conversationHistory")}</CardTitle>
            <CardDescription>{t("conversationHistoryDescription")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {allMessages.map((msg, index) => (
                <div
                  key={msg.id}
                  className={`flex ${!msg.isAdmin ? "justify-end" : "justify-start"}`}
                  data-testid={`message-${msg.id}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 break-words overflow-hidden ${
                      !msg.isAdmin
                        ? "bg-primary text-primary-foreground rounded-br-sm"
                        : "bg-secondary text-secondary-foreground rounded-bl-sm"
                    }`}
                  >
                    <div className={`flex items-center gap-2 mb-1 ${!msg.isAdmin ? "justify-end" : ""}`}>
                      {msg.isAdmin && <Shield className="h-3 w-3" />}
                      <span className="font-medium text-sm">{msg.senderName}</span>
                      {!msg.isAdmin && <User className="h-3 w-3" />}
                    </div>
                    <div 
                      className="text-sm leading-relaxed [&_p]:m-0"
                      dangerouslySetInnerHTML={{ __html: msg.message }}
                    />
                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {msg.attachments.map((att, i) => (
                          <a
                            key={i}
                            href={`/api/tickets/attachment/download?url=${encodeURIComponent(att.url)}&name=${encodeURIComponent(att.name)}`}
                            download={att.name}
                            className={`flex items-center gap-1 text-xs px-2 py-1 rounded ${
                              !msg.isAdmin 
                                ? "bg-primary-foreground/20 hover:bg-primary-foreground/30" 
                                : "bg-background/50 hover:bg-background/70"
                            }`}
                          >
                            <Paperclip className="h-3 w-3" />
                            {att.name}
                          </a>
                        ))}
                      </div>
                    )}
                    <div className={`text-xs mt-1 opacity-70 ${!msg.isAdmin ? "text-right" : ""}`}>
                      {formatDate(msg.createdAt)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {ticket.status !== "closed" && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">{t("sendReply")}</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder={t("typeYourMessage")}
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                rows={4}
                className="mb-3"
                data-testid="input-message"
              />
              
              {attachments.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {attachments.map((file, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 bg-muted px-2 py-1.5 rounded text-sm"
                    >
                      <Paperclip className="h-3 w-3" />
                      <span className="truncate max-w-[150px]">{file.name}</span>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {file.size < 1024 * 1024 
                          ? `${(file.size / 1024).toFixed(1)} KB`
                          : `${(file.size / (1024 * 1024)).toFixed(1)} MB`}
                      </span>
                      <button
                        onClick={() => removeAttachment(i)}
                        className="ml-1 text-muted-foreground hover:text-foreground"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
              
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  multiple
                  className="hidden"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  data-testid="button-attach-file"
                >
                  <Paperclip className="h-4 w-4 mr-2" />
                  {t("attachFiles")}
                </Button>
                <Button
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim() || sendMessageMutation.isPending}
                  data-testid="button-send-message"
                >
                  {sendMessageMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4 mr-2" />
                  )}
                  {t("send")}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {ticket.status === "closed" && (
          <Card>
            <CardContent className="py-6 text-center text-muted-foreground">
              {t("ticketClosed")}
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}

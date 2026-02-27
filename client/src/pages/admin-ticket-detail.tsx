import { useState, useRef } from "react";
import { useParams, Link } from "wouter";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useAdminTicketDetailRealtime } from "@/hooks/useAdminRealtimeUpdates";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { 
  ArrowLeft, 
  Clock, 
  FileText, 
  Paperclip, 
  Send, 
  Download, 
  User, 
  Shield, 
  Loader2,
  Building2,
  Car,
  Pencil,
  Trash2,
  X,
  Check
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { formatDate } from "@/lib/date-utils";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow, format } from "date-fns";
import { toast } from "sonner";

const statusColors: Record<string, string> = {
  open: "bg-blue-500",
  in_progress: "bg-yellow-500",
  resolved: "bg-green-500",
};

const statusTranslations: Record<string, string> = {
  open: "ticketStatusOpen",
  in_progress: "ticketStatusInprogress",
  resolved: "ticketStatusResolved",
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
    tuningGroup?: string;
    selectedOptions?: string[];
  };
  messages: TicketMessage[];
}

export default function AdminTicketDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [newMessage, setNewMessage] = useState("");
  const [attachments, setAttachments] = useState<File[]>([]);
  const [newStatus, setNewStatus] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editingMessageId, setEditingMessageId] = useState<number | null>(null);
  const [editingMessageContent, setEditingMessageContent] = useState("");

  usePageMeta({ titleKey: "pageTitleAdminTicketDetail", indexable: false });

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

  // Real-time updates via unified admin WebSocket hook
  useAdminTicketDetailRealtime(parseInt(id || "0"), () => {
    console.log("[Admin Ticket] Received ticket update via WebSocket");
  });

  const updateStatusMutation = useMutation({
    mutationFn: async (status: string) => {
      const res = await fetch(`/api/admin/tickets/${id}/status`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      
      if (!res.ok) throw new Error("Failed to update status");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/tickets/${id}/full`] });
      toast.success(t("ticketUpdated"));
    },
    onError: () => {
      toast.error(t("failedToUpdateTicket"));
    },
  });

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;
    sendMessageMutation.mutate({ message: newMessage, files: attachments });
  };

  const handleStatusChange = (status: string) => {
    setNewStatus(status);
    updateStatusMutation.mutate(status);
  };

  const editMessageMutation = useMutation({
    mutationFn: async (data: { messageId: number; message: string }) => {
      const res = await fetch(`/api/admin/ticket-messages/${data.messageId}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: data.message }),
      });
      
      if (!res.ok) throw new Error("Failed to update message");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/tickets/${id}/full`] });
      setEditingMessageId(null);
      setEditingMessageContent("");
      toast.success(t("messageUpdated") || "Message updated");
    },
    onError: () => {
      toast.error(t("failedToUpdateMessage") || "Failed to update message");
    },
  });

  const deleteMessageMutation = useMutation({
    mutationFn: async (messageId: number) => {
      const res = await fetch(`/api/admin/ticket-messages/${messageId}`, {
        method: "DELETE",
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to delete message");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/tickets/${id}/full`] });
      toast.success(t("messageDeleted") || "Message deleted");
    },
    onError: () => {
      toast.error(t("failedToDeleteMessage") || "Failed to delete message");
    },
  });

  const handleEditMessage = (msgId: number, content: string) => {
    setEditingMessageId(msgId);
    setEditingMessageContent(content.replace(/<[^>]*>/g, ''));
  };

  const handleSaveEdit = () => {
    if (editingMessageId && editingMessageContent.trim()) {
      editMessageMutation.mutate({ 
        messageId: editingMessageId, 
        message: `<p>${editingMessageContent.trim()}</p>` 
      });
    }
  };

  const handleCancelEdit = () => {
    setEditingMessageId(null);
    setEditingMessageContent("");
  };

  const handleDeleteMessage = (msgId: number) => {
    if (confirm(t("confirmDeleteMessage") || "Are you sure you want to delete this message?")) {
      deleteMessageMutation.mutate(msgId);
    }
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
            <Link href="/admin/tickets">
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
      senderName: ticket.company?.name || "Customer",
    },
    ...ticket.messages,
  ];

  return (
    <DashboardLayout>
      <div className="p-4 md:p-6 max-w-5xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/admin/tickets">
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
          <Select value={newStatus || ticket.status} onValueChange={handleStatusChange}>
            <SelectTrigger 
              className={`w-44 font-medium ${
                (newStatus || ticket.status) === "open" ? "border-blue-500 text-blue-500" :
                (newStatus || ticket.status) === "in_progress" ? "border-yellow-500 text-yellow-500" :
                (newStatus || ticket.status) === "resolved" ? "border-green-500 text-green-500" :
                "border-gray-500 text-gray-500"
              }`} 
              data-testid="select-status"
            >
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${statusColors[newStatus || ticket.status] || "bg-blue-500"}`} />
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent className="bg-card border-border">
              <SelectItem value="open" className="focus:bg-blue-500/20">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  {t("ticketStatusOpen")}
                </div>
              </SelectItem>
              <SelectItem value="in_progress" className="focus:bg-yellow-500/20">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-yellow-500" />
                  {t("ticketStatusInprogress")}
                </div>
              </SelectItem>
              <SelectItem value="resolved" className="focus:bg-green-500/20">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-500" />
                  {t("ticketStatusResolved")}
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">{t("conversationHistory")}</CardTitle>
                <CardDescription>{t("conversationHistoryDescription")}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {allMessages.map((msg, index) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.isAdmin ? "justify-end" : "justify-start"} group`}
                      data-testid={`message-${msg.id}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-3 break-words overflow-hidden relative ${
                          msg.isAdmin
                            ? "bg-primary text-primary-foreground rounded-br-sm"
                            : "bg-secondary text-secondary-foreground rounded-bl-sm"
                        }`}
                      >
                        <div className={`flex items-center gap-2 mb-1 ${msg.isAdmin ? "justify-end" : ""}`}>
                          {!msg.isAdmin && <User className="h-3 w-3" />}
                          <span className="font-medium text-sm">{msg.senderName}</span>
                          {msg.isAdmin && <Shield className="h-3 w-3" />}
                        </div>
                        {editingMessageId === msg.id ? (
                          <div className="space-y-2">
                            <Textarea
                              value={editingMessageContent}
                              onChange={(e) => setEditingMessageContent(e.target.value)}
                              rows={3}
                              className="bg-background text-foreground"
                            />
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                onClick={handleSaveEdit}
                                disabled={editMessageMutation.isPending}
                              >
                                <Check className="h-3 w-3 mr-1" />
                                {t("save")}
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={handleCancelEdit}
                              >
                                <X className="h-3 w-3 mr-1" />
                                {t("cancel")}
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div 
                            className="text-sm leading-relaxed [&_p]:m-0"
                            dangerouslySetInnerHTML={{ __html: msg.message }}
                          />
                        )}
                        {msg.attachments && msg.attachments.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {msg.attachments.map((att, i) => (
                              <a
                                key={i}
                                href={`/api/tickets/attachment/download?url=${encodeURIComponent(att.url)}&name=${encodeURIComponent(att.name)}`}
                                download={att.name}
                                className={`flex items-center gap-1 text-xs px-2 py-1 rounded ${
                                  msg.isAdmin 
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
                        <div className={`text-xs mt-1 opacity-70 flex items-center gap-2 ${msg.isAdmin ? "justify-end" : ""}`}>
                          {formatDate(msg.createdAt)}
                          {msg.id > 0 && editingMessageId !== msg.id && (
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 ml-2">
                              <button
                                onClick={() => handleEditMessage(msg.id, msg.message)}
                                className={`p-1 rounded hover:bg-black/20 ${msg.isAdmin ? "text-primary-foreground" : "text-secondary-foreground"}`}
                                title={t("edit") || "Edit"}
                              >
                                <Pencil className="h-3 w-3" />
                              </button>
                              <button
                                onClick={() => handleDeleteMessage(msg.id)}
                                className={`p-1 rounded hover:bg-black/20 ${msg.isAdmin ? "text-primary-foreground" : "text-secondary-foreground"}`}
                                title={t("delete") || "Delete"}
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {ticket.status !== "resolved" && (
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

            {ticket.status === "resolved" && (
              <Card>
                <CardContent className="py-6 text-center text-muted-foreground">
                  {t("ticketStatusResolved")}
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  {t("company")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="font-medium">{ticket.company?.name || "Unknown"}</p>
                  <p className="text-sm text-muted-foreground">{ticket.company?.email}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  {t("ticketDetails")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="text-muted-foreground">{t("created")}:</span>
                    <p className="font-medium">{formatDate(ticket.createdAt)}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">{t("lastUpdated")}:</span>
                    <p className="font-medium">{formatDate(ticket.updatedAt)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {ticket.fileOrder && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Car className="h-5 w-5" />
                    {t("linkedFileOrder")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <span className="text-muted-foreground text-sm">{t("orderId")}:</span>
                      <p className="font-medium">#{ticket.fileOrder.id}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-sm">{t("vehicle")}:</span>
                      <p className="font-medium">{ticket.fileOrder.vehicleMake} {ticket.fileOrder.vehicleModel} {ticket.fileOrder.vehicleYear}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-sm">{t("status")}:</span>
                      <Badge variant="outline" className="ml-2">{t(ticket.fileOrder.status as any) || ticket.fileOrder.status}</Badge>
                    </div>
                    <Separator className="my-2" />
                    <div className="flex flex-col gap-2">
                      <Link href={`/admin/file-services/${ticket.fileOrder.id}`}>
                        <Button variant="outline" size="sm" className="w-full" data-testid="button-view-order">
                          {t("viewOrder")}
                        </Button>
                      </Link>
                      {ticket.fileOrder.fileUrl && (
                        <a href={ticket.fileOrder.fileUrl} download={ticket.fileOrder.fileName}>
                          <Button variant="outline" size="sm" className="w-full">
                            <Download className="h-4 w-4 mr-2" />
                            {t("originalFile")}
                          </Button>
                        </a>
                      )}
                      {ticket.fileOrder.modifiedFileUrl && (
                        <a href={ticket.fileOrder.modifiedFileUrl} download={ticket.fileOrder.modifiedFileName}>
                          <Button variant="outline" size="sm" className="w-full">
                            <Download className="h-4 w-4 mr-2" />
                            {t("modifiedFile")}
                          </Button>
                        </a>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

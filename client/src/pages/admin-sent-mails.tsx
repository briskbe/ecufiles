import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { usePageMeta } from "@/hooks/usePageMeta";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mail, Eye, Send, CheckCircle, XCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { formatDate } from "@/lib/date-utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { SentMail } from "@shared/schema";

interface SentMailWithDetails extends SentMail {
  templateName?: string;
  companyName?: string;
  previewHtmlContent?: string;
}

export default function AdminSentMails() {
  const { t } = useI18n();
  const [previewMail, setPreviewMail] = useState<SentMailWithDetails | null>(null);

  usePageMeta({ titleKey: "pageTitleAdminSentMails", indexable: false });

  const { data: sentMails = [], isLoading } = useQuery<SentMailWithDetails[]>({
    queryKey: ["/api/admin/sent-mails"],
    queryFn: async () => {
      const res = await fetch("/api/admin/sent-mails", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch sent mails");
      return res.json();
    },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "sent":
        return (
          <Badge variant="default" className="bg-green-600">
            <CheckCircle className="h-3 w-3 mr-1" />
            {t("sent")}
          </Badge>
        );
      case "failed":
        return (
          <Badge variant="destructive">
            <XCircle className="h-3 w-3 mr-1" />
            {t("failed")}
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold" data-testid="page-title">{t("sentMails")}</h1>
        <p className="text-muted-foreground mt-1 text-sm md:text-base">{t("viewSentEmails")}</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      ) : sentMails.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Send className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">{t("noSentMails")}</h3>
            <p className="text-muted-foreground text-center">{t("noSentMailsDescription")}</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <Table className="min-w-[700px]">
              <TableHeader>
                <TableRow>
                  <TableHead>{t("recipient")}</TableHead>
                  <TableHead>{t("subject")}</TableHead>
                  <TableHead>{t("template")}</TableHead>
                  <TableHead>{t("status")}</TableHead>
                  <TableHead>{t("sentAt")}</TableHead>
                  <TableHead className="w-[80px]">{t("actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sentMails.map((mail) => (
                  <TableRow key={mail.id} data-testid={`row-mail-${mail.id}`}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{mail.recipientEmail}</div>
                        {mail.recipientName && (
                          <div className="text-sm text-muted-foreground">{mail.recipientName}</div>
                        )}
                        {mail.companyName && (
                          <div className="text-xs text-muted-foreground">{mail.companyName}</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[250px] truncate">{mail.subject}</TableCell>
                    <TableCell>
                      {mail.templateName ? (
                        <Badge variant="outline">{mail.templateName}</Badge>
                      ) : (
                        <span className="text-muted-foreground text-sm">{t("customEmail")}</span>
                      )}
                    </TableCell>
                    <TableCell>{getStatusBadge(mail.status)}</TableCell>
                    <TableCell className="text-sm">{formatDate(mail.sentAt)}</TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setPreviewMail(mail)}
                        data-testid={`button-view-${mail.id}`}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}

      <Dialog open={previewMail !== null} onOpenChange={() => setPreviewMail(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              {t("emailDetails")}
            </DialogTitle>
          </DialogHeader>
          {previewMail && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-muted-foreground">{t("to")}:</span>
                  <div>{previewMail.recipientName ? `${previewMail.recipientName} <${previewMail.recipientEmail}>` : previewMail.recipientEmail}</div>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">{t("sentAt")}:</span>
                  <div>{formatDate(previewMail.sentAt)}</div>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">{t("status")}:</span>
                  <div className="mt-1">{getStatusBadge(previewMail.status)}</div>
                </div>
                {previewMail.templateName && (
                  <div>
                    <span className="font-medium text-muted-foreground">{t("template")}:</span>
                    <div>{previewMail.templateName}</div>
                  </div>
                )}
              </div>
              
              {previewMail.errorMessage && (
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                  <span className="font-medium text-destructive">{t("error")}:</span>
                  <div className="text-sm text-destructive">{previewMail.errorMessage}</div>
                </div>
              )}
              
              <div>
                <span className="font-medium text-muted-foreground">{t("subject")}:</span>
                <div className="font-medium mt-1">{previewMail.subject}</div>
              </div>
              
              <div>
                <span className="font-medium text-muted-foreground">{t("content")}:</span>
                <div 
                  className="border rounded-md mt-2 bg-white text-black overflow-hidden"
                  dangerouslySetInnerHTML={{ __html: previewMail.previewHtmlContent || previewMail.htmlContent }}
                />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}

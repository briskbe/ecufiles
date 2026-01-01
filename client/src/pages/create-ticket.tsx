import { useState, useRef, useMemo } from "react";
import { useLocation } from "wouter";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Upload, FileText, Loader2, ArrowLeft, Car, Download, ExternalLink, X, Search, Check, ChevronDown, Clock, CheckCircle2, AlertCircle, Settings2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import type { FileOrder } from "@shared/schema";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { gtmSupportTicketCreated } from "@/lib/gtm";
import { cn } from "@/lib/utils";

const TICKET_CATEGORIES = [
  { value: "general", label: "ticketCategoryGeneral" },
  { value: "technical", label: "ticketCategoryTechnical" },
  { value: "billing", label: "ticketCategoryBilling" },
];

function RichTextEditor({ content, onChange, placeholder }: { content: string; onChange: (content: string) => void; placeholder?: string }) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: placeholder || "Write your message here...",
      }),
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: "prose prose-sm prose-invert dark:prose-invert max-w-none min-h-[200px] focus:outline-none p-4 [&_strong]:font-bold [&_em]:italic [&_ul]:list-disc [&_ul]:ml-4 [&_ol]:list-decimal [&_ol]:ml-4 [&_li]:my-1",
      },
    },
  });

  if (!editor) {
    return null;
  }

  return (
    <div className="border rounded-md overflow-hidden">
      <div className="flex gap-1 p-2 border-b bg-muted/50">
        <Button
          type="button"
          variant={editor.isActive("bold") ? "secondary" : "ghost"}
          size="sm"
          onClick={() => editor.chain().focus().toggleBold().run()}
          data-testid="button-bold"
        >
          <strong>B</strong>
        </Button>
        <Button
          type="button"
          variant={editor.isActive("italic") ? "secondary" : "ghost"}
          size="sm"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          data-testid="button-italic"
        >
          <em>I</em>
        </Button>
        <Button
          type="button"
          variant={editor.isActive("bulletList") ? "secondary" : "ghost"}
          size="sm"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          data-testid="button-bullet-list"
        >
          • List
        </Button>
        <Button
          type="button"
          variant={editor.isActive("orderedList") ? "secondary" : "ghost"}
          size="sm"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          data-testid="button-ordered-list"
        >
          1. List
        </Button>
      </div>
      <EditorContent editor={editor} data-testid="editor-content" />
    </div>
  );
}

export default function CreateTicket() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { t } = useI18n();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  usePageMeta({ titleKey: "pageTitleCreateTicket", indexable: false });

  const [ticketType, setTicketType] = useState<"fileservice" | "general">("general");
  const [selectedFileOrder, setSelectedFileOrder] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [attachments, setAttachments] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fileOrderOpen, setFileOrderOpen] = useState(false);
  const [fileOrderSearch, setFileOrderSearch] = useState("");

  const { data: fileOrders = [], isLoading: loadingOrders } = useQuery<FileOrder[]>({
    queryKey: ["/api/files"],
    queryFn: async () => {
      const res = await fetch("/api/files", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch file orders");
      return res.json();
    },
    enabled: !!user,
  });

  const { recentOrders, olderOrders } = useMemo(() => {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const filtered = fileOrders.filter(order => {
      if (!fileOrderSearch) return true;
      const searchLower = fileOrderSearch.toLowerCase();
      return (
        order.id.toString().includes(searchLower) ||
        order.vehicleMake?.toLowerCase().includes(searchLower) ||
        order.vehicleModel?.toLowerCase().includes(searchLower) ||
        order.status?.toLowerCase().includes(searchLower)
      );
    });
    
    const recent = filtered.filter(order => {
      const orderDate = order.createdAt ? new Date(order.createdAt) : new Date(0);
      return orderDate >= sevenDaysAgo;
    });
    
    const older = filtered.filter(order => {
      const orderDate = order.createdAt ? new Date(order.createdAt) : new Date(0);
      return orderDate < sevenDaysAgo;
    });
    
    return { recentOrders: recent, olderOrders: older };
  }, [fileOrders, fileOrderSearch]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/30"><CheckCircle2 className="h-3 w-3 mr-1" />{t("completed")}</Badge>;
      case "processing":
        return <Badge variant="outline" className="bg-yellow-500/10 text-yellow-500 border-yellow-500/30"><Settings2 className="h-3 w-3 mr-1 animate-spin" />{t("processing")}</Badge>;
      case "pending":
        return <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/30"><Clock className="h-3 w-3 mr-1" />{t("pending")}</Badge>;
      case "cancelled":
        return <Badge variant="outline" className="bg-red-500/10 text-red-500 border-red-500/30"><AlertCircle className="h-3 w-3 mr-1" />{t("cancelled")}</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formatOrderDate = (dateStr: string | Date | null | undefined) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  const hasFileOrders = fileOrders.length > 0;
  const selectedOrder = fileOrders.find(o => o.id.toString() === selectedFileOrder);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newFiles = Array.from(files);
      setAttachments(prev => [...prev, ...newFiles].slice(0, 5));
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!subject.trim() || !message.trim()) {
      toast({
        title: t("error"),
        description: t("ticketRequiredFields"),
        variant: "destructive",
      });
      return;
    }

    if (ticketType === "general" && !category) {
      toast({
        title: t("error"),
        description: t("ticketSelectCategory"),
        variant: "destructive",
      });
      return;
    }

    if (ticketType === "fileservice" && !selectedFileOrder) {
      toast({
        title: t("error"),
        description: t("ticketSelectFile"),
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("subject", subject.trim());
      formData.append("message", message);
      formData.append("category", ticketType === "fileservice" ? "fileservice" : category);
      
      if (ticketType === "fileservice" && selectedFileOrder) {
        formData.append("fileOrderId", selectedFileOrder);
      }

      attachments.forEach(file => {
        formData.append("attachments", file);
      });

      const response = await fetch("/api/tickets", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to create ticket");
      }

      gtmSupportTicketCreated(subject.trim());
      
      toast({
        title: t("success"),
        description: t("ticketCreatedSuccess"),
      });

      queryClient.invalidateQueries({ queryKey: ["/api/tickets"] });
      setLocation("/tickets");
    } catch (error: any) {
      toast({
        title: t("error"),
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="p-4 md:p-6 max-w-4xl mx-auto">
        <div className="mb-6">
          <Link href="/tickets">
            <Button variant="ghost" size="sm" className="mb-4" data-testid="button-back">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t("backToTickets")}
            </Button>
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold" data-testid="text-page-title">{t("createTicket")}</h1>
          <p className="text-muted-foreground mt-1">{t("createTicketDescription")}</p>
        </div>

        <form onSubmit={handleSubmit}>
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>{t("ticketType")}</CardTitle>
              <CardDescription>{t("ticketTypeDescription")}</CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup
                value={ticketType}
                onValueChange={(value) => {
                  setTicketType(value as "fileservice" | "general");
                  setCategory("");
                  setSelectedFileOrder("");
                }}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                <div className="flex items-start space-x-3">
                  <RadioGroupItem value="fileservice" id="fileservice" data-testid="radio-fileservice" />
                  <Label htmlFor="fileservice" className="cursor-pointer">
                    <div className="font-medium">{t("ticketAboutFileservice")}</div>
                    <div className="text-sm text-muted-foreground">{t("ticketAboutFileserviceDesc")}</div>
                  </Label>
                </div>
                <div className="flex items-start space-x-3">
                  <RadioGroupItem value="general" id="general" data-testid="radio-general" />
                  <Label htmlFor="general" className="cursor-pointer">
                    <div className="font-medium">{t("ticketGeneralInquiry")}</div>
                    <div className="text-sm text-muted-foreground">{t("ticketGeneralInquiryDesc")}</div>
                  </Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

          {ticketType === "fileservice" && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>{t("selectFileOrder")}</CardTitle>
                <CardDescription>{t("selectFileOrderDescription")}</CardDescription>
              </CardHeader>
              <CardContent>
                {loadingOrders ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : !hasFileOrders ? (
                  <div className="text-center py-8">
                    <Car className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                    <p className="text-muted-foreground">{t("noFileOrdersYet")}</p>
                    <Link href="/files/new">
                      <Button variant="outline" className="mt-4" data-testid="button-create-file-order">
                        {t("createFileOrder")}
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <>
                    <Popover open={fileOrderOpen} onOpenChange={setFileOrderOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={fileOrderOpen}
                          className="w-full justify-between h-auto min-h-[44px] py-2"
                          data-testid="select-file-order"
                        >
                          {selectedOrder ? (
                            <div className="flex items-center gap-3 text-left">
                              <Car className="h-4 w-4 text-primary shrink-0" />
                              <div className="flex flex-col items-start">
                                <span className="font-medium">#{selectedOrder.id} - {selectedOrder.vehicleMake} {selectedOrder.vehicleModel}</span>
                                <span className="text-xs text-muted-foreground">{selectedOrder.engine}</span>
                              </div>
                              {getStatusBadge(selectedOrder.status)}
                            </div>
                          ) : (
                            <span className="text-muted-foreground flex items-center gap-2">
                              <Search className="h-4 w-4" />
                              {t("selectFileOrderPlaceholder")}
                            </span>
                          )}
                          <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                        <Command shouldFilter={false}>
                          <CommandInput 
                            placeholder={t("searchFileOrders")} 
                            value={fileOrderSearch}
                            onValueChange={setFileOrderSearch}
                            data-testid="input-search-file-order"
                          />
                          <CommandList>
                            <ScrollArea className="max-h-[300px]">
                              <CommandEmpty className="py-6 text-center text-sm text-muted-foreground">
                                {t("noFileOrdersFound")}
                              </CommandEmpty>
                              
                              {recentOrders.length > 0 && (
                                <CommandGroup heading={t("recentOrders")}>
                                  {recentOrders.map((order) => (
                                    <CommandItem
                                      key={order.id}
                                      value={order.id.toString()}
                                      onSelect={() => {
                                        setSelectedFileOrder(order.id.toString());
                                        setFileOrderOpen(false);
                                        setFileOrderSearch("");
                                      }}
                                      className="cursor-pointer"
                                      data-testid={`option-file-order-${order.id}`}
                                    >
                                      <div className="flex items-start gap-3 w-full py-1">
                                        <div className={cn(
                                          "shrink-0 w-8 h-8 rounded-lg flex items-center justify-center",
                                          selectedFileOrder === order.id.toString() 
                                            ? "bg-primary text-primary-foreground" 
                                            : "bg-muted"
                                        )}>
                                          <Car className="h-4 w-4" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                          <div className="flex items-center gap-2 flex-wrap">
                                            <span className="font-medium">#{order.id}</span>
                                            <span className="text-foreground">{order.vehicleMake} {order.vehicleModel}</span>
                                            {getStatusBadge(order.status)}
                                          </div>
                                          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                                            <span>{order.engine}</span>
                                            {order.tuningStage && <span>• {order.tuningStage}</span>}
                                            {order.createdAt && <span>• {formatOrderDate(order.createdAt)}</span>}
                                          </div>
                                        </div>
                                        {selectedFileOrder === order.id.toString() && (
                                          <Check className="h-4 w-4 text-primary shrink-0" />
                                        )}
                                      </div>
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              )}
                              
                              {recentOrders.length > 0 && olderOrders.length > 0 && (
                                <CommandSeparator />
                              )}
                              
                              {olderOrders.length > 0 && (
                                <CommandGroup heading={t("olderOrders")}>
                                  {olderOrders.map((order) => (
                                    <CommandItem
                                      key={order.id}
                                      value={order.id.toString()}
                                      onSelect={() => {
                                        setSelectedFileOrder(order.id.toString());
                                        setFileOrderOpen(false);
                                        setFileOrderSearch("");
                                      }}
                                      className="cursor-pointer"
                                      data-testid={`option-file-order-${order.id}`}
                                    >
                                      <div className="flex items-start gap-3 w-full py-1">
                                        <div className={cn(
                                          "shrink-0 w-8 h-8 rounded-lg flex items-center justify-center",
                                          selectedFileOrder === order.id.toString() 
                                            ? "bg-primary text-primary-foreground" 
                                            : "bg-muted"
                                        )}>
                                          <Car className="h-4 w-4" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                          <div className="flex items-center gap-2 flex-wrap">
                                            <span className="font-medium">#{order.id}</span>
                                            <span className="text-foreground">{order.vehicleMake} {order.vehicleModel}</span>
                                            {getStatusBadge(order.status)}
                                          </div>
                                          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                                            <span>{order.engine}</span>
                                            {order.tuningStage && <span>• {order.tuningStage}</span>}
                                            {order.createdAt && <span>• {formatOrderDate(order.createdAt)}</span>}
                                          </div>
                                        </div>
                                        {selectedFileOrder === order.id.toString() && (
                                          <Check className="h-4 w-4 text-primary shrink-0" />
                                        )}
                                      </div>
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              )}
                            </ScrollArea>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>

                    {selectedOrder && (
                      <div className="mt-4 p-4 bg-muted/50 rounded-lg space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium">{selectedOrder.vehicleMake} {selectedOrder.vehicleModel}</h4>
                            <p className="text-sm text-muted-foreground">
                              {selectedOrder.vehicleGeneration} • {selectedOrder.engine}
                            </p>
                          </div>
                          <Link href={`/files/${selectedOrder.id}`}>
                            <Button variant="outline" size="sm" data-testid="button-view-file-order">
                              <ExternalLink className="h-4 w-4 mr-2" />
                              {t("viewOrder")}
                            </Button>
                          </Link>
                        </div>

                        <Separator />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {selectedOrder.originalFileUrl && (
                            <div className="flex items-center gap-3 p-3 bg-background rounded-lg border">
                              <FileText className="h-8 w-8 text-blue-500" />
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm truncate">{t("originalFile")}</p>
                                <p className="text-xs text-muted-foreground truncate">{selectedOrder.originalFileName}</p>
                              </div>
                              <a href={selectedOrder.originalFileUrl} download>
                                <Button variant="ghost" size="icon" data-testid="button-download-original">
                                  <Download className="h-4 w-4" />
                                </Button>
                              </a>
                            </div>
                          )}

                          {selectedOrder.modifiedFileUrl && (
                            <div className="flex items-center gap-3 p-3 bg-background rounded-lg border">
                              <FileText className="h-8 w-8 text-green-500" />
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm truncate">{t("modifiedFile")}</p>
                                <p className="text-xs text-muted-foreground truncate">{selectedOrder.modifiedFileName}</p>
                              </div>
                              <a href={selectedOrder.modifiedFileUrl} download>
                                <Button variant="ghost" size="icon" data-testid="button-download-modified">
                                  <Download className="h-4 w-4" />
                                </Button>
                              </a>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {ticketType === "general" && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>{t("ticketCategory")}</CardTitle>
                <CardDescription>{t("ticketCategoryDescription")}</CardDescription>
              </CardHeader>
              <CardContent>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger data-testid="select-category">
                    <SelectValue placeholder={t("selectCategory")} />
                  </SelectTrigger>
                  <SelectContent>
                    {TICKET_CATEGORIES.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {t(cat.label as any)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>
          )}

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>{t("ticketDetails")}</CardTitle>
              <CardDescription>{t("ticketDetailsDescription")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="subject">{t("ticketSubject")} *</Label>
                <Input
                  id="subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={t("ticketSubjectPlaceholder")}
                  className="mt-1.5"
                  data-testid="input-subject"
                />
              </div>

              <div>
                <Label>{t("ticketMessage")} *</Label>
                <div className="mt-1.5">
                  <RichTextEditor
                    content={message}
                    onChange={setMessage}
                    placeholder={t("ticketMessagePlaceholder")}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>{t("ticketAttachments")}</CardTitle>
              <CardDescription>{t("ticketAttachmentsDescription")}</CardDescription>
            </CardHeader>
            <CardContent>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,.pdf,.doc,.docx,.txt,.zip,.bin,.ori,.mod"
                onChange={handleFileSelect}
                className="hidden"
              />

              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
                data-testid="dropzone-attachments"
              >
                <Upload className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                <p className="font-medium">{t("clickToUpload")}</p>
                <p className="text-sm text-muted-foreground">{t("maxFiles5")}</p>
              </div>

              {attachments.length > 0 && (
                <div className="mt-4 space-y-2">
                  {attachments.map((file, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                      <FileText className="h-5 w-5 text-muted-foreground" />
                      <span className="flex-1 truncate text-sm">{file.name}</span>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {file.size < 1024 * 1024 
                          ? `${(file.size / 1024).toFixed(1)} KB`
                          : `${(file.size / (1024 * 1024)).toFixed(1)} MB`}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeAttachment(index)}
                        data-testid={`button-remove-attachment-${index}`}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex justify-end gap-3">
            <Link href="/tickets">
              <Button type="button" variant="outline" data-testid="button-cancel">
                {t("cancel")}
              </Button>
            </Link>
            <Button type="submit" disabled={isSubmitting} data-testid="button-submit">
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t("submitting")}
                </>
              ) : (
                t("submitTicket")
              )}
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}

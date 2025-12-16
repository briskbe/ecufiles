import { useEffect } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n";

export default function NotFound() {
  const { t } = useI18n();
  const [, setLocation] = useLocation();

  useEffect(() => {
    toast.error(t("pageNotFound") || "Page not found");
    setLocation("/");
  }, [setLocation, t]);

  return null;
}

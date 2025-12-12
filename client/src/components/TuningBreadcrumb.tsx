import { Link } from "wouter";
import { ChevronRight, Home } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface TuningBreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function TuningBreadcrumb({ items, className = "" }: TuningBreadcrumbProps) {
  const { t } = useI18n();
  
  return (
    <nav className={`flex items-center gap-2 text-sm text-gray-400 mb-8 flex-wrap ${className}`} data-testid="breadcrumb">
      <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
        <Home className="w-4 h-4" />
        <span>{t("home") || "Home"}</span>
      </Link>
      {items.map((item, index) => (
        <span key={index} className="flex items-center gap-2">
          <ChevronRight className="w-4 h-4" />
          {item.href ? (
            <Link href={item.href} className="hover:text-primary transition-colors">
              {item.label}
            </Link>
          ) : (
            <span className="text-primary">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

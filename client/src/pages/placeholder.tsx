import { useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wrench, Construction } from "lucide-react";

export default function PlaceholderPage() {
  useEffect(() => {
    let metaRobots = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (!metaRobots) {
      metaRobots = document.createElement("meta");
      metaRobots.name = "robots";
      document.head.appendChild(metaRobots);
    }
    metaRobots.content = "noindex, nofollow";
    return () => {
      const existingMeta = document.querySelector('meta[name="robots"]');
      if (existingMeta) existingMeta.remove();
    };
  }, []);

  return (
    <DashboardLayout>
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4">
        <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center">
          <Construction className="h-10 w-10 text-muted-foreground" />
        </div>
        <h1 className="text-2xl font-bold">Under Construction</h1>
        <p className="text-muted-foreground max-w-md">
          This feature is currently being built. Please check back later or contact support for assistance.
        </p>
      </div>
    </DashboardLayout>
  );
}
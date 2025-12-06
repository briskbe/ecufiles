import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Clock, Save } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useToast } from "@/hooks/use-toast";

interface OpeningHoursData {
  id?: number;
  dayOfWeek: number;
  openTime: string | null;
  closeTime: string | null;
  isClosed: boolean;
}

const DAYS = [
  { key: "monday", dayOfWeek: 1 },
  { key: "tuesday", dayOfWeek: 2 },
  { key: "wednesday", dayOfWeek: 3 },
  { key: "thursday", dayOfWeek: 4 },
  { key: "friday", dayOfWeek: 5 },
  { key: "saturday", dayOfWeek: 6 },
  { key: "sunday", dayOfWeek: 0 },
];

const DEFAULT_HOURS: OpeningHoursData[] = DAYS.map(day => ({
  dayOfWeek: day.dayOfWeek,
  openTime: day.dayOfWeek >= 1 && day.dayOfWeek <= 5 ? "09:00" : null,
  closeTime: day.dayOfWeek >= 1 && day.dayOfWeek <= 5 ? "18:00" : null,
  isClosed: day.dayOfWeek === 0 || day.dayOfWeek === 6,
}));

export default function AdminOpeningHours() {
  const { t } = useI18n();
  const { toast } = useToast();
  const [hours, setHours] = useState<OpeningHoursData[]>(DEFAULT_HOURS);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState<number | null>(null);

  useEffect(() => {
    const fetchHours = async () => {
      try {
        const res = await fetch("/api/admin/opening-hours", { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          if (data.length > 0) {
            const merged = DEFAULT_HOURS.map(defaultDay => {
              const saved = data.find((d: OpeningHoursData) => d.dayOfWeek === defaultDay.dayOfWeek);
              return saved || defaultDay;
            });
            setHours(merged);
          }
        }
      } catch (error) {
        console.error("Failed to fetch opening hours:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHours();
  }, []);

  const updateDay = (dayOfWeek: number, field: keyof OpeningHoursData, value: string | boolean) => {
    setHours(prev => prev.map(h => 
      h.dayOfWeek === dayOfWeek ? { ...h, [field]: value } : h
    ));
  };

  const saveDay = async (dayOfWeek: number) => {
    const day = hours.find(h => h.dayOfWeek === dayOfWeek);
    if (!day) return;

    setIsSaving(dayOfWeek);
    try {
      const res = await fetch("/api/admin/opening-hours", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(day),
      });

      if (res.ok) {
        toast({ title: t("success"), description: t("hoursSaved") });
      } else {
        const error = await res.json();
        toast({ title: t("error"), description: error.message, variant: "destructive" });
      }
    } catch (error) {
      toast({ title: t("error"), description: "Failed to save", variant: "destructive" });
    } finally {
      setIsSaving(null);
    }
  };

  const saveAll = async () => {
    setIsSaving(-1);
    try {
      for (const day of hours) {
        await fetch("/api/admin/opening-hours", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(day),
        });
      }
      toast({ title: t("success"), description: t("allHoursSaved") });
    } catch (error) {
      toast({ title: t("error"), description: "Failed to save", variant: "destructive" });
    } finally {
      setIsSaving(null);
    }
  };

  const getDayName = (key: string) => {
    const dayTranslations: Record<string, string> = {
      monday: t("monday"),
      tuesday: t("tuesday"),
      wednesday: t("wednesday"),
      thursday: t("thursday"),
      friday: t("friday"),
      saturday: t("saturday"),
      sunday: t("sunday"),
    };
    return dayTranslations[key] || key;
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold" data-testid="page-title">{t("openingHours")}</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">{t("manageOpeningHours")}</p>
        </div>
        <Button onClick={saveAll} disabled={isSaving !== null} data-testid="button-save-all">
          <Save className="h-4 w-4 mr-2" />
          {isSaving === -1 ? t("saving") : t("saveAll")}
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {DAYS.map(day => {
            const dayData = hours.find(h => h.dayOfWeek === day.dayOfWeek);
            if (!dayData) return null;

            const isWeekend = day.dayOfWeek === 0 || day.dayOfWeek === 6;

            return (
              <Card 
                key={day.dayOfWeek} 
                className={`${isWeekend ? 'border-orange-500/30' : ''} ${dayData.isClosed ? 'opacity-75' : ''}`}
                data-testid={`card-day-${day.dayOfWeek}`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Clock className={`h-5 w-5 ${dayData.isClosed ? 'text-muted-foreground' : 'text-primary'}`} />
                      {getDayName(day.key)}
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Label htmlFor={`closed-${day.dayOfWeek}`} className="text-sm text-muted-foreground">
                        {t("closed")}
                      </Label>
                      <Switch
                        id={`closed-${day.dayOfWeek}`}
                        checked={dayData.isClosed}
                        onCheckedChange={(checked) => updateDay(day.dayOfWeek, "isClosed", checked)}
                        data-testid={`switch-closed-${day.dayOfWeek}`}
                      />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {!dayData.isClosed && (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor={`open-${day.dayOfWeek}`}>{t("openTime")}</Label>
                        <input
                          type="time"
                          id={`open-${day.dayOfWeek}`}
                          value={dayData.openTime || "09:00"}
                          onChange={(e) => updateDay(day.dayOfWeek, "openTime", e.target.value)}
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          data-testid={`input-open-${day.dayOfWeek}`}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`close-${day.dayOfWeek}`}>{t("closeTime")}</Label>
                        <input
                          type="time"
                          id={`close-${day.dayOfWeek}`}
                          value={dayData.closeTime || "18:00"}
                          onChange={(e) => updateDay(day.dayOfWeek, "closeTime", e.target.value)}
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          data-testid={`input-close-${day.dayOfWeek}`}
                        />
                      </div>
                    </div>
                  )}
                  
                  {dayData.isClosed && (
                    <div className="text-center py-4 text-muted-foreground">
                      <p className="text-sm">{t("closedOnThisDay")}</p>
                    </div>
                  )}

                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    onClick={() => saveDay(day.dayOfWeek)}
                    disabled={isSaving !== null}
                    data-testid={`button-save-${day.dayOfWeek}`}
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {isSaving === day.dayOfWeek ? t("saving") : t("saveHours")}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { usePageMeta } from "@/hooks/usePageMeta";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Clock, Save, Sun, Moon, Calendar, CheckCircle2, XCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

interface OpeningHoursData {
  id?: number;
  dayOfWeek: number;
  openTime: string | null;
  closeTime: string | null;
  isClosed: boolean;
}

const DAYS = [
  { key: "monday", dayOfWeek: 1, icon: "M", color: "from-blue-500 to-blue-600" },
  { key: "tuesday", dayOfWeek: 2, icon: "T", color: "from-indigo-500 to-indigo-600" },
  { key: "wednesday", dayOfWeek: 3, icon: "W", color: "from-violet-500 to-violet-600" },
  { key: "thursday", dayOfWeek: 4, icon: "T", color: "from-purple-500 to-purple-600" },
  { key: "friday", dayOfWeek: 5, icon: "F", color: "from-pink-500 to-pink-600" },
  { key: "saturday", dayOfWeek: 6, icon: "S", color: "from-orange-500 to-orange-600" },
  { key: "sunday", dayOfWeek: 0, icon: "S", color: "from-amber-500 to-amber-600" },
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

  usePageMeta({ titleKey: "pageTitleAdminOpeningHours", indexable: false });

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

  const openDaysCount = hours.filter(h => !h.isClosed).length;
  const closedDaysCount = hours.filter(h => h.isClosed).length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-3" data-testid="page-title">
              <div className="p-2 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20">
                <Calendar className="h-6 w-6 text-primary" />
              </div>
              {t("openingHours")}
            </h1>
            <p className="text-muted-foreground mt-2 text-sm md:text-base">{t("manageOpeningHours")}</p>
          </div>
          <Button 
            onClick={saveAll} 
            disabled={isSaving !== null} 
            data-testid="button-save-all"
            className="bg-gradient-to-r from-primary to-yellow-600 text-black font-semibold hover:opacity-90 transition-opacity"
          >
            <Save className="h-4 w-4 mr-2" />
            {isSaving === -1 ? t("saving") : t("saveAll")}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 border-emerald-500/20">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-emerald-500/20">
                <CheckCircle2 className="h-6 w-6 text-emerald-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t("openDays") || "Open Days"}</p>
                <p className="text-2xl font-bold text-emerald-500">{openDaysCount}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-red-500/10 to-red-600/5 border-red-500/20">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-red-500/20">
                <XCircle className="h-6 w-6 text-red-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t("closedDays") || "Closed Days"}</p>
                <p className="text-2xl font-bold text-red-500">{closedDaysCount}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/20">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-blue-500/20">
                <Clock className="h-6 w-6 text-blue-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t("weeklySchedule") || "Weekly Schedule"}</p>
                <p className="text-2xl font-bold text-blue-500">7 {t("days") || "Days"}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-primary/30 animate-pulse" />
              <div className="absolute inset-0 w-16 h-16 rounded-full border-4 border-transparent border-t-primary animate-spin" />
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {DAYS.map((day, index) => {
              const dayData = hours.find(h => h.dayOfWeek === day.dayOfWeek);
              if (!dayData) return null;

              const isWeekend = day.dayOfWeek === 0 || day.dayOfWeek === 6;

              return (
                <motion.div
                  key={day.dayOfWeek}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card 
                    className={`overflow-hidden transition-all duration-300 hover:shadow-lg ${
                      dayData.isClosed 
                        ? 'bg-muted/30 border-muted' 
                        : 'bg-card hover:border-primary/30'
                    }`}
                    data-testid={`card-day-${day.dayOfWeek}`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center gap-4 p-4">
                      <div className="flex items-center gap-4 flex-1">
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${day.color} flex items-center justify-center shadow-lg ${dayData.isClosed ? 'opacity-50' : ''}`}>
                          <span className="text-white font-bold text-lg">{day.icon}</span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className={`font-semibold text-lg ${dayData.isClosed ? 'text-muted-foreground' : ''}`}>
                              {getDayName(day.key)}
                            </h3>
                            {isWeekend && (
                              <span className="text-xs px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-500 font-medium">
                                {t("weekend") || "Weekend"}
                              </span>
                            )}
                          </div>
                          {!dayData.isClosed ? (
                            <div className="flex items-center gap-2 mt-1">
                              <Sun className="h-4 w-4 text-amber-500" />
                              <span className="text-sm text-muted-foreground">
                                {dayData.openTime || "09:00"}
                              </span>
                              <span className="text-muted-foreground">-</span>
                              <Moon className="h-4 w-4 text-indigo-500" />
                              <span className="text-sm text-muted-foreground">
                                {dayData.closeTime || "18:00"}
                              </span>
                            </div>
                          ) : (
                            <p className="text-sm text-red-500 flex items-center gap-1 mt-1">
                              <XCircle className="h-4 w-4" />
                              {t("closedOnThisDay")}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-4 md:gap-6">
                        {!dayData.isClosed && (
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                              <Label htmlFor={`open-${day.dayOfWeek}`} className="text-xs text-muted-foreground whitespace-nowrap">
                                {t("openTime")}
                              </Label>
                              <input
                                type="time"
                                id={`open-${day.dayOfWeek}`}
                                value={dayData.openTime || "09:00"}
                                onChange={(e) => updateDay(day.dayOfWeek, "openTime", e.target.value)}
                                className="h-9 w-[110px] rounded-lg border border-input bg-background px-3 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                data-testid={`input-open-${day.dayOfWeek}`}
                              />
                            </div>
                            <div className="flex items-center gap-2">
                              <Label htmlFor={`close-${day.dayOfWeek}`} className="text-xs text-muted-foreground whitespace-nowrap">
                                {t("closeTime")}
                              </Label>
                              <input
                                type="time"
                                id={`close-${day.dayOfWeek}`}
                                value={dayData.closeTime || "18:00"}
                                onChange={(e) => updateDay(day.dayOfWeek, "closeTime", e.target.value)}
                                className="h-9 w-[110px] rounded-lg border border-input bg-background px-3 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                data-testid={`input-close-${day.dayOfWeek}`}
                              />
                            </div>
                          </div>
                        )}

                        <div className="flex items-center gap-3 pl-3 border-l border-border">
                          <div className="flex items-center gap-2">
                            <Switch
                              id={`closed-${day.dayOfWeek}`}
                              checked={dayData.isClosed}
                              onCheckedChange={(checked) => updateDay(day.dayOfWeek, "isClosed", checked)}
                              data-testid={`switch-closed-${day.dayOfWeek}`}
                            />
                            <Label htmlFor={`closed-${day.dayOfWeek}`} className="text-sm font-medium cursor-pointer">
                              {t("closed")}
                            </Label>
                          </div>
                          
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => saveDay(day.dayOfWeek)}
                            disabled={isSaving !== null}
                            className="min-w-[80px]"
                            data-testid={`button-save-${day.dayOfWeek}`}
                          >
                            {isSaving === day.dayOfWeek ? (
                              <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <>
                                <Save className="h-4 w-4 mr-1" />
                                {t("save") || "Save"}
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

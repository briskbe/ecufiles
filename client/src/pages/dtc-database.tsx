import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "@/lib/i18n";
import { usePageMeta } from "@/hooks/usePageMeta";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search, Database, Car, AlertTriangle, Info, Loader2 } from "lucide-react";

interface DTCResult {
  code: string;
  description: string;
}

interface DTCStats {
  totalCodes: number;
  categories: {
    B: number;
    C: number;
    P: number;
    U: number;
  };
}

export default function DTCDatabase() {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  usePageMeta({ titleKey: "pageTitleDtcDatabase", indexable: false });

  const { data: stats } = useQuery<DTCStats>({
    queryKey: ["/api/dtc/stats"],
  });

  const { data: searchResults, isLoading } = useQuery<{ results: DTCResult[]; total: number }>({
    queryKey: ["/api/dtc/search", debouncedQuery],
    queryFn: async () => {
      if (!debouncedQuery) return { results: [], total: 0 };
      const res = await fetch(`/api/dtc/search?q=${encodeURIComponent(debouncedQuery)}`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to search");
      return res.json();
    },
    enabled: debouncedQuery.length > 0,
  });

  const handleSearch = () => {
    setDebouncedQuery(searchQuery);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const getCategoryInfo = (code: string) => {
    const prefix = code.charAt(0).toUpperCase();
    switch (prefix) {
      case "P":
        return { label: "Powertrain", color: "bg-blue-500/10 text-blue-600 border-blue-500/30" };
      case "B":
        return { label: "Body", color: "bg-purple-500/10 text-purple-600 border-purple-500/30" };
      case "C":
        return { label: "Chassis", color: "bg-orange-500/10 text-orange-600 border-orange-500/30" };
      case "U":
        return { label: "Network", color: "bg-green-500/10 text-green-600 border-green-500/30" };
      default:
        return { label: "Other", color: "bg-gray-500/10 text-gray-600 border-gray-500/30" };
    }
  };

  return (
    <DashboardLayout>
      <div className="p-4 md:p-6 lg:p-8 space-y-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-3">
            <Database className="h-7 w-7 text-primary" />
            {t("dtcDatabase")}
          </h1>
          <p className="text-muted-foreground">{t("dtcDatabaseDescription")}</p>
        </div>

        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-primary">{stats.totalCodes.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">{t("totalCodes")}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-blue-600">{stats.categories.P.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Powertrain (P)</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-purple-600">{stats.categories.B.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Body (B)</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-orange-600">{stats.categories.C.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Chassis (C)</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-green-600">{stats.categories.U.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Network (U)</p>
              </CardContent>
            </Card>
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              {t("searchDTCCodes")}
            </CardTitle>
            <CardDescription>{t("searchDTCDescription")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input
                placeholder={t("dtcSearchPlaceholder")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1"
                data-testid="input-dtc-search"
              />
              <Button onClick={handleSearch} data-testid="button-dtc-search">
                <Search className="h-4 w-4 mr-2" />
                {t("search")}
              </Button>
            </div>
          </CardContent>
        </Card>

        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        )}

        {searchResults && searchResults.results.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{t("searchResults")}</span>
                <Badge variant="secondary">{searchResults.total} {t("results")}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px] pr-4">
                <div className="space-y-3">
                  {searchResults.results.map((result) => {
                    const category = getCategoryInfo(result.code);
                    return (
                      <div
                        key={result.code}
                        className="p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                        data-testid={`dtc-result-${result.code}`}
                      >
                        <div className="flex items-start gap-4">
                          <div className="flex flex-col items-center gap-2">
                            <Badge variant="outline" className={`font-mono text-base px-3 py-1 ${category.color}`}>
                              {result.code}
                            </Badge>
                            <span className="text-[10px] text-muted-foreground uppercase">{category.label}</span>
                          </div>
                          <div className="flex-1">
                            <p className="text-sm">{result.description}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        )}

        {debouncedQuery && searchResults && searchResults.results.length === 0 && !isLoading && (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <AlertTriangle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-semibold mb-2">{t("noResultsFound")}</h3>
                <p className="text-sm text-muted-foreground">{t("tryDifferentSearch")}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {!debouncedQuery && (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <Car className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-semibold mb-2">{t("dtcSearchHint")}</h3>
                <p className="text-sm text-muted-foreground">{t("dtcSearchHintDescription")}</p>
                <div className="flex flex-wrap justify-center gap-2 mt-4">
                  <Badge variant="outline" className="cursor-pointer hover:bg-muted" onClick={() => { setSearchQuery("P0300"); setDebouncedQuery("P0300"); }}>P0300</Badge>
                  <Badge variant="outline" className="cursor-pointer hover:bg-muted" onClick={() => { setSearchQuery("P0171"); setDebouncedQuery("P0171"); }}>P0171</Badge>
                  <Badge variant="outline" className="cursor-pointer hover:bg-muted" onClick={() => { setSearchQuery("P0420"); setDebouncedQuery("P0420"); }}>P0420</Badge>
                  <Badge variant="outline" className="cursor-pointer hover:bg-muted" onClick={() => { setSearchQuery("B1200"); setDebouncedQuery("B1200"); }}>B1200</Badge>
                  <Badge variant="outline" className="cursor-pointer hover:bg-muted" onClick={() => { setSearchQuery("U0100"); setDebouncedQuery("U0100"); }}>U0100</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="bg-muted/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Info className="h-4 w-4" />
              {t("dtcCategoryInfo")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/30 mb-2">P</Badge>
                <p className="text-muted-foreground">{t("dtcPowertrain")}</p>
              </div>
              <div>
                <Badge variant="outline" className="bg-purple-500/10 text-purple-600 border-purple-500/30 mb-2">B</Badge>
                <p className="text-muted-foreground">{t("dtcBody")}</p>
              </div>
              <div>
                <Badge variant="outline" className="bg-orange-500/10 text-orange-600 border-orange-500/30 mb-2">C</Badge>
                <p className="text-muted-foreground">{t("dtcChassis")}</p>
              </div>
              <div>
                <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/30 mb-2">U</Badge>
                <p className="text-muted-foreground">{t("dtcNetwork")}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

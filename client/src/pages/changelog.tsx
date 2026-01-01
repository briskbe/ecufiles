import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { Rocket, Wrench, Bug, Sparkles, Calendar } from "lucide-react";
import LandingLayout from "@/components/layout/LandingLayout";
import { useI18n } from "@/lib/i18n";
import { usePageMeta } from "@/hooks/usePageMeta";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { ChangelogEntry } from "@shared/schema";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 }
};

function getCategoryIcon(category: string) {
  switch (category.toLowerCase()) {
    case "new feature":
      return <Rocket className="w-4 h-4" />;
    case "improvement":
      return <Sparkles className="w-4 h-4" />;
    case "bug fix":
      return <Bug className="w-4 h-4" />;
    default:
      return <Wrench className="w-4 h-4" />;
  }
}

function getCategoryColor(category: string) {
  switch (category.toLowerCase()) {
    case "new feature":
      return "bg-green-500/10 text-green-500 border-green-500/20";
    case "improvement":
      return "bg-blue-500/10 text-blue-500 border-blue-500/20";
    case "bug fix":
      return "bg-red-500/10 text-red-500 border-red-500/20";
    default:
      return "bg-gray-500/10 text-gray-500 border-gray-500/20";
  }
}

function groupByMonth(entries: ChangelogEntry[]) {
  const groups: { [key: string]: ChangelogEntry[] } = {};
  
  entries.forEach((entry) => {
    const date = new Date(entry.publishedAt);
    const monthYear = format(date, "MMMM yyyy");
    if (!groups[monthYear]) {
      groups[monthYear] = [];
    }
    groups[monthYear].push(entry);
  });
  
  return groups;
}

export default function ChangelogPage() {
  const { t } = useI18n();
  
  usePageMeta({ titleKey: "changelog" });

  const { data: entries = [], isLoading } = useQuery<ChangelogEntry[]>({
    queryKey: ["/api/changelog"],
    queryFn: async () => {
      const res = await fetch("/api/changelog");
      if (!res.ok) throw new Error("Failed to fetch changelog");
      return res.json();
    },
  });

  const groupedEntries = groupByMonth(entries);

  return (
    <LandingLayout>
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-900 to-black">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4 font-rajdhani">
              {t("changelog") || "Changelog"}
            </h1>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
              {t("changelogDescription") || "Stay up to date with all the latest updates, improvements, and new features we ship."}
            </p>
          </motion.div>

          {isLoading ? (
            <div className="space-y-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="h-8 w-40 bg-gray-800" />
                  <div className="space-y-4">
                    {[1, 2].map((j) => (
                      <div key={j} className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
                        <Skeleton className="h-6 w-3/4 bg-gray-700 mb-2" />
                        <Skeleton className="h-4 w-full bg-gray-700" />
                        <Skeleton className="h-4 w-2/3 bg-gray-700 mt-2" />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : entries.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <Calendar className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">{t("noChangelogEntries") || "No changelog entries yet. Check back soon!"}</p>
            </motion.div>
          ) : (
            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-orange-500 via-orange-500/50 to-transparent" />
              
              {Object.entries(groupedEntries).map(([monthYear, monthEntries], groupIndex) => (
                <motion.div
                  key={monthYear}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: groupIndex * 0.1 }}
                  className="mb-12"
                >
                  <div className="flex items-center mb-6 pl-10">
                    <div className="absolute left-2 w-5 h-5 bg-orange-500 rounded-full border-4 border-gray-900" />
                    <h2 className="text-xl font-semibold text-white font-rajdhani">{monthYear}</h2>
                  </div>
                  
                  <div className="space-y-4 pl-10">
                    {monthEntries.map((entry, index) => (
                      <motion.div
                        key={entry.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4, delay: index * 0.05 }}
                        className="relative bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700/50 hover:border-gray-600 transition-colors"
                        data-testid={`changelog-entry-${entry.id}`}
                      >
                        <div className="flex flex-wrap items-center gap-3 mb-3">
                          {entry.version && (
                            <Badge variant="outline" className="bg-orange-500/10 text-orange-400 border-orange-500/20">
                              {entry.version}
                            </Badge>
                          )}
                          <Badge 
                            variant="outline" 
                            className={`flex items-center gap-1.5 ${getCategoryColor(entry.category)}`}
                          >
                            {getCategoryIcon(entry.category)}
                            {entry.category}
                          </Badge>
                          <span className="text-sm text-gray-500 ml-auto">
                            {format(new Date(entry.publishedAt), "MMM d, yyyy")}
                          </span>
                        </div>
                        
                        <h3 className="text-lg font-semibold text-white mb-2">{entry.title}</h3>
                        <p className="text-gray-400 leading-relaxed whitespace-pre-wrap">{entry.description}</p>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </LandingLayout>
  );
}

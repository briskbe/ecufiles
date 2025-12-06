import { useQuery } from "@tanstack/react-query";
import type { TuningGroup } from "@shared/schema";

const legacyStageLabels: Record<string, string> = {
  stage1: "Stage 1",
  stage2: "Stage 2",
  original: "Original File"
};

export function useTuningGroupResolver() {
  const { data: tuningGroups = [], isLoading } = useQuery<TuningGroup[]>({
    queryKey: ["/api/tuning-groups"],
    queryFn: async () => {
      const res = await fetch("/api/tuning-groups", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
    staleTime: 5 * 60 * 1000,
  });

  const resolveStage = (tuningStage: string): string => {
    if (!tuningStage) return "";
    
    try {
      const parsed = JSON.parse(tuningStage);
      if (Array.isArray(parsed)) {
        if (isLoading || tuningGroups.length === 0) {
          return "...";
        }
        const names = parsed
          .map((id: number) => tuningGroups.find(g => g.id === id)?.name)
          .filter(Boolean);
        if (names.length > 0) {
          return names.join(", ");
        }
        return "Tuning Service";
      }
    } catch {
      // Legacy format - use stage labels
    }
    
    return legacyStageLabels[tuningStage] || tuningStage;
  };

  return { resolveStage, tuningGroups, isLoading };
}

export function resolveStageSync(tuningStage: string, tuningGroups: TuningGroup[]): string {
  if (!tuningStage) return "";
  
  try {
    const parsed = JSON.parse(tuningStage);
    if (Array.isArray(parsed)) {
      const names = parsed
        .map((id: number) => tuningGroups.find(g => g.id === id)?.name)
        .filter(Boolean);
      return names.length > 0 ? names.join(", ") : tuningStage;
    }
  } catch {
    // Legacy format
  }
  
  return legacyStageLabels[tuningStage] || tuningStage;
}

const DYNO_API_BASE_URL = "https://api.dyno-chiptuningfiles.com/v1";
const CACHE_TTL_MS = 60 * 1000; // 60 seconds cache TTL
const REQUEST_TIMEOUT_MS = 10000; // 10 second timeout for API requests

interface DynoMake {
  id: number;
  name: string;
  urlname: string;
  vehicle_type?: string;
  logo?: {
    thumb: string;
    preview: string;
    big: string;
  } | null;
}

interface DynoModel {
  id: number;
  name: string;
  urlname: string;
  make_id: number;
}

interface DynoGeneration {
  id: number;
  name: string;
  urlname: string;
  model_id: number;
  year_start?: number;
  year_end?: number;
}

interface DynoEngine {
  id: number;
  name: string;
  urlname: string;
  generation_id: number;
  fuel_type?: string;
  fuel_name?: string;
  power?: {
    standard: number | null;
    stage_1: number | null;
    stage_2: number | null;
  };
  torque?: {
    standard: number | null;
    stage_1: number | null;
    stage_2: number | null;
  };
  cylinder_capacity?: number;
  compression_ratio?: string;
  turbo_type?: string;
  engine_code?: string;
  read_methods?: { id: number; name: string; brand: string }[];
  dynograph?: {
    thumb: string;
    big: string;
    lightbox: string;
  } | false;
}

interface DynoEcu {
  id: number;
  name: string;
  manufacturer?: string;
  ecu_type?: string;
}

interface DynoEcuManufacturer {
  id: number;
  name: string;
}

interface DynoEcuType {
  id: number;
  name: string;
  manufacturer_id: number;
}

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

class DynoApi {
  private apiToken: string;
  private cache: Map<string, CacheEntry<any>> = new Map();
  private pendingRequests: Map<string, Promise<any>> = new Map();

  constructor() {
    this.apiToken = process.env.DYNO_API_TOKEN || "";
    if (!this.apiToken) {
      console.warn("[DYNO API] Warning: DYNO_API_TOKEN not set");
    }
  }

  async warmUpCache(): Promise<void> {
    console.log("[DYNO API] Warming up cache...");
    try {
      await Promise.all([
        this.getMakes(),
        this.getEcuManufacturers(),
      ]);
      console.log("[DYNO API] Cache warm-up complete");
    } catch (error) {
      console.warn("[DYNO API] Cache warm-up failed:", error);
    }
  }

  private getCached<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;
    
    const isExpired = Date.now() - entry.timestamp > CACHE_TTL_MS;
    if (isExpired) {
      this.refreshCacheInBackground(key);
    }
    return entry.data;
  }

  private setCache<T>(key: string, data: T): void {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  private async refreshCacheInBackground(key: string): Promise<void> {
    if (this.pendingRequests.has(key)) return;
    
    const refreshPromise = (async () => {
      try {
        if (key === "/makes") {
          const data = await this.fetchMakes();
          this.setCache(key, data);
        } else if (key === "/ecu-manufacturers") {
          const data = await this.fetchEcuManufacturers();
          this.setCache(key, data);
        }
      } catch (error) {
        console.warn(`[DYNO API] Background refresh failed for ${key}:`, error);
      } finally {
        this.pendingRequests.delete(key);
      }
    })();
    
    this.pendingRequests.set(key, refreshPromise);
  }

  private async request<T>(endpoint: string): Promise<T> {
    const url = `${DYNO_API_BASE_URL}${endpoint}`;
    console.log(`[DYNO API] Requesting: ${url}`);
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    
    try {
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${this.apiToken}`,
          "Accept": "application/json",
        },
        signal: controller.signal,
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[DYNO API] Error ${response.status}: ${errorText}`);
        throw new Error(`Dyno API error: ${response.status} - ${errorText}`);
      }

      return response.json();
    } finally {
      clearTimeout(timeoutId);
    }
  }

  private async fetchMakes(): Promise<DynoMake[]> {
    const data = await this.request<{ data: DynoMake[] }>("/makes");
    return data.data || [];
  }

  private async fetchEcuManufacturers(): Promise<DynoEcuManufacturer[]> {
    const data = await this.request<{ data: DynoEcuManufacturer[] }>("/ecu-manufacturers");
    return data.data || [];
  }

  async getMakes(): Promise<DynoMake[]> {
    const cacheKey = "/makes";
    
    const cached = this.getCached<DynoMake[]>(cacheKey);
    if (cached) {
      return cached;
    }

    const pending = this.pendingRequests.get(cacheKey);
    if (pending) {
      try {
        await pending;
        const result = this.getCached<DynoMake[]>(cacheKey);
        if (result) return result;
      } catch {
      }
    }

    try {
      const fetchPromise = this.fetchMakes();
      this.pendingRequests.set(cacheKey, fetchPromise);
      const data = await fetchPromise;
      this.setCache(cacheKey, data);
      this.pendingRequests.delete(cacheKey);
      return data;
    } catch (error) {
      this.pendingRequests.delete(cacheKey);
      console.error("[DYNO API] getMakes error:", error);
      const stale = this.cache.get(cacheKey);
      if (stale) {
        console.log("[DYNO API] Serving stale cache for makes");
        return stale.data;
      }
      return [];
    }
  }

  async getModels(makeId: number): Promise<DynoModel[]> {
    try {
      const data = await this.request<{ data: DynoModel[] }>(`/makes/${makeId}/models`);
      return data.data || [];
    } catch (error) {
      console.error("[DYNO API] getModels error:", error);
      return [];
    }
  }

  async getGenerations(modelId: number): Promise<DynoGeneration[]> {
    try {
      const data = await this.request<{ data: DynoGeneration[] }>(`/models/${modelId}/generations`);
      return data.data || [];
    } catch (error) {
      console.error("[DYNO API] getGenerations error:", error);
      return [];
    }
  }

  async getEngines(generationId: number): Promise<DynoEngine[]> {
    try {
      const data = await this.request<{ data: DynoEngine[] }>(`/generations/${generationId}/engines`);
      return data.data || [];
    } catch (error) {
      console.error("[DYNO API] getEngines error:", error);
      return [];
    }
  }

  async getEngine(engineId: number): Promise<DynoEngine | null> {
    try {
      const data = await this.request<{ data: DynoEngine }>(`/engines/${engineId}`);
      return data.data || null;
    } catch (error) {
      console.error("[DYNO API] getEngine error:", error);
      return null;
    }
  }

  async getEcus(engineId: number): Promise<DynoEcu[]> {
    try {
      const data = await this.request<{ data: DynoEcu[] }>(`/engines/${engineId}/ecus`);
      return data.data || [];
    } catch (error) {
      console.error("[DYNO API] getEcus error:", error);
      return [];
    }
  }

  async getEcuManufacturers(): Promise<DynoEcuManufacturer[]> {
    const cacheKey = "/ecu-manufacturers";
    
    const cached = this.getCached<DynoEcuManufacturer[]>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const data = await this.fetchEcuManufacturers();
      this.setCache(cacheKey, data);
      return data;
    } catch (error) {
      console.error("[DYNO API] getEcuManufacturers error:", error);
      const stale = this.cache.get(cacheKey);
      if (stale) {
        console.log("[DYNO API] Serving stale cache for ecu-manufacturers");
        return stale.data;
      }
      return [];
    }
  }

  async getEcuTypes(manufacturerId: number): Promise<DynoEcuType[]> {
    try {
      const data = await this.request<{ data: DynoEcuType[] }>(`/ecu-manufacturers/${manufacturerId}/ecu-types`);
      return data.data || [];
    } catch (error) {
      console.error("[DYNO API] getEcuTypes error:", error);
      return [];
    }
  }
}

export const dynoApi = new DynoApi();
export type { DynoMake, DynoModel, DynoGeneration, DynoEngine, DynoEcu, DynoEcuManufacturer, DynoEcuType };

const DYNO_API_BASE_URL = "https://api.dyno-chiptuningfiles.com/v1";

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

class DynoApi {
  private apiToken: string;

  constructor() {
    this.apiToken = process.env.DYNO_API_TOKEN || "";
    if (!this.apiToken) {
      console.warn("[DYNO API] Warning: DYNO_API_TOKEN not set");
    }
  }

  private async request<T>(endpoint: string): Promise<T> {
    const url = `${DYNO_API_BASE_URL}${endpoint}`;
    console.log(`[DYNO API] Requesting: ${url}`);
    
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${this.apiToken}`,
        "Accept": "application/json",
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[DYNO API] Error ${response.status}: ${errorText}`);
      throw new Error(`Dyno API error: ${response.status} - ${errorText}`);
    }

    return response.json();
  }

  async getMakes(): Promise<DynoMake[]> {
    try {
      const data = await this.request<{ data: DynoMake[] }>("/makes");
      return data.data || [];
    } catch (error) {
      console.error("[DYNO API] getMakes error:", error);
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
    try {
      const data = await this.request<{ data: DynoEcuManufacturer[] }>("/ecu-manufacturers");
      return data.data || [];
    } catch (error) {
      console.error("[DYNO API] getEcuManufacturers error:", error);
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

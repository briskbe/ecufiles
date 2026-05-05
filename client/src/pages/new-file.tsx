import { useState, useRef, useMemo, useEffect } from "react";
import { useLocation } from "wouter";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Upload, Download, AlertCircle, Loader2, Check, ChevronsUpDown, Zap, Gauge, Fuel, Cpu, Settings, Clock, X, Info, PartyPopper, CreditCard, Car } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useQuery } from "@tanstack/react-query";
import { safeJsonParse } from "@/lib/queryClient";
import { cn } from "@/lib/utils";
import confetti from "canvas-confetti";
import type { TuningGroup, TuningOption } from "@shared/schema";
import { gtmFileUpload } from "@/lib/gtm";

type VehicleDetails = {
  make: string;
  model: string;
  generation: string;
  engine: string;
  ecuTypes: string[];
  originalHp: number | null;
  stage1Hp: number | null;
  stage2Hp: number | null;
  originalNm: number | null;
  stage1Nm: number | null;
  stage2Nm: number | null;
  isTurbo: boolean;
  available: boolean;
  fuelType: string | null;
  cylinderContent: string | null;
  engineEcu: string | null;
  gearboxEcu: string | null;
  compressionRatio: string | null;
  boreStroke: string | null;
  turboType: string | null;
  engineNumber: string | null;
  readMethods: string | null;
  additionalOptions: string | null;
};

type DynoMake = {
  id: number;
  name: string;
  urlname: string;
  logo?: string;
};

type DynoModel = {
  id: number;
  name: string;
  urlname: string;
  make_id: number;
};

type DynoGeneration = {
  id: number;
  name: string;
  urlname: string;
  model_id: number;
  year_start?: number;
  year_end?: number;
};

type DynoEngine = {
  id: number;
  name: string;
  urlname: string;
  generation_id: number;
  fuel_type?: string;
  hp_stock?: number;
  nm_stock?: number;
  hp_stage1?: number;
  nm_stage1?: number;
  hp_stage2?: number;
  nm_stage2?: number;
};

type DynoEcu = {
  id: number;
  name: string;
  manufacturer?: string;
  ecu_type?: string;
};

const localLogos: Record<string, string> = {
  "AJP": "/brand-logos/AJP.webp",
  "Alfa Romeo": "/brand-logos/Alfa Romeo.webp",
  "Aston Martin": "/brand-logos/Aston Martin.webp",
  "BAIC": "/brand-logos/BAIC.webp",
  "Case IH": "/brand-logos/Case IH.webp",
  "Caterpillar": "/brand-logos/Caterpillar.webp",
  "Challenger": "/brand-logos/Challenger.webp",
  "Claas": "/brand-logos/Claas.webp",
  "CMC": "/brand-logos/CMC.webp",
  "Cupra": "/brand-logos/Cupra.webp",
  "Dallara": "/brand-logos/Dallara.webp",
  "Deepal": "/brand-logos/Deepal.webp",
  "Deutz": "/brand-logos/Deutz.webp",
  "Fendt": "/brand-logos/Fendt.webp",
  "GWM": "/brand-logos/Gwm.webp",
  "Hitachi": "/brand-logos/Hitachi.webp",
  "JCB": "/brand-logos/JCB.webp",
  "Jetour": "/brand-logos/Jetour.webp",
  "John Deere": "/brand-logos/John Deere.webp",
  "Krone": "/brand-logos/Krone.webp",
  "Lamborghini Tractor": "/brand-logos/Lamborghini Tractor.webp",
  "Land Rover": "/brand-logos/Land Rover.webp",
  "Lindner": "/brand-logos/Lindner.webp",
  "Lynk & Co": "/brand-logos/Lynk & Co.webp",
  "Massey Ferguson": "/brand-logos/Massey Ferguson.webp",
  "McCormick": "/brand-logos/Mc Cormick.webp",
  "Mercedes Benz Trucks": "/brand-logos/Mercedes Benz Trucks.webp",
  "New Holland": "/brand-logos/New Holland.webp",
  "Renault Trucks": "/brand-logos/Renault Trucks.webp",
  "Rolls Royce": "/brand-logos/Rolls Royce.webp",
  "Royal Enfield": "/brand-logos/Royal Enfield.webp",
  "Same": "/brand-logos/Same.webp",
  "Scania Trucks": "/brand-logos/Scania Trucks.webp",
  "Steyr": "/brand-logos/Steyr.webp",
  "Valtra": "/brand-logos/Valtra.webp",
  "Volvo Trucks": "/brand-logos/Volvo Trucks.webp",
};

const getCarLogoUrl = (makeName: string): string => {
  if (localLogos[makeName]) {
    return localLogos[makeName];
  }
  const slug = makeName.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
  return `https://raw.githubusercontent.com/filippofilip95/car-logos-dataset/master/logos/thumb/${slug}.png`;
};

export default function NewFile() {
  const [, setLocation] = useLocation();
  const { user, refreshUser } = useAuth();
  const { t } = useI18n();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const additionalFilesInputRef = useRef<HTMLInputElement>(null);

  usePageMeta({ titleKey: "pageTitleNewFile", indexable: false });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [canRetry, setCanRetry] = useState(false);
  const [retryAction, setRetryAction] = useState<"submit" | "buyCredits" | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [additionalFiles, setAdditionalFiles] = useState<File[]>([]);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);

  const [vehicleType, setVehicleType] = useState("car");
  const [vehicleMake, setVehicleMake] = useState("");
  const [vehicleMakeId, setVehicleMakeId] = useState<number | null>(null);
  const [vehicleModel, setVehicleModel] = useState("");
  const [vehicleModelId, setVehicleModelId] = useState<number | null>(null);
  const [vehicleGeneration, setVehicleGeneration] = useState("");
  const [vehicleGenerationId, setVehicleGenerationId] = useState<number | null>(null);
  const [engine, setEngine] = useState("");
  const [engineId, setEngineId] = useState<number | null>(null);
  const [vin, setVin] = useState("");
  const [ecuType, setEcuType] = useState("");
  const [selectedGroups, setSelectedGroups] = useState<number[]>([]);
  const [additionalComments, setAdditionalComments] = useState("");

  const [customMake, setCustomMake] = useState("");
  const [customModel, setCustomModel] = useState("");
  const [customGeneration, setCustomGeneration] = useState("");
  const [customEngine, setCustomEngine] = useState("");
  const [customEcu, setCustomEcu] = useState("");

  const [engineHP, setEngineHP] = useState("");
  const [engineKW, setEngineKW] = useState("");
  const [vehicleYear, setVehicleYear] = useState("");
  const [gearbox, setGearbox] = useState("");
  const [licensePlate, setLicensePlate] = useState("");
  const [fuelType, setFuelType] = useState("");
  const [readMethod, setReadMethod] = useState("");
  const [customReadMethod, setCustomReadMethod] = useState("");
  const [hardwareNumber, setHardwareNumber] = useState("");
  const [softwareNumber, setSoftwareNumber] = useState("");
  const [serviceTimeframe, setServiceTimeframe] = useState("asap");
  const [onDyno, setOnDyno] = useState("no");
  const [serviceInfo, setServiceInfo] = useState("");

  const [makeComboOpen, setMakeComboOpen] = useState(false);
  const [modelComboOpen, setModelComboOpen] = useState(false);
  const [generationComboOpen, setGenerationComboOpen] = useState(false);
  const [engineComboOpen, setEngineComboOpen] = useState(false);
  const [powerGainsModalOpen, setPowerGainsModalOpen] = useState(false);
  const [yearComboOpen, setYearComboOpen] = useState(false);
  const [fuelTypeComboOpen, setFuelTypeComboOpen] = useState(false);
  const [readMethodComboOpen, setReadMethodComboOpen] = useState(false);
  const [animatingCardId, setAnimatingCardId] = useState<number | null>(null);

  const triggerTurboAnimation = (event: React.MouseEvent, isAdding: boolean) => {
    if (!isAdding) return;
    
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const x = (rect.left + rect.width / 2) / window.innerWidth;
    const y = (rect.top + rect.height / 2) / window.innerHeight;

    const exhaustColors = ['#ff6b00', '#ff8c00', '#ffa500', '#ffcc00', '#ff4500', '#ff0000'];
    const smokeColors = ['#666666', '#888888', '#aaaaaa', '#cccccc'];
    
    confetti({
      particleCount: 30,
      spread: 60,
      origin: { x, y },
      colors: exhaustColors,
      startVelocity: 25,
      gravity: 0.8,
      scalar: 1.2,
      ticks: 60,
      shapes: ['circle'],
    });
    
    setTimeout(() => {
      confetti({
        particleCount: 20,
        spread: 40,
        origin: { x: x - 0.05, y },
        colors: smokeColors,
        startVelocity: 15,
        gravity: 0.3,
        scalar: 1.5,
        ticks: 80,
        shapes: ['circle'],
        drift: -0.5,
      });
    }, 50);
    
    setTimeout(() => {
      confetti({
        particleCount: 25,
        spread: 50,
        origin: { x: x + 0.05, y },
        colors: exhaustColors,
        startVelocity: 20,
        gravity: 0.6,
        scalar: 0.8,
        ticks: 50,
      });
    }, 100);

    setTimeout(() => {
      confetti({
        particleCount: 15,
        angle: 60,
        spread: 30,
        origin: { x: x - 0.1, y: y + 0.1 },
        colors: ['#ff6b00', '#ff8c00'],
        startVelocity: 35,
        gravity: 1.2,
        scalar: 0.6,
        ticks: 40,
      });
      confetti({
        particleCount: 15,
        angle: 120,
        spread: 30,
        origin: { x: x + 0.1, y: y + 0.1 },
        colors: ['#ff6b00', '#ff8c00'],
        startVelocity: 35,
        gravity: 1.2,
        scalar: 0.6,
        ticks: 40,
      });
    }, 150);
  };

  const [currentStep, setCurrentStep] = useState(0);
  const steps = [
    { key: "stepVehicle", label: t("stepVehicle") },
    { key: "stepExtra", label: t("stepExtra") },
    { key: "stepEcu", label: t("stepEcu") },
    { key: "stepUpload", label: t("stepUpload") },
    { key: "stepService", label: t("stepService") },
    { key: "stepTuningGroups", label: t("tuningStage") },
    { key: "stepTuningOptions", label: t("additionalOptions") },
  ];

  const years = useMemo(() => {
    const yearList = [];
    for (let y = 2026; y >= 1990; y--) {
      yearList.push(y.toString());
    }
    return yearList;
  }, []);

  const fuelTypeOptions = [
    "91AKI / 95 RON",
    "93AKI / 98 RON",
    "95AKI / 102 RON",
    "Racegas 100+ RON / 105+ RON",
    "Diesel",
    "Electric",
    "Hybride"
  ];

  const readMethodOptions = [
    "Alientech Kess",
    "Alientech KTAG",
    "Alientech Powergate",
    "Autoflasher",
    "Autotuner Bench",
    "Autotuner Bootmode",
    "Autotuner OBD",
    "bFlash Bench",
    "bFlash Bootmode",
    "bFlash OBD",
    "BitBox",
    "BS OBD",
    "BS Toolbox",
    "BS Tricore Boottool",
    "CMD BDM",
    "CMD Bench",
    "CMD OBD",
    "CMD Tricore Boottool",
    "Dimsport Genius",
    "Dimsport New Trasdata",
    "Eprom Programmer",
    "EVC BDM",
    "EVC BSL",
    "Femto (BMW Tool)",
    "FGTech",
    "Frieling i-Boot",
    "Frieling i-Flash",
    "Frieling SPI Wizard",
    "Galetto",
    "Hptuners",
    "KT200",
    "Magic Motorsport Magpro Bench/Flex",
    "Magic Motorsport Magpro Bootmode",
    "Magic Motorsport Magpro OBD",
    "MPPS",
    "PCM Flash",
    "Pemicro Nexus Debugger",
    "Plasini Serial Suite"
  ];

  const [selectedOptions, setSelectedOptions] = useState<number[]>([]);

  const { data: tuningGroups = [] } = useQuery<TuningGroup[]>({
    queryKey: ["/api/tuning-groups"],
    queryFn: async () => {
      const res = await fetch("/api/tuning-groups", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch tuning groups");
      return safeJsonParse(res) as Promise<TuningGroup[]>;
    },
  });

  const filteredTuningGroups = useMemo(() => {
    return tuningGroups.filter(group => {
      if (!group.vehicleTypes || group.vehicleTypes.length === 0) {
        return true;
      }
      return group.vehicleTypes.includes(vehicleType);
    });
  }, [tuningGroups, vehicleType]);

  const { data: tuningOptions = [] } = useQuery<TuningOption[]>({
    queryKey: ["/api/tuning-options"],
    queryFn: async () => {
      const res = await fetch("/api/tuning-options", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch tuning options");
      return safeJsonParse(res) as Promise<TuningOption[]>;
    },
  });

  const { data: tuningOptionMappings = [] } = useQuery<{ tuningOptionId: number; tuningGroupId: number }[]>({
    queryKey: ["/api/tuning-option-mappings"],
    queryFn: async () => {
      const res = await fetch("/api/tuning-option-mappings", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch tuning option mappings");
      return safeJsonParse(res) as Promise<{ tuningOptionId: number; tuningGroupId: number }[]>;
    },
  });

  const { data: creditPackages = [] } = useQuery<{ id: number; credits: number; pricePerCredit: string; isActive: boolean; sortOrder: number }[]>({
    queryKey: ["/api/credit-packages"],
    queryFn: async () => {
      const res = await fetch("/api/credit-packages", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch credit packages");
      return safeJsonParse(res) as Promise<{ id: number; credits: number; pricePerCredit: string; isActive: boolean; sortOrder: number }[]>;
    },
  });

  const basePricePerCredit = useMemo(() => {
    const activePackages = creditPackages.filter(p => p.isActive);
    if (activePackages.length === 0) return 1;
    const sortedPackages = [...activePackages].sort((a, b) => a.sortOrder - b.sortOrder);
    return parseFloat(sortedPackages[0].pricePerCredit) || 1;
  }, [creditPackages]);

  const { data: dynoMakes = [], isLoading: makesLoading } = useQuery<DynoMake[]>({
    queryKey: ["/api/dyno/makes"],
    queryFn: async () => {
      const res = await fetch("/api/dyno/makes", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load makes");
      return safeJsonParse(res) as Promise<DynoMake[]>;
    },
  });

  const { data: dynoModels = [], isLoading: modelsLoading } = useQuery<DynoModel[]>({
    queryKey: ["/api/dyno/makes", vehicleMakeId, "models"],
    queryFn: async () => {
      if (!vehicleMakeId) return [];
      const res = await fetch(`/api/dyno/makes/${vehicleMakeId}/models`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load models");
      return safeJsonParse(res) as Promise<DynoModel[]>;
    },
    enabled: !!vehicleMakeId,
  });

  const { data: dynoGenerations = [], isLoading: generationsLoading } = useQuery<DynoGeneration[]>({
    queryKey: ["/api/dyno/models", vehicleModelId, "generations"],
    queryFn: async () => {
      if (!vehicleModelId) return [];
      const res = await fetch(`/api/dyno/models/${vehicleModelId}/generations`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load generations");
      return safeJsonParse(res) as Promise<DynoGeneration[]>;
    },
    enabled: !!vehicleModelId,
  });

  const { data: dynoEngines = [], isLoading: enginesLoading } = useQuery<DynoEngine[]>({
    queryKey: ["/api/dyno/generations", vehicleGenerationId, "engines"],
    queryFn: async () => {
      if (!vehicleGenerationId) return [];
      const res = await fetch(`/api/dyno/generations/${vehicleGenerationId}/engines`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load engines");
      return safeJsonParse(res) as Promise<DynoEngine[]>;
    },
    enabled: !!vehicleGenerationId,
  });

  const { data: dynoEcus = [], isLoading: ecusLoading } = useQuery<DynoEcu[]>({
    queryKey: ["/api/dyno/engines", engineId, "ecus"],
    queryFn: async () => {
      if (!engineId) return [];
      const res = await fetch(`/api/dyno/engines/${engineId}/ecus`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load ECUs");
      return safeJsonParse(res) as Promise<DynoEcu[]>;
    },
    enabled: !!engineId,
  });

  const filteredDynoMakes = useMemo(() => 
    dynoMakes.filter(m => m.vehicle_type === vehicleType), 
    [dynoMakes, vehicleType]
  );
  const makes = useMemo(() => filteredDynoMakes.map(m => m.name).sort(), [filteredDynoMakes]);
  const models = useMemo(() => dynoModels.map(m => m.name).sort(), [dynoModels]);
  const generations = useMemo(() => dynoGenerations.map(g => g.name).sort(), [dynoGenerations]);
  const engines = useMemo(() => dynoEngines.map(e => e.name).sort(), [dynoEngines]);
  const ecus = useMemo(() => dynoEcus.map(e => e.name), [dynoEcus]);
  
  const vehicleTypes = useMemo(() => {
    const types = [...new Set(dynoMakes.map(m => m.vehicle_type).filter(Boolean))];
    return types.sort();
  }, [dynoMakes]);
  
  const vehicleDataLoading = makesLoading;

  const OTHER_VALUE = "___OTHER___";

  const canShowPowerGains = vehicleMake && vehicleMake !== OTHER_VALUE && 
                             vehicleModel && 
                             vehicleGeneration && vehicleGeneration !== OTHER_VALUE && 
                             engine && engine !== OTHER_VALUE &&
                             engineId !== null;

  const selectedEngine = useMemo(() => {
    if (!engineId) return null;
    return dynoEngines.find(e => e.id === engineId) || null;
  }, [dynoEngines, engineId]);

  const vehicleDetails = useMemo((): VehicleDetails | null => {
    if (!selectedEngine) return null;
    
    const isTurbo = engine.toLowerCase().includes('t ') || 
                    engine.toLowerCase().includes('tdi') || 
                    engine.toLowerCase().includes('tsi') ||
                    engine.toLowerCase().includes('tfsi') ||
                    engine.toLowerCase().includes('turbo') ||
                    engine.toLowerCase().includes('d ');
    
    return {
      make: vehicleMake,
      model: vehicleModel,
      generation: vehicleGeneration,
      engine: engine,
      ecuTypes: ecus,
      originalHp: selectedEngine.power?.standard || null,
      stage1Hp: selectedEngine.power?.stage_1 || null,
      stage2Hp: selectedEngine.power?.stage_2 || null,
      originalNm: selectedEngine.torque?.standard || null,
      stage1Nm: selectedEngine.torque?.stage_1 || null,
      stage2Nm: selectedEngine.torque?.stage_2 || null,
      isTurbo,
      available: true,
      fuelType: selectedEngine.fuel_type || selectedEngine.fuel_name || null,
      cylinderContent: selectedEngine.cylinder_capacity || null,
      engineEcu: null,
      gearboxEcu: null,
      compressionRatio: selectedEngine.compression_ratio || null,
      boreStroke: null,
      turboType: selectedEngine.turbo_type || null,
      engineNumber: selectedEngine.engine_code || null,
      readMethods: selectedEngine.read_methods?.map((m: { name: string }) => m.name).join(', ') || null,
      additionalOptions: null,
      dynograph: selectedEngine.dynograph && typeof selectedEngine.dynograph === 'object' ? selectedEngine.dynograph.big : null
    };
  }, [selectedEngine, vehicleMake, vehicleModel, vehicleGeneration, engine, ecus]);

  const vehicleDetailsLoading = enginesLoading;

  useEffect(() => {
    setVehicleMake("");
    setVehicleMakeId(null);
    setVehicleModel("");
    setVehicleModelId(null);
    setVehicleGeneration("");
    setVehicleGenerationId(null);
    setEngine("");
    setEngineId(null);
    setEcuType("");
    setCustomMake("");
  }, [vehicleType]);

  useEffect(() => {
    setVehicleModel("");
    setVehicleModelId(null);
    setVehicleGeneration("");
    setVehicleGenerationId(null);
    setEngine("");
    setEngineId(null);
    setEcuType("");
  }, [vehicleMake]);

  useEffect(() => {
    setVehicleGeneration("");
    setVehicleGenerationId(null);
    setEngine("");
    setEngineId(null);
    setEcuType("");
  }, [vehicleModel]);

  useEffect(() => {
    setEngine("");
    setEngineId(null);
    setEcuType("");
  }, [vehicleGeneration]);

  useEffect(() => {
    setEcuType("");
  }, [engine]);

  // Auto-select ECU type when there's exactly one option
  useEffect(() => {
    if (ecus.length === 1 && ecuType === "") {
      setEcuType(ecus[0]);
    }
  }, [ecus, ecuType]);

  // Auto-fill fuel type and gearbox from API when engine is selected
  useEffect(() => {
    if (selectedEngine) {
      // Auto-fill fuel type if available from API
      const apiFuelType = selectedEngine.fuel_type || selectedEngine.fuel_name;
      if (apiFuelType && !fuelType) {
        // Map API fuel type to our dropdown options
        const lowerFuel = apiFuelType.toLowerCase();
        if (lowerFuel.includes('diesel')) {
          setFuelType("Diesel");
        } else if (lowerFuel.includes('electric')) {
          setFuelType("Electric");
        } else if (lowerFuel.includes('hybrid')) {
          setFuelType("Hybride");
        } else if (lowerFuel.includes('petrol') || lowerFuel.includes('gasoline') || lowerFuel.includes('benzine')) {
          // Default petrol to 95 RON
          setFuelType("91AKI / 95 RON");
        }
      }
      
      // Auto-fill gearbox if available from API
      const apiGearbox = selectedEngine.gearbox_type || selectedEngine.transmission;
      if (apiGearbox && !gearbox) {
        const lowerGearbox = apiGearbox.toLowerCase();
        if (lowerGearbox.includes('manual')) {
          setGearbox("manual");
        } else if (lowerGearbox.includes('automatic') || lowerGearbox.includes('auto')) {
          setGearbox("automatic");
        } else if (lowerGearbox.includes('semi')) {
          setGearbox("semi-automatic");
        }
      }
    }
  }, [selectedEngine, fuelType, gearbox]);

  const validOptionIds = useMemo(() => {
    if (selectedGroups.length === 0) return new Set<number>();
    return new Set(
      tuningOptionMappings
        .filter(m => selectedGroups.includes(m.tuningGroupId))
        .map(m => m.tuningOptionId)
    );
  }, [selectedGroups, tuningOptionMappings]);

  const filteredTuningOptions = useMemo(() => {
    if (selectedGroups.length === 0) return [];
    return tuningOptions.filter(opt => validOptionIds.has(opt.id));
  }, [tuningOptions, selectedGroups, validOptionIds]);

  useEffect(() => {
    setSelectedOptions(prev => {
      const filtered = prev.filter(optId => validOptionIds.has(optId));
      if (filtered.length === prev.length) return prev;
      return filtered;
    });
  }, [selectedGroups, tuningOptionMappings]);

  const groupCredits = selectedGroups.reduce((sum, groupId) => {
    const group = tuningGroups.find(g => g.id === groupId);
    return sum + (group ? parseFloat(group.credits) : 0);
  }, 0);
  const optionsCredits = selectedOptions.reduce((sum, optId) => {
    const opt = tuningOptions.find(o => o.id === optId);
    return sum + (opt ? parseFloat(opt.credits) : 0);
  }, 0);
  const totalCredits = Math.round((groupCredits + optionsCredits) * 100) / 100;

  const groupEuros = selectedGroups.reduce((sum, groupId) => {
    const group = tuningGroups.find(g => g.id === groupId);
    return sum + (group ? parseFloat(group.credits) * basePricePerCredit : 0);
  }, 0);

  // Check if "Standalone options (DPF, AdBlue, EGR, ...)" or "Truck & Agri Options" is selected
  // If either group is selected, step 7 (options) becomes mandatory
  const isStandaloneOptionsSelected = selectedGroups.some(groupId => {
    const group = tuningGroups.find(g => g.id === groupId);
    return group?.name?.toLowerCase().includes('standalone');
  });
  const isTruckAgriSelected = selectedGroups.some(groupId => {
    const group = tuningGroups.find(g => g.id === groupId);
    return group?.name?.toLowerCase().includes('truck') && group?.name?.toLowerCase().includes('agri');
  });
  const isOnlyOptionsSelected = selectedGroups.some(groupId => {
    const group = tuningGroups.find(g => g.id === groupId);
    const name = group?.name?.toLowerCase() || '';
    return name.includes('only') && name.includes('option');
  });
  const isOptionsStepRequired = isStandaloneOptionsSelected || isTruckAgriSelected || isOnlyOptionsSelected;
  const optionsEuros = selectedOptions.reduce((sum, optId) => {
    const opt = tuningOptions.find(o => o.id === optId);
    return sum + (opt ? parseFloat(opt.credits) * basePricePerCredit : 0);
  }, 0);
  const totalEuros = groupEuros + optionsEuros;
  // Convert creditBalance to number to avoid string comparison issues
  const userBalance = Number(user?.creditBalance) || 0;
  const hasEnoughCredits = userBalance >= totalCredits;
  const creditsNeeded = Math.max(0, totalCredits - userBalance);
  const eurosNeeded = creditsNeeded * basePricePerCredit;
  
  // VAT calculation: Same logic as backend
  // Belgian customers with VAT number: 21% VAT
  // Outside Belgium with VAT number: NO VAT (reverse charge)
  // No VAT number: ALWAYS 21% VAT
  const isBelgian = user?.country?.toLowerCase() === "belgium" || user?.country?.toLowerCase() === "be";
  const hasValidVatNumber = !!user?.vatNumber && user.vatNumber.length > 0;
  const isVatExempted = !isBelgian && hasValidVatNumber;
  const vatAmount = isVatExempted ? 0 : eurosNeeded * 0.21;
  const totalWithVat = eurosNeeded + vatAmount;

  const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > MAX_FILE_SIZE) {
        setError("File size exceeds 20MB limit");
        return;
      }
      setSelectedFile(file);
      setError("");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.size > MAX_FILE_SIZE) {
        setError("File size exceeds 20MB limit");
        return;
      }
      setSelectedFile(file);
      setError("");
    }
  };

  const handleAdditionalFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      const oversizedFiles = newFiles.filter(f => f.size > MAX_FILE_SIZE);
      if (oversizedFiles.length > 0) {
        setError(`Some files exceed 20MB limit: ${oversizedFiles.map(f => f.name).join(', ')}`);
        return;
      }
      const validFiles = newFiles.filter(f => f.size <= MAX_FILE_SIZE);
      const combinedFiles = [...additionalFiles, ...validFiles].slice(0, 10);
      setAdditionalFiles(combinedFiles);
      setError("");
    }
  };

  const handleAdditionalFilesDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files) {
      const newFiles = Array.from(e.dataTransfer.files);
      const oversizedFiles = newFiles.filter(f => f.size > MAX_FILE_SIZE);
      if (oversizedFiles.length > 0) {
        setError(`Some files exceed 20MB limit: ${oversizedFiles.map(f => f.name).join(', ')}`);
        return;
      }
      const validFiles = newFiles.filter(f => f.size <= MAX_FILE_SIZE);
      const combinedFiles = [...additionalFiles, ...validFiles].slice(0, 10);
      setAdditionalFiles(combinedFiles);
      setError("");
    }
  };

  const removeAdditionalFile = (index: number) => {
    setAdditionalFiles(prev => prev.filter((_, i) => i !== index));
  };

  const downloadFile = (file: File) => {
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const fetchWithRetry = async (
    url: string,
    optionsFactory: () => RequestInit,
    maxRetries = 1,
    initialDelay = 2000
  ): Promise<Response> => {
    let lastError: Error | null = null;
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      let timeoutId: ReturnType<typeof setTimeout> | undefined;
      try {
        const controller = new AbortController();
        timeoutId = setTimeout(() => controller.abort(), 10 * 60 * 1000);
        
        const options = optionsFactory();
        const response = await fetch(url, {
          ...options,
          signal: controller.signal,
        });
        
        clearTimeout(timeoutId);
        
        if (response.status === 503 || response.status === 502 || response.status === 504) {
          if (attempt < maxRetries) {
            const delay = initialDelay * Math.pow(2, attempt);
            await new Promise(resolve => setTimeout(resolve, delay));
            continue;
          }
        }
        
        return response;
      } catch (err: any) {
        if (timeoutId) clearTimeout(timeoutId);
        lastError = err;
        if (err.name === 'AbortError' || attempt >= maxRetries) {
          break;
        }
        const delay = initialDelay * Math.pow(2, attempt);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    
    throw lastError || new Error('Request failed after retries');
  };

  const handleSubmit = async () => {
    if (!vehicleMake || !vehicleModel || selectedGroups.length === 0) {
      setError(t("fillRequiredFields"));
      return;
    }
    if (isOptionsStepRequired && selectedOptions.length === 0) {
      setError(t("selectAtLeastOneOption"));
      return;
    }
    if (!selectedFile) {
      setError(t("selectFileToUpload"));
      return;
    }

    setIsSubmitting(true);
    setError("");

    const finalMake = vehicleMake === OTHER_VALUE ? customMake : vehicleMake;
    const finalModel = vehicleMake === OTHER_VALUE ? customModel : (vehicleModel === OTHER_VALUE ? customModel : vehicleModel);
    const finalGeneration = vehicleGeneration === OTHER_VALUE ? customGeneration : (vehicleMake === OTHER_VALUE ? customGeneration : vehicleGeneration);
    const finalEngine = engine === OTHER_VALUE ? customEngine : (vehicleMake === OTHER_VALUE ? customEngine : engine);
    const finalEcu = ecuType === OTHER_VALUE ? customEcu : ecuType;

    const finalReadMethod = readMethod === OTHER_VALUE ? customReadMethod : readMethod;

    const createFormData = () => {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("vehicleMake", finalMake);
      formData.append("vehicleModel", finalModel);
      formData.append("vehicleGeneration", finalGeneration);
      formData.append("engine", finalEngine);
      formData.append("vin", vin);
      formData.append("ecuType", finalEcu);
      formData.append("tuningStage", JSON.stringify(selectedGroups));
      formData.append("options", JSON.stringify(selectedOptions));
      formData.append("additionalComments", additionalComments);
      formData.append("engineHP", engineHP);
      formData.append("engineKW", engineKW);
      formData.append("vehicleYear", vehicleYear);
      formData.append("gearbox", gearbox);
      formData.append("licensePlate", licensePlate);
      formData.append("fuelType", fuelType);
      formData.append("readMethod", finalReadMethod);
      formData.append("hardwareNumber", hardwareNumber);
      formData.append("softwareNumber", softwareNumber);
      formData.append("serviceTimeframe", serviceTimeframe);
      formData.append("onDyno", onDyno);
      formData.append("serviceInfo", serviceInfo);
      additionalFiles.forEach((file, index) => {
        formData.append(`additionalFile${index}`, file);
      });
      return formData;
    };

    setCanRetry(false);
    setRetryAction(null);

    try {
      const res = await fetchWithRetry("/api/files/upload", () => ({
        method: "POST",
        credentials: "include" as RequestCredentials,
        body: createFormData(),
      }));

      if (!res.ok) {
        let errorMessage = t("uploadFailed");
        let isServerError = false;
        try {
          const contentType = res.headers.get("content-type");
          if (contentType?.includes("application/json")) {
            const data = await res.json();
            errorMessage = data.message || t("uploadFailed");
          } else {
            const text = await res.text();
            if (text.toLowerCase().includes("service unavailable") || res.status >= 500) {
              errorMessage = t("serverTemporarilyUnavailable") || "Server is temporarily unavailable. Please try again.";
              isServerError = true;
            }
          }
        } catch {
          errorMessage = t("serverTemporarilyUnavailable") || "Server is temporarily unavailable. Please try again.";
          isServerError = true;
        }
        if (isServerError || res.status >= 500) {
          setCanRetry(true);
          setRetryAction("submit");
        }
        throw new Error(errorMessage);
      }

      await refreshUser();
      
      const finalMakeForGtm = vehicleMake === OTHER_VALUE ? customMake : vehicleMake;
      const finalModelForGtm = vehicleModel === OTHER_VALUE ? customModel : vehicleModel;
      const tuningStageForGtm = selectedGroups.join(", ");
      gtmFileUpload(finalMakeForGtm, finalModelForGtm, tuningStageForGtm, 0);
      
      setShowSuccessDialog(true);
      
      const duration = 3000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

      const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

      const interval = setInterval(() => {
        const timeLeft = animationEnd - Date.now();
        if (timeLeft <= 0) {
          clearInterval(interval);
          return;
        }
        const particleCount = 50 * (timeLeft / duration);
        confetti({
          ...defaults,
          particleCount,
          origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
        });
        confetti({
          ...defaults,
          particleCount,
          origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
        });
      }, 250);

    } catch (err: any) {
      if (err.name === 'AbortError' || err.message?.includes('timeout')) {
        setError(t("serverTemporarilyUnavailable") || "Server is temporarily unavailable. Please try again.");
        setCanRetry(true);
        setRetryAction("submit");
      } else {
        setError(err.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBuyCredits = async () => {
    console.log("[handleBuyCredits] Button clicked", { vehicleMake, vehicleModel, selectedGroups, selectedOptions, selectedFile: !!selectedFile });
    
    if (!vehicleMake || !vehicleModel || selectedGroups.length === 0) {
      const errorMsg = t("fillRequiredFields");
      console.log("[handleBuyCredits] Validation failed:", errorMsg);
      setError(errorMsg);
      toast.error(errorMsg);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (isOptionsStepRequired && selectedOptions.length === 0) {
      const errorMsg = t("selectAtLeastOneOption");
      console.log("[handleBuyCredits] Options validation failed:", errorMsg);
      setError(errorMsg);
      toast.error(errorMsg);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!selectedFile) {
      const errorMsg = t("selectFileToUpload");
      console.log("[handleBuyCredits] File validation failed:", errorMsg);
      setError(errorMsg);
      toast.error(errorMsg);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    console.log("[handleBuyCredits] Validation passed, starting payment...");
    setIsSubmitting(true);
    setError("");

    const finalMake = vehicleMake === OTHER_VALUE ? customMake : vehicleMake;
    const finalModel = vehicleMake === OTHER_VALUE ? customModel : (vehicleModel === OTHER_VALUE ? customModel : vehicleModel);
    const finalGeneration = vehicleGeneration === OTHER_VALUE ? customGeneration : (vehicleMake === OTHER_VALUE ? customGeneration : vehicleGeneration);
    const finalEngine = engine === OTHER_VALUE ? customEngine : (vehicleMake === OTHER_VALUE ? customEngine : engine);
    const finalEcu = ecuType === OTHER_VALUE ? customEcu : ecuType;
    const finalReadMethod = readMethod === OTHER_VALUE ? customReadMethod : readMethod;

    const createFormData = () => {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("vehicleMake", finalMake);
      formData.append("vehicleModel", finalModel);
      formData.append("vehicleGeneration", finalGeneration);
      formData.append("engine", finalEngine);
      formData.append("vin", vin);
      formData.append("ecuType", finalEcu);
      formData.append("toolUsed", finalReadMethod);
      formData.append("tuningStage", JSON.stringify(selectedGroups));
      formData.append("options", JSON.stringify(selectedOptions));
      formData.append("additionalComments", additionalComments);
      formData.append("engineHP", engineHP);
      formData.append("engineKW", engineKW);
      formData.append("vehicleYear", vehicleYear);
      formData.append("gearbox", gearbox);
      formData.append("licensePlate", licensePlate);
      formData.append("fuelType", fuelType);
      formData.append("readMethod", finalReadMethod);
      formData.append("hardwareNumber", hardwareNumber);
      formData.append("softwareNumber", softwareNumber);
      formData.append("serviceTimeframe", serviceTimeframe);
      formData.append("onDyno", onDyno);
      formData.append("serviceInfo", serviceInfo);
      formData.append("tuningGroupIds", JSON.stringify(selectedGroups));
      formData.append("tuningOptionIds", JSON.stringify(selectedOptions));
      additionalFiles.forEach((file, index) => {
        formData.append(`additionalFile${index}`, file);
      });
      return formData;
    };

    setCanRetry(false);
    setRetryAction(null);

    try {
      const res = await fetchWithRetry("/api/payments/create-with-file", () => ({
        method: "POST",
        credentials: "include" as RequestCredentials,
        body: createFormData(),
      }));
      if (res.ok) {
        const { checkoutUrl } = await res.json();
        window.location.href = checkoutUrl;
      } else {
        let errorMessage = "Payment initialization failed";
        let isServerError = false;
        try {
          const contentType = res.headers.get("content-type");
          if (contentType?.includes("application/json")) {
            const data = await res.json();
            errorMessage = data.message || "Payment initialization failed";
          } else {
            const text = await res.text();
            if (text.toLowerCase().includes("service unavailable") || res.status >= 500) {
              errorMessage = t("serverTemporarilyUnavailable") || "Server is temporarily unavailable. Please try again.";
              isServerError = true;
            }
          }
        } catch {
          errorMessage = t("serverTemporarilyUnavailable") || "Server is temporarily unavailable. Please try again.";
          isServerError = true;
        }
        if (isServerError || res.status >= 500) {
          setCanRetry(true);
          setRetryAction("buyCredits");
        }
        console.log("[handleBuyCredits] Payment error:", errorMessage);
        setError(errorMessage);
        toast.error(errorMessage);
      }
    } catch (err: any) {
      console.error("[handleBuyCredits] Exception:", err);
      if (err.name === 'AbortError' || err.message?.includes('timeout')) {
        const errorMsg = t("serverTemporarilyUnavailable") || "Server is temporarily unavailable. Please try again.";
        setError(errorMsg);
        toast.error(errorMsg);
        setCanRetry(true);
        setRetryAction("buyCredits");
      } else {
        const errorMsg = err.message || "Payment failed";
        setError(errorMsg);
        toast.error(errorMsg);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto">
        <div className="mb-6 md:mb-8">
          <h1 className="text-2xl md:text-3xl font-bold" data-testid="page-title">{t("uploadNewFile")}</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">{t("submitYourEcu")}</p>
        </div>

        {error && (
          <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-md text-sm mb-6 flex items-center justify-between gap-4" data-testid="error-message">
            <span>{error}</span>
            {canRetry && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setError("");
                  setCanRetry(false);
                  if (retryAction === "submit") {
                    handleSubmit();
                  } else if (retryAction === "buyCredits") {
                    handleBuyCredits();
                  }
                }}
                disabled={isSubmitting}
                data-testid="button-retry"
              >
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                {t("retry") || "Retry"}
              </Button>
            )}
          </div>
        )}

        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">{currentStep + 1} {t("stepOf")} {steps.length}</span>
          </div>
          <div className="flex items-center gap-2">
            {steps.map((step, index) => (
              <div key={step.key} className="flex-1 flex flex-col items-center">
                <div className="flex items-center w-full">
                  <div
                    className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium border-2 transition-colors",
                      index < currentStep
                        ? "bg-primary border-primary text-primary-foreground cursor-pointer hover:scale-110"
                        : index === currentStep
                        ? "border-primary text-primary bg-primary/10"
                        : "border-muted-foreground/30 text-muted-foreground"
                    )}
                    onClick={() => index < currentStep && setCurrentStep(index)}
                    data-testid={`step-indicator-${index}`}
                  >
                    {index < currentStep ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      index + 1
                    )}
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={cn(
                        "flex-1 h-0.5 mx-2",
                        index < currentStep ? "bg-primary" : "bg-muted-foreground/30"
                      )}
                    />
                  )}
                </div>
                <span
                  className={cn(
                    "text-xs mt-1 hidden sm:block",
                    index === currentStep ? "text-primary font-medium" : "text-muted-foreground"
                  )}
                >
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-6 md:gap-8 lg:grid-cols-5">
          <div className="lg:col-span-3 space-y-4 md:space-y-6">
            {currentStep === 0 && (
            <Card>
              <CardHeader>
                <CardTitle>{t("vehicleInformation")}</CardTitle>
                <CardDescription>{t("enterVehicleDetails")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {vehicleDataLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    <span className="ml-2 text-muted-foreground">Loading vehicle data...</span>
                  </div>
                ) : (
                  <>
                    {/* Vehicle Type Selection */}
                    <div className="space-y-3 mb-6">
                      <Label className="text-base font-medium">{t("vehicleType")} <span className="text-red-500">*</span></Label>
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { value: "car", label: t("car"), icon: (
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-10 h-10">
                              <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
                              <circle cx="7" cy="17" r="2" />
                              <circle cx="17" cy="17" r="2" />
                            </svg>
                          )},
                          { value: "truck", label: t("truck"), icon: (
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-10 h-10">
                              <path d="M1 3h15v13H1zM16 8h4l3 3v5h-7V8z" />
                              <circle cx="5.5" cy="18.5" r="2.5" />
                              <circle cx="18.5" cy="18.5" r="2.5" />
                            </svg>
                          )},
                          { value: "agriculture", label: t("agriculture"), icon: (
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-10 h-10">
                              <circle cx="7" cy="15" r="4" />
                              <circle cx="18" cy="17" r="2" />
                              <path d="M3 15h4M11 15h2M20 17h1M6 6h8l4 9M7 11V6" />
                            </svg>
                          )},
                        ].map((type) => (
                          <button
                            key={type.value}
                            type="button"
                            onClick={() => setVehicleType(type.value)}
                            data-testid={`button-vehicle-type-${type.value}`}
                            className={cn(
                              "group relative flex flex-col items-center justify-center gap-2 p-4 rounded-xl transition-all duration-300 cursor-pointer",
                              "border backdrop-blur-sm",
                              vehicleType === type.value
                                ? "bg-gradient-to-br from-primary/20 to-primary/5 border-primary/50 shadow-lg shadow-primary/20"
                                : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
                            )}
                          >
                            {vehicleType === type.value && (
                              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-primary/30 via-transparent to-transparent opacity-50 animate-pulse" />
                            )}
                            <div className={cn(
                              "relative transition-all duration-300",
                              vehicleType === type.value 
                                ? "text-primary scale-110 drop-shadow-[0_0_8px_rgba(212,175,55,0.5)]" 
                                : "text-muted-foreground group-hover:text-foreground group-hover:scale-105"
                            )}>
                              {type.icon}
                            </div>
                            <span className={cn(
                              "text-sm font-medium transition-colors duration-300 relative",
                              vehicleType === type.value ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                            )}>
                              {type.label}
                            </span>
                            {vehicleType === type.value && (
                              <div className="absolute -bottom-px left-1/2 -translate-x-1/2 w-12 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent" />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>{t("vehicleMake")} <span className="text-red-500">*</span></Label>
                        <Popover open={makeComboOpen} onOpenChange={setMakeComboOpen}>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              role="combobox"
                              aria-expanded={makeComboOpen}
                              className="w-full justify-between font-normal"
                              data-testid="select-make"
                            >
                              {vehicleMake ? (
                                vehicleMake === OTHER_VALUE ? (
                                  <span>{t("otherwiseNamely")}</span>
                                ) : (
                                  <div className="flex items-center gap-2">
                                    <div className="h-6 w-6 bg-white rounded flex items-center justify-center p-0.5">
                                      <img 
                                        src={filteredDynoMakes.find(m => m.name === vehicleMake)?.logo?.thumb || getCarLogoUrl(vehicleMake)} 
                                        alt="" 
                                        className="h-full w-full object-contain"
                                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                                      />
                                    </div>
                                    <span>{vehicleMake}</span>
                                  </div>
                                )
                              ) : (
                                <span className="text-muted-foreground">{t("selectMake")}</span>
                              )}
                              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                            <Command>
                              <CommandInput placeholder={t("search")} />
                              <CommandList>
                                <CommandEmpty>{t("noCompaniesFound")}</CommandEmpty>
                                <CommandGroup>
                                  {filteredDynoMakes.map((make) => (
                                    <CommandItem
                                      key={make.id}
                                      value={make.name}
                                      onSelect={() => {
                                        setVehicleMake(make.name);
                                        setVehicleMakeId(make.id);
                                        setCustomMake("");
                                        setMakeComboOpen(false);
                                      }}
                                    >
                                      <div className="flex items-center gap-2 flex-1">
                                        <div className="h-6 w-6 bg-white rounded flex items-center justify-center p-0.5">
                                          <img 
                                            src={make.logo?.thumb || getCarLogoUrl(make.name)} 
                                            alt="" 
                                            className="h-full w-full object-contain"
                                            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                                          />
                                        </div>
                                        <span>{make.name}</span>
                                      </div>
                                      <Check
                                        className={cn(
                                          "ml-auto h-4 w-4",
                                          vehicleMake === make.name ? "opacity-100" : "opacity-0"
                                        )}
                                      />
                                    </CommandItem>
                                  ))}
                                  <CommandItem
                                    key={OTHER_VALUE}
                                    value={OTHER_VALUE}
                                    onSelect={() => {
                                      setVehicleMake(OTHER_VALUE);
                                      setVehicleMakeId(null);
                                      setMakeComboOpen(false);
                                    }}
                                  >
                                    <span>{t("otherwiseNamely")}</span>
                                    <Check
                                      className={cn(
                                        "ml-auto h-4 w-4",
                                        vehicleMake === OTHER_VALUE ? "opacity-100" : "opacity-0"
                                      )}
                                    />
                                  </CommandItem>
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                        {vehicleMake === OTHER_VALUE && (
                          <Input
                            placeholder={t("enterMake")}
                            value={customMake}
                            onChange={(e) => setCustomMake(e.target.value)}
                            data-testid="input-custom-make"
                          />
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label>{t("model")} <span className="text-red-500">*</span></Label>
                        {vehicleMake === OTHER_VALUE ? (
                          <Input
                            placeholder={t("enterModel")}
                            value={customModel}
                            onChange={(e) => setCustomModel(e.target.value)}
                            data-testid="input-custom-model"
                          />
                        ) : (
                          <>
                            <Popover open={modelComboOpen} onOpenChange={setModelComboOpen}>
                              <PopoverTrigger asChild>
                                <Button
                                  variant="outline"
                                  role="combobox"
                                  aria-expanded={modelComboOpen}
                                  className="w-full justify-between font-normal"
                                  disabled={!vehicleMake}
                                  data-testid="select-model"
                                >
                                  {vehicleModel ? (
                                    <span>{vehicleModel === OTHER_VALUE ? t("otherwiseNamely") : vehicleModel}</span>
                                  ) : (
                                    <span className="text-muted-foreground">{vehicleMake ? t("selectModel") : t("selectMakeFirst")}</span>
                                  )}
                                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                                <Command>
                                  <CommandInput placeholder={t("search")} />
                                  <CommandList>
                                    <CommandEmpty>{t("noCompaniesFound")}</CommandEmpty>
                                    <CommandGroup>
                                      {dynoModels.map((model) => (
                                        <CommandItem
                                          key={model.id}
                                          value={model.name}
                                          onSelect={() => {
                                            setVehicleModel(model.name);
                                            setVehicleModelId(model.id);
                                            setCustomModel("");
                                            setModelComboOpen(false);
                                          }}
                                        >
                                          <span>{model.name}</span>
                                          <Check
                                            className={cn(
                                              "ml-auto h-4 w-4",
                                              vehicleModel === model.name ? "opacity-100" : "opacity-0"
                                            )}
                                          />
                                        </CommandItem>
                                      ))}
                                      <CommandItem
                                        key={OTHER_VALUE}
                                        value={OTHER_VALUE}
                                        onSelect={() => {
                                          setVehicleModel(OTHER_VALUE);
                                          setVehicleModelId(null);
                                          setModelComboOpen(false);
                                        }}
                                      >
                                        <span>{t("otherwiseNamely")}</span>
                                        <Check
                                          className={cn(
                                            "ml-auto h-4 w-4",
                                            vehicleModel === OTHER_VALUE ? "opacity-100" : "opacity-0"
                                          )}
                                        />
                                      </CommandItem>
                                    </CommandGroup>
                                  </CommandList>
                                </Command>
                              </PopoverContent>
                            </Popover>
                            {vehicleModel === OTHER_VALUE && (
                              <Input
                                placeholder={t("enterModel")}
                                value={customModel}
                                onChange={(e) => setCustomModel(e.target.value)}
                                className="mt-2"
                                data-testid="input-custom-model-other"
                              />
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>{t("generationYear")} <span className="text-red-500">*</span></Label>
                        {vehicleMake === OTHER_VALUE ? (
                          <Input
                            placeholder={t("enterGeneration")}
                            value={customGeneration}
                            onChange={(e) => setCustomGeneration(e.target.value)}
                            data-testid="input-custom-generation"
                          />
                        ) : (
                          <>
                            <Popover open={generationComboOpen} onOpenChange={setGenerationComboOpen}>
                              <PopoverTrigger asChild>
                                <Button
                                  variant="outline"
                                  role="combobox"
                                  aria-expanded={generationComboOpen}
                                  className="w-full justify-between font-normal"
                                  disabled={!vehicleModel}
                                  data-testid="select-generation"
                                >
                                  {vehicleGeneration ? (
                                    <span>{vehicleGeneration === OTHER_VALUE ? t("otherwiseNamely") : vehicleGeneration}</span>
                                  ) : (
                                    <span className="text-muted-foreground">{vehicleModel ? t("selectGeneration") : t("selectModelFirst")}</span>
                                  )}
                                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                                <Command>
                                  <CommandInput placeholder={t("search")} />
                                  <CommandList>
                                    <CommandEmpty>{t("noCompaniesFound")}</CommandEmpty>
                                    <CommandGroup>
                                      {dynoGenerations.map((gen) => (
                                        <CommandItem
                                          key={gen.id}
                                          value={gen.name}
                                          onSelect={() => {
                                            setVehicleGeneration(gen.name);
                                            setVehicleGenerationId(gen.id);
                                            setCustomGeneration("");
                                            setGenerationComboOpen(false);
                                          }}
                                        >
                                          <span>{gen.name}</span>
                                          <Check
                                            className={cn(
                                              "ml-auto h-4 w-4",
                                              vehicleGeneration === gen.name ? "opacity-100" : "opacity-0"
                                            )}
                                          />
                                        </CommandItem>
                                      ))}
                                      <CommandItem
                                        key={OTHER_VALUE}
                                        value={OTHER_VALUE}
                                        onSelect={() => {
                                          setVehicleGeneration(OTHER_VALUE);
                                          setVehicleGenerationId(null);
                                          setGenerationComboOpen(false);
                                        }}
                                      >
                                        <span>{t("otherwiseNamely")}</span>
                                        <Check
                                          className={cn(
                                            "ml-auto h-4 w-4",
                                            vehicleGeneration === OTHER_VALUE ? "opacity-100" : "opacity-0"
                                          )}
                                        />
                                      </CommandItem>
                                    </CommandGroup>
                                  </CommandList>
                                </Command>
                              </PopoverContent>
                            </Popover>
                            {vehicleGeneration === OTHER_VALUE && (
                              <Input
                                placeholder={t("enterGeneration")}
                                value={customGeneration}
                                onChange={(e) => setCustomGeneration(e.target.value)}
                                data-testid="input-custom-generation"
                              />
                            )}
                          </>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label>{t("engine")} <span className="text-red-500">*</span></Label>
                        {vehicleMake === OTHER_VALUE ? (
                          <Input
                            placeholder={t("enterEngine")}
                            value={customEngine}
                            onChange={(e) => setCustomEngine(e.target.value)}
                            data-testid="input-custom-engine"
                          />
                        ) : (
                          <>
                            <Popover open={engineComboOpen} onOpenChange={setEngineComboOpen}>
                              <PopoverTrigger asChild>
                                <Button
                                  variant="outline"
                                  role="combobox"
                                  aria-expanded={engineComboOpen}
                                  className="w-full justify-between font-normal"
                                  disabled={!vehicleGeneration}
                                  data-testid="select-engine"
                                >
                                  {engine ? (
                                    <span>{engine === OTHER_VALUE ? t("otherwiseNamely") : engine}</span>
                                  ) : (
                                    <span className="text-muted-foreground">{vehicleGeneration ? t("selectEngine") : t("selectGenerationFirst")}</span>
                                  )}
                                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                                <Command>
                                  <CommandInput placeholder={t("search")} />
                                  <CommandList>
                                    <CommandEmpty>{t("noCompaniesFound")}</CommandEmpty>
                                    <CommandGroup>
                                      {dynoEngines.map((eng) => (
                                        <CommandItem
                                          key={eng.id}
                                          value={eng.name}
                                          onSelect={() => {
                                            setEngine(eng.name);
                                            setEngineId(eng.id);
                                            setCustomEngine("");
                                            setEngineComboOpen(false);
                                          }}
                                        >
                                          <span>{eng.name}</span>
                                          <Check
                                            className={cn(
                                              "ml-auto h-4 w-4",
                                              engine === eng.name ? "opacity-100" : "opacity-0"
                                            )}
                                          />
                                        </CommandItem>
                                      ))}
                                      <CommandItem
                                        key={OTHER_VALUE}
                                        value={OTHER_VALUE}
                                        onSelect={() => {
                                          setEngine(OTHER_VALUE);
                                          setEngineId(null);
                                          setEngineComboOpen(false);
                                        }}
                                      >
                                        <span>{t("otherwiseNamely")}</span>
                                        <Check
                                          className={cn(
                                            "ml-auto h-4 w-4",
                                            engine === OTHER_VALUE ? "opacity-100" : "opacity-0"
                                          )}
                                        />
                                      </CommandItem>
                                    </CommandGroup>
                                  </CommandList>
                                </Command>
                              </PopoverContent>
                            </Popover>
                            {engine === OTHER_VALUE && (
                              <Input
                                placeholder={t("enterEngine")}
                                value={customEngine}
                                onChange={(e) => setCustomEngine(e.target.value)}
                                data-testid="input-custom-engine"
                              />
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    {canShowPowerGains && (
                      <div className="flex items-center gap-2 p-3 bg-primary/5 rounded-lg border border-primary/20">
                        <Zap className="h-4 w-4 text-primary" />
                        <span className="text-sm text-muted-foreground">{t("powerGainsAvailable") || "Power gains data available"}</span>
                        <Button
                          variant="link"
                          className="h-auto p-0 text-sm font-medium"
                          onClick={() => setPowerGainsModalOpen(true)}
                          disabled={vehicleDetailsLoading}
                          data-testid="link-show-power-gains"
                        >
                          {vehicleDetailsLoading ? (
                            <Loader2 className="h-3 w-3 animate-spin mr-1" />
                          ) : null}
                          {t("showPowerGains") || "Show power gains"}
                        </Button>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>{t("ecuType")} <span className="text-red-500">*</span></Label>
                        {vehicleMake === OTHER_VALUE ? (
                          <Input
                            placeholder={t("enterEcu")}
                            value={customEcu}
                            onChange={(e) => setCustomEcu(e.target.value)}
                            data-testid="input-custom-ecu"
                          />
                        ) : (
                          <>
                            <Select value={ecuType} onValueChange={(val) => { setEcuType(val); if (val !== OTHER_VALUE) setCustomEcu(""); }} disabled={!engine}>
                              <SelectTrigger data-testid="select-ecu">
                                <SelectValue placeholder={engine ? (ecus.length > 0 ? t("selectEcu") : t("noEcuData")) : t("selectEngineFirst")} />
                              </SelectTrigger>
                              <SelectContent>
                                {ecus.map((ecu: string) => (
                                  <SelectItem key={ecu} value={ecu}>{ecu}</SelectItem>
                                ))}
                                <SelectItem key={OTHER_VALUE} value={OTHER_VALUE}>{t("otherwiseNamely")}</SelectItem>
                              </SelectContent>
                            </Select>
                            {ecuType === OTHER_VALUE && (
                              <Input
                                placeholder={t("enterEcu")}
                                value={customEcu}
                                onChange={(e) => setCustomEcu(e.target.value)}
                                data-testid="input-custom-ecu"
                              />
                            )}
                          </>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label>{t("vinOptional")}</Label>
                        <Input placeholder="Vehicle Identification Number" className="font-mono uppercase" value={vin} onChange={(e) => setVin(e.target.value)} data-testid="input-vin" />
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
              <CardFooter className="flex justify-end">
                <Button 
                  onClick={() => setCurrentStep(1)} 
                  disabled={
                    !vehicleMake || 
                    (vehicleMake === OTHER_VALUE ? (!customMake || !customModel || !customGeneration || !customEngine) : (!vehicleModel || !vehicleGeneration || !engine)) ||
                    (vehicleModel === OTHER_VALUE && !customModel) ||
                    !ecuType ||
                    (ecuType === OTHER_VALUE && !customEcu)
                  }
                  data-testid="button-next-step-0"
                >
                  {t("nextStep")}
                </Button>
              </CardFooter>
            </Card>
            )}

            {currentStep === 1 && (
            <Card>
              <CardHeader>
                <CardTitle>{t("extraInformation")}</CardTitle>
                <CardDescription>{t("extraInfoDesc")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{t("engineHP")} ({t("optional")})</Label>
                    <Input
                      placeholder="e.g. 150"
                      value={engineHP}
                      onChange={(e) => setEngineHP(e.target.value)}
                      data-testid="input-engine-hp"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>{t("engineKW")} ({t("optional")})</Label>
                    <Input
                      placeholder="e.g. 110"
                      value={engineKW}
                      onChange={(e) => setEngineKW(e.target.value)}
                      data-testid="input-engine-kw"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Year <span className="text-red-500">*</span></Label>
                    <Popover open={yearComboOpen} onOpenChange={setYearComboOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={yearComboOpen}
                          className="w-full justify-between font-normal"
                          data-testid="select-year"
                        >
                          {vehicleYear ? (
                            <span>{vehicleYear}</span>
                          ) : (
                            <span className="text-muted-foreground">{t("selectYear")}</span>
                          )}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                        <Command>
                          <CommandInput placeholder={t("search")} />
                          <CommandList>
                            <CommandEmpty>{t("noCompaniesFound")}</CommandEmpty>
                            <CommandGroup>
                              {years.map((year) => (
                                <CommandItem
                                  key={year}
                                  value={year}
                                  onSelect={() => {
                                    setVehicleYear(year);
                                    setYearComboOpen(false);
                                  }}
                                >
                                  <span>{year}</span>
                                  <Check
                                    className={cn(
                                      "ml-auto h-4 w-4",
                                      vehicleYear === year ? "opacity-100" : "opacity-0"
                                    )}
                                  />
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="space-y-2">
                    <Label>{t("gearboxType")} ({t("optional")})</Label>
                    <Select value={gearbox} onValueChange={setGearbox}>
                      <SelectTrigger data-testid="select-gearbox">
                        <SelectValue placeholder={t("selectGearbox")} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="manual">{t("manual")}</SelectItem>
                        <SelectItem value="automatic">{t("automatic")}</SelectItem>
                        <SelectItem value="semi-automatic">{t("semiAutomatic")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{t("licensePlate")} ({t("optional")})</Label>
                    <Input
                      placeholder="e.g. AB-123-CD"
                      className="font-mono uppercase"
                      value={licensePlate}
                      onChange={(e) => setLicensePlate(e.target.value)}
                      data-testid="input-license-plate"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>{t("fuelTypeLabel")} ({t("optional")})</Label>
                    <Popover open={fuelTypeComboOpen} onOpenChange={setFuelTypeComboOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={fuelTypeComboOpen}
                          className="w-full justify-between font-normal"
                          data-testid="select-fuel-type"
                        >
                          {fuelType ? (
                            <span>{fuelType}</span>
                          ) : (
                            <span className="text-muted-foreground">{t("selectFuelType")}</span>
                          )}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                        <Command>
                          <CommandInput placeholder={t("search")} />
                          <CommandList>
                            <CommandEmpty>{t("noCompaniesFound")}</CommandEmpty>
                            <CommandGroup>
                              {fuelTypeOptions.map((option) => (
                                <CommandItem
                                  key={option}
                                  value={option}
                                  onSelect={() => {
                                    setFuelType(option);
                                    setFuelTypeComboOpen(false);
                                  }}
                                >
                                  <span>{option}</span>
                                  <Check
                                    className={cn(
                                      "ml-auto h-4 w-4",
                                      fuelType === option ? "opacity-100" : "opacity-0"
                                    )}
                                  />
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" onClick={() => setCurrentStep(0)} data-testid="button-back-step-1">
                  {t("previousStep")}
                </Button>
                <Button 
                  onClick={() => setCurrentStep(2)} 
                  disabled={!vehicleYear}
                  data-testid="button-next-step-1"
                >
                  {t("nextStep")}
                </Button>
              </CardFooter>
            </Card>
            )}

            {currentStep === 2 && (
            <Card>
              <CardHeader>
                <CardTitle>{t("ecuDetails")}</CardTitle>
                <CardDescription>{t("ecuDetailsDesc")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>{t("readMethodLabel")} <span className="text-red-500">*</span></Label>
                  <Popover open={readMethodComboOpen} onOpenChange={setReadMethodComboOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={readMethodComboOpen}
                        className="w-full justify-between font-normal"
                        data-testid="select-read-method"
                      >
                        {readMethod ? (
                          readMethod === OTHER_VALUE ? (
                            <span>{t("otherwiseNamely")}</span>
                          ) : (
                            <span>{readMethod}</span>
                          )
                        ) : (
                          <span className="text-muted-foreground">{t("selectReadMethod")}</span>
                        )}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                      <Command>
                        <CommandInput placeholder={t("search")} />
                        <CommandList>
                          <CommandEmpty>{t("noCompaniesFound")}</CommandEmpty>
                          <CommandGroup>
                            {readMethodOptions.map((method) => (
                              <CommandItem
                                key={method}
                                value={method}
                                onSelect={() => {
                                  setReadMethod(method);
                                  setCustomReadMethod("");
                                  setReadMethodComboOpen(false);
                                }}
                              >
                                <span>{method}</span>
                                <Check
                                  className={cn(
                                    "ml-auto h-4 w-4",
                                    readMethod === method ? "opacity-100" : "opacity-0"
                                  )}
                                />
                              </CommandItem>
                            ))}
                            <CommandItem
                              key={OTHER_VALUE}
                              value={OTHER_VALUE}
                              onSelect={() => {
                                setReadMethod(OTHER_VALUE);
                                setReadMethodComboOpen(false);
                              }}
                            >
                              <span>{t("otherwiseNamely")}</span>
                              <Check
                                className={cn(
                                  "ml-auto h-4 w-4",
                                  readMethod === OTHER_VALUE ? "opacity-100" : "opacity-0"
                                )}
                              />
                            </CommandItem>
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                  {readMethod === OTHER_VALUE && (
                    <Input
                      placeholder={t("enterCustomValue")}
                      value={customReadMethod}
                      onChange={(e) => setCustomReadMethod(e.target.value)}
                      data-testid="input-custom-read-method"
                    />
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{t("hardwareNumber")} ({t("optional")})</Label>
                    <Input
                      placeholder="e.g. 1234567890"
                      className="font-mono"
                      value={hardwareNumber}
                      onChange={(e) => setHardwareNumber(e.target.value)}
                      data-testid="input-hardware-number"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>{t("softwareNumber")} ({t("optional")})</Label>
                    <Input
                      placeholder="e.g. 1234567890"
                      className="font-mono"
                      value={softwareNumber}
                      onChange={(e) => setSoftwareNumber(e.target.value)}
                      data-testid="input-software-number"
                    />
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" onClick={() => setCurrentStep(1)} data-testid="button-back-step-2">
                  {t("previousStep")}
                </Button>
                <Button 
                  onClick={() => setCurrentStep(3)} 
                  disabled={!readMethod || (readMethod === OTHER_VALUE && !customReadMethod)}
                  data-testid="button-next-step-2"
                >
                  {t("nextStep")}
                </Button>
              </CardFooter>
            </Card>
            )}

            {currentStep === 3 && (
            <Card>
              <CardHeader>
                <CardTitle>{t("ecuDetailsUpload")}</CardTitle>
                <CardDescription>{t("uploadReadFile")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-base font-medium">{t("filesToModify")} <span className="text-red-500">*</span></Label>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    data-testid="input-file"
                  />
                  <div 
                    className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:bg-muted/50 transition-colors cursor-pointer group"
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleDrop}
                    data-testid="dropzone"
                  >
                    <div className="h-12 w-12 rounded-full bg-muted group-hover:bg-background flex items-center justify-center mx-auto mb-4 border border-border">
                      <Upload className="h-6 w-6 text-muted-foreground" />
                    </div>
                    {selectedFile ? (
                      <>
                        <h3 className="font-medium text-primary">{selectedFile.name}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                      </>
                    ) : (
                      <>
                        <h3 className="font-medium">{t("dragDropHere")}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{t("orClickBrowse")}</p>
                      </>
                    )}
                    <p className="text-xs text-muted-foreground mt-4">Max 20MB per file</p>
                  </div>
                  {selectedFile && (
                    <div className="flex items-center justify-between bg-muted/50 rounded-md px-3 py-2 mt-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-sm font-medium truncate">{selectedFile.name}</span>
                        <span className="text-xs text-muted-foreground flex-shrink-0">({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 text-muted-foreground hover:text-primary"
                          onClick={(e) => { e.stopPropagation(); downloadFile(selectedFile); }}
                          data-testid="download-main-file"
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                          onClick={(e) => { e.stopPropagation(); setSelectedFile(null); }}
                          data-testid="remove-main-file"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label className="text-base font-medium">{t("additionalAttachments")}</Label>
                  <p className="text-sm text-muted-foreground">{t("maxAttachments")}</p>
                  <input
                    type="file"
                    ref={additionalFilesInputRef}
                    onChange={handleAdditionalFilesChange}
                    multiple
                    className="hidden"
                    data-testid="input-additional-files"
                  />
                  <div 
                    className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:bg-muted/50 transition-colors cursor-pointer group"
                    onClick={() => additionalFilesInputRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleAdditionalFilesDrop}
                    data-testid="dropzone-additional"
                  >
                    <div className="h-10 w-10 rounded-full bg-muted group-hover:bg-background flex items-center justify-center mx-auto mb-3 border border-border">
                      <Upload className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <h3 className="font-medium text-sm">{t("dragDropHere")}</h3>
                    <p className="text-xs text-muted-foreground mt-1">{t("orClickBrowse")}</p>
                  </div>
                  {additionalFiles.length > 0 && (
                    <div className="space-y-2 mt-3">
                      {additionalFiles.map((file, index) => (
                        <div key={index} className="flex items-center justify-between bg-muted/50 rounded-md px-3 py-2" data-testid={`additional-file-${index}`}>
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-sm font-medium truncate">{file.name}</span>
                            <span className="text-xs text-muted-foreground flex-shrink-0">({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 text-muted-foreground hover:text-primary"
                              onClick={() => downloadFile(file)}
                              data-testid={`download-additional-file-${index}`}
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                              onClick={() => removeAdditionalFile(index)}
                              data-testid={`remove-additional-file-${index}`}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" onClick={() => setCurrentStep(2)} data-testid="button-back-step-3">
                  {t("previousStep")}
                </Button>
                <Button 
                  onClick={() => setCurrentStep(4)} 
                  disabled={!selectedFile}
                  data-testid="button-next-step-3"
                >
                  {t("nextStep")}
                </Button>
              </CardFooter>
            </Card>
            )}

            {currentStep === 4 && (
            <Card>
              <CardHeader>
                <CardTitle>{t("serviceSection")}</CardTitle>
                <CardDescription>{t("serviceSectionDesc")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{t("timeframe")} <span className="text-red-500">*</span></Label>
                    <Select value={serviceTimeframe} onValueChange={setServiceTimeframe}>
                      <SelectTrigger data-testid="select-timeframe">
                        <SelectValue placeholder={t("selectTimeframe")} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="asap">{t("timeframeAsap")}</SelectItem>
                        <SelectItem value="2-3hours">{t("timeframe2to3hours")}</SelectItem>
                        <SelectItem value="5-6hours">{t("timeframe5to6hours")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>{t("onDyno")} <span className="text-red-500">*</span></Label>
                    <Select value={onDyno} onValueChange={setOnDyno}>
                      <SelectTrigger data-testid="select-on-dyno">
                        <SelectValue placeholder={t("selectOnDyno")} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="yes">{t("yes")}</SelectItem>
                        <SelectItem value="no">{t("no")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>{t("serviceInfoLabel")} ({t("optional")})</Label>
                  <Textarea
                    placeholder={t("serviceInfoPlaceholder")}
                    className="min-h-[100px]"
                    value={serviceInfo}
                    onChange={(e) => setServiceInfo(e.target.value)}
                    data-testid="input-service-info"
                  />
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" onClick={() => setCurrentStep(3)} data-testid="button-back-step-4">
                  {t("previousStep")}
                </Button>
                <Button 
                  onClick={() => setCurrentStep(5)} 
                  disabled={!serviceTimeframe || !onDyno}
                  data-testid="button-next-step-4"
                >
                  {t("nextStep")}
                </Button>
              </CardFooter>
            </Card>
            )}

            {currentStep === 5 && (
            <Card>
              <CardHeader>
                <CardTitle>{t("tuningStage")}</CardTitle>
                <CardDescription>{t("selectTuningServices")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <Label className="text-base">{t("tuningStage")} <span className="text-red-500">*</span></Label>
                  <TooltipProvider>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredTuningGroups.map((group) => (
                        <div 
                          key={group.id} 
                          className={cn(
                            "relative p-5 rounded-xl border-2 transition-all duration-300 cursor-pointer group flex flex-col h-full min-h-[140px] overflow-hidden",
                            selectedGroups.includes(group.id) 
                              ? "border-primary bg-primary/10 shadow-lg shadow-primary/20" 
                              : "border-border hover:border-primary/50 hover:bg-muted/50",
                            animatingCardId === group.id && "animate-pulse scale-[1.02]"
                          )}
                          onClick={(e) => {
                            const isAdding = !selectedGroups.includes(group.id);
                            if (isAdding) {
                              setAnimatingCardId(group.id);
                              triggerTurboAnimation(e, true);
                              setTimeout(() => setAnimatingCardId(null), 500);
                              const newSelectedGroups = [...selectedGroups, group.id];
                              setSelectedGroups(newSelectedGroups);
                              // Auto-advance to step 7 (options) when any group is selected
                              setTimeout(() => setCurrentStep(6), 600);
                            } else {
                              setSelectedGroups(selectedGroups.filter(id => id !== group.id));
                            }
                          }}
                          data-testid={`radio-group-${group.id}`}
                        >
                          {animatingCardId === group.id && (
                            <div className="absolute inset-0 bg-gradient-to-r from-orange-500/20 via-yellow-500/20 to-red-500/20 animate-pulse pointer-events-none" />
                          )}
                          <div className="absolute top-3 right-3 z-10">
                            <Checkbox
                              checked={selectedGroups.includes(group.id)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setSelectedGroups([...selectedGroups, group.id]);
                                  // Auto-advance to step 7 (options) when any group is selected
                                  setTimeout(() => setCurrentStep(6), 600);
                                } else {
                                  setSelectedGroups(selectedGroups.filter(id => id !== group.id));
                                }
                              }}
                              className="h-5 w-5"
                            />
                          </div>
                          <div className="flex flex-col h-full relative z-10">
                            <div className="flex items-start gap-2">
                              <h3 className="font-semibold text-sm sm:text-base pr-6 flex-grow">{group.name}</h3>
                              {animatingCardId === group.id && (
                                <Car className="h-5 w-5 text-primary animate-bounce" />
                              )}
                            </div>
                            <div className="pt-2 mt-auto border-t border-border/50">
                              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2">
                                <div className="flex items-center gap-2">
                                  <span className={cn(
                                    "text-xl sm:text-2xl font-bold text-primary transition-all duration-300",
                                    animatingCardId === group.id && "scale-110"
                                  )}>{group.credits}</span>
                                  <span className="text-xs sm:text-sm text-muted-foreground">credits</span>
                                </div>
                                <p className="text-xs sm:text-sm text-muted-foreground">
                                  €{(parseFloat(group.credits) * basePricePerCredit).toFixed(2)}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </TooltipProvider>
                  {filteredTuningGroups.length === 0 && (
                    <p className="text-sm text-muted-foreground">{t("noTuningGroupsAvailable")}</p>
                  )}
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" onClick={() => setCurrentStep(4)} data-testid="button-back-step-5">
                  {t("previousStep")}
                </Button>
                <Button 
                  onClick={() => setCurrentStep(6)} 
                  disabled={selectedGroups.length === 0}
                  data-testid="button-next-step-5"
                >
                  {isOptionsStepRequired ? t("selectOptions") : t("nextStep")}
                </Button>
              </CardFooter>
            </Card>
            )}

            {currentStep === 6 && (
            <Card>
              <CardHeader>
                <CardTitle>{t("additionalOptions")}</CardTitle>
                <CardDescription>
                  {isOptionsStepRequired 
                    ? t("selectAtLeastOneOptionRequired") 
                    : t("selectAdditionalTuningOptions")}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {filteredTuningOptions.length > 0 ? (
                  <div className="space-y-4">
                    <Label className="text-base">{t("additionalOptions")}</Label>
                    <TooltipProvider>
                      <div className="space-y-1">
                        {filteredTuningOptions.map((opt) => (
                          <div 
                            key={opt.id} 
                            className={cn(
                              "flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 px-4 border-l-4 bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer gap-2",
                              selectedOptions.includes(opt.id) ? "border-l-primary bg-primary/5" : "border-l-transparent"
                            )}
                            onClick={() => {
                              if (selectedOptions.includes(opt.id)) {
                                setSelectedOptions(selectedOptions.filter(id => id !== opt.id));
                              } else {
                                setSelectedOptions([...selectedOptions, opt.id]);
                              }
                            }}
                          >
                            <div className="flex items-center justify-between sm:justify-start gap-2">
                              <span className="font-medium">{opt.name}</span>
                              <Checkbox
                                checked={selectedOptions.includes(opt.id)}
                                onCheckedChange={(checked) => {
                                  if (checked) {
                                    setSelectedOptions([...selectedOptions, opt.id]);
                                  } else {
                                    setSelectedOptions(selectedOptions.filter(id => id !== opt.id));
                                  }
                                }}
                                className="h-5 w-5 sm:hidden"
                                data-testid={`checkbox-option-${opt.id}-mobile`}
                              />
                            </div>
                            <div className="flex items-center justify-between sm:justify-end gap-3">
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Info className="h-4 w-4 cursor-help hover:text-primary" onClick={(e) => e.stopPropagation()} />
                                  </TooltipTrigger>
                                  <TooltipContent side="left" className="max-w-xs">
                                    <p>{opt.description || opt.name}</p>
                                  </TooltipContent>
                                </Tooltip>
                                <span className="font-medium">{opt.credits} credits / €{(parseFloat(opt.credits) * basePricePerCredit).toFixed(2)}</span>
                              </div>
                              <Checkbox
                                checked={selectedOptions.includes(opt.id)}
                                onCheckedChange={(checked) => {
                                  if (checked) {
                                    setSelectedOptions([...selectedOptions, opt.id]);
                                  } else {
                                    setSelectedOptions(selectedOptions.filter(id => id !== opt.id));
                                  }
                                }}
                                className="h-5 w-5 hidden sm:block"
                                data-testid={`checkbox-option-${opt.id}`}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </TooltipProvider>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground py-4">{t("noAdditionalOptionsAvailable")}</p>
                )}

                <Separator />

                <div className="space-y-2">
                  <Label>{t("additionalComments")}</Label>
                  <Textarea
                    placeholder={t("anySpecificRequests")}
                    className="min-h-[100px]"
                    value={additionalComments}
                    onChange={(e) => setAdditionalComments(e.target.value)}
                    data-testid="input-comments"
                  />
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" onClick={() => setCurrentStep(5)} data-testid="button-back-step-6">
                  {t("previousStep")}
                </Button>
                <Button 
                  onClick={handleSubmit}
                  disabled={isSubmitting || !hasEnoughCredits || selectedGroups.length === 0 || (isOptionsStepRequired && selectedOptions.length === 0)}
                  data-testid="button-submit-step-7"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {t("uploading")}
                    </>
                  ) : (
                    <>
                      <Upload className="mr-2 h-4 w-4" />
                      {t("submitRequest")}
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>
            )}
          </div>

          <div className="lg:col-span-2">
            <div className="sticky top-24 space-y-4">
              <div className="rounded-2xl overflow-hidden bg-gradient-to-b from-card to-card/80 border border-border/50 shadow-2xl">
                <div className="bg-gradient-to-r from-primary/20 via-primary/10 to-primary/20 px-6 py-4 border-b border-border/50">
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                      <CreditCard className="h-4 w-4 text-primary" />
                    </div>
                    {t("orderSummary")}
                  </h3>
                </div>
                
                <div className="p-6 space-y-5">
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2 px-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors gap-1 sm:gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-md bg-primary/10 flex items-center justify-center">
                          <Zap className="h-3 w-3 text-primary" />
                        </div>
                        <span className="text-sm">{t("tuningStage")}</span>
                        <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">{selectedGroups.length}</span>
                      </div>
                      <span className="font-semibold text-sm pl-8 sm:pl-0">{groupCredits.toFixed(2)} <span className="text-xs text-muted-foreground">{t("credits")}</span></span>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2 px-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors gap-1 sm:gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-md bg-primary/10 flex items-center justify-center">
                          <Settings className="h-3 w-3 text-primary" />
                        </div>
                        <span className="text-sm">{t("options")}</span>
                        <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">{selectedOptions.length}</span>
                      </div>
                      <span className="font-semibold text-sm pl-8 sm:pl-0">{optionsCredits.toFixed(2)} <span className="text-xs text-muted-foreground">{t("credits")}</span></span>
                    </div>
                  </div>
                  
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-dashed border-border/70"></div>
                    </div>
                  </div>
                  
                  <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 rounded-xl p-4 border border-primary/20">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-base">{t("total")}</span>
                      <div className="text-right">
                        <span className="text-3xl font-bold text-primary" data-testid="text-total-credits">{totalCredits.toFixed(2)}</span>
                        <span className="text-sm text-muted-foreground ml-1">{t("credits")}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                    <span className="text-muted-foreground">{t("yourBalance")}:</span>
                    <span className="font-bold text-foreground">{user?.creditBalance || 0} {t("credits")}</span>
                  </div>

                  {!hasEnoughCredits && totalCredits > 0 && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-orange-500/10 border border-orange-500/30">
                        <span className="text-sm text-orange-400">{t("creditsToPurchase")}</span>
                        <span className="font-bold text-orange-500">{creditsNeeded.toFixed(2)} {t("credits")}</span>
                      </div>
                      
                      <div className="rounded-xl bg-muted/30 border border-border/50 overflow-hidden">
                        <div className="px-4 py-2 bg-muted/50 border-b border-border/50">
                          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{t("paymentBreakdown")}</span>
                        </div>
                        <div className="p-4 space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">{t("subtotal")}</span>
                            <span>€{eurosNeeded.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">{t("vat")} (21%)</span>
                            <span>{isVatExempted ? t("vatExempted") : `€${vatAmount.toFixed(2)}`}</span>
                          </div>
                          <div className="pt-2 mt-2 border-t border-border/50">
                            <div className="flex justify-between items-center">
                              <span className="font-semibold">{t("total")}</span>
                              <span className="text-xl font-bold text-primary">€{totalWithVat.toFixed(2)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-3 p-4 rounded-xl bg-gradient-to-r from-red-500/10 via-red-500/5 to-red-500/10 border border-red-500/30">
                        <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
                          <AlertCircle className="h-5 w-5 text-red-500" />
                        </div>
                        <div>
                          <p className="font-semibold text-red-500">{t("notEnoughCredits")}</p>
                          <p className="text-sm text-red-400/80 mt-0.5">{t("purchaseCreditsFirst")}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="p-6 pt-0">
                  {!hasEnoughCredits && totalCredits > 0 ? (
                    <Button
                      className="w-full h-12 text-base font-semibold bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-xl shadow-green-500/30 rounded-xl transition-all duration-300 hover:scale-[1.02]"
                      onClick={handleBuyCredits}
                      disabled={isSubmitting}
                      data-testid="button-buy-credits"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                          {t("loading")}
                        </>
                      ) : (
                        <>
                          <CreditCard className="mr-2 h-5 w-5" />
                          {t("buyCreditsAndSubmitFile")} (€{totalWithVat.toFixed(2)})
                        </>
                      )}
                    </Button>
                  ) : (
                    <Button
                      className="w-full h-12 text-base font-semibold shadow-xl shadow-primary/30 rounded-xl transition-all duration-300 hover:scale-[1.02]"
                      onClick={handleSubmit}
                      disabled={isSubmitting || !hasEnoughCredits || selectedGroups.length === 0 || (isOptionsStepRequired && selectedOptions.length === 0)}
                      data-testid="button-submit"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                          {t("uploading")}
                        </>
                      ) : (
                        <>
                          <Upload className="mr-2 h-5 w-5" />
                          {t("submitRequest")}
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </div>

              <div className="rounded-xl overflow-hidden bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30">
                <div className="p-4 flex items-center gap-4">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-green-500/30">
                      <Clock className="h-6 w-6 text-white" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-card flex items-center justify-center">
                      <Check className="h-2 w-2 text-white" />
                    </div>
                  </div>
                  <div>
                    <p className="font-semibold text-green-500">{t("estimatedDelivery")}</p>
                    <p className="text-lg font-bold text-green-400">{t("deliveryTimeRange")}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-muted/30 border border-border/50 p-4 flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="h-4 w-4 text-orange-500" />
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{t("ecuWarning")}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={powerGainsModalOpen} onOpenChange={setPowerGainsModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              {t("powerGainsTitle")}
            </DialogTitle>
            <DialogDescription>
              {`${vehicleMake} ${vehicleModel} ${engine}`}
            </DialogDescription>
          </DialogHeader>
          
          {vehicleDetailsLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              <span className="ml-2 text-muted-foreground">{t("loading")}</span>
            </div>
          ) : vehicleDetails ? (
            <div className="space-y-6">
              {/* Power (HP) Section */}
              {vehicleDetails.originalHp && (
                <div className="space-y-4">
                  <h4 className="font-semibold flex items-center gap-2 text-sm uppercase tracking-wide text-muted-foreground">
                    <Zap className="h-4 w-4" />
                    {t("power") || "Power"}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="border-white/20 bg-white/5">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">
                          <Gauge className="h-4 w-4" />
                          {t("original") || "Original"}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{vehicleDetails.originalHp} hp</div>
                        {vehicleDetails.originalNm && (
                          <div className="text-sm text-muted-foreground">{vehicleDetails.originalNm} Nm</div>
                        )}
                      </CardContent>
                    </Card>

                    {vehicleDetails.stage1Hp && (
                      <Card className="border-primary/30 bg-primary/10">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm flex items-center gap-2 text-primary">
                            <Zap className="h-4 w-4" />
                            Stage 1
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold text-primary">{vehicleDetails.stage1Hp} hp</div>
                          <div className="text-sm text-green-500 font-medium">
                            +{vehicleDetails.stage1Hp - vehicleDetails.originalHp} hp
                          </div>
                          {vehicleDetails.stage1Nm && vehicleDetails.originalNm && (
                            <div className="text-sm text-muted-foreground mt-1">
                              {vehicleDetails.stage1Nm} Nm <span className="text-green-500">(+{vehicleDetails.stage1Nm - vehicleDetails.originalNm} Nm)</span>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    )}

                    {vehicleDetails.stage2Hp && (
                      <Card className="border-orange-500/30 bg-orange-500/10">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm flex items-center gap-2 text-orange-400">
                            <Zap className="h-4 w-4" />
                            Stage 2
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold text-orange-400">{vehicleDetails.stage2Hp} hp</div>
                          <div className="text-sm text-green-500 font-medium">
                            +{vehicleDetails.stage2Hp - vehicleDetails.originalHp} hp
                          </div>
                          {vehicleDetails.stage2Nm && vehicleDetails.originalNm && (
                            <div className="text-sm text-muted-foreground mt-1">
                              {vehicleDetails.stage2Nm} Nm <span className="text-green-500">(+{vehicleDetails.stage2Nm - vehicleDetails.originalNm} Nm)</span>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </div>
              )}

              {/* Technical Details Section */}
              <div className="space-y-4">
                <h4 className="font-semibold flex items-center gap-2 text-sm uppercase tracking-wide text-muted-foreground">
                  <Cpu className="h-4 w-4" />
                  {t("technicalDetails")}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  {vehicleDetails.ecuTypes && vehicleDetails.ecuTypes.length > 0 && (
                    <div className="flex items-center gap-2 p-2 bg-muted/50 rounded">
                      <Cpu className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">{t("ecuType")}:</span>
                      <span className="font-medium">{vehicleDetails.ecuTypes.join(", ")}</span>
                    </div>
                  )}
                  {vehicleDetails.engineEcu && (
                    <div className="flex items-center gap-2 p-2 bg-muted/50 rounded">
                      <Cpu className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">{t("engineEcu") || "Engine ECU"}:</span>
                      <span className="font-medium">{vehicleDetails.engineEcu}</span>
                    </div>
                  )}
                  {vehicleDetails.gearboxEcu && (
                    <div className="flex items-center gap-2 p-2 bg-muted/50 rounded">
                      <Settings className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">{t("gearboxEcu") || "Gearbox ECU"}:</span>
                      <span className="font-medium">{vehicleDetails.gearboxEcu}</span>
                    </div>
                  )}
                  {vehicleDetails.isTurbo !== undefined && (
                    <div className="flex items-center gap-2 p-2 bg-muted/50 rounded">
                      <Settings className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">{t("engineType")}:</span>
                      <span className="font-medium">{vehicleDetails.isTurbo ? t("turbocharged") : t("naturallyAspirated")}</span>
                    </div>
                  )}
                  {vehicleDetails.fuelType && (
                    <div className="flex items-center gap-2 p-2 bg-muted/50 rounded">
                      <Fuel className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">{t("fuelType")}:</span>
                      <span className="font-medium">{vehicleDetails.fuelType}</span>
                    </div>
                  )}
                  {vehicleDetails.turboType && (
                    <div className="flex items-center gap-2 p-2 bg-muted/50 rounded">
                      <Zap className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">{t("turboType") || "Turbo Type"}:</span>
                      <span className="font-medium">{vehicleDetails.turboType}</span>
                    </div>
                  )}
                  {vehicleDetails.cylinderContent && (
                    <div className="flex items-center gap-2 p-2 bg-muted/50 rounded">
                      <Settings className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">{t("cylinderContent") || "Displacement"}:</span>
                      <span className="font-medium">{vehicleDetails.cylinderContent}</span>
                    </div>
                  )}
                  {vehicleDetails.compressionRatio && (
                    <div className="flex items-center gap-2 p-2 bg-muted/50 rounded">
                      <Gauge className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">{t("compressionRatio") || "Compression Ratio"}:</span>
                      <span className="font-medium">{vehicleDetails.compressionRatio}</span>
                    </div>
                  )}
                  {vehicleDetails.boreStroke && (
                    <div className="flex items-center gap-2 p-2 bg-muted/50 rounded">
                      <Settings className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">{t("boreStroke") || "Bore x Stroke"}:</span>
                      <span className="font-medium">{vehicleDetails.boreStroke}</span>
                    </div>
                  )}
                  {vehicleDetails.engineNumber && (
                    <div className="flex items-center gap-2 p-2 bg-muted/50 rounded">
                      <Cpu className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">{t("engineNumber") || "Engine Number"}:</span>
                      <span className="font-medium">{vehicleDetails.engineNumber}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Read Methods / Tools Section */}
              {vehicleDetails.readMethods && (
                <div className="space-y-4">
                  <h4 className="font-semibold flex items-center gap-2 text-sm uppercase tracking-wide text-muted-foreground">
                    <Settings className="h-4 w-4" />
                    {t("readMethods") || "Read Methods / Tools"}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {vehicleDetails.readMethods.split(',').filter(m => m.trim()).map((method, idx) => (
                      <span key={idx} className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium">
                        {method.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Additional Options Section */}
              {vehicleDetails.additionalOptions && (
                <div className="space-y-4">
                  <h4 className="font-semibold flex items-center gap-2 text-sm uppercase tracking-wide text-muted-foreground">
                    <Settings className="h-4 w-4" />
                    {t("availableOptions") || "Available Options"}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {vehicleDetails.additionalOptions.split(';').filter(o => o.trim()).map((option, idx) => (
                      <span key={idx} className="px-3 py-1 bg-orange-500/10 text-orange-400 rounded-full text-sm font-medium">
                        {option.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Dynograph Section */}
              {vehicleDetails.dynograph && (
                <div className="space-y-4">
                  <h4 className="font-semibold flex items-center gap-2 text-sm uppercase tracking-wide text-muted-foreground">
                    <Gauge className="h-4 w-4" />
                    {t("dynograph") || "Dynograph"}
                  </h4>
                  <div className="bg-white rounded-lg p-2">
                    <img 
                      src={vehicleDetails.dynograph}
                      alt="Dynograph"
                      className="w-full h-auto rounded"
                      onError={(e) => { (e.target as HTMLImageElement).parentElement!.style.display = 'none'; }}
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              {t("noDataAvailable")}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Success Dialog with Confetti */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent className="sm:max-w-md text-center">
          <DialogHeader>
            <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <PartyPopper className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
            <DialogTitle className="text-2xl">{t("orderSuccess") || "Order Placed Successfully!"}</DialogTitle>
            <DialogDescription className="text-base">
              {t("orderSuccessMessage") || "Your tuning file request has been submitted. We'll process it as soon as possible."}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-6">
            <Button 
              onClick={() => {
                setShowSuccessDialog(false);
                setLocation("/files");
              }}
              className="w-full"
              data-testid="button-go-to-orders"
            >
              {t("viewOrders") || "View My Orders"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}

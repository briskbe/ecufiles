import { useState } from "react";
import { Zap, Battery, Gauge, TrendingUp, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface TuningSpec {
  model: string;
  variant?: string;
  originalPower: number;
  tunedPower: number;
  originalTorque: number;
  tunedTorque: number;
  powerUnit?: string;
  torqueUnit?: string;
  battery?: string;
  acceleration?: string;
}

const audiEtronSpecs: TuningSpec[] = [
  {
    model: "Audi e-tron 50 quattro",
    variant: "Q8 e-tron 50",
    originalPower: 250,
    tunedPower: 280,
    originalTorque: 664,
    tunedTorque: 745,
    battery: "95 kWh",
    acceleration: "6.0s → 5.4s",
  },
  {
    model: "Audi e-tron 55 quattro",
    variant: "Q8 e-tron 55",
    originalPower: 300,
    tunedPower: 340,
    originalTorque: 664,
    tunedTorque: 760,
    battery: "114 kWh",
    acceleration: "5.2s → 4.6s",
  },
  {
    model: "Audi SQ8 e-tron",
    variant: "Performance",
    originalPower: 370,
    tunedPower: 410,
    originalTorque: 973,
    tunedTorque: 1070,
    battery: "114 kWh",
    acceleration: "4.2s → 3.8s",
  },
  {
    model: "Audi e-tron GT",
    variant: "Standard",
    originalPower: 350,
    tunedPower: 385,
    originalTorque: 630,
    tunedTorque: 695,
    battery: "93 kWh",
    acceleration: "4.1s → 3.7s",
  },
  {
    model: "Audi RS e-tron GT",
    variant: "Performance",
    originalPower: 440,
    tunedPower: 475,
    originalTorque: 830,
    tunedTorque: 895,
    battery: "93 kWh",
    acceleration: "3.3s → 3.0s",
  },
];

const porscheTaycanSpecs: TuningSpec[] = [
  {
    model: "Porsche Taycan",
    variant: "Base RWD",
    originalPower: 300,
    tunedPower: 330,
    originalTorque: 345,
    tunedTorque: 380,
    battery: "79 kWh",
    acceleration: "5.4s → 4.9s",
  },
  {
    model: "Porsche Taycan 4S",
    variant: "Performance Battery",
    originalPower: 380,
    tunedPower: 420,
    originalTorque: 650,
    tunedTorque: 715,
    battery: "93 kWh",
    acceleration: "4.0s → 3.6s",
  },
  {
    model: "Porsche Taycan GTS",
    variant: "Sport",
    originalPower: 440,
    tunedPower: 480,
    originalTorque: 850,
    tunedTorque: 920,
    battery: "93 kWh",
    acceleration: "3.5s → 3.2s",
  },
  {
    model: "Porsche Taycan Turbo",
    variant: "High Performance",
    originalPower: 500,
    tunedPower: 545,
    originalTorque: 850,
    tunedTorque: 925,
    battery: "93 kWh",
    acceleration: "3.0s → 2.7s",
  },
  {
    model: "Porsche Taycan Turbo S",
    variant: "Maximum Performance",
    originalPower: 560,
    tunedPower: 605,
    originalTorque: 1050,
    tunedTorque: 1130,
    battery: "93 kWh",
    acceleration: "2.6s → 2.4s",
  },
];

function PowerGainBadge({ original, tuned }: { original: number; tuned: number }) {
  const gain = tuned - original;
  const percentage = ((gain / original) * 100).toFixed(1);
  
  return (
    <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30">
      <TrendingUp className="h-3.5 w-3.5 text-green-400" />
      <span className="text-xs font-semibold text-green-400">+{gain} kW</span>
      <span className="text-xs text-green-400/70">({percentage}%)</span>
    </div>
  );
}

function SpecCard({ spec, brandColor }: { spec: TuningSpec; brandColor: string }) {
  const powerGain = spec.tunedPower - spec.originalPower;
  const torqueGain = spec.tunedTorque - spec.originalTorque;
  
  return (
    <div className={cn(
      "relative overflow-hidden rounded-xl border bg-gradient-to-br p-4 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl",
      brandColor === "audi" 
        ? "from-zinc-900/90 to-zinc-950/90 border-zinc-700/50 hover:border-red-500/30 hover:shadow-red-500/10"
        : "from-zinc-900/90 to-zinc-950/90 border-zinc-700/50 hover:border-amber-500/30 hover:shadow-amber-500/10"
    )}>
      <div className="absolute top-0 right-0 w-32 h-32 opacity-5">
        <Zap className="w-full h-full" />
      </div>
      
      <div className="flex items-start justify-between mb-3">
        <div>
          <h4 className="font-semibold text-white text-sm">{spec.model}</h4>
          {spec.variant && (
            <span className="text-xs text-gray-400">{spec.variant}</span>
          )}
        </div>
        <PowerGainBadge original={spec.originalPower} tuned={spec.tunedPower} />
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <Zap className="h-3.5 w-3.5" />
            <span>Power</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-gray-500 line-through text-sm">{spec.originalPower} kW</span>
            <span className={cn(
              "font-bold text-lg",
              brandColor === "audi" ? "text-red-400" : "text-amber-400"
            )}>
              {spec.tunedPower} kW
            </span>
          </div>
          <div className="text-xs text-green-400">+{powerGain} kW gain</div>
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <Gauge className="h-3.5 w-3.5" />
            <span>Torque</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-gray-500 line-through text-sm">{spec.originalTorque} Nm</span>
            <span className={cn(
              "font-bold text-lg",
              brandColor === "audi" ? "text-red-400" : "text-amber-400"
            )}>
              {spec.tunedTorque} Nm
            </span>
          </div>
          <div className="text-xs text-green-400">+{torqueGain} Nm gain</div>
        </div>
      </div>
      
      <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5 text-gray-400">
          <Battery className="h-3.5 w-3.5" />
          <span>{spec.battery}</span>
        </div>
        {spec.acceleration && (
          <div className="flex items-center gap-1.5">
            <span className="text-gray-500">0-100:</span>
            <span className="text-green-400 font-medium">{spec.acceleration}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function BrandSection({ 
  brand, 
  specs, 
  brandColor,
  logo,
  expanded,
  onToggle
}: { 
  brand: string; 
  specs: TuningSpec[]; 
  brandColor: string;
  logo: React.ReactNode;
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <div className={cn(
      "rounded-2xl border overflow-hidden transition-all duration-300",
      brandColor === "audi" 
        ? "border-red-500/20 bg-gradient-to-br from-red-950/20 to-zinc-950/50"
        : "border-amber-500/20 bg-gradient-to-br from-amber-950/20 to-zinc-950/50"
    )}>
      <button
        onClick={onToggle}
        className="w-full p-4 flex items-center justify-between hover:bg-white/5 transition-colors"
        data-testid={`toggle-${brandColor}-specs`}
      >
        <div className="flex items-center gap-3">
          <div className={cn(
            "w-12 h-12 rounded-xl flex items-center justify-center",
            brandColor === "audi" 
              ? "bg-gradient-to-br from-red-600 to-red-800"
              : "bg-gradient-to-br from-amber-500 to-amber-700"
          )}>
            {logo}
          </div>
          <div className="text-left">
            <h3 className="font-bold text-white text-lg">{brand}</h3>
            <p className="text-sm text-gray-400">{specs.length} models available</p>
          </div>
        </div>
        <div className={cn(
          "flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors",
          brandColor === "audi"
            ? "bg-red-500/10 text-red-400"
            : "bg-amber-500/10 text-amber-400"
        )}>
          {expanded ? (
            <>
              <span>Hide specs</span>
              <ChevronUp className="h-4 w-4" />
            </>
          ) : (
            <>
              <span>View specs</span>
              <ChevronDown className="h-4 w-4" />
            </>
          )}
        </div>
      </button>
      
      {expanded && (
        <div className="p-4 pt-0 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {specs.map((spec, index) => (
            <SpecCard key={index} spec={spec} brandColor={brandColor} />
          ))}
        </div>
      )}
    </div>
  );
}

export function EVTuningResults() {
  const [audiExpanded, setAudiExpanded] = useState(true);
  const [porscheExpanded, setPorscheExpanded] = useState(true);
  
  return (
    <div className="my-8 space-y-4" data-testid="ev-tuning-results">
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary/20 to-amber-500/20 border border-primary/30 mb-3">
          <Zap className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium text-primary">Stage 1 Tuning Results</span>
        </div>
        <h3 className="text-2xl font-bold text-white mb-2">Available Tuning Specifications</h3>
        <p className="text-gray-400 text-sm max-w-2xl mx-auto">
          Professional ECU tuning for Continental ASG1 inverter. All modifications are safe, reversible, and OBD-compatible.
        </p>
      </div>
      
      <BrandSection
        brand="Audi e-tron / Q8 e-tron"
        specs={audiEtronSpecs}
        brandColor="audi"
        logo={
          <svg viewBox="0 0 24 24" className="w-6 h-6 fill-white">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>
            <circle cx="6.5" cy="12" r="2.5" />
            <circle cx="12" cy="12" r="2.5" />
            <circle cx="17.5" cy="12" r="2.5" />
          </svg>
        }
        expanded={audiExpanded}
        onToggle={() => setAudiExpanded(!audiExpanded)}
      />
      
      <BrandSection
        brand="Porsche Taycan"
        specs={porscheTaycanSpecs}
        brandColor="porsche"
        logo={
          <svg viewBox="0 0 24 24" className="w-6 h-6 fill-white">
            <path d="M12 2L2 7v10l10 5 10-5V7L12 2zm0 2.18l7.27 3.64L12 11.45 4.73 7.82 12 4.18zM4 16.54V9.09l7 3.5v7.91l-7-3.96zm9 3.46v-7.91l7-3.5v7.45l-7 3.96z"/>
          </svg>
        }
        expanded={porscheExpanded}
        onToggle={() => setPorscheExpanded(!porscheExpanded)}
      />
      
      <div className="mt-6 p-4 rounded-xl bg-gradient-to-r from-primary/10 to-amber-500/10 border border-primary/20">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
              <Zap className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-white">Ready to unlock your EV's potential?</p>
              <p className="text-sm text-gray-400">Get professional tuning files for your vehicle</p>
            </div>
          </div>
          <a 
            href="/pricing" 
            className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-primary to-amber-500 text-black font-semibold hover:opacity-90 transition-opacity"
            data-testid="ev-tuning-cta"
          >
            View Pricing
          </a>
        </div>
      </div>
    </div>
  );
}

export default EVTuningResults;

import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface VehicleDetails {
  name: string;
  make: string;
  model: string;
  generation: string;
  engine: string;
  bhpStandard: string;
  bhpTuned: string;
  bhpDifference: string;
  torqueStandard: string;
  torqueTuned: string;
  torqueDifference: string;
  fuelType: string;
  tuningType: string;
  cylinderContent: string;
  engineEcu: string;
  gearboxEcu: string;
  compressionRatio: string;
  boreStroke: string;
  turboType: string;
  engineNumber: string;
  readMethods: string;
  additionalOptions: string;
  chartImageUrl: string;
}

function parseCsv(csvPath: string): VehicleDetails[] {
  const content = fs.readFileSync(csvPath, 'utf-8');
  const lines = content.split('\n');
  
  const vehicles: VehicleDetails[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const parts: string[] = [];
    let current = '';
    let inQuotes = false;
    
    for (const char of line) {
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        parts.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    parts.push(current.trim());
    
    if (parts.length < 5) continue;
    
    const vehicle: VehicleDetails = {
      name: parts[3] || '',
      make: parts[4] || '',
      model: parts[5] || '',
      generation: parts[6] || '',
      engine: parts[7] || '',
      bhpStandard: parts[8] || '',
      bhpTuned: parts[9] || '',
      bhpDifference: parts[10] || '',
      torqueStandard: parts[11] || '',
      torqueTuned: parts[12] || '',
      torqueDifference: parts[13] || '',
      fuelType: parts[14] || '',
      tuningType: parts[16] || '',
      cylinderContent: parts[17] || '',
      engineEcu: parts[18] || '',
      gearboxEcu: parts[19] || '',
      compressionRatio: parts[20] || '',
      boreStroke: parts[21] || '',
      turboType: parts[22] || '',
      engineNumber: parts[23] || '',
      readMethods: parts[24] || '',
      additionalOptions: parts[25] || '',
      chartImageUrl: parts[2] || '',
    };
    
    if (vehicle.make && vehicle.model) {
      vehicles.push(vehicle);
    }
  }
  
  return vehicles;
}

function createDetailedJson(vehicles: VehicleDetails[]): Record<string, Record<string, Record<string, Record<string, VehicleDetails>>>> {
  const result: Record<string, Record<string, Record<string, Record<string, VehicleDetails>>>> = {};
  
  for (const vehicle of vehicles) {
    const make = vehicle.make;
    const model = vehicle.model;
    const generation = vehicle.generation || 'All';
    const engine = vehicle.engine;
    
    if (!result[make]) result[make] = {};
    if (!result[make][model]) result[make][model] = {};
    if (!result[make][model][generation]) result[make][model][generation] = {};
    
    result[make][model][generation][engine] = vehicle;
  }
  
  return result;
}

const csvPath = path.join(__dirname, '../attached_assets/Dyno-Chiptuning_(1)_1765042508333.csv');
const vehicles = parseCsv(csvPath);
const detailedData = createDetailedJson(vehicles);

fs.writeFileSync(
  path.join(__dirname, 'vehicle-details.json'),
  JSON.stringify(detailedData, null, 2)
);

console.log(`Parsed ${vehicles.length} vehicles`);

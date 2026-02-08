export const localLogos: Record<string, string> = {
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

export const getCarLogoUrl = (makeName: string): string => {
  if (localLogos[makeName]) {
    return localLogos[makeName];
  }
  const slug = makeName.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
  return `https://raw.githubusercontent.com/filippofilip95/car-logos-dataset/master/logos/thumb/${slug}.png`;
};

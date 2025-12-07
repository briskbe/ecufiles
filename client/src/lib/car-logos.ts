export const localLogos: Record<string, string> = {
  "AJP": "/brand-logos/AJP.png",
  "Alfa Romeo": "/brand-logos/Alfa Romeo.png",
  "Aston Martin": "/brand-logos/Aston Martin.png",
  "BAIC": "/brand-logos/BAIC.png",
  "Case IH": "/brand-logos/Case IH.png",
  "Caterpillar": "/brand-logos/Caterpillar.png",
  "Challenger": "/brand-logos/Challenger.png",
  "Claas": "/brand-logos/Claas.png",
  "CMC": "/brand-logos/CMC.png",
  "Cupra": "/brand-logos/Cupra.png",
  "Dallara": "/brand-logos/Dallara.png",
  "Deepal": "/brand-logos/Deepal.png",
  "Deutz": "/brand-logos/Deutz.png",
  "Fendt": "/brand-logos/Fendt.png",
  "GWM": "/brand-logos/Gwm.png",
  "Hitachi": "/brand-logos/Hitachi.png",
  "JCB": "/brand-logos/JCB.png",
  "Jetour": "/brand-logos/Jetour.png",
  "John Deere": "/brand-logos/John Deere.png",
  "Krone": "/brand-logos/Krone.png",
  "Lamborghini Tractor": "/brand-logos/Lamborghini Tractor.png",
  "Land Rover": "/brand-logos/Land Rover.png",
  "Lindner": "/brand-logos/Lindner.png",
  "Lynk & Co": "/brand-logos/Lynk & Co.png",
  "Massey Ferguson": "/brand-logos/Massey Ferguson.png",
  "McCormick": "/brand-logos/Mc Cormick.png",
  "Mercedes Benz Trucks": "/brand-logos/Mercedes Benz Trucks.png",
  "New Holland": "/brand-logos/New Holland.png",
  "Renault Trucks": "/brand-logos/Renault Trucks.png",
  "Rolls Royce": "/brand-logos/Rolls Royce.png",
  "Royal Enfield": "/brand-logos/Royal Enfield.png",
  "Same": "/brand-logos/Same.png",
  "Scania Trucks": "/brand-logos/Scania Trucks.png",
  "Steyr": "/brand-logos/Steyr.png",
  "Valtra": "/brand-logos/Valtra.png",
  "Volvo Trucks": "/brand-logos/Volvo Trucks.png",
};

export const getCarLogoUrl = (makeName: string): string => {
  if (localLogos[makeName]) {
    return localLogos[makeName];
  }
  const slug = makeName.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
  return `https://raw.githubusercontent.com/filippofilip95/car-logos-dataset/master/logos/thumb/${slug}.png`;
};

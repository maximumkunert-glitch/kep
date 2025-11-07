import { PricingSettings } from "@shared/schema";

export type ServiceType = "PAKET" | "ON" | "SG_P" | "SG_PAL";

export interface PackageInput {
  service: ServiceType;
  weight: number;
  length: number;
  width: number;
  height: number;
  
  isPrivate?: boolean;
  isIsland?: boolean;
  isBulky?: boolean;
  isAppointment?: boolean;
  isPickup?: boolean;
  notBand?: boolean;
  notStack?: boolean;
}

export interface PackageCalculation {
  service: ServiceType;
  actualWeight: number;
  volumetricWeight: number;
  chargeableWeight: number;
  gurtmass: number;
  
  basePrice: number;
  surcharges: {
    name: string;
    amount: number;
  }[];
  subtotal: number;
}

export interface TotalCalculation {
  packages: PackageCalculation[];
  subtotal: number;
  fuel: number;
  toll: number;
  netTotal: number;
  vat: number;
  grossTotal: number;
}

export class PricingCalculator {
  private settings: PricingSettings;

  constructor(settings: PricingSettings) {
    this.settings = settings;
  }

  calculatePackage(pkg: PackageInput): PackageCalculation {
    const volumetricFactor = pkg.service === "ON" 
      ? parseFloat(this.settings.onVolFactor)
      : parseFloat(this.settings.volumetricFactor);

    const volumetricWeight = (pkg.length / 100) * (pkg.width / 100) * (pkg.height / 100) * volumetricFactor;
    
    const chargeableWeight = Math.max(pkg.weight, volumetricWeight);
    
    const gurtmass = pkg.length + 2 * pkg.width + 2 * pkg.height;
    
    let basePrice = 0;
    const surcharges: { name: string; amount: number }[] = [];

    switch (pkg.service) {
      case "PAKET":
        basePrice = this.calculatePaketPrice(pkg, chargeableWeight);
        if (pkg.isPrivate) surcharges.push({ name: "Privat", amount: parseFloat(this.settings.pkgPrivate) });
        if (pkg.isIsland) surcharges.push({ name: "Insel", amount: parseFloat(this.settings.pkgIsland) });
        if (pkg.isBulky) surcharges.push({ name: "Sperrig", amount: parseFloat(this.settings.pkgBulky) });
        break;

      case "ON":
        basePrice = this.calculateONPrice(pkg, chargeableWeight, gurtmass);
        if (pkg.isPrivate) surcharges.push({ name: "Privat", amount: parseFloat(this.settings.onPrivate) });
        
        if (gurtmass >= 300 && gurtmass < 400) {
          surcharges.push({ name: "Gurtmaß 3m", amount: parseFloat(this.settings.onGurt3) });
        } else if (gurtmass >= 400 && gurtmass < 500) {
          surcharges.push({ name: "Gurtmaß 4m", amount: parseFloat(this.settings.onGurt4) });
        } else if (gurtmass >= 500) {
          surcharges.push({ name: "Gurtmaß 5m", amount: parseFloat(this.settings.onGurt5) });
        }
        
        if (chargeableWeight > 30 && chargeableWeight <= 50) {
          surcharges.push({ name: "XL", amount: parseFloat(this.settings.onXL) });
        } else if (chargeableWeight > 50 && chargeableWeight <= 70) {
          surcharges.push({ name: "XXL", amount: parseFloat(this.settings.onXXL) });
        } else if (chargeableWeight > 70) {
          surcharges.push({ name: "XXXL", amount: parseFloat(this.settings.onXXXL) });
        }
        break;

      case "SG_P":
      case "SG_PAL":
        basePrice = this.calculateStuckgutPrice(pkg, chargeableWeight, gurtmass);
        if (pkg.isPrivate) surcharges.push({ name: "Privat", amount: parseFloat(this.settings.sgPrivate) });
        if (pkg.isAppointment) surcharges.push({ name: "Termin", amount: parseFloat(this.settings.sgAppointment) });
        if (pkg.isPickup) surcharges.push({ name: "Abholung", amount: parseFloat(this.settings.sgPickup) });
        if (pkg.notBand) surcharges.push({ name: "Nicht Bandfähig", amount: parseFloat(this.settings.sgNotBand) });
        if (pkg.notStack) surcharges.push({ name: "Nicht Stapelbar", amount: parseFloat(this.settings.sgNotStack) });
        if (pkg.isBulky) surcharges.push({ name: "Sperrig", amount: parseFloat(this.settings.sgSperrig) });
        
        if (gurtmass >= 300 && gurtmass < 400) {
          surcharges.push({ name: "Gurtmaß 3m", amount: parseFloat(this.settings.sgGurt3) });
        } else if (gurtmass >= 400 && gurtmass < 500) {
          surcharges.push({ name: "Gurtmaß 4m", amount: parseFloat(this.settings.sgGurt4) });
        } else if (gurtmass >= 500) {
          surcharges.push({ name: "Gurtmaß 5m", amount: parseFloat(this.settings.sgGurt5) });
        }
        
        if (chargeableWeight > 100 && chargeableWeight <= 150) {
          surcharges.push({ name: "XL", amount: parseFloat(this.settings.sgXL) });
        } else if (chargeableWeight > 150 && chargeableWeight <= 200) {
          surcharges.push({ name: "XXL", amount: parseFloat(this.settings.sgXXL) });
        } else if (chargeableWeight > 200) {
          surcharges.push({ name: "XXXL", amount: parseFloat(this.settings.sgXXXL) });
        }
        break;
    }

    const surchargeTotal = surcharges.reduce((sum, s) => sum + s.amount, 0);
    const subtotal = basePrice + surchargeTotal;

    return {
      service: pkg.service,
      actualWeight: pkg.weight,
      volumetricWeight: Math.round(volumetricWeight * 100) / 100,
      chargeableWeight: Math.round(chargeableWeight * 100) / 100,
      gurtmass: Math.round(gurtmass),
      basePrice: Math.round(basePrice * 100) / 100,
      surcharges,
      subtotal: Math.round(subtotal * 100) / 100,
    };
  }

  private calculatePaketPrice(pkg: PackageInput, weight: number): number {
    try {
      const brackets = JSON.parse(this.settings.pkgBrackets) as Array<{
        maxWeight: number;
        price?: number;
        pricePerKg?: number;
        basePrice?: number;
        threshold?: number;
      }>;
      
      for (const bracket of brackets) {
        if (weight <= bracket.maxWeight) {
          if (bracket.price !== undefined) {
            return bracket.price;
          }
          if (bracket.pricePerKg !== undefined && bracket.basePrice !== undefined && bracket.threshold !== undefined) {
            const excessWeight = weight - bracket.threshold;
            return bracket.basePrice + (excessWeight * bracket.pricePerKg);
          }
        }
      }
      
      throw new Error(`No matching bracket found for weight ${weight}kg`);
    } catch (error) {
      throw new Error(`Failed to calculate PAKET price: ${error instanceof Error ? error.message : 'Invalid bracket data'}`);
    }
  }

  private calculateONPrice(pkg: PackageInput, weight: number, gurtmass: number): number {
    const basePrice = parseFloat(this.settings.onBase);
    const threshold = parseFloat(this.settings.onThreshold);
    
    if (weight <= threshold) {
      return basePrice;
    }
    
    const pricePerKg = parseFloat(this.settings.onKgAbove4);
    const excessWeight = weight - threshold;
    return basePrice + (excessWeight * pricePerKg);
  }

  private calculateStuckgutPrice(pkg: PackageInput, weight: number, gurtmass: number): number {
    try {
      const brackets = JSON.parse(this.settings.sgBrackets) as Array<{
        maxWeight: number;
        price?: number;
        pricePerKg?: number;
        basePrice?: number;
        threshold?: number;
      }>;
      
      for (const bracket of brackets) {
        if (weight <= bracket.maxWeight) {
          if (bracket.price !== undefined) {
            return bracket.price;
          }
          if (bracket.pricePerKg !== undefined && bracket.basePrice !== undefined && bracket.threshold !== undefined) {
            const excessWeight = weight - bracket.threshold;
            return bracket.basePrice + (excessWeight * bracket.pricePerKg);
          }
        }
      }
      
      throw new Error(`No matching bracket found for weight ${weight}kg`);
    } catch (error) {
      throw new Error(`Failed to calculate Stückgut price: ${error instanceof Error ? error.message : 'Invalid bracket data'}`);
    }
  }

  calculateTotal(packages: PackageInput[]): TotalCalculation {
    const calculations = packages.map(pkg => this.calculatePackage(pkg));
    
    const subtotal = calculations.reduce((sum, calc) => sum + calc.subtotal, 0);
    
    const fuelPercent = parseFloat(this.settings.fuelPercent);
    const tollPercent = parseFloat(this.settings.tollPercent);
    const vatPercent = parseFloat(this.settings.vatPercent);
    
    const fuel = (subtotal * fuelPercent) / 100;
    const toll = (subtotal * tollPercent) / 100;
    
    const netTotal = subtotal + fuel + toll;
    
    const vat = (netTotal * vatPercent) / 100;
    
    const grossTotal = netTotal + vat;

    return {
      packages: calculations,
      subtotal: Math.round(subtotal * 100) / 100,
      fuel: Math.round(fuel * 100) / 100,
      toll: Math.round(toll * 100) / 100,
      netTotal: Math.round(netTotal * 100) / 100,
      vat: Math.round(vat * 100) / 100,
      grossTotal: Math.round(grossTotal * 100) / 100,
    };
  }
}

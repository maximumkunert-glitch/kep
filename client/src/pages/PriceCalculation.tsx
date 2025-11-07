import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Trash2, Settings } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";

type ServiceType = "PAKET" | "ON" | "SG_P" | "SG_PAL";

interface PackageRow {
  id: string;
  service: ServiceType;
  weight: number;
  length: number;
  width: number;
  height: number;
  isPrivate: boolean;
  isIsland: boolean;
  isBulky: boolean;
  isAppointment: boolean;
  isPickup: boolean;
  notBand: boolean;
  notStack: boolean;
}

interface PackageCalculation {
  service: ServiceType;
  actualWeight: number;
  volumetricWeight: number;
  chargeableWeight: number;
  gurtmass: number;
  basePrice: number;
  surcharges: { name: string; amount: number }[];
  subtotal: number;
}

interface TotalCalculation {
  packages: PackageCalculation[];
  subtotal: number;
  fuel: number;
  toll: number;
  netTotal: number;
  vat: number;
  grossTotal: number;
}

export default function PriceCalculation() {
  const [packages, setPackages] = useState<PackageRow[]>([
    {
      id: generateId(),
      service: "PAKET",
      weight: 0,
      length: 0,
      width: 0,
      height: 0,
      isPrivate: false,
      isIsland: false,
      isBulky: false,
      isAppointment: false,
      isPickup: false,
      notBand: false,
      notStack: false,
    },
  ]);

  const calculateMutation = useMutation({
    mutationFn: async (packages: PackageRow[]) => {
      const response = await apiRequest("POST", "/api/calculate-parcel-price", { packages });
      return await response.json() as TotalCalculation;
    },
  });

  function generateId() {
    return Math.random().toString(36).substring(2, 15);
  }

  function calculateMetrics(pkg: PackageRow) {
    const volumetricFactor = pkg.service === "ON" ? 168 : 150;
    const volumetricWeight = (pkg.length / 100) * (pkg.width / 100) * (pkg.height / 100) * volumetricFactor;
    const chargeableWeight = Math.max(pkg.weight, volumetricWeight);
    const gurtmass = pkg.length + 2 * pkg.width + 2 * pkg.height;
    
    return {
      volumetricWeight: Math.round(volumetricWeight * 100) / 100,
      chargeableWeight: Math.round(chargeableWeight * 100) / 100,
      gurtmass: Math.round(gurtmass),
    };
  }

  const addPackage = () => {
    setPackages([
      ...packages,
      {
        id: generateId(),
        service: "PAKET",
        weight: 0,
        length: 0,
        width: 0,
        height: 0,
        isPrivate: false,
        isIsland: false,
        isBulky: false,
        isAppointment: false,
        isPickup: false,
        notBand: false,
        notStack: false,
      },
    ]);
    calculateMutation.reset();
  };

  const removePackage = (id: string) => {
    setPackages(packages.filter((p) => p.id !== id));
    calculateMutation.reset();
  };

  const updatePackage = (id: string, updates: Partial<PackageRow>) => {
    setPackages(packages.map((p) => (p.id === id ? { ...p, ...updates } : p)));
  };

  const handleCalculate = () => {
    calculateMutation.mutate(packages);
  };

  const result = calculateMutation.data;

  return (
    <div className="h-full overflow-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Preisberechnung</h1>
          <p className="text-muted-foreground">Paket-, Overnight- und Stückgut-Kalkulation</p>
        </div>
        <Button variant="outline" size="sm" data-testid="button-settings">
          <Settings className="w-4 h-4 mr-2" />
          Einstellungen
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Packstücke</CardTitle>
            <Button onClick={addPackage} size="sm" data-testid="button-add-package">
              <Plus className="w-4 h-4 mr-2" />
              Packstück hinzufügen
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {packages.map((pkg, index) => (
            <Card key={pkg.id}>
              <CardContent className="pt-6 space-y-4">
                <div className="flex items-start gap-4">
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="space-y-2">
                      <Label>Service</Label>
                      <Select
                        value={pkg.service}
                        onValueChange={(value) => updatePackage(pkg.id, { service: value as ServiceType })}
                      >
                        <SelectTrigger data-testid={`select-service-${index}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="PAKET">Paket</SelectItem>
                          <SelectItem value="ON">Overnight</SelectItem>
                          <SelectItem value="SG_P">Stückgut Paket</SelectItem>
                          <SelectItem value="SG_PAL">Stückgut Palette</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Gewicht (kg)</Label>
                      <Input
                        type="number"
                        step="0.1"
                        min="0"
                        value={pkg.weight || ""}
                        onChange={(e) => updatePackage(pkg.id, { weight: parseFloat(e.target.value) || 0 })}
                        data-testid={`input-weight-${index}`}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Länge (cm)</Label>
                      <Input
                        type="number"
                        step="1"
                        min="0"
                        value={pkg.length || ""}
                        onChange={(e) => updatePackage(pkg.id, { length: parseFloat(e.target.value) || 0 })}
                        data-testid={`input-length-${index}`}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Breite (cm)</Label>
                      <Input
                        type="number"
                        step="1"
                        min="0"
                        value={pkg.width || ""}
                        onChange={(e) => updatePackage(pkg.id, { width: parseFloat(e.target.value) || 0 })}
                        data-testid={`input-width-${index}`}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Höhe (cm)</Label>
                      <Input
                        type="number"
                        step="1"
                        min="0"
                        value={pkg.height || ""}
                        onChange={(e) => updatePackage(pkg.id, { height: parseFloat(e.target.value) || 0 })}
                        data-testid={`input-height-${index}`}
                      />
                    </div>
                  </div>

                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removePackage(pkg.id)}
                    disabled={packages.length === 1}
                    data-testid={`button-remove-${index}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>

                {pkg.weight > 0 && pkg.length > 0 && pkg.width > 0 && pkg.height > 0 && (
                  <div className="flex gap-4 text-sm text-muted-foreground pt-2 border-t">
                    <div>
                      <span className="font-medium">Volumengewicht:</span> {calculateMetrics(pkg).volumetricWeight} kg
                    </div>
                    <div>
                      <span className="font-medium">Berechenbares Gewicht:</span> {calculateMetrics(pkg).chargeableWeight} kg
                    </div>
                    <div>
                      <span className="font-medium">Gurtmaß:</span> {calculateMetrics(pkg).gurtmass} cm
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id={`private-${pkg.id}`}
                      checked={pkg.isPrivate}
                      onCheckedChange={(checked) => updatePackage(pkg.id, { isPrivate: checked as boolean })}
                      data-testid={`checkbox-private-${index}`}
                    />
                    <Label htmlFor={`private-${pkg.id}`} className="font-normal cursor-pointer">
                      Privatadresse
                    </Label>
                  </div>

                  {pkg.service === "PAKET" && (
                    <>
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id={`island-${pkg.id}`}
                          checked={pkg.isIsland}
                          onCheckedChange={(checked) => updatePackage(pkg.id, { isIsland: checked as boolean })}
                          data-testid={`checkbox-island-${index}`}
                        />
                        <Label htmlFor={`island-${pkg.id}`} className="font-normal cursor-pointer">
                          Insel
                        </Label>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id={`bulky-${pkg.id}`}
                          checked={pkg.isBulky}
                          onCheckedChange={(checked) => updatePackage(pkg.id, { isBulky: checked as boolean })}
                          data-testid={`checkbox-bulky-${index}`}
                        />
                        <Label htmlFor={`bulky-${pkg.id}`} className="font-normal cursor-pointer">
                          Sperrig
                        </Label>
                      </div>
                    </>
                  )}

                  {(pkg.service === "SG_P" || pkg.service === "SG_PAL") && (
                    <>
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id={`appointment-${pkg.id}`}
                          checked={pkg.isAppointment}
                          onCheckedChange={(checked) => updatePackage(pkg.id, { isAppointment: checked as boolean })}
                          data-testid={`checkbox-appointment-${index}`}
                        />
                        <Label htmlFor={`appointment-${pkg.id}`} className="font-normal cursor-pointer">
                          Termin
                        </Label>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id={`pickup-${pkg.id}`}
                          checked={pkg.isPickup}
                          onCheckedChange={(checked) => updatePackage(pkg.id, { isPickup: checked as boolean })}
                          data-testid={`checkbox-pickup-${index}`}
                        />
                        <Label htmlFor={`pickup-${pkg.id}`} className="font-normal cursor-pointer">
                          Abholung
                        </Label>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id={`notband-${pkg.id}`}
                          checked={pkg.notBand}
                          onCheckedChange={(checked) => updatePackage(pkg.id, { notBand: checked as boolean })}
                          data-testid={`checkbox-notband-${index}`}
                        />
                        <Label htmlFor={`notband-${pkg.id}`} className="font-normal cursor-pointer">
                          Nicht Bandfähig
                        </Label>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id={`notstack-${pkg.id}`}
                          checked={pkg.notStack}
                          onCheckedChange={(checked) => updatePackage(pkg.id, { notStack: checked as boolean })}
                          data-testid={`checkbox-notstack-${index}`}
                        />
                        <Label htmlFor={`notstack-${pkg.id}`} className="font-normal cursor-pointer">
                          Nicht Stapelbar
                        </Label>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id={`bulky-sg-${pkg.id}`}
                          checked={pkg.isBulky}
                          onCheckedChange={(checked) => updatePackage(pkg.id, { isBulky: checked as boolean })}
                          data-testid={`checkbox-bulky-sg-${index}`}
                        />
                        <Label htmlFor={`bulky-sg-${pkg.id}`} className="font-normal cursor-pointer">
                          Sperrig
                        </Label>
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}

          <Button onClick={handleCalculate} className="w-full" disabled={calculateMutation.isPending} data-testid="button-calculate">
            {calculateMutation.isPending ? "Berechne..." : "Preis berechnen"}
          </Button>
        </CardContent>
      </Card>

      {result && (
        <Card>
          <CardHeader>
            <CardTitle>Preiszusammenfassung</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {result.packages.map((calc, index) => (
              <div key={index} className="space-y-2 pb-4 border-b last:border-b-0">
                <div className="flex justify-between items-center font-medium">
                  <span>Packstück {index + 1} ({calc.service})</span>
                  <span>{calc.subtotal.toFixed(2)} €</span>
                </div>
                <div className="text-sm text-muted-foreground space-y-1">
                  <div className="flex justify-between">
                    <span>Gewicht (tatsächlich / volumetrisch / berechenbar):</span>
                    <span>{calc.actualWeight} kg / {calc.volumetricWeight} kg / {calc.chargeableWeight} kg</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Gurtmaß:</span>
                    <span>{calc.gurtmass} cm</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Basispreis:</span>
                    <span>{calc.basePrice.toFixed(2)} €</span>
                  </div>
                  {calc.surcharges.map((surcharge, sIdx) => (
                    <div key={sIdx} className="flex justify-between">
                      <span>+ {surcharge.name}:</span>
                      <span>{surcharge.amount.toFixed(2)} €</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <div className="space-y-2 pt-4 border-t">
              <div className="flex justify-between text-lg">
                <span>Zwischensumme:</span>
                <span data-testid="text-subtotal">{result.subtotal.toFixed(2)} €</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>+ Treibstoffzuschlag:</span>
                <span data-testid="text-fuel">{result.fuel.toFixed(2)} €</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>+ Mautzuschlag:</span>
                <span data-testid="text-toll">{result.toll.toFixed(2)} €</span>
              </div>
              <div className="flex justify-between font-medium">
                <span>Netto gesamt:</span>
                <span data-testid="text-net-total">{result.netTotal.toFixed(2)} €</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>+ MwSt:</span>
                <span data-testid="text-vat">{result.vat.toFixed(2)} €</span>
              </div>
              <div className="flex justify-between text-xl font-bold pt-2 border-t">
                <span>Brutto gesamt:</span>
                <span data-testid="text-gross-total">{result.grossTotal.toFixed(2)} €</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

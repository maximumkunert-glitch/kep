import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calculator, MapPin, Package, Weight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Tariff {
  id: string;
  name: string;
  type: string;
  basePrice: string;
  pricePerKm: string | null;
  pricePerKg: string | null;
  active: boolean;
}

interface PriceCalculation {
  tariff: string;
  basePrice: number;
  calculatedPrice: number;
  vat: number;
  total: number;
  breakdown: {
    distance?: number;
    weight?: number;
    pieces?: number;
    type: string;
  };
}

export default function Pricing() {
  const { toast } = useToast();
  const [fromAddress, setFromAddress] = useState("");
  const [toAddress, setToAddress] = useState("");
  const [weight, setWeight] = useState("");
  const [pieces, setPieces] = useState("1");
  const [selectedTariff, setSelectedTariff] = useState("");
  const [distance, setDistance] = useState<number | null>(null);
  const [calculation, setCalculation] = useState<PriceCalculation | null>(null);

  const { data: tariffs, isLoading: tariffsLoading } = useQuery<Tariff[]>({
    queryKey: ["/api/tariffs"],
  });

  const distanceMutation = useMutation({
    mutationFn: async (data: { fromAddress: string; toAddress: string }) => {
      const response = await apiRequest("POST", "/api/ors/distance", data);
      return await response.json();
    },
    onSuccess: (data: any) => {
      setDistance(data.distance);
      toast({
        title: "Entfernung berechnet",
        description: `${data.distance} km zwischen den Adressen`,
      });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Fehler",
        description: "Entfernung konnte nicht berechnet werden",
      });
    },
  });

  const priceMutation = useMutation({
    mutationFn: async (data: {
      tariffId: string;
      distance?: number;
      weight?: number;
      pieces?: number;
    }) => {
      const response = await apiRequest("POST", "/api/calculate-price", data);
      return await response.json();
    },
    onSuccess: (data: any) => {
      setCalculation(data);
      toast({
        title: "Preis berechnet",
        description: `Gesamtpreis: ${data.total.toFixed(2)} €`,
      });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Fehler",
        description: "Preis konnte nicht berechnet werden",
      });
    },
  });

  const handleCalculateDistance = () => {
    if (!fromAddress || !toAddress) {
      toast({
        variant: "destructive",
        title: "Fehlende Angaben",
        description: "Bitte geben Sie beide Adressen ein",
      });
      return;
    }
    distanceMutation.mutate({ fromAddress, toAddress });
  };

  const handleCalculatePrice = () => {
    if (!selectedTariff) {
      toast({
        variant: "destructive",
        title: "Fehlende Angaben",
        description: "Bitte wählen Sie einen Tarif",
      });
      return;
    }

    const selectedTariffData = tariffs?.find(t => t.id === selectedTariff);
    
    if (selectedTariffData?.type === "km" && !distance) {
      toast({
        variant: "destructive",
        title: "Fehlende Angaben",
        description: "Bitte berechnen Sie zuerst die Entfernung",
      });
      return;
    }

    if (selectedTariffData?.type === "weight" && !weight) {
      toast({
        variant: "destructive",
        title: "Fehlende Angaben",
        description: "Bitte geben Sie das Gewicht ein",
      });
      return;
    }

    priceMutation.mutate({
      tariffId: selectedTariff,
      distance: distance || undefined,
      weight: weight ? parseFloat(weight) : undefined,
      pieces: pieces ? parseInt(pieces) : undefined,
    });
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <Calculator className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">Preisberechnung</h1>
            <p className="text-muted-foreground">Berechnen Sie schnell und einfach den Preis für Ihre Sendung</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Entfernungsberechnung
              </CardTitle>
              <CardDescription>Geben Sie Absender und Empfänger Adresse ein</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="input-from-address">Von (Absender)</Label>
                <Input
                  id="input-from-address"
                  data-testid="input-from-address"
                  placeholder="z.B. Invalidenstraße 115, 10115 Berlin"
                  value={fromAddress}
                  onChange={(e) => setFromAddress(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="input-to-address">Nach (Empfänger)</Label>
                <Input
                  id="input-to-address"
                  data-testid="input-to-address"
                  placeholder="z.B. Bahnhofstraße 1, 8001 Zürich"
                  value={toAddress}
                  onChange={(e) => setToAddress(e.target.value)}
                />
              </div>

              <Button
                data-testid="button-calculate-distance"
                onClick={handleCalculateDistance}
                disabled={distanceMutation.isPending}
                className="w-full"
              >
                {distanceMutation.isPending ? "Berechne..." : "Entfernung berechnen"}
              </Button>

              {distance !== null && (
                <Card className="bg-muted">
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Berechnete Entfernung</p>
                      <p className="text-3xl font-bold text-primary" data-testid="text-distance">
                        {distance} km
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Sendungsdetails
              </CardTitle>
              <CardDescription>Tarif und Sendungsinformationen</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="select-tariff">Tarif</Label>
                <Select value={selectedTariff} onValueChange={setSelectedTariff}>
                  <SelectTrigger id="select-tariff" data-testid="select-tariff">
                    <SelectValue placeholder="Tarif wählen..." />
                  </SelectTrigger>
                  <SelectContent>
                    {tariffsLoading && <SelectItem value="loading">Lade Tarife...</SelectItem>}
                    {tariffs?.filter(t => t.active).map((tariff) => (
                      <SelectItem key={tariff.id} value={tariff.id}>
                        {tariff.name} ({tariff.type})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="input-weight" className="flex items-center gap-1">
                    <Weight className="h-4 w-4" />
                    Gewicht (kg)
                  </Label>
                  <Input
                    id="input-weight"
                    data-testid="input-weight"
                    type="number"
                    step="0.1"
                    placeholder="0.0"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="input-pieces">Anzahl Stück</Label>
                  <Input
                    id="input-pieces"
                    data-testid="input-pieces"
                    type="number"
                    placeholder="1"
                    value={pieces}
                    onChange={(e) => setPieces(e.target.value)}
                  />
                </div>
              </div>

              <Button
                data-testid="button-calculate-price"
                onClick={handleCalculatePrice}
                disabled={priceMutation.isPending}
                className="w-full"
              >
                {priceMutation.isPending ? "Berechne..." : "Preis berechnen"}
              </Button>
            </CardContent>
          </Card>
        </div>

        {calculation && (
          <Card className="border-primary">
            <CardHeader>
              <CardTitle className="text-2xl">Preisberechnung</CardTitle>
              <CardDescription>Tarif: {calculation.tariff}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {calculation.breakdown.distance && (
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Entfernung</p>
                    <p className="text-lg font-semibold" data-testid="text-breakdown-distance">
                      {calculation.breakdown.distance} km
                    </p>
                  </div>
                )}
                {calculation.breakdown.weight && (
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Gewicht</p>
                    <p className="text-lg font-semibold" data-testid="text-breakdown-weight">
                      {calculation.breakdown.weight} kg
                    </p>
                  </div>
                )}
                {calculation.breakdown.pieces && (
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Stück</p>
                    <p className="text-lg font-semibold" data-testid="text-breakdown-pieces">
                      {calculation.breakdown.pieces}
                    </p>
                  </div>
                )}
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Tariftyp</p>
                  <p className="text-lg font-semibold capitalize">{calculation.breakdown.type}</p>
                </div>
              </div>

              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Basispreis:</span>
                  <span className="font-medium" data-testid="text-base-price">
                    {calculation.basePrice.toFixed(2)} €
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Berechneter Preis:</span>
                  <span className="font-medium" data-testid="text-calculated-price">
                    {calculation.calculatedPrice.toFixed(2)} €
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">MwSt. (19%):</span>
                  <span className="font-medium" data-testid="text-vat">
                    {calculation.vat.toFixed(2)} €
                  </span>
                </div>
                <div className="flex justify-between text-xl font-bold border-t pt-2">
                  <span>Gesamtpreis:</span>
                  <span className="text-primary" data-testid="text-total">
                    {calculation.total.toFixed(2)} €
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

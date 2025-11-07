import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Calculator, Upload, FileText, X, Loader2 } from "lucide-react";
import { useState } from "react";
import { useOrderContext } from "@/contexts/OrderContext";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function ServiceSystemRow() {
  //todo: remove mock functionality
  const [service, setService] = useState("direkt");
  const [fahrzeug, setFahrzeug] = useState("bus-kast");
  const [km, setKm] = useState("0");
  const [stueck, setStueck] = useState("1");
  const [abholDatum, setAbholDatum] = useState("04.11.25");
  const [abholVon, setAbholVon] = useState("07:00");
  const [abholBis, setAbholBis] = useState("07:20");
  const [zustellDatum, setZustellDatum] = useState("04.11.25");
  const [zustellVon, setZustellVon] = useState("09:00");
  const [zustellBis, setZustellBis] = useState("12:00");
  const [system, setSystem] = useState("SELBST");
  const [produkt, setProdukt] = useState("gusproben");
  const [kurier, setKurier] = useState("43");
  const [gewicht, setGewicht] = useState("250");
  const [dokumente, setDokumente] = useState<File[]>([]);
  const [dokuVOpen, setDokuVOpen] = useState(false);
  const [calculating, setCalculating] = useState(false);
  
  const { sender, receiver, getFullAddress } = useOrderContext();
  const { toast } = useToast();

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setDokumente([...dokumente, ...newFiles]);
    }
  };

  const removeDokument = (index: number) => {
    setDokumente(dokumente.filter((_, i) => i !== index));
  };

  const calculateDistance = async () => {
    setCalculating(true);
    try {
      const fromAddress = getFullAddress(sender);
      const toAddress = getFullAddress(receiver);

      if (!fromAddress || !toAddress) {
        toast({
          title: "Fehler",
          description: "Bitte Absender und Empfänger Adressen eingeben",
          variant: "destructive"
        });
        return;
      }

      const response = await apiRequest("POST", "/api/ors/distance", {
        fromAddress,
        toAddress
      });

      const data = await response.json();
      
      if (data.distance) {
        setKm(data.distance.toString());
        toast({
          title: "Erfolg",
          description: `Entfernung: ${data.distance} km berechnet`,
        });
      } else {
        throw new Error("Keine Distanz erhalten");
      }
    } catch (error) {
      console.error("Distance calculation error:", error);
      toast({
        title: "Fehler",
        description: "KM-Berechnung fehlgeschlagen. Bitte Adressen prüfen.",
        variant: "destructive"
      });
    } finally {
      setCalculating(false);
    }
  };

  return (
    <div className="p-3 border-b bg-card space-y-2">
      {/* Zeile 1 */}
      <div className="flex gap-3 items-center justify-between">
        {/* Linke Hälfte */}
        <div className="flex gap-2 items-center">
          <Label className="text-xs font-semibold whitespace-nowrap">Service</Label>
          <Select value={service} onValueChange={setService}>
            <SelectTrigger className="h-8 w-28" data-testid="select-service">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="direkt">Direkt</SelectItem>
              <SelectItem value="international">International</SelectItem>
              <SelectItem value="on">ON</SelectItem>
              <SelectItem value="paket">Paket</SelectItem>
              <SelectItem value="stueckgut">Stückgut</SelectItem>
              <SelectItem value="sonstiges">Sonstiges</SelectItem>
            </SelectContent>
          </Select>

          <Label className="text-xs font-semibold whitespace-nowrap">Fahrzeug</Label>
          <Select value={fahrzeug} onValueChange={setFahrzeug}>
            <SelectTrigger className="h-8 w-28" data-testid="select-fahrzeug">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="bus-kast">Bus Kast</SelectItem>
              <SelectItem value="pkw">PKW</SelectItem>
              <SelectItem value="transporter">Transporter</SelectItem>
            </SelectContent>
          </Select>

          <Label className="text-xs font-semibold whitespace-nowrap">Km</Label>
          <Input
            value={km}
            onChange={(e) => setKm(e.target.value)}
            className="h-8 font-mono w-14 text-sm"
            data-testid="input-km"
          />
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8" 
            onClick={calculateDistance}
            disabled={calculating}
            data-testid="button-calc-km"
          >
            {calculating ? <Loader2 className="h-3 w-3 animate-spin" /> : <Calculator className="h-3 w-3" />}
          </Button>
        </div>

        {/* Rechte Hälfte */}
        <div className="flex gap-2 items-center">
          <Label className="text-xs font-semibold whitespace-nowrap">Stück</Label>
          <Input
            value={stueck}
            onChange={(e) => setStueck(e.target.value)}
            className="h-8 font-mono text-center w-14 text-sm"
            data-testid="input-stueck"
          />

          <Label className="text-xs font-semibold whitespace-nowrap">Abhol.</Label>
          <Input 
            value={abholDatum} 
            onChange={(e) => setAbholDatum(e.target.value)} 
            className="h-8 text-xs w-24" 
            data-testid="input-abhol-datum" 
          />
          <span className="text-xs">von</span>
          <Input 
            value={abholVon} 
            onChange={(e) => setAbholVon(e.target.value)} 
            className="h-8 text-xs w-16" 
            data-testid="input-abhol-von" 
          />
          <span className="text-xs">bis</span>
          <Input 
            value={abholBis} 
            onChange={(e) => setAbholBis(e.target.value)} 
            className="h-8 text-xs w-16" 
            data-testid="input-abhol-bis" 
          />
        </div>
      </div>

      {/* Zeile 2 */}
      <div className="flex gap-3 items-center justify-between">
        {/* Linke Hälfte */}
        <div className="flex gap-2 items-center">
          <Label className="text-xs font-semibold whitespace-nowrap">System</Label>
          <Select value={system} onValueChange={setSystem}>
            <SelectTrigger className="h-8 w-28" data-testid="select-system">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="SELBST">SELBST</SelectItem>
              <SelectItem value="EXTERN">EXTERN</SelectItem>
            </SelectContent>
          </Select>

          <Label className="text-xs font-semibold whitespace-nowrap">Produkt</Label>
          <Select value={produkt} onValueChange={setProdukt}>
            <SelectTrigger className="h-8 w-28" data-testid="select-produkt">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="gusproben">Gußproben</SelectItem>
              <SelectItem value="standard">Standard</SelectItem>
            </SelectContent>
          </Select>

          <Label className="text-xs font-semibold whitespace-nowrap">DokuV</Label>
          <Button 
            variant="outline" 
            size="sm"
            className="h-8" 
            onClick={() => setDokuVOpen(true)}
            data-testid="button-dokuv"
          >
            <Upload className="h-3 w-3 mr-1" />
            {dokumente.length > 0 && `(${dokumente.length})`}
          </Button>
        </div>

        {/* Rechte Hälfte */}
        <div className="flex gap-2 items-center">
          <Label className="text-xs font-semibold whitespace-nowrap">Kurier</Label>
          <Select value={kurier} onValueChange={setKurier}>
            <SelectTrigger className="h-8 w-20" data-testid="select-kurier">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="43">43</SelectItem>
              <SelectItem value="42">42</SelectItem>
            </SelectContent>
          </Select>

          <Label className="text-xs font-semibold whitespace-nowrap">Gew</Label>
          <Input
            value={gewicht}
            onChange={(e) => setGewicht(e.target.value)}
            className="h-8 font-mono text-right w-14 text-sm"
            data-testid="input-gewicht"
          />

          <Label className="text-xs font-semibold whitespace-nowrap">Zustell.</Label>
          <Input 
            value={zustellDatum} 
            onChange={(e) => setZustellDatum(e.target.value)} 
            className="h-8 text-xs w-24" 
            data-testid="input-zustell-datum" 
          />
          <span className="text-xs">von</span>
          <Input 
            value={zustellVon} 
            onChange={(e) => setZustellVon(e.target.value)} 
            className="h-8 text-xs w-16" 
            data-testid="input-zustell-von" 
          />
          <span className="text-xs">bis</span>
          <Input 
            value={zustellBis} 
            onChange={(e) => setZustellBis(e.target.value)} 
            className="h-8 text-xs w-16" 
            data-testid="input-zustell-bis" 
          />
        </div>
      </div>

      {/* DokuV Dialog - versteckt */}
      <Dialog open={dokuVOpen} onOpenChange={setDokuVOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Dokumente hochladen</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="file-upload" className="text-sm">Dokumente, Bilder etc. auswählen</Label>
              <Input
                id="file-upload"
                type="file"
                multiple
                onChange={handleFileUpload}
                className="h-9"
                accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
                data-testid="input-file-upload"
              />
            </div>

            {dokumente.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm font-semibold">Hochgeladene Dateien:</Label>
                <div className="space-y-1 max-h-60 overflow-y-auto">
                  {dokumente.map((file, index) => (
                    <div 
                      key={index} 
                      className="flex items-center justify-between p-2 bg-muted rounded-md text-sm hover-elevate"
                    >
                      <button
                        type="button"
                        className="flex items-center gap-2 flex-1 min-w-0 text-left"
                        onClick={() => {
                          const url = URL.createObjectURL(file);
                          window.open(url, '_blank');
                        }}
                        data-testid={`button-open-file-${index}`}
                      >
                        <FileText className="h-4 w-4 flex-shrink-0" />
                        <span className="truncate">{file.name}</span>
                        <span className="text-xs text-muted-foreground flex-shrink-0">
                          ({(file.size / 1024).toFixed(1)} KB)
                        </span>
                      </button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 flex-shrink-0"
                        onClick={() => removeDokument(index)}
                        data-testid={`button-remove-file-${index}`}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button 
                variant="outline" 
                onClick={() => setDokuVOpen(false)}
                data-testid="button-close-dokuv"
              >
                Schließen
              </Button>
              <Button 
                onClick={() => {
                  setDokuVOpen(false);
                }}
                data-testid="button-save-dokuv"
              >
                Speichern
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

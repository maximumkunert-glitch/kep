import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calculator } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function ServiceSystemRow() {
  //todo: remove mock functionality
  const [service, setService] = useState("sonstige");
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
  const [dokuv, setDokuv] = useState("");
  const [kurier, setKurier] = useState("43");
  const [gewicht, setGewicht] = useState("250");

  return (
    <div className="p-4 border-b bg-card space-y-3">
      {/* Service-Zeile */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-end">
        <div className="md:col-span-2">
          <Label className="text-xs font-semibold">Service</Label>
          <Select value={service} onValueChange={setService}>
            <SelectTrigger className="h-9" data-testid="select-service">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="sonstige">Sonstige</SelectItem>
              <SelectItem value="express">Express</SelectItem>
              <SelectItem value="overnight">Overnight</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="md:col-span-2">
          <Label className="text-xs font-semibold">Fahrzeug</Label>
          <Select value={fahrzeug} onValueChange={setFahrzeug}>
            <SelectTrigger className="h-9" data-testid="select-fahrzeug">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="bus-kast">Bus Kast</SelectItem>
              <SelectItem value="pkw">PKW</SelectItem>
              <SelectItem value="transporter">Transporter</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-xs font-semibold">Km</Label>
          <div className="flex gap-1">
            <Input
              value={km}
              onChange={(e) => setKm(e.target.value)}
              className="h-9 font-mono"
              data-testid="input-km"
            />
            <Button variant="ghost" size="icon" className="h-9 w-9" data-testid="button-calc-km">
              <Calculator className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div>
          <Label className="text-xs font-semibold">Stück</Label>
          <Input
            value={stueck}
            onChange={(e) => setStueck(e.target.value)}
            className="h-9 font-mono"
            data-testid="input-stueck"
          />
        </div>

        <div className="md:col-span-3">
          <Label className="text-xs font-semibold">Abhol.</Label>
          <div className="grid grid-cols-3 gap-1">
            <Input value={abholDatum} onChange={(e) => setAbholDatum(e.target.value)} className="h-9 text-xs" data-testid="input-abhol-datum" />
            <Input value={abholVon} onChange={(e) => setAbholVon(e.target.value)} className="h-9 text-xs" data-testid="input-abhol-von" />
            <Input value={abholBis} onChange={(e) => setAbholBis(e.target.value)} className="h-9 text-xs" data-testid="input-abhol-bis" />
          </div>
        </div>

        <div className="md:col-span-3">
          <Label className="text-xs font-semibold flex items-center gap-1">
            von <span className="text-[10px] bg-primary text-primary-foreground px-1 rounded">TSZT</span>
            <span className="text-[10px] bg-secondary text-secondary-foreground px-1 rounded">S2</span> bis
          </Label>
          <div className="grid grid-cols-3 gap-1">
            <Input value={zustellDatum} onChange={(e) => setZustellDatum(e.target.value)} className="h-9 text-xs" data-testid="input-zustell-datum" />
            <Input value={zustellVon} onChange={(e) => setZustellVon(e.target.value)} className="h-9 text-xs" data-testid="input-zustell-von" />
            <Input value={zustellBis} onChange={(e) => setZustellBis(e.target.value)} className="h-9 text-xs" data-testid="input-zustell-bis" />
          </div>
        </div>
      </div>

      {/* System-Zeile */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-end">
        <div className="md:col-span-2">
          <Label className="text-xs font-semibold">System</Label>
          <Select value={system} onValueChange={setSystem}>
            <SelectTrigger className="h-9" data-testid="select-system">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="SELBST">SELBST</SelectItem>
              <SelectItem value="EXTERN">EXTERN</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="md:col-span-2">
          <Label className="text-xs font-semibold">Produkt</Label>
          <Select value={produkt} onValueChange={setProdukt}>
            <SelectTrigger className="h-9" data-testid="select-produkt">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="gusproben">Gußproben</SelectItem>
              <SelectItem value="standard">Standard</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-xs font-semibold">DokuV</Label>
          <Input
            value={dokuv}
            onChange={(e) => setDokuv(e.target.value)}
            className="h-9"
            data-testid="input-dokuv"
          />
        </div>

        <div>
          <Label className="text-xs font-semibold">Kurier</Label>
          <Select value={kurier} onValueChange={setKurier}>
            <SelectTrigger className="h-9" data-testid="select-kurier">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="43">43</SelectItem>
              <SelectItem value="42">42</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-xs font-semibold">Gew</Label>
          <Input
            value={gewicht}
            onChange={(e) => setGewicht(e.target.value)}
            className="h-9 font-mono"
            data-testid="input-gewicht"
          />
        </div>

        <div className="md:col-span-3">
          <Label className="text-xs font-semibold">Zustell.</Label>
          <div className="grid grid-cols-3 gap-1">
            <Input value="30.10.25" className="h-9 text-xs" data-testid="input-zustell-datum-2" />
            <Input value="09:00" className="h-9 text-xs" data-testid="input-zustell-von-2" />
            <Input value="12:00" className="h-9 text-xs" data-testid="input-zustell-bis-2" />
          </div>
        </div>

        <div className="md:col-span-3 flex items-center gap-2">
          <span className="text-xs text-muted-foreground">von</span>
          <Input value="07:00" className="h-9 text-xs flex-1" data-testid="input-von-extra" />
          <span className="text-xs text-muted-foreground">bis</span>
          <Input value="12:00" className="h-9 text-xs flex-1" data-testid="input-bis-extra" />
        </div>
      </div>
    </div>
  );
}

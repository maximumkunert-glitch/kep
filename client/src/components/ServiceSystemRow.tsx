import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calculator } from "lucide-react";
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
    <div className="p-4 border-b bg-card space-y-2">
      {/* Service-Zeile */}
      <div className="flex gap-2 items-center flex-wrap">
        <div className="flex gap-1 items-center">
          <Label className="text-xs font-semibold whitespace-nowrap">Service</Label>
          <Select value={service} onValueChange={setService}>
            <SelectTrigger className="h-8 w-32" data-testid="select-service">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="sonstige">Sonstige</SelectItem>
              <SelectItem value="express">Express</SelectItem>
              <SelectItem value="overnight">Overnight</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-1 items-center">
          <Label className="text-xs font-semibold whitespace-nowrap">Fahrzeug</Label>
          <Select value={fahrzeug} onValueChange={setFahrzeug}>
            <SelectTrigger className="h-8 w-32" data-testid="select-fahrzeug">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="bus-kast">Bus Kast</SelectItem>
              <SelectItem value="pkw">PKW</SelectItem>
              <SelectItem value="transporter">Transporter</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-1 items-center">
          <Label className="text-xs font-semibold whitespace-nowrap">Km</Label>
          <Input
            value={km}
            onChange={(e) => setKm(e.target.value)}
            className="h-8 font-mono w-12"
            data-testid="input-km"
          />
          <Button variant="ghost" size="icon" className="h-8 w-8" data-testid="button-calc-km">
            <Calculator className="h-3 w-3" />
          </Button>
        </div>

        <div className="flex gap-1 items-center">
          <Label className="text-xs font-semibold whitespace-nowrap">Stück</Label>
          <Input
            value={stueck}
            onChange={(e) => setStueck(e.target.value)}
            className="h-8 font-mono text-center w-16"
            data-testid="input-stueck"
          />
        </div>

        <div className="flex gap-1 items-center">
          <Label className="text-xs font-semibold whitespace-nowrap">Abhol.</Label>
          <Input 
            value={abholDatum} 
            onChange={(e) => setAbholDatum(e.target.value)} 
            className="h-8 text-xs w-20" 
            data-testid="input-abhol-datum" 
          />
          <span className="text-[10px]">von</span>
          <Input 
            value={abholVon} 
            onChange={(e) => setAbholVon(e.target.value)} 
            className="h-8 text-xs w-16" 
            data-testid="input-abhol-von" 
          />
          <span className="text-[10px]">bis</span>
          <Input 
            value={abholBis} 
            onChange={(e) => setAbholBis(e.target.value)} 
            className="h-8 text-xs w-16" 
            data-testid="input-abhol-bis" 
          />
        </div>
      </div>

      {/* System-Zeile */}
      <div className="flex gap-2 items-center flex-wrap">
        <div className="flex gap-1 items-center">
          <Label className="text-xs font-semibold whitespace-nowrap">System</Label>
          <Select value={system} onValueChange={setSystem}>
            <SelectTrigger className="h-8 w-32" data-testid="select-system">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="SELBST">SELBST</SelectItem>
              <SelectItem value="EXTERN">EXTERN</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-1 items-center">
          <Label className="text-xs font-semibold whitespace-nowrap">Produkt</Label>
          <Select value={produkt} onValueChange={setProdukt}>
            <SelectTrigger className="h-8 w-32" data-testid="select-produkt">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="gusproben">Gußproben</SelectItem>
              <SelectItem value="standard">Standard</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-1 items-center">
          <Label className="text-xs font-semibold whitespace-nowrap">DokuV</Label>
          <Input
            value={dokuv}
            onChange={(e) => setDokuv(e.target.value)}
            className="h-8 w-20"
            data-testid="input-dokuv"
          />
        </div>

        <div className="flex gap-1 items-center">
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
        </div>

        <div className="flex gap-1 items-center">
          <Label className="text-xs font-semibold whitespace-nowrap">Gew</Label>
          <Input
            value={gewicht}
            onChange={(e) => setGewicht(e.target.value)}
            className="h-8 font-mono text-right w-20"
            data-testid="input-gewicht"
          />
        </div>

        <div className="flex gap-1 items-center">
          <Label className="text-xs font-semibold whitespace-nowrap">Zustell.</Label>
          <Input 
            value={zustellDatum} 
            onChange={(e) => setZustellDatum(e.target.value)} 
            className="h-8 text-xs w-20" 
            data-testid="input-zustell-datum" 
          />
          <span className="text-[10px]">von</span>
          <Input 
            value={zustellVon} 
            onChange={(e) => setZustellVon(e.target.value)} 
            className="h-8 text-xs w-16" 
            data-testid="input-zustell-von" 
          />
          <span className="text-[10px]">bis</span>
          <Input 
            value={zustellBis} 
            onChange={(e) => setZustellBis(e.target.value)} 
            className="h-8 text-xs w-16" 
            data-testid="input-zustell-bis" 
          />
        </div>
      </div>
    </div>
  );
}

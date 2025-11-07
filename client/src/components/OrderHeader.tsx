import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Save, Search } from "lucide-react";
import { useState } from "react";

export default function OrderHeader() {
  const [kdNr, setKdNr] = useState("");
  const [firma, setFirma] = useState("");
  const [podNumber, setPodNumber] = useState("78903432");
  const [masterAwb, setMasterAwb] = useState("");
  const [orderId, setOrderId] = useState("290777");
  const [frsnr, setFrsnr] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const handleSave = () => {
    console.log("Auftrag speichern", { kdNr, firma, podNumber, masterAwb, orderId, frsnr });
  };

  const handleSearch = () => {
    console.log("Suche nach:", searchQuery);
  };

  return (
    <div className="border-b bg-card p-4">
      <div className="flex gap-4 items-start justify-between">
        {/* Linker Bereich: 3 Spalten */}
        <div className="flex gap-3">
          {/* Spalte 1: Kd.Nr. / Firma */}
          <div className="space-y-2">
            <div className="flex gap-2 items-center">
              <Label htmlFor="kd-nr" className="text-xs font-semibold text-muted-foreground whitespace-nowrap">Kd.Nr.</Label>
              <Input
                id="kd-nr"
                value={kdNr}
                onChange={(e) => setKdNr(e.target.value)}
                className="h-8 w-28"
                data-testid="input-kd-nr"
              />
            </div>
            <div className="flex gap-2 items-center">
              <Label htmlFor="firma" className="text-xs font-semibold text-muted-foreground whitespace-nowrap">Firma</Label>
              <Input
                id="firma"
                value={firma}
                onChange={(e) => setFirma(e.target.value)}
                className="h-8 w-28"
                data-testid="input-firma"
              />
            </div>
          </div>

          {/* Spalte 2: POD-Nummer / Master AWB */}
          <div className="space-y-2">
            <div className="flex gap-2 items-center">
              <Label htmlFor="pod-number" className="text-xs font-semibold text-muted-foreground whitespace-nowrap">POD-Nummer</Label>
              <Input
                id="pod-number"
                value={podNumber}
                onChange={(e) => setPodNumber(e.target.value)}
                className="h-8 font-mono w-28"
                data-testid="input-pod-number"
              />
            </div>
            <div className="flex gap-2 items-center">
              <Label htmlFor="master-awb" className="text-xs font-semibold text-muted-foreground whitespace-nowrap">Master AWB</Label>
              <Input
                id="master-awb"
                value={masterAwb}
                onChange={(e) => setMasterAwb(e.target.value)}
                className="h-8 font-mono w-28"
                data-testid="input-master-awb"
              />
            </div>
          </div>

          {/* Spalte 3: ID / Frs. Nr. */}
          <div className="space-y-2">
            <div className="flex gap-2 items-center">
              <Label htmlFor="order-id" className="text-xs font-semibold text-muted-foreground whitespace-nowrap">ID</Label>
              <Input
                id="order-id"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                className="h-8 font-mono w-28"
                data-testid="input-order-id"
              />
            </div>
            <div className="flex gap-2 items-center">
              <Label htmlFor="frsnr" className="text-xs font-semibold text-muted-foreground whitespace-nowrap">Frs. Nr.</Label>
              <Input
                id="frsnr"
                value={frsnr}
                onChange={(e) => setFrsnr(e.target.value)}
                className="h-8 w-28"
                data-testid="input-frsnr"
              />
            </div>
          </div>
        </div>

        {/* Rechter Bereich: Suche & Speichern Buttons */}
        <div className="flex items-end gap-2 h-full">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="secondary" size="sm" className="h-9" data-testid="button-search">
                <Search className="h-4 w-4 mr-2" />
                Suche
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col">
              <DialogHeader>
                <DialogTitle>Auftragssuche</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                {/* Suchfeld */}
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Input
                      placeholder="Suche nach Auftragsnummer, Firma, Empfänger, Adresse, PLZ..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                      className="h-10"
                      data-testid="input-search-query"
                    />
                  </div>
                  <Button onClick={handleSearch} data-testid="button-search-submit">
                    <Search className="h-4 w-4 mr-2" />
                    Suchen
                  </Button>
                </div>

                {/* Suchergebnisse */}
                <div className="border rounded-md overflow-hidden">
                  <div className="max-h-96 overflow-y-auto">
                    {searchQuery ? (
                      <div className="p-8 text-center text-muted-foreground">
                        <p>Suchergebnisse für: "{searchQuery}"</p>
                        <p className="text-sm mt-2">Die Suche durchsucht alle Auftragsfelder: Datum, Kundennummer, Firma, POD-Nummer, Master AWB, Referenz, Kurier, System, Absender, Empfänger, Adressen, PLZ, etc.</p>
                      </div>
                    ) : (
                      <div className="p-8 text-center text-muted-foreground">
                        <Search className="h-12 w-12 mx-auto mb-2 opacity-20" />
                        <p>Geben Sie einen Suchbegriff ein</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          
          <Button onClick={handleSave} size="sm" className="h-9" data-testid="button-save">
            <Save className="h-4 w-4 mr-2" />
            Speichern
          </Button>
        </div>
      </div>
    </div>
  );
}

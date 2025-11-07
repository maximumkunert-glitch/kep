import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Save, Search, FilePlus } from "lucide-react";
import { useState } from "react";
import { useOrderContext, type OrderStatus } from "@/contexts/OrderContext";
import { useToast } from "@/hooks/use-toast";

const statusColors: Record<OrderStatus, string> = {
  "Neu": "bg-blue-500",
  "Bearbeitet": "bg-orange-500",
  "Klärung": "bg-purple-500",
  "Abgeschlossen": "bg-green-600"
};

export default function OrderHeader() {
  const { status, setStatus, resetOrder, isLocked } = useOrderContext();
  const { toast } = useToast();
  const [kdNr, setKdNr] = useState("");
  const [firma, setFirma] = useState("");
  const [podNumber, setPodNumber] = useState("78903432");
  const [masterAwb, setMasterAwb] = useState("");
  const [orderId, setOrderId] = useState("290777");
  const [frsnr, setFrsnr] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const handleNeuerAuftrag = () => {
    resetOrder();
    toast({
      title: "Neuer Auftrag",
      description: "Alle Felder wurden zurückgesetzt.",
    });
  };

  const handleSave = () => {
    // Beim ersten Speichern automatisch auf "Bearbeitet" umstellen
    if (status === "Neu") {
      setStatus("Bearbeitet");
    }
    
    toast({
      title: "Speichern",
      description: "Auftrag wird gespeichert...",
    });
    console.log("Auftrag speichern", { kdNr, firma, podNumber, masterAwb, orderId, frsnr, status });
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

        {/* Rechter Bereich: Action Buttons & Status */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Button 
              variant="default" 
              size="sm" 
              className="h-9"
              onClick={handleNeuerAuftrag}
              data-testid="button-neuer-auftrag"
            >
              <FilePlus className="h-4 w-4 mr-1" />
              Neuer Auftrag
            </Button>
            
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
            
            <Button 
              onClick={handleSave} 
              size="sm" 
              className="h-9"
              disabled={isLocked}
              data-testid="button-save"
            >
              <Save className="h-4 w-4 mr-2" />
              Speichern
            </Button>
          </div>

          <div className="flex items-center gap-2 justify-end">
            <span className="text-xs font-semibold text-muted-foreground">Status:</span>
            <Badge className={`${statusColors[status]} text-white text-xs`} data-testid="badge-status">
              {status}
            </Badge>
            <Select value={status} onValueChange={(value) => setStatus(value as OrderStatus)} disabled={isLocked}>
              <SelectTrigger className="w-[130px] h-8" data-testid="select-status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Neu">Neu</SelectItem>
                <SelectItem value="Bearbeitet">Bearbeitet</SelectItem>
                <SelectItem value="Klärung">Klärung</SelectItem>
                <SelectItem value="Abgeschlossen">Abgeschlossen</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  );
}

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";
import { useState } from "react";

export default function OrderHeader() {
  const [kdNr, setKdNr] = useState("");
  const [firma, setFirma] = useState("");
  const [podNumber, setPodNumber] = useState("78903432");
  const [masterAwb, setMasterAwb] = useState("");
  const [orderId, setOrderId] = useState("290777");
  const [frsnr, setFrsnr] = useState("");

  const handleSave = () => {
    console.log("Auftrag speichern", { kdNr, firma, podNumber, masterAwb, orderId, frsnr });
  };

  return (
    <div className="border-b bg-card p-4">
      <div className="flex gap-4 items-start justify-between">
        {/* Linker Bereich: 3 Spalten */}
        <div className="flex gap-4">
          {/* Spalte 1: Kd.Nr. / Firma */}
          <div className="space-y-2">
            <div>
              <Label htmlFor="kd-nr" className="text-xs font-semibold text-muted-foreground">Kd.Nr.</Label>
              <Input
                id="kd-nr"
                value={kdNr}
                onChange={(e) => setKdNr(e.target.value)}
                className="h-9 w-32"
                data-testid="input-kd-nr"
              />
            </div>
            <div>
              <Label htmlFor="firma" className="text-xs font-semibold text-muted-foreground">Firma</Label>
              <Input
                id="firma"
                value={firma}
                onChange={(e) => setFirma(e.target.value)}
                className="h-9 w-32"
                data-testid="input-firma"
              />
            </div>
          </div>

          {/* Spalte 2: POD-Nummer / Master AWB */}
          <div className="space-y-2">
            <div>
              <Label htmlFor="pod-number" className="text-xs font-semibold text-muted-foreground">POD-Nummer</Label>
              <Input
                id="pod-number"
                value={podNumber}
                onChange={(e) => setPodNumber(e.target.value)}
                className="h-9 font-mono w-32"
                data-testid="input-pod-number"
              />
            </div>
            <div>
              <Label htmlFor="master-awb" className="text-xs font-semibold text-muted-foreground">Master AWB</Label>
              <Input
                id="master-awb"
                value={masterAwb}
                onChange={(e) => setMasterAwb(e.target.value)}
                className="h-9 font-mono w-32"
                data-testid="input-master-awb"
              />
            </div>
          </div>

          {/* Spalte 3: ID / Frs. Nr. */}
          <div className="space-y-2">
            <div>
              <Label htmlFor="order-id" className="text-xs font-semibold text-muted-foreground">ID</Label>
              <Input
                id="order-id"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                className="h-9 font-mono w-32"
                data-testid="input-order-id"
              />
            </div>
            <div>
              <Label htmlFor="frsnr" className="text-xs font-semibold text-muted-foreground">Frs. Nr.</Label>
              <Input
                id="frsnr"
                value={frsnr}
                onChange={(e) => setFrsnr(e.target.value)}
                className="h-9 w-32"
                data-testid="input-frsnr"
              />
            </div>
          </div>
        </div>

        {/* Rechter Bereich: Speichern Button */}
        <div className="flex items-end h-full">
          <Button onClick={handleSave} size="sm" className="h-9" data-testid="button-save">
            <Save className="h-4 w-4 mr-2" />
            Speichern
          </Button>
        </div>
      </div>
    </div>
  );
}

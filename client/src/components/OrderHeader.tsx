import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";
import { useState } from "react";

export default function OrderHeader() {
  //todo: remove mock functionality
  const [podNumber, setPodNumber] = useState("78903432");
  const [masterAwb, setMasterAwb] = useState("");
  const [orderId, setOrderId] = useState("290777");
  const [frsnr, setFrsnr] = useState("");
  const [status, setStatus] = useState("10");
  const [profile, setProfile] = useState("overnight");

  const handleSave = () => {
    console.log("Auftrag speichern", { podNumber, masterAwb, orderId, frsnr, status, profile });
  };

  return (
    <div className="border-b bg-card p-4">
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
        <div>
          <Label htmlFor="pod-number" className="text-xs font-semibold text-muted-foreground">POD-Nummer / Arno</Label>
          <Input
            id="pod-number"
            value={podNumber}
            onChange={(e) => setPodNumber(e.target.value)}
            className="h-9 font-mono"
            data-testid="input-pod-number"
          />
        </div>
        
        <div>
          <Label htmlFor="master-awb" className="text-xs font-semibold text-muted-foreground">Master AWB</Label>
          <Input
            id="master-awb"
            value={masterAwb}
            onChange={(e) => setMasterAwb(e.target.value)}
            className="h-9 font-mono"
            data-testid="input-master-awb"
          />
        </div>

        <div>
          <Label htmlFor="order-id" className="text-xs font-semibold text-muted-foreground">ID</Label>
          <Input
            id="order-id"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            className="h-9 font-mono"
            data-testid="input-order-id"
          />
        </div>

        <div>
          <Label htmlFor="frsnr" className="text-xs font-semibold text-muted-foreground">FRS Nr.</Label>
          <Input
            id="frsnr"
            value={frsnr}
            onChange={(e) => setFrsnr(e.target.value)}
            className="h-9"
            data-testid="input-frsnr"
          />
        </div>

        <div>
          <Label htmlFor="profile" className="text-xs font-semibold text-muted-foreground">Eingabeprofil</Label>
          <Select value={profile} onValueChange={setProfile}>
            <SelectTrigger id="profile" className="h-9" data-testid="select-profile">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="standard">Standard</SelectItem>
              <SelectItem value="overnight">Overnight</SelectItem>
              <SelectItem value="express">Express</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="status" className="text-xs font-semibold text-muted-foreground">Status</Label>
          <div className="flex gap-2">
            <Input
              id="status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="h-9 flex-1"
              data-testid="input-status"
            />
            <Button onClick={handleSave} size="sm" className="h-9" data-testid="button-save">
              <Save className="h-4 w-4 mr-2" />
              Speichern
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

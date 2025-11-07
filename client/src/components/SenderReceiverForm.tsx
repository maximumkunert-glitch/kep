import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useState } from "react";

interface SenderReceiverData {
  sta: string;
  caller: string;
  firma1: string;
  firma2: string;
  strasse: string;
  nr: string;
  land: string;
  plz: string;
  ort: string;
  mobil: string;
  telefon: string;
  email: string;
  fax: string;
}

export default function SenderReceiverForm() {
  //todo: remove mock functionality
  const [sender, setSender] = useState<SenderReceiverData>({
    sta: "",
    caller: "",
    firma1: "ZGG",
    firma2: "Zeitzer Guss GmbH",
    strasse: "Naumburger Strasse",
    nr: "52",
    land: "Deutschland",
    plz: "06712",
    ort: "Zeitz",
    mobil: "+49",
    telefon: "",
    email: "",
    fax: ""
  });

  const [receiver, setReceiver] = useState<SenderReceiverData>({
    sta: "",
    caller: "",
    firma1: "SILBITZ GUSS GMBH",
    firma2: "",
    strasse: "Dr Maruschky Str.",
    nr: "2",
    land: "Deutschland",
    plz: "07613",
    ort: "SILBITZ",
    mobil: "+49",
    telefon: "800",
    email: "36693",
    fax: ""
  });

  const updateSender = (field: keyof SenderReceiverData, value: string) => {
    setSender({ ...sender, [field]: value });
  };

  const updateReceiver = (field: keyof SenderReceiverData, value: string) => {
    setReceiver({ ...receiver, [field]: value });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border-b bg-card">
      {/* Absender */}
      <div className="space-y-3 p-4 rounded-lg border bg-background/50">
        <div className="flex items-center gap-2 mb-2">
          <h3 className="text-sm font-bold text-primary">Absender</h3>
          <Select value={sender.sta} onValueChange={(v) => updateSender("sta", v)}>
            <SelectTrigger className="h-8 w-24" data-testid="select-sender-sta">
              <SelectValue placeholder="Sta:" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="depot1">Depot 1</SelectItem>
              <SelectItem value="depot2">Depot 2</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex items-center gap-1 flex-1">
            <Label className="text-xs font-semibold text-primary">Anrufer</Label>
            <Select value={sender.caller} onValueChange={(v) => updateSender("caller", v)}>
              <SelectTrigger className="h-8 flex-1" data-testid="select-sender-caller">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="caller1">Kunde 1</SelectItem>
                <SelectItem value="caller2">Kunde 2</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="ghost" size="icon" className="h-8 w-8" data-testid="button-add-sender-caller">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <div>
            <Label className="text-xs font-semibold text-primary">Firma1 y</Label>
            <Input value={sender.firma1} onChange={(e) => updateSender("firma1", e.target.value)} className="h-9" data-testid="input-sender-firma1" />
          </div>
          <div>
            <Label className="text-xs font-semibold text-primary">Firma2</Label>
            <Input value={sender.firma2} onChange={(e) => updateSender("firma2", e.target.value)} className="h-9" data-testid="input-sender-firma2" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <Label className="text-xs font-semibold text-primary">Strasse</Label>
              <Select value={sender.strasse} onValueChange={(v) => updateSender("strasse", v)}>
                <SelectTrigger className="h-9" data-testid="select-sender-strasse">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Naumburger Strasse">Naumburger Strasse</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-semibold text-primary">Nr</Label>
              <Input value={sender.nr} onChange={(e) => updateSender("nr", e.target.value)} className="h-9" data-testid="input-sender-nr" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs font-semibold text-primary">Land</Label>
              <Select value={sender.land} onValueChange={(v) => updateSender("land", v)}>
                <SelectTrigger className="h-9" data-testid="select-sender-land">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Deutschland">Deutschland</SelectItem>
                  <SelectItem value="Österreich">Österreich</SelectItem>
                  <SelectItem value="Schweiz">Schweiz</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-semibold text-primary">PLZ</Label>
              <Select value={sender.plz} onValueChange={(v) => updateSender("plz", v)}>
                <SelectTrigger className="h-9" data-testid="select-sender-plz">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="06712">06712 Zeitz</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs font-semibold text-primary">Mobil</Label>
              <Input value={sender.mobil} onChange={(e) => updateSender("mobil", e.target.value)} className="h-9" data-testid="input-sender-mobil" />
            </div>
            <div>
              <Label className="text-xs font-semibold text-primary">Telefon</Label>
              <Input value={sender.telefon} onChange={(e) => updateSender("telefon", e.target.value)} className="h-9" data-testid="input-sender-telefon" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs font-semibold text-primary">eMail</Label>
              <Input value={sender.email} onChange={(e) => updateSender("email", e.target.value)} className="h-9" data-testid="input-sender-email" />
            </div>
            <div>
              <Label className="text-xs font-semibold text-primary">Fax</Label>
              <Input value={sender.fax} onChange={(e) => updateSender("fax", e.target.value)} className="h-9" data-testid="input-sender-fax" />
            </div>
          </div>
        </div>
      </div>

      {/* Empfänger */}
      <div className="space-y-3 p-4 rounded-lg border bg-background/50">
        <div className="flex items-center gap-2 mb-2">
          <h3 className="text-sm font-bold text-primary">Empfänger</h3>
          <Select value={receiver.sta} onValueChange={(v) => updateReceiver("sta", v)}>
            <SelectTrigger className="h-8 w-24" data-testid="select-receiver-sta">
              <SelectValue placeholder="Sta:" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="depot1">Depot 1</SelectItem>
              <SelectItem value="depot2">Depot 2</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <div>
            <Label className="text-xs font-semibold text-primary">Firma1 z</Label>
            <Input value={receiver.firma1} onChange={(e) => updateReceiver("firma1", e.target.value)} className="h-9" data-testid="input-receiver-firma1" />
          </div>
          <div>
            <Label className="text-xs font-semibold text-primary">Firma2</Label>
            <Input value={receiver.firma2} onChange={(e) => updateReceiver("firma2", e.target.value)} className="h-9" data-testid="input-receiver-firma2" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <Label className="text-xs font-semibold text-primary">Strasse</Label>
              <Select value={receiver.strasse} onValueChange={(v) => updateReceiver("strasse", v)}>
                <SelectTrigger className="h-9" data-testid="select-receiver-strasse">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Dr Maruschky Str.">Dr Maruschky Str.</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-semibold text-primary">Nr</Label>
              <Input value={receiver.nr} onChange={(e) => updateReceiver("nr", e.target.value)} className="h-9" data-testid="input-receiver-nr" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs font-semibold text-primary">Land</Label>
              <Select value={receiver.land} onValueChange={(v) => updateReceiver("land", v)}>
                <SelectTrigger className="h-9" data-testid="select-receiver-land">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Deutschland">Deutschland</SelectItem>
                  <SelectItem value="Österreich">Österreich</SelectItem>
                  <SelectItem value="Schweiz">Schweiz</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-semibold text-primary">PLZ</Label>
              <Select value={receiver.plz} onValueChange={(v) => updateReceiver("plz", v)}>
                <SelectTrigger className="h-9" data-testid="select-receiver-plz">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="07613">07613 SILBITZ</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs font-semibold text-primary">Mobil</Label>
              <Input value={receiver.mobil} onChange={(e) => updateReceiver("mobil", e.target.value)} className="h-9" data-testid="input-receiver-mobil" />
            </div>
            <div>
              <Label className="text-xs font-semibold text-primary">Telefon</Label>
              <Input value={receiver.telefon} onChange={(e) => updateReceiver("telefon", e.target.value)} className="h-9" data-testid="input-receiver-telefon" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs font-semibold text-primary">eMail</Label>
              <Input value={receiver.email} onChange={(e) => updateReceiver("email", e.target.value)} className="h-9" data-testid="input-receiver-email" />
            </div>
            <div>
              <Label className="text-xs font-semibold text-primary">Fax</Label>
              <Input value={receiver.fax} onChange={(e) => updateReceiver("fax", e.target.value)} className="h-9" data-testid="input-receiver-fax" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

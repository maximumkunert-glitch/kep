import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Plus, Check, ChevronsUpDown } from "lucide-react";
import { useOrderContext } from "@/contexts/OrderContext";
import { useState } from "react";
import { cn } from "@/lib/utils";

// Sample German cities with PLZ for autocomplete
const germanCities = [
  { plz: "06712", ort: "Zeitz" },
  { plz: "07613", ort: "Silbitz" },
  { plz: "10115", ort: "Berlin" },
  { plz: "20095", ort: "Hamburg" },
  { plz: "80331", ort: "München" },
  { plz: "50667", ort: "Köln" },
  { plz: "60311", ort: "Frankfurt am Main" },
  { plz: "70173", ort: "Stuttgart" },
  { plz: "40210", ort: "Düsseldorf" },
  { plz: "04103", ort: "Leipzig" },
  { plz: "01067", ort: "Dresden" },
];

export default function SenderReceiverForm() {
  const { sender, receiver, setSender, setReceiver, isLocked } = useOrderContext();
  const [senderPlzOpen, setSenderPlzOpen] = useState(false);
  const [receiverPlzOpen, setReceiverPlzOpen] = useState(false);
  
  const updateSender = (field: string, value: string) => {
    setSender({ ...sender, [field]: value });
  };

  const updateReceiver = (field: string, value: string) => {
    setReceiver({ ...receiver, [field]: value });
  };

  const selectCity = (isReceiver: boolean, plz: string, ort: string) => {
    if (isReceiver) {
      setReceiver({ ...receiver, plz, ort });
      setReceiverPlzOpen(false);
    } else {
      setSender({ ...sender, plz, ort });
      setSenderPlzOpen(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border-b bg-card">
      {/* Absender */}
      <div className="space-y-3 p-4 rounded-lg border bg-background/50">
        <div className="flex items-center gap-2 mb-2">
          <h3 className="text-sm font-bold text-primary">Absender</h3>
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
            <Button disabled={isLocked} variant="ghost" size="icon" className="h-8 w-8" data-testid="button-add-sender-caller">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <div>
            <Label className="text-xs font-semibold text-primary">Firma1 y</Label>
            <Input disabled={isLocked} value={sender.firma1} onChange={(e) => updateSender("firma1", e.target.value)} className="h-9" data-testid="input-sender-firma1" />
          </div>
          <div>
            <Label className="text-xs font-semibold text-primary">Firma2</Label>
            <Input disabled={isLocked} value={sender.firma2} onChange={(e) => updateSender("firma2", e.target.value)} className="h-9" data-testid="input-sender-firma2" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <Label className="text-xs font-semibold text-primary">Strasse</Label>
              <Select value={sender.strasse} onValueChange={(v) => updateSender("strasse", v)}>
                <SelectTrigger disabled={isLocked} className="h-9" data-testid="select-sender-strasse">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Naumburger Strasse">Naumburger Strasse</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-semibold text-primary">Nr</Label>
              <Input disabled={isLocked} value={sender.nr} onChange={(e) => updateSender("nr", e.target.value)} className="h-9" data-testid="input-sender-nr" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <Label className="text-xs font-semibold text-primary">Land</Label>
              <Select value={sender.land} onValueChange={(v) => updateSender("land", v)}>
                <SelectTrigger disabled={isLocked} className="h-9" data-testid="select-sender-land">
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
              <Popover open={senderPlzOpen} onOpenChange={setSenderPlzOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className="h-9 w-full justify-between font-normal"
                    data-testid="button-sender-plz"
                  >
                    {sender.plz || "Suchen..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[200px] p-0">
                  <Command>
                    <CommandInput placeholder="PLZ/Ort suchen..." />
                    <CommandList>
                      <CommandEmpty>Keine Ergebnisse</CommandEmpty>
                      <CommandGroup>
                        {germanCities.map((city) => (
                          <CommandItem
                            key={city.plz}
                            value={`${city.plz} ${city.ort}`}
                            onSelect={() => selectCity(false, city.plz, city.ort)}
                          >
                            <Check className={cn("mr-2 h-4 w-4", sender.plz === city.plz ? "opacity-100" : "opacity-0")} />
                            {city.plz} {city.ort}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
            <div>
              <Label className="text-xs font-semibold text-primary">Ort</Label>
              <Input disabled={isLocked} value={sender.ort} onChange={(e) => updateSender("ort", e.target.value)} className="h-9" data-testid="input-sender-ort" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs font-semibold text-primary">Mobil</Label>
              <Input disabled={isLocked} value={sender.mobil} onChange={(e) => updateSender("mobil", e.target.value)} className="h-9" data-testid="input-sender-mobil" />
            </div>
            <div>
              <Label className="text-xs font-semibold text-primary">Telefon</Label>
              <Input disabled={isLocked} value={sender.telefon} onChange={(e) => updateSender("telefon", e.target.value)} className="h-9" data-testid="input-sender-telefon" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs font-semibold text-primary">eMail</Label>
              <Input disabled={isLocked} value={sender.email} onChange={(e) => updateSender("email", e.target.value)} className="h-9" data-testid="input-sender-email" />
            </div>
            <div>
              <Label className="text-xs font-semibold text-primary">Fax</Label>
              <Input disabled={isLocked} value={sender.fax} onChange={(e) => updateSender("fax", e.target.value)} className="h-9" data-testid="input-sender-fax" />
            </div>
          </div>
        </div>
      </div>

      {/* Empfänger */}
      <div className="space-y-3 p-4 rounded-lg border bg-background/50">
        <div className="flex items-center gap-2 mb-2">
          <h3 className="text-sm font-bold text-primary">Empfänger</h3>
        </div>

        <div className="space-y-2">
          <div>
            <Label className="text-xs font-semibold text-primary">Firma1 z</Label>
            <Input disabled={isLocked} value={receiver.firma1} onChange={(e) => updateReceiver("firma1", e.target.value)} className="h-9" data-testid="input-receiver-firma1" />
          </div>
          <div>
            <Label className="text-xs font-semibold text-primary">Firma2</Label>
            <Input disabled={isLocked} value={receiver.firma2} onChange={(e) => updateReceiver("firma2", e.target.value)} className="h-9" data-testid="input-receiver-firma2" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <Label className="text-xs font-semibold text-primary">Strasse</Label>
              <Select value={receiver.strasse} onValueChange={(v) => updateReceiver("strasse", v)}>
                <SelectTrigger disabled={isLocked} className="h-9" data-testid="select-receiver-strasse">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Dr Maruschky Str.">Dr Maruschky Str.</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-semibold text-primary">Nr</Label>
              <Input disabled={isLocked} value={receiver.nr} onChange={(e) => updateReceiver("nr", e.target.value)} className="h-9" data-testid="input-receiver-nr" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <Label className="text-xs font-semibold text-primary">Land</Label>
              <Select value={receiver.land} onValueChange={(v) => updateReceiver("land", v)}>
                <SelectTrigger disabled={isLocked} className="h-9" data-testid="select-receiver-land">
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
              <Popover open={receiverPlzOpen} onOpenChange={setReceiverPlzOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className="h-9 w-full justify-between font-normal"
                    data-testid="button-receiver-plz"
                  >
                    {receiver.plz || "Suchen..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[200px] p-0">
                  <Command>
                    <CommandInput placeholder="PLZ/Ort suchen..." />
                    <CommandList>
                      <CommandEmpty>Keine Ergebnisse</CommandEmpty>
                      <CommandGroup>
                        {germanCities.map((city) => (
                          <CommandItem
                            key={city.plz}
                            value={`${city.plz} ${city.ort}`}
                            onSelect={() => selectCity(true, city.plz, city.ort)}
                          >
                            <Check className={cn("mr-2 h-4 w-4", receiver.plz === city.plz ? "opacity-100" : "opacity-0")} />
                            {city.plz} {city.ort}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
            <div>
              <Label className="text-xs font-semibold text-primary">Ort</Label>
              <Input disabled={isLocked} value={receiver.ort} onChange={(e) => updateReceiver("ort", e.target.value)} className="h-9" data-testid="input-receiver-ort" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs font-semibold text-primary">Mobil</Label>
              <Input disabled={isLocked} value={receiver.mobil} onChange={(e) => updateReceiver("mobil", e.target.value)} className="h-9" data-testid="input-receiver-mobil" />
            </div>
            <div>
              <Label className="text-xs font-semibold text-primary">Telefon</Label>
              <Input disabled={isLocked} value={receiver.telefon} onChange={(e) => updateReceiver("telefon", e.target.value)} className="h-9" data-testid="input-receiver-telefon" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs font-semibold text-primary">eMail</Label>
              <Input disabled={isLocked} value={receiver.email} onChange={(e) => updateReceiver("email", e.target.value)} className="h-9" data-testid="input-receiver-email" />
            </div>
            <div>
              <Label className="text-xs font-semibold text-primary">Fax</Label>
              <Input disabled={isLocked} value={receiver.fax} onChange={(e) => updateReceiver("fax", e.target.value)} className="h-9" data-testid="input-receiver-fax" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

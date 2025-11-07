import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Plus, ChevronsUpDown, Loader2 } from "lucide-react";
import { useOrderContext } from "@/contexts/OrderContext";
import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

interface PlzResult {
  postalCode: string;
  name: string;
}

interface StreetResult {
  name: string;
  postalCode: string;
  locality: string;
}

export default function SenderReceiverForm() {
  const { sender, receiver, setSender, setReceiver, isLocked } = useOrderContext();
  const { toast } = useToast();
  
  // Sender PLZ/Ort/Street search states
  const [senderPlzOpen, setSenderPlzOpen] = useState(false);
  const [senderPlzSearch, setSenderPlzSearch] = useState("");
  const [senderOrtOpen, setSenderOrtOpen] = useState(false);
  const [senderOrtSearch, setSenderOrtSearch] = useState("");
  const [senderStreetOpen, setSenderStreetOpen] = useState(false);
  const [senderStreetSearch, setSenderStreetSearch] = useState("");
  
  // Receiver PLZ/Ort/Street search states
  const [receiverPlzOpen, setReceiverPlzOpen] = useState(false);
  const [receiverPlzSearch, setReceiverPlzSearch] = useState("");
  const [receiverOrtOpen, setReceiverOrtOpen] = useState(false);
  const [receiverOrtSearch, setReceiverOrtSearch] = useState("");
  const [receiverStreetOpen, setReceiverStreetOpen] = useState(false);
  const [receiverStreetSearch, setReceiverStreetSearch] = useState("");

  // Debounced search terms
  const [senderPlzDebounced, setSenderPlzDebounced] = useState("");
  const [senderOrtDebounced, setSenderOrtDebounced] = useState("");
  const [senderStreetDebounced, setSenderStreetDebounced] = useState("");
  const [receiverPlzDebounced, setReceiverPlzDebounced] = useState("");
  const [receiverOrtDebounced, setReceiverOrtDebounced] = useState("");
  const [receiverStreetDebounced, setReceiverStreetDebounced] = useState("");

  // Track previous country values to detect changes
  const prevSenderLand = useRef(sender.land);
  const prevReceiverLand = useRef(receiver.land);

  // Clear search inputs AND address fields when country changes
  useEffect(() => {
    if (prevSenderLand.current !== sender.land) {
      setSenderPlzSearch("");
      setSenderOrtSearch("");
      setSenderStreetSearch("");
      setSenderPlzDebounced("");
      setSenderOrtDebounced("");
      setSenderStreetDebounced("");
      // Also clear the persisted fields to avoid stale cross-country data
      setSender({ ...sender, plz: "", ort: "", strasse: "" });
      prevSenderLand.current = sender.land;
    }
  }, [sender.land]);

  useEffect(() => {
    if (prevReceiverLand.current !== receiver.land) {
      setReceiverPlzSearch("");
      setReceiverOrtSearch("");
      setReceiverStreetSearch("");
      setReceiverPlzDebounced("");
      setReceiverOrtDebounced("");
      setReceiverStreetDebounced("");
      // Also clear the persisted fields to avoid stale cross-country data
      setReceiver({ ...receiver, plz: "", ort: "", strasse: "" });
      prevReceiverLand.current = receiver.land;
    }
  }, [receiver.land]);

  // Debounce logic
  useEffect(() => {
    const timer = setTimeout(() => setSenderPlzDebounced(senderPlzSearch), 300);
    return () => clearTimeout(timer);
  }, [senderPlzSearch]);

  useEffect(() => {
    const timer = setTimeout(() => setSenderOrtDebounced(senderOrtSearch), 300);
    return () => clearTimeout(timer);
  }, [senderOrtSearch]);

  useEffect(() => {
    const timer = setTimeout(() => setSenderStreetDebounced(senderStreetSearch), 300);
    return () => clearTimeout(timer);
  }, [senderStreetSearch]);

  useEffect(() => {
    const timer = setTimeout(() => setReceiverPlzDebounced(receiverPlzSearch), 300);
    return () => clearTimeout(timer);
  }, [receiverPlzSearch]);

  useEffect(() => {
    const timer = setTimeout(() => setReceiverOrtDebounced(receiverOrtSearch), 300);
    return () => clearTimeout(timer);
  }, [receiverOrtSearch]);

  useEffect(() => {
    const timer = setTimeout(() => setReceiverStreetDebounced(receiverStreetSearch), 300);
    return () => clearTimeout(timer);
  }, [receiverStreetSearch]);

  // API Queries - Sender PLZ
  const { data: senderPlzResults = [], isLoading: senderPlzLoading, error: senderPlzError } = useQuery<PlzResult[]>({
    queryKey: [`/api/plz/localities/postalcode?country=${encodeURIComponent(sender.land)}&postalCode=${encodeURIComponent(senderPlzDebounced)}`],
    enabled: senderPlzDebounced.length >= 2 && senderPlzOpen,
    staleTime: 1000 * 60 * 5,
  });

  // API Queries - Sender Ort
  const { data: senderOrtResults = [], isLoading: senderOrtLoading, error: senderOrtError } = useQuery<PlzResult[]>({
    queryKey: [`/api/plz/localities/name?country=${encodeURIComponent(sender.land)}&name=${encodeURIComponent(senderOrtDebounced)}`],
    enabled: senderOrtDebounced.length >= 2 && senderOrtOpen,
    staleTime: 1000 * 60 * 5,
  });

  // API Queries - Sender Street
  const { data: senderStreetResults = [], isLoading: senderStreetLoading, error: senderStreetError } = useQuery<StreetResult[]>({
    queryKey: [`/api/plz/streets?country=${encodeURIComponent(sender.land)}&name=${encodeURIComponent(senderStreetDebounced)}&postalCode=${encodeURIComponent(sender.plz || '')}&locality=${encodeURIComponent(sender.ort || '')}`],
    enabled: senderStreetDebounced.length >= 2 && senderStreetOpen,
    staleTime: 1000 * 60 * 5,
  });

  // API Queries - Receiver PLZ
  const { data: receiverPlzResults = [], isLoading: receiverPlzLoading, error: receiverPlzError } = useQuery<PlzResult[]>({
    queryKey: [`/api/plz/localities/postalcode?country=${encodeURIComponent(receiver.land)}&postalCode=${encodeURIComponent(receiverPlzDebounced)}`],
    enabled: receiverPlzDebounced.length >= 2 && receiverPlzOpen,
    staleTime: 1000 * 60 * 5,
  });

  // API Queries - Receiver Ort
  const { data: receiverOrtResults = [], isLoading: receiverOrtLoading, error: receiverOrtError } = useQuery<PlzResult[]>({
    queryKey: [`/api/plz/localities/name?country=${encodeURIComponent(receiver.land)}&name=${encodeURIComponent(receiverOrtDebounced)}`],
    enabled: receiverOrtDebounced.length >= 2 && receiverOrtOpen,
    staleTime: 1000 * 60 * 5,
  });

  // API Queries - Receiver Street
  const { data: receiverStreetResults = [], isLoading: receiverStreetLoading, error: receiverStreetError } = useQuery<StreetResult[]>({
    queryKey: [`/api/plz/streets?country=${encodeURIComponent(receiver.land)}&name=${encodeURIComponent(receiverStreetDebounced)}&postalCode=${encodeURIComponent(receiver.plz || '')}&locality=${encodeURIComponent(receiver.ort || '')}`],
    enabled: receiverStreetDebounced.length >= 2 && receiverStreetOpen,
    staleTime: 1000 * 60 * 5,
  });

  // Show error toasts
  useEffect(() => {
    if (senderPlzError) {
      toast({
        title: "Fehler bei PLZ-Suche",
        description: "Die Postleitzahlen konnten nicht geladen werden.",
        variant: "destructive",
      });
    }
  }, [senderPlzError, toast]);

  useEffect(() => {
    if (senderOrtError) {
      toast({
        title: "Fehler bei Ort-Suche",
        description: "Die Orte konnten nicht geladen werden.",
        variant: "destructive",
      });
    }
  }, [senderOrtError, toast]);

  useEffect(() => {
    if (senderStreetError) {
      toast({
        title: "Fehler bei Straßen-Suche",
        description: "Die Straßen konnten nicht geladen werden.",
        variant: "destructive",
      });
    }
  }, [senderStreetError, toast]);

  useEffect(() => {
    if (receiverPlzError) {
      toast({
        title: "Fehler bei PLZ-Suche",
        description: "Die Postleitzahlen konnten nicht geladen werden.",
        variant: "destructive",
      });
    }
  }, [receiverPlzError, toast]);

  useEffect(() => {
    if (receiverOrtError) {
      toast({
        title: "Fehler bei Ort-Suche",
        description: "Die Orte konnten nicht geladen werden.",
        variant: "destructive",
      });
    }
  }, [receiverOrtError, toast]);

  useEffect(() => {
    if (receiverStreetError) {
      toast({
        title: "Fehler bei Straßen-Suche",
        description: "Die Straßen konnten nicht geladen werden.",
        variant: "destructive",
      });
    }
  }, [receiverStreetError, toast]);

  const updateSender = (field: string, value: string) => {
    setSender({ ...sender, [field]: value });
  };

  const updateReceiver = (field: string, value: string) => {
    setReceiver({ ...receiver, [field]: value });
  };

  const selectSenderPlz = (plz: string, ort: string) => {
    setSender({ ...sender, plz, ort });
    setSenderPlzOpen(false);
    setSenderPlzSearch("");
  };

  const selectSenderOrt = (plz: string, ort: string) => {
    setSender({ ...sender, plz, ort });
    setSenderOrtOpen(false);
    setSenderOrtSearch("");
  };

  const selectSenderStreet = (street: string, plz: string, ort: string) => {
    setSender({ ...sender, strasse: street, plz, ort });
    setSenderStreetOpen(false);
    setSenderStreetSearch("");
  };

  const selectReceiverPlz = (plz: string, ort: string) => {
    setReceiver({ ...receiver, plz, ort });
    setReceiverPlzOpen(false);
    setReceiverPlzSearch("");
  };

  const selectReceiverOrt = (plz: string, ort: string) => {
    setReceiver({ ...receiver, plz, ort });
    setReceiverOrtOpen(false);
    setReceiverOrtSearch("");
  };

  const selectReceiverStreet = (street: string, plz: string, ort: string) => {
    setReceiver({ ...receiver, strasse: street, plz, ort });
    setReceiverStreetOpen(false);
    setReceiverStreetSearch("");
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
              <SelectTrigger disabled={isLocked} className="h-8 flex-1" data-testid="select-sender-caller">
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
              <Popover open={senderStreetOpen} onOpenChange={setSenderStreetOpen}>
                <PopoverTrigger asChild>
                  <Button
                    disabled={isLocked}
                    variant="outline"
                    role="combobox"
                    className="h-9 w-full justify-between font-normal"
                    data-testid="button-sender-strasse"
                  >
                    {sender.strasse || "Suchen..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[300px] p-0">
                  <Command shouldFilter={false}>
                    <CommandInput 
                      placeholder="Straße eingeben..." 
                      value={senderStreetSearch}
                      onValueChange={setSenderStreetSearch}
                    />
                    <CommandList>
                      {senderStreetLoading && (
                        <div className="flex items-center justify-center p-4">
                          <Loader2 className="h-4 w-4 animate-spin" />
                        </div>
                      )}
                      {!senderStreetLoading && senderStreetSearch.length >= 2 && senderStreetResults.length === 0 && (
                        <CommandEmpty>Keine Straßen gefunden</CommandEmpty>
                      )}
                      {!senderStreetLoading && senderStreetResults.length > 0 && (
                        <CommandGroup>
                          {senderStreetResults.map((result, idx) => (
                            <CommandItem
                              key={`${result.name}-${idx}`}
                              value={result.name}
                              onSelect={() => selectSenderStreet(result.name, result.postalCode, result.locality)}
                            >
                              {result.name} ({result.locality})
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      )}
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
            <div>
              <Label className="text-xs font-semibold text-primary">Nr</Label>
              <Input disabled={isLocked} value={sender.nr} onChange={(e) => updateSender("nr", e.target.value)} className="h-9" data-testid="input-sender-nr" />
            </div>
          </div>
          
          {/* Land / PLZ / Ort Row */}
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
                    disabled={isLocked}
                    variant="outline"
                    role="combobox"
                    className="h-9 w-full justify-between font-normal"
                    data-testid="button-sender-plz"
                  >
                    {sender.plz || "Suchen..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[250px] p-0">
                  <Command shouldFilter={false}>
                    <CommandInput 
                      placeholder="PLZ eingeben..." 
                      value={senderPlzSearch}
                      onValueChange={setSenderPlzSearch}
                    />
                    <CommandList>
                      {senderPlzLoading && (
                        <div className="flex items-center justify-center p-4">
                          <Loader2 className="h-4 w-4 animate-spin" />
                        </div>
                      )}
                      {!senderPlzLoading && senderPlzSearch.length >= 2 && senderPlzResults.length === 0 && (
                        <CommandEmpty>Keine Ergebnisse gefunden</CommandEmpty>
                      )}
                      {!senderPlzLoading && senderPlzResults.length > 0 && (
                        <CommandGroup>
                          {senderPlzResults.map((result, idx) => (
                            <CommandItem
                              key={`${result.postalCode}-${idx}`}
                              value={`${result.postalCode} ${result.name}`}
                              onSelect={() => selectSenderPlz(result.postalCode, result.name)}
                            >
                              {result.postalCode} - {result.name}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      )}
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
            
            <div>
              <Label className="text-xs font-semibold text-primary">Ort</Label>
              <Popover open={senderOrtOpen} onOpenChange={setSenderOrtOpen}>
                <PopoverTrigger asChild>
                  <Button
                    disabled={isLocked}
                    variant="outline"
                    role="combobox"
                    className="h-9 w-full justify-between font-normal"
                    data-testid="button-sender-ort"
                  >
                    {sender.ort || "Suchen..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[250px] p-0">
                  <Command shouldFilter={false}>
                    <CommandInput 
                      placeholder="Ort eingeben..." 
                      value={senderOrtSearch}
                      onValueChange={setSenderOrtSearch}
                    />
                    <CommandList>
                      {senderOrtLoading && (
                        <div className="flex items-center justify-center p-4">
                          <Loader2 className="h-4 w-4 animate-spin" />
                        </div>
                      )}
                      {!senderOrtLoading && senderOrtSearch.length >= 2 && senderOrtResults.length === 0 && (
                        <CommandEmpty>Keine Ergebnisse gefunden</CommandEmpty>
                      )}
                      {!senderOrtLoading && senderOrtResults.length > 0 && (
                        <CommandGroup>
                          {senderOrtResults.map((result, idx) => (
                            <CommandItem
                              key={`${result.postalCode}-${idx}`}
                              value={`${result.name} ${result.postalCode}`}
                              onSelect={() => selectSenderOrt(result.postalCode, result.name)}
                            >
                              {result.name} - {result.postalCode}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      )}
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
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
              <Popover open={receiverStreetOpen} onOpenChange={setReceiverStreetOpen}>
                <PopoverTrigger asChild>
                  <Button
                    disabled={isLocked}
                    variant="outline"
                    role="combobox"
                    className="h-9 w-full justify-between font-normal"
                    data-testid="button-receiver-strasse"
                  >
                    {receiver.strasse || "Suchen..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[300px] p-0">
                  <Command shouldFilter={false}>
                    <CommandInput 
                      placeholder="Straße eingeben..." 
                      value={receiverStreetSearch}
                      onValueChange={setReceiverStreetSearch}
                    />
                    <CommandList>
                      {receiverStreetLoading && (
                        <div className="flex items-center justify-center p-4">
                          <Loader2 className="h-4 w-4 animate-spin" />
                        </div>
                      )}
                      {!receiverStreetLoading && receiverStreetSearch.length >= 2 && receiverStreetResults.length === 0 && (
                        <CommandEmpty>Keine Straßen gefunden</CommandEmpty>
                      )}
                      {!receiverStreetLoading && receiverStreetResults.length > 0 && (
                        <CommandGroup>
                          {receiverStreetResults.map((result, idx) => (
                            <CommandItem
                              key={`${result.name}-${idx}`}
                              value={result.name}
                              onSelect={() => selectReceiverStreet(result.name, result.postalCode, result.locality)}
                            >
                              {result.name} ({result.locality})
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      )}
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
            <div>
              <Label className="text-xs font-semibold text-primary">Nr</Label>
              <Input disabled={isLocked} value={receiver.nr} onChange={(e) => updateReceiver("nr", e.target.value)} className="h-9" data-testid="input-receiver-nr" />
            </div>
          </div>
          
          {/* Land / PLZ / Ort Row */}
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
                    disabled={isLocked}
                    variant="outline"
                    role="combobox"
                    className="h-9 w-full justify-between font-normal"
                    data-testid="button-receiver-plz"
                  >
                    {receiver.plz || "Suchen..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[250px] p-0">
                  <Command shouldFilter={false}>
                    <CommandInput 
                      placeholder="PLZ eingeben..." 
                      value={receiverPlzSearch}
                      onValueChange={setReceiverPlzSearch}
                    />
                    <CommandList>
                      {receiverPlzLoading && (
                        <div className="flex items-center justify-center p-4">
                          <Loader2 className="h-4 w-4 animate-spin" />
                        </div>
                      )}
                      {!receiverPlzLoading && receiverPlzSearch.length >= 2 && receiverPlzResults.length === 0 && (
                        <CommandEmpty>Keine Ergebnisse gefunden</CommandEmpty>
                      )}
                      {!receiverPlzLoading && receiverPlzResults.length > 0 && (
                        <CommandGroup>
                          {receiverPlzResults.map((result, idx) => (
                            <CommandItem
                              key={`${result.postalCode}-${idx}`}
                              value={`${result.postalCode} ${result.name}`}
                              onSelect={() => selectReceiverPlz(result.postalCode, result.name)}
                            >
                              {result.postalCode} - {result.name}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      )}
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
            
            <div>
              <Label className="text-xs font-semibold text-primary">Ort</Label>
              <Popover open={receiverOrtOpen} onOpenChange={setReceiverOrtOpen}>
                <PopoverTrigger asChild>
                  <Button
                    disabled={isLocked}
                    variant="outline"
                    role="combobox"
                    className="h-9 w-full justify-between font-normal"
                    data-testid="button-receiver-ort"
                  >
                    {receiver.ort || "Suchen..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[250px] p-0">
                  <Command shouldFilter={false}>
                    <CommandInput 
                      placeholder="Ort eingeben..." 
                      value={receiverOrtSearch}
                      onValueChange={setReceiverOrtSearch}
                    />
                    <CommandList>
                      {receiverOrtLoading && (
                        <div className="flex items-center justify-center p-4">
                          <Loader2 className="h-4 w-4 animate-spin" />
                        </div>
                      )}
                      {!receiverOrtLoading && receiverOrtSearch.length >= 2 && receiverOrtResults.length === 0 && (
                        <CommandEmpty>Keine Ergebnisse gefunden</CommandEmpty>
                      )}
                      {!receiverOrtLoading && receiverOrtResults.length > 0 && (
                        <CommandGroup>
                          {receiverOrtResults.map((result, idx) => (
                            <CommandItem
                              key={`${result.postalCode}-${idx}`}
                              value={`${result.name} ${result.postalCode}`}
                              onSelect={() => selectReceiverOrt(result.postalCode, result.name)}
                            >
                              {result.name} - {result.postalCode}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      )}
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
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

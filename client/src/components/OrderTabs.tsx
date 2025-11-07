import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

export default function OrderTabs() {
  //todo: remove mock functionality
  const [verkaufspreis, setVerkaufspreis] = useState("27.50");
  const [verkaufsZuschlag, setVerkaufsZuschlag] = useState("TSZ");
  const [verkaufsBetrag, setVerkaufsBetrag] = useState("3.03");
  const [verkaufsGesamt, setVerkaufsGesamt] = useState("30.53");
  const [verkaufsMwst, setVerkaufsMwst] = useState("5.80");
  const [verkaufsEnd, setVerkaufsEnd] = useState("36.33");

  const [kurierKosten, setKurierKosten] = useState("0.00");
  const [kurierCheck, setKurierCheck] = useState(false);
  const [checkOption, setCheckOption] = useState("nein");
  const [isCheckMode, setIsCheckMode] = useState(false);

  return (
    <div className="h-full border rounded-lg bg-card overflow-hidden flex flex-col">
      <Tabs defaultValue="abrechnung" className="h-full flex flex-col">
        <TabsList className="grid w-full grid-cols-6 h-auto rounded-none border-b bg-muted/30">
          <TabsTrigger value="abrechnung" className="text-xs" data-testid="tab-abrechnung">Abrechnung</TabsTrigger>
          <TabsTrigger value="faktura" className="text-xs" data-testid="tab-faktura">Faktura</TabsTrigger>
          <TabsTrigger value="packstuecke" className="text-xs" data-testid="tab-packstuecke">Packstücke</TabsTrigger>
          <TabsTrigger value="linien" className="text-xs" data-testid="tab-linien">Linien System</TabsTrigger>
          <TabsTrigger value="systemkosten" className="text-xs" data-testid="tab-systemkosten">Systemkosten</TabsTrigger>
          <TabsTrigger value="historie" className="text-xs" data-testid="tab-historie">Historie</TabsTrigger>
        </TabsList>

        <TabsContent value="abrechnung" className="flex-1 overflow-auto p-4 m-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Verkaufspreis */}
            <div className="space-y-3 p-4 rounded-lg border bg-background/50">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-bold">Verkaufspreis</h4>
                <Badge variant="outline" className="bg-primary/10 text-primary text-lg font-bold px-4 py-1.5">
                  {verkaufsGesamt} €
                </Badge>
              </div>
              
              <div className="grid grid-cols-3 gap-2 items-end">
                <div className="col-span-2">
                  <Label className="text-xs">Betrag</Label>
                  <Input
                    value={verkaufspreis}
                    onChange={(e) => setVerkaufspreis(e.target.value)}
                    className="h-10 font-mono text-right text-lg font-bold"
                    data-testid="input-verkaufspreis"
                  />
                </div>
                <div>
                  <Label className="text-xs">+</Label>
                  <Badge variant="secondary" className="w-full justify-center h-9 text-xs">
                    {verkaufsZuschlag}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs">Zuschläge</Label>
                  <Input
                    value={verkaufsZuschlag}
                    onChange={(e) => setVerkaufsZuschlag(e.target.value)}
                    className="h-9 text-xs"
                    data-testid="input-verkaufs-zuschlag"
                  />
                </div>
                <div>
                  <Label className="text-xs invisible">.</Label>
                  <Badge variant="outline" className="w-full justify-center h-9 font-mono">
                    L
                  </Badge>
                </div>
              </div>

              <div>
                <Label className="text-xs">Betrag</Label>
                <Input
                  value={verkaufsBetrag}
                  onChange={(e) => setVerkaufsBetrag(e.target.value)}
                  className="h-10 font-mono text-right text-lg font-bold"
                  data-testid="input-verkaufs-betrag"
                />
              </div>

              <div>
                <Label className="text-xs font-semibold">Gesamtpreis</Label>
                <Input
                  value={verkaufsGesamt}
                  onChange={() => {}}
                  className="h-10 font-mono text-right text-lg font-bold bg-primary/5"
                  readOnly
                  data-testid="text-verkaufs-gesamt"
                />
              </div>

              <div>
                <Label className="text-xs">MwSt</Label>
                <Input
                  value={verkaufsMwst}
                  onChange={(e) => setVerkaufsMwst(e.target.value)}
                  className="h-10 font-mono text-right text-lg font-bold"
                  data-testid="input-verkaufs-mwst"
                />
              </div>

              <div>
                <Label className="text-xs font-bold">Endbetrag</Label>
                <Input
                  value={verkaufsEnd}
                  onChange={() => {}}
                  className="h-12 font-mono text-right text-xl font-bold bg-primary/10"
                  readOnly
                  data-testid="text-verkaufs-end"
                />
              </div>
            </div>

            {/* Kurierkosten */}
            <div className="space-y-3 p-4 rounded-lg border bg-background/50">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-bold">Kurierkosten</h4>
                <Badge variant="outline" className="bg-chart-2/10 text-chart-2 text-lg font-bold px-4 py-1.5">
                  {kurierKosten} €
                </Badge>
              </div>

              <div className="grid grid-cols-3 gap-2 items-end">
                <div className="col-span-2">
                  <Label className="text-xs">Betrag</Label>
                  <Input
                    value={kurierKosten}
                    onChange={(e) => setKurierKosten(e.target.value)}
                    className="h-10 font-mono text-right text-lg font-bold"
                    data-testid="input-kurier-kosten"
                  />
                </div>
                <div>
                  <Label className="text-xs">+</Label>
                  <Badge variant="secondary" className="w-full justify-center h-9 text-xs">
                    L
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs">Zuschläge</Label>
                  <Input defaultValue="" className="h-9 text-xs" data-testid="input-kurier-zuschlag" />
                </div>
                <div>
                  <Label className="text-xs invisible">.</Label>
                  <Badge variant="outline" className="w-full justify-center h-9 font-mono">
                    L
                  </Badge>
                </div>
              </div>

              <div>
                <Label className="text-xs">Betrag</Label>
                <Input
                  defaultValue="0.00"
                  className="h-10 font-mono text-right text-lg font-bold"
                  data-testid="input-kurier-betrag"
                />
              </div>

              <div>
                <Label className="text-xs font-semibold">Gesamtpreis</Label>
                <Input
                  value="0.00"
                  readOnly
                  className="h-10 font-mono text-right text-lg font-bold bg-chart-2/5"
                  data-testid="text-kurier-gesamt"
                />
              </div>

              <div>
                <Label className="text-xs">MwSt</Label>
                <Input
                  defaultValue="0.00"
                  className="h-10 font-mono text-right text-lg font-bold"
                  data-testid="input-kurier-mwst"
                />
              </div>

              <div>
                <Label className="text-xs font-bold">Endbetrag</Label>
                <Input
                  value="0.00"
                  readOnly
                  className="h-12 font-mono text-right text-xl font-bold bg-chart-2/10"
                  data-testid="text-kurier-end"
                />
              </div>

              <div className="flex items-center gap-4 pt-2 border-t">
                {isCheckMode ? (
                  <div className="flex items-center gap-3">
                    <Label className="text-xs font-semibold">KurierKosten:</Label>
                    <Badge 
                      variant={kurierCheck ? "destructive" : "outline"}
                      className={kurierCheck ? "bg-red-600 text-white font-bold" : ""}
                      data-testid="badge-kurier-status"
                    >
                      {kurierCheck ? "JA" : "NEIN"}
                    </Badge>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="kurier-kosten"
                      checked={kurierCheck}
                      onCheckedChange={(checked) => setKurierCheck(checked === true)}
                      data-testid="checkbox-kurier-kosten"
                    />
                    <Label htmlFor="kurier-kosten" className="text-xs cursor-pointer">
                      KurierKosten
                    </Label>
                  </div>
                )}
              </div>

              {!isCheckMode ? (
                <RadioGroup value={checkOption} onValueChange={(value) => {
                  setCheckOption(value);
                  if (value === "check") {
                    setIsCheckMode(true);
                    setCheckOption("nein");
                  }
                }} className="flex gap-4">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="check" id="check" data-testid="radio-check" />
                    <Label htmlFor="check" className="text-xs cursor-pointer">Check</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="nein" id="nein" data-testid="radio-nein" />
                    <Label htmlFor="nein" className="text-xs cursor-pointer">Nein</Label>
                  </div>
                </RadioGroup>
              ) : (
                <RadioGroup value={checkOption} onValueChange={setCheckOption} className="flex gap-4">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="nein" id="nein-check" data-testid="radio-nein-check" />
                    <Label htmlFor="nein-check" className="text-xs cursor-pointer">Nein</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="ja" id="ja" data-testid="radio-ja" />
                    <Label htmlFor="ja" className="text-xs cursor-pointer">Ja</Label>
                  </div>
                </RadioGroup>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="faktura" className="flex-1 p-4 m-0">
          <div className="text-sm text-muted-foreground">Faktura-Details werden hier angezeigt...</div>
        </TabsContent>

        <TabsContent value="packstuecke" className="flex-1 p-4 m-0">
          <div className="text-sm text-muted-foreground">Packstücke-Verwaltung wird hier angezeigt...</div>
        </TabsContent>

        <TabsContent value="linien" className="flex-1 p-4 m-0">
          <div className="text-sm text-muted-foreground">Linien System wird hier angezeigt...</div>
        </TabsContent>

        <TabsContent value="systemkosten" className="flex-1 p-4 m-0">
          <div className="text-sm text-muted-foreground">Systemkosten werden hier angezeigt...</div>
        </TabsContent>

        <TabsContent value="historie" className="flex-1 p-4 m-0">
          <div className="text-sm text-muted-foreground">Historie wird hier angezeigt...</div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

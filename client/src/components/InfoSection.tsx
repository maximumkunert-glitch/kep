import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

export default function InfoSection() {
  //todo: remove mock functionality
  const [vwActive, setVwActive] = useState(true);
  const [wwActive, setWwActive] = useState(false);
  const [nnActive, setNnActive] = useState(false);
  const [inhalt, setInhalt] = useState("1.000,00");
  const [infoAbholer, setInfoAbholer] = useState("");
  const [infoZusteller, setInfoZusteller] = useState("");
  const [memo, setMemo] = useState("");
  const [referenz, setReferenz] = useState("");

  return (
    <div className="p-4 border-b bg-card">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Linke Seite: Info an Faktura + Inhalt + Referenz */}
        <div className="lg:col-span-5 space-y-3">
          <div className="p-3 rounded-lg border bg-background/50 space-y-2">
            <div>
              <Label className="text-xs font-semibold">Info an Faktura. Erscheint auf der Rechnung.</Label>
              <div className="grid grid-cols-5 gap-2 mt-1.5">
                <div className="col-span-3">
                  <div className="flex gap-1 mb-1">
                    <Badge
                      variant={vwActive ? "default" : "outline"}
                      className="cursor-pointer px-2 py-0.5 text-xs toggle-elevate"
                      onClick={() => setVwActive(!vwActive)}
                      data-testid="badge-vw"
                    >
                      VW
                    </Badge>
                    <Input
                      value={inhalt}
                      onChange={(e) => setInhalt(e.target.value)}
                      className="h-8 flex-1 font-mono text-right"
                      data-testid="input-inhalt"
                    />
                    <Badge
                      variant={wwActive ? "default" : "outline"}
                      className="cursor-pointer px-2 py-0.5 text-xs toggle-elevate"
                      onClick={() => setWwActive(!wwActive)}
                      data-testid="badge-ww"
                    >
                      WW
                    </Badge>
                  </div>
                </div>
                <Label className="text-xs font-semibold col-span-1 flex items-center justify-center">Inhalt</Label>
                <div className="col-span-1 flex gap-1 items-center">
                  <Input value="0,00" onChange={() => {}} className="h-8 font-mono text-right" data-testid="input-inhalt-betrag" />
                </div>
              </div>
              <div className="grid grid-cols-5 gap-2 mt-1">
                <div className="col-span-3"></div>
                <Badge
                  variant={nnActive ? "default" : "outline"}
                  className="cursor-pointer px-2 py-0.5 text-xs toggle-elevate col-span-1"
                  onClick={() => setNnActive(!nnActive)}
                  data-testid="badge-nn"
                >
                  NN
                </Badge>
                <Input value="0.00" onChange={() => {}} className="h-8 font-mono text-right" data-testid="input-nn-betrag" />
              </div>
            </div>
            
            <div>
              <Label className="text-xs font-semibold">Referenz</Label>
              <Input
                value={referenz}
                onChange={(e) => setReferenz(e.target.value)}
                className="h-8 mt-1"
                data-testid="input-referenz"
              />
            </div>
          </div>
        </div>

        {/* Rechte Seite: Info Abholer, Info Zusteller, Memo */}
        <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <Label className="text-xs font-semibold">Info Abholer</Label>
            <Textarea
              value={infoAbholer}
              onChange={(e) => setInfoAbholer(e.target.value)}
              className="min-h-[100px] resize-none mt-1.5"
              data-testid="textarea-info-abholer"
            />
          </div>

          <div>
            <Label className="text-xs font-semibold">Info Zusteller</Label>
            <Textarea
              value={infoZusteller}
              onChange={(e) => setInfoZusteller(e.target.value)}
              className="min-h-[100px] resize-none mt-1.5"
              data-testid="textarea-info-zusteller"
            />
          </div>

          <div>
            <Label className="text-xs font-semibold">Memo.</Label>
            <Textarea
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              className="min-h-[100px] resize-none mt-1.5"
              data-testid="textarea-memo"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

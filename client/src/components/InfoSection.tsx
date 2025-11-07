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
        <div className="lg:col-span-5 space-y-2">
          <div>
            <Label className="text-xs font-semibold">Info an Faktura. Erscheint auf der Rechnung.</Label>
            <Input
              value={inhalt}
              onChange={(e) => setInhalt(e.target.value)}
              className="h-8 mt-1"
              data-testid="input-faktura-info"
            />
          </div>

          <div className="grid grid-cols-7 gap-1 items-center">
            <Badge
              variant={vwActive ? "default" : "outline"}
              className="cursor-pointer px-2 py-0.5 text-xs toggle-elevate h-8 justify-center"
              onClick={() => setVwActive(!vwActive)}
              data-testid="badge-vw"
            >
              VW
            </Badge>
            <Input
              value="0.00"
              onChange={() => {}}
              className="h-8 font-mono text-right"
              data-testid="input-vw-betrag"
            />
            <Badge
              variant={wwActive ? "default" : "outline"}
              className="cursor-pointer px-2 py-0.5 text-xs toggle-elevate h-8 justify-center"
              onClick={() => setWwActive(!wwActive)}
              data-testid="badge-ww"
            >
              WW
            </Badge>
            <Label className="text-xs font-semibold text-center">Inhalt</Label>
            <Input
              value="0.00"
              onChange={() => {}}
              className="h-8 font-mono text-right"
              data-testid="input-inhalt-betrag"
            />
            <Badge
              variant={nnActive ? "default" : "outline"}
              className="cursor-pointer px-2 py-0.5 text-xs toggle-elevate h-8 justify-center"
              onClick={() => setNnActive(!nnActive)}
              data-testid="badge-nn"
            >
              NN
            </Badge>
            <Input
              value="0.00"
              onChange={() => {}}
              className="h-8 font-mono text-right"
              data-testid="input-nn-betrag"
            />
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

        {/* Rechte Seite: Info Abholer, Info Zusteller, Memo */}
        <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <Label className="text-xs font-semibold">Info Abholer</Label>
            <Textarea
              value={infoAbholer}
              onChange={(e) => setInfoAbholer(e.target.value)}
              className="min-h-[100px] resize-none mt-1"
              data-testid="textarea-info-abholer"
            />
          </div>

          <div>
            <Label className="text-xs font-semibold">Info Zusteller</Label>
            <Textarea
              value={infoZusteller}
              onChange={(e) => setInfoZusteller(e.target.value)}
              className="min-h-[100px] resize-none mt-1"
              data-testid="textarea-info-zusteller"
            />
          </div>

          <div>
            <Label className="text-xs font-semibold">Memo.</Label>
            <Textarea
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              className="min-h-[100px] resize-none mt-1"
              data-testid="textarea-memo"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

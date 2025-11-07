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
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Linke Seite: Info an Faktura + VW/WW/NN + Referenz */}
        <div className="space-y-2">
          {/* Erste Zeile: Info an Faktura + Inhalt */}
          <div className="grid grid-cols-5 gap-2 items-center">
            <Label className="text-xs font-semibold col-span-2">Info an Faktura. Erscheint auf der Rechnung.</Label>
            <Input
              value={inhalt}
              onChange={(e) => setInhalt(e.target.value)}
              className="h-8 col-span-1"
              data-testid="input-faktura-info"
            />
            <Label className="text-xs font-semibold text-center">Inhalt</Label>
            <Input
              value=""
              onChange={() => {}}
              className="h-8"
              data-testid="input-inhalt-feld"
            />
          </div>

          {/* Zweite Zeile: VW, WW, NN mit Zahleneingaben */}
          <div className="grid grid-cols-6 gap-2 items-center">
            <Badge
              variant={vwActive ? "default" : "outline"}
              className="cursor-pointer px-2 py-0.5 text-xs toggle-elevate h-8 justify-center"
              onClick={() => setVwActive(!vwActive)}
              data-testid="badge-vw"
            >
              VW
            </Badge>
            <Input
              type="number"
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
            <Input
              type="number"
              value="0.00"
              onChange={() => {}}
              className="h-8 font-mono text-right"
              data-testid="input-ww-betrag"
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
              type="number"
              value="0.00"
              onChange={() => {}}
              className="h-8 font-mono text-right"
              data-testid="input-nn-betrag"
            />
          </div>

          {/* Dritte Zeile: Referenz */}
          <div className="grid grid-cols-5 gap-2">
            <Label className="text-xs font-semibold col-span-1 flex items-center">Referenz</Label>
            <Input
              value={referenz}
              onChange={(e) => setReferenz(e.target.value)}
              className="h-8 col-span-4"
              data-testid="input-referenz"
            />
          </div>
        </div>

        {/* Rechte Seite: Info Abholer, Info Zusteller, Memo UNTEREINANDER mit Labels links */}
        <div className="space-y-2">
          <div className="grid grid-cols-4 gap-2 items-center">
            <Label className="text-xs font-semibold">Info Abholer</Label>
            <Input
              value={infoAbholer}
              onChange={(e) => setInfoAbholer(e.target.value)}
              className="h-8 col-span-3"
              data-testid="input-info-abholer"
            />
          </div>

          <div className="grid grid-cols-4 gap-2 items-center">
            <Label className="text-xs font-semibold">Info Zusteller</Label>
            <Input
              value={infoZusteller}
              onChange={(e) => setInfoZusteller(e.target.value)}
              className="h-8 col-span-3"
              data-testid="input-info-zusteller"
            />
          </div>

          <div className="grid grid-cols-4 gap-2 items-center">
            <Label className="text-xs font-semibold">Memo.</Label>
            <Input
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              className="h-8 col-span-3"
              data-testid="input-memo"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

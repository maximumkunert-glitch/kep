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
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="md:col-span-2 space-y-2">
          <div className="flex items-center gap-2">
            <Label className="text-xs font-semibold whitespace-nowrap">Info an Faktura. Erscheint auf der Rechnung.</Label>
            <div className="flex gap-1">
              <Badge
                variant={vwActive ? "default" : "outline"}
                className="cursor-pointer px-2 py-0.5 text-xs"
                onClick={() => setVwActive(!vwActive)}
                data-testid="badge-vw"
              >
                VW
              </Badge>
              <Badge
                variant={wwActive ? "default" : "outline"}
                className="cursor-pointer px-2 py-0.5 text-xs"
                onClick={() => setWwActive(!wwActive)}
                data-testid="badge-ww"
              >
                WW
              </Badge>
              <Badge
                variant={nnActive ? "default" : "outline"}
                className="cursor-pointer px-2 py-0.5 text-xs"
                onClick={() => setNnActive(!nnActive)}
                data-testid="badge-nn"
              >
                NN
              </Badge>
            </div>
          </div>
          <Input
            value={inhalt}
            onChange={(e) => setInhalt(e.target.value)}
            className="h-9"
            data-testid="input-inhalt"
          />
          <div>
            <Label className="text-xs font-semibold">Inhalt</Label>
            <Input value="" className="h-9" data-testid="input-inhalt-detail" />
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-xs font-semibold">Info Abholer</Label>
          <Textarea
            value={infoAbholer}
            onChange={(e) => setInfoAbholer(e.target.value)}
            className="min-h-[80px] resize-none"
            data-testid="textarea-info-abholer"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-xs font-semibold">Info Zusteller</Label>
          <Textarea
            value={infoZusteller}
            onChange={(e) => setInfoZusteller(e.target.value)}
            className="min-h-[80px] resize-none"
            data-testid="textarea-info-zusteller"
          />
        </div>

        <div className="space-y-2">
          <div>
            <Label className="text-xs font-semibold">Memo.</Label>
            <Textarea
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              className="min-h-[42px] resize-none"
              data-testid="textarea-memo"
            />
          </div>
          <div>
            <Label className="text-xs font-semibold">Referenz</Label>
            <Input
              value={referenz}
              onChange={(e) => setReferenz(e.target.value)}
              className="h-9"
              data-testid="input-referenz"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

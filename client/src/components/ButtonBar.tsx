import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { FilePlus, Save, Trash2 } from "lucide-react";
import { useOrderContext, type OrderStatus } from "@/contexts/OrderContext";
import { useToast } from "@/hooks/use-toast";

const statusColors: Record<OrderStatus, string> = {
  "Neu": "bg-blue-500",
  "Offen": "bg-yellow-500",
  "Bearbeitet": "bg-orange-500",
  "Klärung": "bg-purple-500",
  "Abgeschlossen": "bg-green-600"
};

export default function ButtonBar() {
  const { status, setStatus, resetOrder, isLocked } = useOrderContext();
  const { toast } = useToast();

  const handleNeuerAuftrag = () => {
    resetOrder();
    toast({
      title: "Neuer Auftrag",
      description: "Alle Felder wurden zurückgesetzt.",
    });
  };

  const handleSpeichern = () => {
    toast({
      title: "Speichern",
      description: "Auftrag wird gespeichert...",
    });
    // TODO: API call to save order
  };

  const handleLoeschen = () => {
    if (confirm("Möchten Sie diesen Auftrag wirklich löschen?")) {
      resetOrder();
      toast({
        title: "Gelöscht",
        description: "Auftrag wurde gelöscht.",
        variant: "destructive",
      });
      // TODO: API call to delete order
    }
  };

  return (
    <div className="flex items-center justify-between gap-3 p-3 border-b bg-muted/30">
      <div className="flex items-center gap-2">
        <Button 
          variant="default" 
          size="sm" 
          onClick={handleNeuerAuftrag}
          data-testid="button-neuer-auftrag"
        >
          <FilePlus className="h-4 w-4 mr-1" />
          Neuer Auftrag
        </Button>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleSpeichern}
          disabled={isLocked}
          data-testid="button-speichern"
        >
          <Save className="h-4 w-4 mr-1" />
          Speichern
        </Button>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleLoeschen}
          disabled={isLocked}
          data-testid="button-loeschen"
        >
          <Trash2 className="h-4 w-4 mr-1" />
          Löschen
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold">Status:</span>
        <Badge className={`${statusColors[status]} text-white`} data-testid="badge-status">
          {status}
        </Badge>
        <Select value={status} onValueChange={(value) => setStatus(value as OrderStatus)} disabled={isLocked}>
          <SelectTrigger className="w-[140px] h-8" data-testid="select-status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Neu">Neu</SelectItem>
            <SelectItem value="Offen">Offen</SelectItem>
            <SelectItem value="Bearbeitet">Bearbeitet</SelectItem>
            <SelectItem value="Klärung">Klärung</SelectItem>
            <SelectItem value="Abgeschlossen">Abgeschlossen</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

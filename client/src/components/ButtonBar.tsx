import { Button } from "@/components/ui/button";
import { FileText, List, Grid, MapPin, Filter, Layers } from "lucide-react";

export default function ButtonBar() {
  return (
    <div className="flex items-center gap-2 p-2 border-b bg-muted/30">
      <Button variant="outline" size="sm" data-testid="button-t">
        <FileText className="h-4 w-4 mr-1" />
        T
      </Button>
      <Button variant="outline" size="sm" data-testid="button-l">
        <List className="h-4 w-4 mr-1" />
        L
      </Button>
      <Button variant="outline" size="sm" data-testid="button-g">
        <Grid className="h-4 w-4 mr-1" />
        g
      </Button>
      <Button variant="outline" size="sm" data-testid="button-la">
        <MapPin className="h-4 w-4 mr-1" />
        LA
      </Button>
      <Button variant="outline" size="sm" data-testid="button-filter">
        <Filter className="h-4 w-4 mr-1" />
        Filter Zoom
      </Button>
      <Button variant="outline" size="sm" data-testid="button-le">
        <Layers className="h-4 w-4 mr-1" />
        LE
      </Button>
    </div>
  );
}

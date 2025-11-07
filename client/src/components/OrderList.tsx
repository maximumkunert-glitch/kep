import { useState } from "react";

interface Order {
  id: string;
  masterAwb: string;
  absender: string;
}

export default function OrderList() {
  //todo: remove mock functionality
  const [orders] = useState<Order[]>([
    { id: "290777", masterAwb: "", absender: "ZGG, Naumburger Strasse 2" },
    { id: "290812", masterAwb: "", absender: "Oberleichtersbach" },
    { id: "290817", masterAwb: "12737222", absender: "Croppenstedt Bloembach Gm" },
    { id: "296819", masterAwb: "", absender: "Dr. med. Michael Watzmann," },
    { id: "290823", masterAwb: "", absender: "Praxis Dr. Wunderlich, Lepsi" },
    { id: "290855", masterAwb: "", absender: "Karl F. Kautsch - Holzdreken" },
    { id: "290858", masterAwb: "", absender: "Praxis Dr. Metzer, Lendenpl" }
  ]);

  const [selectedId, setSelectedId] = useState("290777");

  const handleOrderClick = (id: string) => {
    setSelectedId(id);
    console.log("Auftrag geladen:", id);
  };

  return (
    <div className="h-full flex flex-col border rounded-lg bg-card overflow-hidden">
      <div className="flex items-center justify-between p-2 border-b bg-muted/30">
        <h3 className="text-sm font-bold">Aufträge</h3>
        <span className="text-xs text-muted-foreground">{orders.length} Einträge</span>
      </div>
      
      <div className="flex-1 overflow-auto">
        <table className="w-full text-xs">
          <thead className="sticky top-0 bg-muted text-muted-foreground">
            <tr>
              <th className="p-2 text-left font-semibold">Auftrag-ID</th>
              <th className="p-2 text-left font-semibold">Master-AWB</th>
              <th className="p-2 text-left font-semibold">Absender</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr
                key={order.id}
                onClick={() => handleOrderClick(order.id)}
                className={`cursor-pointer border-b hover-elevate ${
                  selectedId === order.id ? "bg-primary/10" : ""
                }`}
                data-testid={`row-order-${order.id}`}
              >
                <td className="p-2 font-mono">{order.id}</td>
                <td className="p-2 font-mono">{order.masterAwb || "–"}</td>
                <td className="p-2">{order.absender}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

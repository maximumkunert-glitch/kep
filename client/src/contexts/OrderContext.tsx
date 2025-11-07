import { createContext, useContext, useState, type ReactNode } from "react";

export interface SenderReceiverData {
  caller: string;
  firma1: string;
  firma2: string;
  strasse: string;
  nr: string;
  land: string;
  plz: string;
  ort: string;
  mobil: string;
  telefon: string;
  email: string;
  fax: string;
}

export type OrderStatus = "Neu" | "Offen" | "Bearbeitet" | "Klärung" | "Abgeschlossen";

interface OrderContextType {
  orderId: string | null;
  status: OrderStatus;
  sender: SenderReceiverData;
  receiver: SenderReceiverData;
  setSender: (data: SenderReceiverData) => void;
  setReceiver: (data: SenderReceiverData) => void;
  setStatus: (status: OrderStatus) => void;
  getFullAddress: (data: SenderReceiverData) => string;
  resetOrder: () => void;
  isLocked: boolean;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

const initialSender: SenderReceiverData = {
  caller: "",
  firma1: "",
  firma2: "",
  strasse: "",
  nr: "",
  land: "Deutschland",
  plz: "",
  ort: "",
  mobil: "+49",
  telefon: "",
  email: "",
  fax: ""
};

const initialReceiver: SenderReceiverData = {
  caller: "",
  firma1: "",
  firma2: "",
  strasse: "",
  nr: "",
  land: "Deutschland",
  plz: "",
  ort: "",
  mobil: "+49",
  telefon: "",
  email: "",
  fax: ""
};

export function OrderProvider({ children }: { children: ReactNode }) {
  const [orderId, setOrderId] = useState<string | null>(null);
  const [status, setStatus] = useState<OrderStatus>("Neu");
  const [sender, setSender] = useState<SenderReceiverData>(initialSender);
  const [receiver, setReceiver] = useState<SenderReceiverData>(initialReceiver);

  const getFullAddress = (data: SenderReceiverData): string => {
    const parts = [
      data.strasse,
      data.nr,
      data.plz,
      data.ort,
      data.land
    ].filter(Boolean);
    return parts.join(", ");
  };

  const resetOrder = () => {
    setOrderId(null);
    setStatus("Neu");
    setSender(initialSender);
    setReceiver(initialReceiver);
  };

  const isLocked = status === "Abgeschlossen";

  return (
    <OrderContext.Provider value={{ 
      orderId, 
      status, 
      sender, 
      receiver, 
      setSender, 
      setReceiver, 
      setStatus, 
      getFullAddress, 
      resetOrder,
      isLocked
    }}>
      {children}
    </OrderContext.Provider>
  );
}

export function useOrderContext() {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error("useOrderContext must be used within OrderProvider");
  }
  return context;
}

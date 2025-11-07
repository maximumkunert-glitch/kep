import { createContext, useContext, useState, type ReactNode } from "react";

interface SenderReceiverData {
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

interface OrderContextType {
  sender: SenderReceiverData;
  receiver: SenderReceiverData;
  setSender: (data: SenderReceiverData) => void;
  setReceiver: (data: SenderReceiverData) => void;
  getFullAddress: (data: SenderReceiverData) => string;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export function OrderProvider({ children }: { children: ReactNode }) {
  const [sender, setSender] = useState<SenderReceiverData>({
    caller: "",
    firma1: "ZGG",
    firma2: "Zeitzer Guss GmbH",
    strasse: "Naumburger Strasse",
    nr: "52",
    land: "Deutschland",
    plz: "06712",
    ort: "Zeitz",
    mobil: "+49",
    telefon: "",
    email: "",
    fax: ""
  });

  const [receiver, setReceiver] = useState<SenderReceiverData>({
    caller: "",
    firma1: "SILBITZ GUSS GMBH",
    firma2: "",
    strasse: "Dr Maruschky Str.",
    nr: "2",
    land: "Deutschland",
    plz: "07613",
    ort: "SILBITZ",
    mobil: "+49",
    telefon: "800",
    email: "36693",
    fax: ""
  });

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

  return (
    <OrderContext.Provider value={{ sender, receiver, setSender, setReceiver, getFullAddress }}>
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

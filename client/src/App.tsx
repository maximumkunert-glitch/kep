import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { OrderProvider } from "@/contexts/OrderContext";
import Dashboard from "@/pages/Dashboard";
import DirectDelivery from "@/pages/DirectDelivery";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/pricing" component={() => <div className="p-8 text-center">Preisberechnung (Paket-Kalkulator) kommt bald...</div>} />
      <Route path="/direct" component={DirectDelivery} />
      <Route path="/routes" component={() => <div className="p-8">Routen-Optimierer Modul kommt hier...</div>} />
      <Route path="/map" component={() => <div className="p-8">Live-Karte Modul kommt hier...</div>} />
      <Route path="/logbook" component={() => <div className="p-8">Fahrtenbuch Modul kommt hier...</div>} />
      <Route path="/customers" component={() => <div className="p-8">Kunden Modul kommt hier...</div>} />
      <Route path="/settings" component={() => <div className="p-8">Einstellungen Modul kommt hier...</div>} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <OrderProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </OrderProvider>
    </QueryClientProvider>
  );
}

export default App;

import { SidebarProvider, Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";
import { Package, Calculator, Truck, Map, FileText, Users, Settings } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import OrderHeader from "@/components/OrderHeader";
import SenderReceiverForm from "@/components/SenderReceiverForm";
import InfoSection from "@/components/InfoSection";
import ServiceSystemRow from "@/components/ServiceSystemRow";
import ButtonBar from "@/components/ButtonBar";
import OrderList from "@/components/OrderList";
import OrderTabs from "@/components/OrderTabs";
import { Link, useLocation } from "wouter";
import { OrderProvider } from "@/contexts/OrderContext";

const menuItems = [
  { title: "Aufträge", url: "/", icon: Package },
  { title: "Preisberechnung", url: "/pricing", icon: Calculator },
  { title: "Direktfahrten", url: "/direct", icon: Truck },
  { title: "Routen-Optimierer", url: "/routes", icon: Map },
  { title: "Live-Karte", url: "/map", icon: Map },
  { title: "Fahrtenbuch", url: "/logbook", icon: FileText },
  { title: "Kunden", url: "/customers", icon: Users },
  { title: "Einstellungen", url: "/settings", icon: Settings },
];

export default function Dashboard() {
  const [location] = useLocation();

  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <OrderProvider>
      <SidebarProvider style={style as React.CSSProperties}>
        <div className="flex h-screen w-full">
          <Sidebar>
            <SidebarContent>
              <div className="p-4 border-b">
                <h1 className="text-lg font-bold text-sidebar-foreground">PandaMatix KEP</h1>
                <p className="text-xs text-muted-foreground">Kurier-, Express- & Paket</p>
              </div>
              <SidebarGroup>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {menuItems.map((item) => (
                      <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton asChild isActive={location === item.url}>
                          <Link href={item.url} data-testid={`link-${item.title.toLowerCase()}`}>
                            <item.icon className="h-4 w-4" />
                            <span>{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>
          </Sidebar>

          <div className="flex flex-col flex-1 min-w-0">
            <header className="flex items-center justify-between p-3 border-b bg-card">
              <h2 className="text-lg font-bold">Auftrags- und Sendungserfassung</h2>
              <ThemeToggle />
            </header>

            <div className="flex-1 overflow-auto">
              <OrderHeader />
              <SenderReceiverForm />
              <InfoSection />
              <ServiceSystemRow />
              <ButtonBar />

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 p-4 h-[calc(100vh-580px)] min-h-[400px]">
                <div className="lg:col-span-2">
                  <OrderList />
                </div>
                <div className="lg:col-span-3">
                  <OrderTabs />
                </div>
              </div>
            </div>
          </div>
        </div>
      </SidebarProvider>
    </OrderProvider>
  );
}

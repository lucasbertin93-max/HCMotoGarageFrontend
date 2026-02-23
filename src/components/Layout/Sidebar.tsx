
import { Home, Package, Users, Wrench, Settings, LogOut, LayoutDashboard, FileText, DollarSign } from "lucide-react";
import { useLocation, Link } from "react-router-dom";
import { cn } from "../../lib/utils";

const menuItems = [
    { icon: Home, label: "Dashboard", href: "/" },
    { icon: FileText, label: "Orçamentos", href: "/budgets" }, // New
    { icon: FileText, label: "Ordens de Serviço", href: "/os" },
    { icon: Package, label: "Produtos", href: "/inventory" },
    { icon: LayoutDashboard, label: "Controle de Estoque", href: "/stock-control" },
    { icon: Wrench, label: "Serviços", href: "/services" },
    { icon: Users, label: "Clientes", href: "/clients" },
    { icon: DollarSign, label: "Financeiro", href: "/financial" },
    { icon: Settings, label: "Configurações", href: "/settings" },
];

export function Sidebar() {
    const location = useLocation();

    return (
        <div className="flex h-screen w-64 flex-col border-r border-border bg-surface text-text">
            <div className="flex h-16 items-center justify-center border-b border-border">
                <h1 className="text-xl font-bold text-primary">HC MotoGarage</h1>
            </div>

            <nav className="flex-1 space-y-1 p-4">
                {menuItems.map((item) => {
                    const isActive = location.pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            to={item.href}
                            className={cn(
                                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-white/10",
                                isActive ? "bg-primary text-white hover:bg-primary/90" : "text-muted-foreground hover:bg-muted/10 hover:text-text"
                            )}
                        >
                            <item.icon className="h-5 w-5" />
                            {item.label}
                        </Link>
                    );
                })}
            </nav>

            <div className="border-t border-border p-4">
                <button className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-red-500 hover:bg-red-950/20">
                    <LogOut className="h-5 w-5" />
                    Sair
                </button>
            </div>
        </div>
    );
}

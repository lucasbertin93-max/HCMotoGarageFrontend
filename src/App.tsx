import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Layout } from "./components/Layout/Layout";
import { Dashboard } from "./pages/Dashboard";
import { ServiceOrders } from "./pages/ServiceOrders";
import { Budgets } from "./pages/Budgets";
import { Inventory } from "./pages/Inventory";
import { StockControl } from "./pages/StockControl";
import { Clients } from "./pages/Clients";
import { Services } from "./pages/Services";
import { Financial } from "./pages/Financial";
import { Settings } from "./pages/Settings";
import { ThemeProvider } from "./contexts/ThemeContext";

function App() {
    return (
        <ThemeProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<Layout />}>
                        <Route index element={<Dashboard />} />
                        <Route path="budgets" element={<Budgets />} />
                        <Route path="os" element={<ServiceOrders />} />
                        <Route path="inventory" element={<Inventory />} />
                        <Route path="stock-control" element={<StockControl />} />
                        <Route path="clients" element={<Clients />} />
                        <Route path="services" element={<Services />} />
                        <Route path="financial" element={<Financial />} />
                        <Route path="settings" element={<Settings />} />
                    </Route>
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
        </ThemeProvider>
    );
}

export default App;

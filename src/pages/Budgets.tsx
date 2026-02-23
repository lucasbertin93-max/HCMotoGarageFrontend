import { useEffect, useState } from "react";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { Card, CardContent } from "../components/ui/Card";
import { OS_SERVICE } from "../services/api";
import { ServiceOrder } from "../types";
import { NewOrderModal } from "../components/ServiceOrders/NewOrderModal";
import { OSDetailsModal } from "../components/ServiceOrders/OSDetailsModal";
import { formatCurrency } from "../utils/format";
import { Eye, Plus, Search, FileText } from "lucide-react";
import { Input } from "../components/ui/Input";
import { Select } from "../components/ui/Select";

export function Budgets() {
    const [orders, setOrders] = useState<ServiceOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("all");

    const fetchOrders = async () => {
        setLoading(true);
        try {
            // Fetch all and filter client-side, or use status param if API supports it
            // API supports status param: api/ServiceOrders?status=budget
            // But waiting for that might be overkill if we just fetch all. 
            // The controller supports [FromQuery] string? status.
            // Let's use the API filtering for efficiency if possible or just filter here.
            // Reviewing api.ts... OS_SERVICE.getAll() likely doesn't pass params yet?
            // Let's check api.ts later. for now i'll filter client side to be safe or assuming getAll returns all.
            const data = await OS_SERVICE.getAll();
            setOrders(data);
        } catch (error) {
            console.error("Failed to fetch budgets", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const handleCardClick = (id: number) => {
        setSelectedOrderId(id);
        setIsDetailsModalOpen(true);
    };

    // Filter Logic: Search Term + Status MUST be 'budget'
    const filteredOrders = orders.filter(os => {
        const matchesSearch = (os.clientName?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false) ||
            os.id?.toString().includes(searchTerm) ||
            (os.vehicleModel?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);

        return matchesSearch && os.status === 'budget';
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-text flex items-center gap-2">
                        <FileText className="h-8 w-8 text-primary" />
                        Orçamentos
                    </h2>
                    <p className="text-muted-foreground">Gerencie os orçamentos em aberto.</p>
                </div>
                <Button size="lg" onClick={() => setIsModalOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" /> Novo Orçamento
                </Button>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row items-center gap-4">
                <Select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full sm:w-48 bg-surface border-input text-text"
                >
                    <option value="all">Todos</option>
                    <option value="open">Em Aberto</option>
                    <option value="canceled">Cancelados</option>
                </Select>
                <div className="relative w-full md:w-64">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Buscar por cliente, OS..."
                        className="pl-8"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {loading ? (
                <div className="text-center text-muted-foreground">Carregando...</div>
            ) : (
                <div className="grid gap-4">
                    {filteredOrders.length === 0 ? (
                        <Card className="border-dashed bg-transparent p-8 text-center text-muted-foreground">
                            Nenhum orçamento encontrado.
                        </Card>
                    ) : (
                        filteredOrders.map(os => (
                            <Card
                                key={os.id}
                                className="overflow-hidden bg-surface hover:border-primary/50 transition-all cursor-pointer group"
                                onClick={() => handleCardClick(os.id)}
                            >
                                <CardContent className="p-4 sm:p-6">
                                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                        {/* Info Left */}
                                        <div className="flex-1 space-y-1">
                                            <div className="flex items-center gap-2">
                                                <span className="font-mono text-sm text-muted-foreground">{os.id}</span>
                                                <Badge variant="outline" className="border-orange-500 text-orange-500">
                                                    Orçamento
                                                </Badge>
                                            </div>
                                            <h3 className="text-lg font-semibold text-text">{os.clientName || "Cliente Desconhecido"}</h3>
                                            <div className="text-sm text-muted">
                                                {os.vehicleModel || "Veículo não informado"}
                                            </div>
                                        </div>

                                        {/* Values Right */}
                                        <div className="flex flex-col items-start gap-1 sm:items-end">
                                            <div className="text-xs text-muted-foreground">Total Estimado</div>
                                            <div className="text-xl font-bold text-primary">
                                                {formatCurrency(os.totalAmount || 0)}
                                            </div>
                                            <div className="text-xs text-muted">
                                                Aberto em {new Date(os.openedAt).toLocaleDateString()}
                                            </div>
                                        </div>

                                        {/* Action Button */}
                                        <Button variant="outline" size="icon" title="Ver Detalhes">
                                            <Eye className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>
            )}

            {/* New Order Modal - Note: New Order always starts as Budget */}
            <NewOrderModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={(newOrderId) => {
                    fetchOrders();
                    if (newOrderId) {
                        // Open details immediately if ID is provided (e.g. created without client)
                        setSelectedOrderId(newOrderId);
                        setIsDetailsModalOpen(true);
                    }
                }}
            />

            {/* Details Modal */}
            <OSDetailsModal
                isOpen={isDetailsModalOpen}
                serviceOrderId={selectedOrderId}
                onClose={() => {
                    setIsDetailsModalOpen(false);
                    fetchOrders(); // Refresh list on close to update totals
                }}
                onSuccess={fetchOrders}
            />
        </div>
    );
}

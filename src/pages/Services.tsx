import { useEffect, useState } from "react";
import { Button } from "../components/ui/Button";
import { Card, CardContent } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { SERVICE_SERVICE } from "../services/api";
import { Service } from "../types";
import { ServiceModal } from "../components/Services/ServiceModal";
import { formatCurrency } from "../utils/format";
import { Wrench, Plus, Search, Edit, Trash2, Clock } from "lucide-react";

export function Services() {
    const [services, setServices] = useState<Service[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [itemToEdit, setItemToEdit] = useState<Service | null>(null);
    const [searchTerm, setSearchTerm] = useState("");

    const fetchServices = async () => {
        setLoading(true);
        try {
            const data = await SERVICE_SERVICE.getAll();
            setServices(data);
        } catch (error) {
            console.error("Failed to fetch services", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchServices();
    }, []);

    const handleEdit = (service: Service) => {
        setItemToEdit(service);
        setIsModalOpen(true);
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Tem certeza que deseja excluir este serviço?")) return;
        try {
            await SERVICE_SERVICE.delete(id);
            fetchServices();
        } catch (error) {
            console.error("Failed to delete service", error);
        }
    };

    const handleOpenNew = () => {
        setItemToEdit(null);
        setIsModalOpen(true);
    }

    const filteredServices = services.filter(s =>
        s.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-text">Catálogo de Serviços</h2>
                    <p className="text-muted-foreground">Gerencie os preços e tipos de serviços.</p>
                </div>
                <Button size="lg" onClick={handleOpenNew}>
                    <Plus className="mr-2 h-4 w-4" /> Novo Serviço
                </Button>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-2">
                <div className="relative w-full md:w-64">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Buscar serviço..."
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
                    {filteredServices.length === 0 ? (
                        <Card className="border-dashed bg-transparent p-8 text-center text-muted-foreground">
                            Nenhum serviço encontrado.
                        </Card>
                    ) : (
                        filteredServices.map(service => (
                            <Card key={service.id} className="overflow-hidden bg-surface hover:border-gray-600 transition-colors">
                                <CardContent className="p-4 sm:p-6">
                                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                                        <div className="flex-1 flex items-center gap-3">
                                            <div className="p-2 bg-primary/10 rounded-lg">
                                                <Wrench className="h-6 w-6 text-primary" />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-semibold text-text">
                                                    <span className="text-muted font-mono text-base mr-2">{service.id}</span>
                                                    {service.name}
                                                </h3>
                                                <div className="flex items-center gap-4 text-sm text-muted mt-1">
                                                    <span className="text-green-600 dark:text-green-400 font-bold">{formatCurrency(service.basePrice)}</span>
                                                    {service.estimatedTimeMinutes && (
                                                        <span className="flex items-center gap-1">
                                                            <Clock className="h-3 w-3" /> {service.estimatedTimeMinutes} min
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(service)}>
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(service.id)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>

                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>
            )
            }

            <ServiceModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={fetchServices}
                serviceToEdit={itemToEdit}
            />
        </div >
    );
}

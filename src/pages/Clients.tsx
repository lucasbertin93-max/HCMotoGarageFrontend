import { useEffect, useState } from "react";
import { Button } from "../components/ui/Button";
import { Card, CardContent } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { CLIENT_SERVICE } from "../services/api";
import { Client } from "../types";
import { ClientModal } from "../components/Clients/ClientModal";
import { VehicleModal } from "../components/Clients/VehicleModal";
import { ClientDetailsModal } from "../components/Clients/ClientDetailsModal";
import { Users, Plus, Search, Phone, Mail, MapPin } from "lucide-react";

export function Clients() {
    const [clients, setClients] = useState<Client[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [selectedClientId, setSelectedClientId] = useState<number | null>(null);
    const [selectedClientForDetails, setSelectedClientForDetails] = useState<Client | null>(null);

    const [searchTerm, setSearchTerm] = useState("");

    const fetchClients = async () => {
        setLoading(true);
        try {
            const data = await CLIENT_SERVICE.getAll();
            setClients(data);
        } catch (error) {
            console.error("Failed to fetch clients", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchClients();
    }, []);

    const handleClientCreatedAndAddVehicle = (clientId: number) => {
        // Close Client Modal
        setIsModalOpen(false);
        // Refresh list to show new client
        fetchClients();
        // Open Vehicle Modal
        setSelectedClientId(clientId);
        setIsVehicleModalOpen(true);
    };

    const handleCardClick = (client: Client) => {
        setSelectedClientForDetails(client);
        setIsDetailsModalOpen(true);
    };

    const filteredClients = clients.filter(c =>
        c.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.document?.includes(searchTerm) ||
        c.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-text">Clientes</h2>
                    <p className="text-muted-foreground">Base de clientes e veículos.</p>
                </div>
                <Button size="lg" onClick={() => setIsModalOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" /> Novo Cliente
                </Button>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-2">
                <div className="relative w-full md:w-64">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Buscar por nome, CPF..."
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
                    {filteredClients.length === 0 ? (
                        <Card className="border-dashed bg-transparent p-8 text-center text-muted-foreground">
                            Nenhum cliente encontrado.
                        </Card>
                    ) : (
                        filteredClients.map(client => (
                            <Card
                                key={client.id}
                                className="overflow-hidden bg-surface hover:border-primary/50 transition-all cursor-pointer group"
                                onClick={() => handleCardClick(client)}
                            >
                                <CardContent className="p-4 sm:p-6">
                                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                                        {/* Info Left */}
                                        <div className="flex-1 space-y-1">
                                            <div className="flex items-center gap-2">
                                                <Users className="h-5 w-5 text-primary group-hover:scale-110 transition-transform" />
                                                <h3 className="text-lg font-semibold text-text">{client.fullName}</h3>
                                            </div>
                                            <div className="text-sm text-muted">
                                                CPF: {client.document || "Não informado"}
                                            </div>
                                        </div>

                                        {/* Contacts Middle */}
                                        <div className="flex flex-col gap-1 text-sm text-muted sm:border-l sm:border-border sm:pl-6">
                                            {client.phone && (
                                                <div className="flex items-center gap-2">
                                                    <Phone className="h-3 w-3" /> {client.phone}
                                                </div>
                                            )}
                                            {client.email && (
                                                <div className="flex items-center gap-2">
                                                    <Mail className="h-3 w-3" /> {client.email}
                                                </div>
                                            )}
                                        </div>

                                        {/* Address Right */}
                                        <div className="flex flex-col gap-1 text-sm text-muted sm:border-l sm:border-border sm:pl-6 max-w-xs">
                                            {client.address && (
                                                <div className="flex items-start gap-2">
                                                    <MapPin className="h-3 w-3 mt-1" />
                                                    <span className="truncate">{client.address}</span>
                                                </div>
                                            )}
                                        </div>

                                        {/* ID Badge */}
                                        <div className="hidden sm:block sm:border-l sm:border-border sm:pl-6">
                                            <span className="text-xs font-mono text-muted-foreground bg-bg-muted px-2 py-1 rounded">{client.id}</span>
                                        </div>

                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>
            )}

            <ClientModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={fetchClients}
                onSuccessAndVehicle={handleClientCreatedAndAddVehicle}
            />

            <VehicleModal
                isOpen={isVehicleModalOpen}
                onClose={() => setIsVehicleModalOpen(false)}
                onSuccess={() => {
                    fetchClients(); // Refresh to potentially show vehicle count if improved later
                }}
                clientId={selectedClientId}
            />

            <ClientDetailsModal
                isOpen={isDetailsModalOpen}
                onClose={() => setIsDetailsModalOpen(false)}
                client={selectedClientForDetails}
                onUpdate={fetchClients}
                onClientUpdated={setSelectedClientForDetails}
            />
        </div>
    );
}

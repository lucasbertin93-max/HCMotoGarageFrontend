import { useEffect, useState } from "react";
import { Button } from "../ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/Card";
import { Client, Vehicle } from "../../types";
import { VEHICLE_SERVICE, CLIENT_SERVICE } from "../../services/api";
import { Car, Calendar, MapPin, Phone, Mail, FileText, User, Trash2, Edit, Plus, AlertTriangle } from "lucide-react";
import { ClientModal } from "./ClientModal";
import { VehicleModal } from "./VehicleModal";
import { useEscapeKey } from "../../hooks/useEscapeKey";

interface ClientDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    client: Client | null;
    onUpdate: () => void; // Trigger refresh on parent list
    onClientUpdated: (client: Client) => void; // Update localized client data
}

export function ClientDetailsModal({ isOpen, onClose, client, onUpdate, onClientUpdated }: ClientDetailsModalProps) {
    useEscapeKey(onClose, isOpen);
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [loadingVehicles, setLoadingVehicles] = useState(false);

    // Modals Control
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);

    useEffect(() => {
        if (isOpen && client) {
            fetchVehicles();
        }
    }, [isOpen, client]);

    const fetchVehicles = async () => {
        if (!client) return;
        setLoadingVehicles(true);
        try {
            const data = await VEHICLE_SERVICE.getByClientId(client.id);
            setVehicles(data);
        } catch (error) {
            console.error("Failed to fetch vehicles", error);
        } finally {
            setLoadingVehicles(false);
        }
    };

    const handleDeleteClient = async () => {
        if (!client) return;
        const password = prompt("Digite a senha de administrador para excluir o cliente:");
        if (password === "1234") {
            if (confirm("Tem certeza que deseja excluir este cliente? Todos os dados serão perdidos.")) {
                try {
                    await CLIENT_SERVICE.delete(client.id);
                    alert("Cliente excluído com sucesso.");
                    onClose();
                    onUpdate();
                } catch (error) {
                    console.error("Failed to delete client", error);
                    alert("Erro ao excluir cliente.");
                }
            }
        } else if (password !== null) {
            alert("Senha incorreta.");
        }
    };

    const handleDeleteVehicle = async (vehicleId: number) => {
        if (!confirm("Tem certeza que deseja remover este veículo?")) return;
        try {
            await VEHICLE_SERVICE.delete(vehicleId);
            fetchVehicles();
        } catch (error) {
            console.error("Failed to delete vehicle", error);
            alert("Erro ao excluir veículo.");
        }
    };

    if (!isOpen || !client) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <Card className="w-full max-w-2xl bg-surface border-border max-h-[90vh] overflow-y-auto">
                <CardHeader className="flex flex-row items-center justify-between sticky top-0 bg-surface z-10 border-b border-border mb-4">
                    <CardTitle className="flex items-center gap-2">
                        <User className="h-6 w-6 text-primary" />
                        Detalhes do Cliente
                    </CardTitle>
                    <div className="flex items-center gap-2">
                        <div className="text-sm text-muted-foreground bg-background px-3 py-1 rounded-full border border-border mr-2">
                            ID: <span className="font-mono text-text font-bold">{client.id}</span>
                        </div>
                        <Button variant="ghost" size="sm" onClick={() => setIsEditModalOpen(true)}>
                            <Edit className="h-4 w-4 text-text" />
                        </Button>
                        <Button variant="ghost" size="sm" className="hover:text-red-500" onClick={handleDeleteClient}>
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">

                    {/* Client Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-background/50 rounded-lg border border-border/50 relative">
                        <div>
                            <label className="text-xs text-muted-foreground uppercase tracking-wider">Nome Completo</label>
                            <p className="text-lg font-medium text-text">{client.fullName}</p>
                        </div>
                        <div>
                            <label className="text-xs text-muted-foreground uppercase tracking-wider">CPF/Documento</label>
                            <div className="flex items-center gap-2 text-muted">
                                <FileText className="h-4 w-4" />
                                {client.document || "N/A"}
                            </div>
                        </div>
                        <div>
                            <label className="text-xs text-muted-foreground uppercase tracking-wider">Contatos</label>
                            <div className="space-y-1 mt-1">
                                {client.phone && (
                                    <div className="flex items-center gap-2 text-muted">
                                        <Phone className="h-4 w-4" /> {client.phone}
                                    </div>
                                )}
                                {client.email && (
                                    <div className="flex items-center gap-2 text-muted">
                                        <Mail className="h-4 w-4" /> {client.email}
                                    </div>
                                )}
                            </div>
                        </div>
                        <div>
                            <label className="text-xs text-muted-foreground uppercase tracking-wider">Endereço</label>
                            <div className="flex items-start gap-2 text-muted mt-1">
                                <MapPin className="h-4 w-4 mt-0.5" />
                                {client.address || "Não informado"}
                            </div>
                        </div>
                    </div>

                    {/* Vehicles Section */}
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-lg font-semibold text-text flex items-center gap-2">
                                <Car className="h-5 w-5 text-primary" />
                                Veículos Cadastrados
                            </h3>
                            <Button size="sm" variant="outline" onClick={() => setIsVehicleModalOpen(true)}>
                                <Plus className="h-4 w-4 mr-1" /> Adicionar
                            </Button>
                        </div>

                        {loadingVehicles ? (
                            <div className="text-center py-4 text-muted-foreground">Carregando veículos...</div>
                        ) : vehicles.length === 0 ? (
                            <div className="text-center py-8 border border-dashed border-border rounded-lg text-muted-foreground bg-background/30">
                                Nenhum veículo encontrado para este cliente.
                            </div>
                        ) : (
                            <div className="grid gap-3">
                                {vehicles.map(vehicle => (
                                    <div key={vehicle.id} className="flex items-center justify-between p-3 bg-background rounded-lg border border-border hover:border-primary/50 transition-colors group">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-text">{vehicle.brand} {vehicle.model}</span>
                                            <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                                                <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-primary"></div> {vehicle.plate || "Sem Placa"}</span>
                                                <span>|</span>
                                                <span>{vehicle.color || "Cor N/A"}</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center gap-1 text-sm text-muted bg-surface px-2 py-1 rounded">
                                                <Calendar className="h-3 w-3" />
                                                {vehicle.year}/{vehicle.modelYear || vehicle.year}
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="text-gray-600 hover:text-red-500 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all"
                                                onClick={() => handleDeleteVehicle(vehicle.id)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="flex justify-end pt-4 border-t border-border mt-auto">
                        <Button onClick={onClose}>
                            Fechar
                        </Button>
                    </div>
                </CardContent>

                {/* Edit Modal */}
                <ClientModal
                    isOpen={isEditModalOpen}
                    onClose={() => setIsEditModalOpen(false)}
                    onSuccess={() => {
                        onUpdate(); // Refresh parent list
                        // We also need to refresh the current details view. 
                        // Since 'client' prop comes from parent, onUpdate causing parent refresh will update 'client' prop? 
                        // Yes, if parent fetches and passes new object.
                    }}
                    clientToEdit={client}
                />

                {/* Add Vehicle Modal */}
                <VehicleModal
                    isOpen={isVehicleModalOpen}
                    onClose={() => setIsVehicleModalOpen(false)}
                    clientId={client.id}
                    onSuccess={fetchVehicles}
                />

            </Card>
        </div>
    );
}

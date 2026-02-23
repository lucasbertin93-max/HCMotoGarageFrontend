import { useState, useEffect } from "react";
// import { Dialog } from '@headlessui/react'; 

import { Button } from "../ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/Card";
import { Input } from "../ui/Input";
import { OS_SERVICE, CLIENT_SERVICE, VEHICLE_SERVICE } from "../../services/api";
import { Client, Vehicle } from "../../types";
import { Search, User, Bike } from "lucide-react";
import { useEscapeKey } from "../../hooks/useEscapeKey";

interface NewOrderModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: (newOrderId?: number) => void;
}

export function NewOrderModal({ isOpen, onClose, onSuccess }: NewOrderModalProps) {
    useEscapeKey(onClose, isOpen);
    const [loading, setLoading] = useState(false);

    // Form State
    const [selectedClient, setSelectedClient] = useState<Client | null>(null);
    const [clientVehicles, setClientVehicles] = useState<Vehicle[]>([]);
    const [selectedVehicleId, setSelectedVehicleId] = useState("");
    const [observations, setObservations] = useState("");

    // Search State
    const [searchTerm, setSearchTerm] = useState("");
    const [searchResults, setSearchResults] = useState<Client[]>([]);
    const [searching, setSearching] = useState(false);

    useEffect(() => {
        if (!isOpen) {
            // Reset state on close
            setSelectedClient(null);
            setClientVehicles([]);
            setSelectedVehicleId("");
            setObservations("");
            setSearchTerm("");
            setSearchResults([]);
        }
    }, [isOpen]);

    const handleSearchClient = async (term: string) => {
        setSearchTerm(term);
        if (term.length < 2) {
            setSearchResults([]);
            return;
        }

        setSearching(true);
        try {
            // Optimally backend should filter, but assuming getAll returns all clients for now
            const allClients: Client[] = await CLIENT_SERVICE.getAll();
            const lowerTerm = term.toLowerCase();
            const filtered = allClients.filter(c =>
                c.fullName.toLowerCase().includes(lowerTerm) ||
                (c.document && c.document.includes(term)) ||
                (c.phone && c.phone.includes(term)) ||
                c.id.toString() === term
            );
            setSearchResults(filtered);
        } catch (error) {
            console.error("Failed to search clients", error);
        } finally {
            setSearching(false);
        }
    };

    const handleSelectClient = async (client: Client) => {
        setSelectedClient(client);
        setSearchTerm("");
        setSearchResults([]);
        setClientVehicles([]); // Clear previous vehicles immediately

        // Fetch vehicles
        try {
            const vehicles = await VEHICLE_SERVICE.getByClientId(client.id);
            setClientVehicles(vehicles);
            if (vehicles && vehicles.length > 0) {
                // Default to the first vehicle
                setSelectedVehicleId(String(vehicles[0].id));
            } else {
                setSelectedVehicleId("");
            }
        } catch (error) {
            console.error("Failed to fetch vehicles", error);
            alert("Erro ao buscar veículos do cliente.");
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        // Allow creating without client/vehicle
        console.log("Submitting Order:", {
            clientId: selectedClient?.id ?? null,
            vehicleId: selectedVehicleId ? Number(selectedVehicleId) : null,
            observations
        });

        setLoading(true);
        try {
            const newOrder = await OS_SERVICE.create({
                clientId: selectedClient?.id ?? null,
                vehicleId: selectedVehicleId ? Number(selectedVehicleId) : null,
                observations
            });
            onSuccess(newOrder.id);
            onClose();
            alert("Orçamento criado com sucesso!");
        } catch (error) {
            console.error("Failed to create OS", error);
            alert("Erro ao criar OS");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <Card className="w-full max-w-lg bg-surface border-border">
                <CardHeader>
                    <CardTitle>Novo Orçamento</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">

                        {/* Client Search */}
                        {!selectedClient ? (
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-muted">Buscar Cliente</label>
                                <div className="relative">
                                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted" />
                                    <Input
                                        placeholder="Nome, CPF ou Telefone..."
                                        className="pl-9"
                                        value={searchTerm}
                                        onChange={e => handleSearchClient(e.target.value)}
                                        autoFocus
                                    />
                                </div>
                                {searchResults.length > 0 && (
                                    <div className="absolute z-10 w-full max-w-[calc(100%-4rem)] bg-background border border-border rounded-md shadow-lg max-h-48 overflow-y-auto mt-1">
                                        {searchResults.map(client => (
                                            <div
                                                key={client.id}
                                                className="p-3 hover:bg-muted/50 cursor-pointer flex items-center gap-3 transition-colors"
                                                onClick={() => handleSelectClient(client)}
                                            >
                                                <div className="bg-primary/20 p-2 rounded-full">
                                                    <User className="h-4 w-4 text-primary" />
                                                </div>
                                                <div>
                                                    <div className="font-medium text-text">{client.fullName}</div>
                                                    <div className="text-xs text-muted">{client.document} • {client.phone}</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                {searchTerm.length > 1 && searchResults.length === 0 && !searching && (
                                    <div className="text-sm text-muted py-2">Nenhum cliente encontrado.</div>
                                )}
                            </div>
                        ) : (
                            // Selected Client Display
                            <div className="bg-primary/10 border border-primary/20 rounded-lg p-3 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="bg-primary/20 p-2 rounded-full">
                                        <User className="h-5 w-5 text-primary" />
                                    </div>
                                    <div>
                                        <div className="font-bold text-text">{selectedClient.fullName}</div>
                                        <div className="text-xs text-muted">ID: {selectedClient.id}</div>
                                    </div>
                                </div>
                                <Button size="sm" variant="ghost" onClick={() => setSelectedClient(null)}>
                                    Trocar
                                </Button>
                            </div>
                        )}

                        {/* Vehicle Selection */}
                        {selectedClient && (
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-300">Veículo</label>
                                {clientVehicles.length > 0 ? (
                                    <select
                                        className="w-full bg-background border border-input rounded-md h-10 px-3 text-sm text-text focus:outline-none focus:ring-1 focus:ring-primary"
                                        value={selectedVehicleId}
                                        onChange={e => {
                                            console.log("Selected Vehicle Changed to:", e.target.value);
                                            setSelectedVehicleId(e.target.value);
                                        }}
                                        required
                                    >
                                        {clientVehicles.map(v => (
                                            <option key={v.id} value={String(v.id)}>
                                                {v.model} ({v.plate}) - {v.brand} {v.year}
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <div className="text-yellow-500 text-sm border border-yellow-500/20 bg-yellow-500/10 p-3 rounded">
                                        Este cliente não possui veículos cadastrados.
                                    </div>
                                )}
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-muted">Observações</label>
                            <textarea
                                className="flex min-h-[80px] w-full rounded-md border border-border bg-transparent px-3 py-2 text-sm text-text shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
                                placeholder="Descrição do problema..."
                                value={observations}
                                onChange={e => setObservations(e.target.value)}
                            />
                        </div>

                        <div className="flex justify-end gap-2 pt-4">
                            <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>
                                Cancelar
                            </Button>
                            <Button type="submit" isLoading={loading}>
                                Criar Orçamento
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}

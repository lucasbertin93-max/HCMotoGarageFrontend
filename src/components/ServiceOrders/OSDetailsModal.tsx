import { useEffect, useState } from "react";
import { Button } from "../ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/Card";
import { Badge } from "../ui/Badge";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { OS_SERVICE, PRODUCT_SERVICE, SERVICE_SERVICE, VEHICLE_SERVICE } from "../../services/api";
import { ServiceOrder, Product, Service, Vehicle } from "../../types";
import { X, Save, Plus, Trash2, FileText, Wrench, Package, PenTool, CheckCircle, RotateCcw, ShoppingCart } from "lucide-react";
import { useEscapeKey } from "../../hooks/useEscapeKey";
import { PasswordConfirmModal } from "./PasswordConfirmModal";
import { formatCurrency } from "../../utils/format";

interface OSDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    serviceOrderId: number | null;
    onSuccess: () => void;
}

type Tab = 'items' | 'observations' | 'technical_report';


export function OSDetailsModal({ isOpen, onClose, serviceOrderId, onSuccess }: OSDetailsModalProps) {
    useEscapeKey(onClose, isOpen);
    const [order, setOrder] = useState<ServiceOrder | null>(null);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<Tab>('items');

    // Item Addition State
    const [products, setProducts] = useState<Product[]>([]);
    const [services, setServices] = useState<Service[]>([]);
    const [itemType, setItemType] = useState<'product' | 'service'>('product');
    const [selectedItemId, setSelectedItemId] = useState<string>('');
    const [searchId, setSearchId] = useState("");
    const [quantity, setQuantity] = useState(1);
    const [addingItem, setAddingItem] = useState(false);
    const [itemsFilter, setItemsFilter] = useState<'all' | 'product' | 'service'>('all');



    // Search States
    const [searchRef, setSearchRef] = useState("");
    const [searchName, setSearchName] = useState("");
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [showResults, setShowResults] = useState(false);

    useEffect(() => {
        // Filter items based on active inputs
        if (!searchName && !searchRef && !searchId) {
            setSearchResults([]);
            return;
        }

        const termName = searchName.toLowerCase();
        const termRef = searchRef.toLowerCase();
        const termId = searchId.toString();

        let source: any[] = itemType === 'product' ? products : services;

        const filtered = source.filter(item => {
            const matchName = termName ? item.name.toLowerCase().includes(termName) : true;

            let matchRef = true;
            if (termRef) {
                if (itemType === 'product') {
                    matchRef = item.reference?.toLowerCase().includes(termRef) ||
                        item.barcode?.toLowerCase().includes(termRef) || false;
                } else {
                    // Services usually don't have reference, maybe match code?
                    matchRef = (item as Service).code?.toLowerCase().includes(termRef) || false;
                }
            }

            const matchId = termId ? item.id.toString().startsWith(termId) : true;

            return matchName && matchRef && matchId;
        });

        // Limit results to avoid lag
        setSearchResults(filtered.slice(0, 50));
    }, [searchName, searchRef, searchId, products, services, itemType]);

    // Vehicle Edit State
    const [clientVehicles, setClientVehicles] = useState<Vehicle[]>([]);
    const [isEditingVehicle, setIsEditingVehicle] = useState(false);

    // Password Modal State
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [passwordAction, setPasswordAction] = useState<'finish' | 'reopen' | null>(null);

    const confirmAction = (action: 'finish' | 'reopen') => {
        setPasswordAction(action);
        setShowPasswordModal(true);
    };

    const handleConfirmSubmit = async (password: string, paymentMethod?: string) => {
        if (!order) return;
        if (passwordAction === 'finish') {
            await OS_SERVICE.finish(order.id, password, paymentMethod);
            alert("O.S. finalizada com sucesso!");
        } else if (passwordAction === 'reopen') {
            await OS_SERVICE.reopen(order.id, password);
            alert("O.S. reaberta com sucesso!");
        }
        setShowPasswordModal(false);
        setPasswordAction(null);
        fetchOrderDetails();
        onSuccess();
    };

    const handleIdSearch = (id: string) => {
        setSearchId(id);
        // Search logic is handled in useEffect now, but we might want to auto-select if exact match?
        // Keeping it simple: user filters, then clicks result or uses keyboard.
        // If exact ID match exists in full list, we could set it, but typing ID '1' matches '1', '10', '11'... 
        // Better to just filter.
        setShowResults(true);
    };

    const handleSelectItem = (item: any) => {
        setSelectedItemId(item.id.toString());
        setSearchId(item.id.toString());
        setSearchName(item.name);
        if (itemType === 'product') {
            setSearchRef((item as Product).reference || (item as Product).barcode || "");
        } else {
            setSearchRef((item as Service).code || "");
        }
        setShowResults(false);
    };

    // Text Fields State
    const [observations, setObservations] = useState("");
    const [technicalReport, setTechnicalReport] = useState("");
    const [savingDetails, setSavingDetails] = useState(false);

    // Link Client State
    const [isLinkingClient, setIsLinkingClient] = useState(false);
    const [linkSearchTerm, setLinkSearchTerm] = useState("");
    const [linkSearchResults, setLinkSearchResults] = useState<any[]>([]);
    const [linking, setLinking] = useState(false);

    const handleSearchLinkClient = async (term: string) => {
        setLinkSearchTerm(term);
        if (term.length < 2) {
            setLinkSearchResults([]);
            return;
        }

        setLinking(true);
        try {
            // Reusing logic from NewOrderModal, ideally should be a shared hook or service method
            // Casting to any to avoid strict type checking on pre-existing client interface issues
            const allClients: any[] = await import("../../services/api").then(m => m.CLIENT_SERVICE.getAll());
            const lowerTerm = term.toLowerCase();
            const filtered = allClients.filter(c =>
                c.fullName.toLowerCase().includes(lowerTerm) ||
                (c.document && c.document.includes(term)) ||
                (c.phone && c.phone.includes(term)) ||
                c.id.toString() === term
            );
            setLinkSearchResults(filtered);
        } catch (error) {
            console.error("Failed to search clients", error);
        } finally {
            setLinking(false);
        }
    };

    const handleLinkClient = async (client: any) => {
        if (!serviceOrderId) return;
        try {
            // Auto-select first vehicle if available
            const vehicles = await VEHICLE_SERVICE.getByClientId(client.id);
            const vehicleId = vehicles.length > 0 ? vehicles[0].id : null;

            await OS_SERVICE.updateDetails(serviceOrderId, {
                clientId: client.id,
                vehicleId: vehicleId
            });

            await fetchOrderDetails();
            setIsLinkingClient(false);
            setLinkSearchTerm("");
            setLinkSearchResults([]);
            alert(`Cliente ${client.fullName} vinculado com sucesso!`);
        } catch (error) {
            console.error("Failed to link client", error);
            alert("Erro ao vincular cliente.");
        }
    };

    useEffect(() => {
        if (isOpen && serviceOrderId) {
            fetchOrderDetails();
            fetchCatalog();
        }
    }, [isOpen, serviceOrderId]);

    const fetchOrderDetails = async (showLoading = true) => {
        if (!serviceOrderId) return;
        if (showLoading) setLoading(true);
        try {
            const data = await OS_SERVICE.getById(serviceOrderId);
            if (!data) return;
            setOrder(data);
            setObservations(data.observations || "");
            setTechnicalReport(data.technicalReport || "");

            // Fetch client vehicles
            if (data.clientId) {
                const vehicles = await VEHICLE_SERVICE.getByClientId(data.clientId);
                setClientVehicles(vehicles);
            }
        } catch (error) {
            console.error("Failed to fetch OS details", error);
        } finally {
            if (showLoading) setLoading(false);
        }
    };

    const fetchCatalog = async () => {
        try {
            const [productsData, servicesData] = await Promise.all([
                PRODUCT_SERVICE.getAll(),
                SERVICE_SERVICE.getAll()
            ]);
            setProducts(productsData);
            setServices(servicesData);
        } catch (error) {
            console.error("Failed to fetch catalog", error);
        }
    };

    const handleAddItem = async () => {
        if (!serviceOrderId || !selectedItemId) return;
        setAddingItem(true);
        try {
            await OS_SERVICE.addItem(serviceOrderId, {
                itemType,
                itemId: parseInt(selectedItemId),
                quantity
            });
            await fetchOrderDetails(false); // Refresh without showing loading spinner
            // Reset fields
            setSelectedItemId('');
            setSearchId('');
            setSearchName('');
            setSearchRef('');
            setQuantity(1);
            setShowResults(false);
        } catch (error) {
            console.error("Failed to add item", error);
            alert("Erro ao adicionar item.");
        } finally {
            setAddingItem(false);
        }
    };

    const handleRemoveItem = async (itemId: number) => {
        if (!serviceOrderId || !confirm("Remover este item?")) return;
        try {
            await OS_SERVICE.removeItem(serviceOrderId, itemId);
            fetchOrderDetails(false);
        } catch (error) {
            console.error("Failed to remove item", error);
        }
    };

    const handleVehicleChange = async (vehicleId: number) => {
        if (!serviceOrderId) return;
        try {
            await OS_SERVICE.updateDetails(serviceOrderId, {
                vehicleId
            });
            await fetchOrderDetails(false); // Refresh to update header
            setIsEditingVehicle(false);
        } catch (error) {
            console.error("Failed to update vehicle", error);
            alert("Erro ao alterar veículo.");
        }
    };

    const handleSaveDetails = async () => {
        if (!serviceOrderId) return;
        setSavingDetails(true);
        try {
            await OS_SERVICE.updateDetails(serviceOrderId, {
                observations,
                technicalReport
            });
            onSuccess(); // Notify parent of update
            alert("Dados salvos com sucesso!");
        } catch (error) {
            console.error("Failed to save details", error);
            alert("Erro ao salvar dados.");
        } finally {
            setSavingDetails(false);
        }
    };

    const handleApproveBudget = async () => {
        if (!serviceOrderId || !confirm("Confirma converter este Orçamento em Ordem de Serviço?")) return;
        try {
            await OS_SERVICE.updateStatus(serviceOrderId, 'approved');
            onSuccess();
            onClose(); // Close modal as it moves to another list
            alert("Orçamento aprovado com sucesso!");
        } catch (error) {
            console.error("Failed to approve budget", error);
            alert("Erro ao aprovar orçamento.");
        }
    };

    const handleCancelBudget = async () => {
        if (!serviceOrderId || !confirm("Confirma o cancelamento deste Orçamento?")) return;
        try {
            await OS_SERVICE.updateStatus(serviceOrderId, 'canceled');
            onSuccess();
            onClose();
            alert("Orçamento cancelado.");
        } catch (error) {
            console.error("Failed to cancel budget", error);
            alert("Erro ao cancelar orçamento.");
        }
    };

    if (!isOpen || !serviceOrderId) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <Card className="w-full max-w-6xl bg-surface border-border max-h-[90vh] flex flex-col">
                {/* Header */}
                <CardHeader className="flex flex-row items-center justify-between border-b border-border py-4">
                    <div className="flex flex-col">
                        <CardTitle className="text-xl flex items-center gap-2">
                            <FileText className="h-5 w-5 text-primary" />
                            {(order?.status === 'budget' || order?.status === 'budget_canceled') ? 'Orçamento' : 'Ordem de Serviço'} {order?.id}
                        </CardTitle>
                        <div className="text-sm text-muted mt-1 flex items-center gap-2">
                            {order?.clientId ? (
                                <>
                                    <span>{order?.clientName} • </span>
                                    {isEditingVehicle ? (
                                        <select
                                            className="bg-background border border-input rounded h-7 px-2 text-xs text-text focus:outline-none focus:ring-1 focus:ring-primary"
                                            value={order?.vehicleId || ""}
                                            onChange={(e) => handleVehicleChange(parseInt(e.target.value))}
                                            autoFocus
                                            onBlur={() => setIsEditingVehicle(false)}
                                        >
                                            {clientVehicles.map(v => (
                                                <option key={v.id} value={v.id}>{v.model} ({v.plate})</option>
                                            ))}
                                        </select>
                                    ) : (
                                        <span
                                            className="hover:text-primary cursor-pointer border-b border-dashed border-gray-600 hover:border-primary transition-colors"
                                            onClick={() => setIsEditingVehicle(true)}
                                            title="Clique para alterar o veículo"
                                        >
                                            {order?.vehicleModel || "Veículo não informado"}
                                        </span>
                                    )}
                                </>
                            ) : (
                                <div className="relative">
                                    {!isLinkingClient ? (
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="h-7 text-xs border-dashed border-yellow-500 text-yellow-500 hover:bg-yellow-500/10"
                                            onClick={() => setIsLinkingClient(true)}
                                        >
                                            <Plus className="h-3 w-3 mr-1" /> Vincular Cliente
                                        </Button>
                                    ) : (
                                        <div className="flex items-center gap-2">
                                            <div className="relative">
                                                <Input
                                                    className="h-8 text-xs w-64"
                                                    placeholder="Buscar Cliente..."
                                                    value={linkSearchTerm}
                                                    onChange={e => handleSearchLinkClient(e.target.value)}
                                                    autoFocus
                                                />
                                                {linkSearchResults.length > 0 && (
                                                    <div className="absolute z-50 w-full bg-surface border border-border rounded mt-1 max-h-48 overflow-y-auto shadow-xl">
                                                        {linkSearchResults.map(client => (
                                                            <div
                                                                key={client.id}
                                                                className="p-2 hover:bg-muted/50 cursor-pointer text-xs text-text border-b border-border/50 last:border-0"
                                                                onClick={() => handleLinkClient(client)}
                                                            >
                                                                <div className="font-bold">{client.fullName}</div>
                                                                <div className="text-muted">{client.document}</div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                            <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setIsLinkingClient(false)}>
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        {order?.status === 'budget' && (
                            <>
                                <Button size="sm" onClick={handleApproveBudget} className="bg-green-600 hover:bg-green-700 text-white">
                                    Converter para O.S.
                                </Button>
                                <Button size="sm" onClick={() => confirmAction('finish')} className="bg-blue-600 hover:bg-blue-700 text-white">
                                    <ShoppingCart className="mr-2 h-4 w-4" />
                                    Converter para Venda
                                </Button>
                                <Button size="sm" onClick={handleCancelBudget} variant="destructive">
                                    Cancelar
                                </Button>
                            </>
                        )}
                        <Badge
                            variant={
                                order?.status === 'finished' ? 'success' :
                                    (order?.status === 'canceled' || order?.status === 'budget_canceled') ? 'destructive' :
                                        'default'
                            }
                            className="uppercase"
                        >
                            {order?.status === 'budget' ? 'Orçamento' :
                                order?.status === 'budget_canceled' ? 'Cancelado' :
                                    order?.status}
                        </Badge>
                        <Button variant="ghost" size="icon" onClick={onClose}>
                            <X className="h-5 w-5" />
                        </Button>
                    </div>
                </CardHeader>

                {/* Tabs Navigation */}
                <div className="flex items-center border-b border-border px-6">
                    <button
                        className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'items' ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-text'}`}
                        onClick={() => setActiveTab('items')}
                    >
                        Itens e Serviços
                    </button>
                    {order?.status !== 'budget' && order?.status !== 'budget_canceled' && (
                        <>
                            <button
                                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'observations' ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-text'}`}
                                onClick={() => setActiveTab('observations')}
                            >
                                Observações
                            </button>
                            <button
                                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'technical_report' ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-text'}`}
                                onClick={() => setActiveTab('technical_report')}
                            >
                                Laudo Técnico
                            </button>
                        </>
                    )}
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto p-6">
                    {loading ? (
                        <div className="text-center py-10 text-muted-foreground">Carregando detalhes...</div>
                    ) : (
                        <>
                            {/* Items Tab */}
                            {activeTab === 'items' && (
                                <div className="space-y-6">
                                    {/* Add Item Form */}
                                    <div className="p-4 bg-background/50 rounded-lg border border-border flex flex-col md:flex-row gap-3 items-end">
                                        <div className="w-full md:w-28">
                                            <label className="text-xs text-muted mb-1 block">Tipo</label>
                                            <div className="flex bg-background border border-input rounded-md h-9 p-1 gap-1">
                                                <button
                                                    onClick={() => {
                                                        setItemType('product');
                                                        setSelectedItemId('');
                                                        setSearchId('');
                                                        setSearchName('');
                                                        setSearchRef('');
                                                    }}
                                                    className={`flex-1 rounded text-xs font-medium transition-colors ${itemType === 'product'
                                                        ? 'bg-primary text-primary-foreground shadow-sm'
                                                        : 'text-muted hover:text-text hover:bg-muted/50'
                                                        }`}
                                                >
                                                    Peça
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setItemType('service');
                                                        setSelectedItemId('');
                                                        setSearchId('');
                                                        setSearchName('');
                                                        setSearchRef('');
                                                    }}
                                                    className={`flex-1 rounded text-xs font-medium transition-colors ${itemType === 'service'
                                                        ? 'bg-primary text-primary-foreground shadow-sm'
                                                        : 'text-muted hover:text-text hover:bg-muted/50'
                                                        }`}
                                                >
                                                    Serviço
                                                </button>
                                            </div>
                                        </div>
                                        <div className="w-[68px]">
                                            <label className="text-xs text-muted mb-1 block">Cód.</label>
                                            <Input
                                                value={searchId}
                                                onChange={(e) => handleIdSearch(e.target.value)}
                                                placeholder="ID"
                                                className="h-9"
                                            />
                                        </div>
                                        <div className="flex-1 w-full flex gap-3">
                                            {/* Ref Field */}
                                            <div className="w-24">
                                                <label className="text-xs text-muted mb-1 block">Ref.</label>
                                                <Input
                                                    value={searchRef}
                                                    onChange={(e) => {
                                                        setSearchRef(e.target.value);
                                                        setShowResults(true);
                                                        setSelectedItemId(''); // Clear selection on edit
                                                    }}
                                                    placeholder="Ref/SKU"
                                                    className="h-9"
                                                />
                                            </div>

                                            {/* Item Name Search */}
                                            <div className="flex-1 relative">
                                                <label className="text-xs text-muted mb-1 block">Item</label>
                                                <Input
                                                    value={searchName}
                                                    onChange={(e) => {
                                                        setSearchName(e.target.value);
                                                        setShowResults(true);
                                                        setSelectedItemId(''); // Clear selection on edit
                                                    }}
                                                    onFocus={() => setShowResults(true)}
                                                    placeholder={itemType === 'product' ? "Buscar peça..." : "Buscar serviço..."}
                                                    className="h-9"
                                                    autoComplete="off"
                                                />

                                                {/* Search Results Dropdown */}
                                                {showResults && (searchName || searchRef || searchId) && (
                                                    <div className="absolute z-50 w-full bg-surface border border-border rounded-md shadow-lg max-h-60 overflow-y-auto mt-1">
                                                        {searchResults.length > 0 ? (
                                                            searchResults.map(item => (
                                                                <div
                                                                    key={item.id}
                                                                    className="p-2 hover:bg-muted/50 cursor-pointer text-sm text-text border-b border-border/50 last:border-0"
                                                                    onClick={() => handleSelectItem(item)}
                                                                >
                                                                    <div className="font-medium flex justify-between">
                                                                        <span>{item.name}</span>
                                                                        <span className="text-muted text-xs">ID: {item.id}</span>
                                                                    </div>
                                                                    <div className="flex justify-between text-xs text-muted mt-0.5">
                                                                        <span>
                                                                            {itemType === 'product'
                                                                                ? `Ref: ${(item as Product).reference || (item as Product).barcode || "-"}`
                                                                                : `Cód: ${(item as Service).code || "-"}`
                                                                            }
                                                                        </span>
                                                                        <span>
                                                                            {itemType === 'product'
                                                                                ? `Estoque: ${(item as Product).quantityAvailable}`
                                                                                : `Tempo: ${(item as Service).estimatedTimeMinutes || "-"} min`
                                                                            }
                                                                        </span>
                                                                        <span className="font-semibold text-primary">
                                                                            {itemType === 'product' ? formatCurrency((item as Product).sellPrice) : formatCurrency((item as Service).basePrice)}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            ))
                                                        ) : (
                                                            <div className="p-3 text-sm text-muted text-center">Nenhum item encontrado</div>
                                                        )}
                                                    </div>
                                                )}

                                                {/* Overlay check to close dropdown */}
                                                {/* Overlay removed to prevent interaction issues */}
                                            </div>
                                        </div>
                                        <div className="w-[68px]">
                                            <label className="text-xs text-muted mb-1 block">Qtd</label>
                                            <Input
                                                type="number"
                                                min="1"
                                                value={quantity}
                                                onChange={e => {
                                                    const val = parseInt(e.target.value);
                                                    setQuantity(isNaN(val) ? 0 : val);
                                                }}
                                                className="h-9"
                                            />
                                        </div>
                                        <Button onClick={handleAddItem} disabled={!selectedItemId || quantity <= 0 || addingItem}>
                                            <Plus className="h-4 w-4 mr-2" /> Adicionar
                                        </Button>
                                    </div>

                                    {/* Items List */}
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <h3 className="font-semibold text-text flex items-center gap-2">
                                                <Package className="h-4 w-4 text-primary" /> Itens Adicionados
                                            </h3>
                                            <div className="flex bg-background border border-border rounded-md p-1">
                                                <button
                                                    onClick={() => setItemsFilter('all')}
                                                    className={`px-3 py-1 text-xs rounded transition-colors ${itemsFilter === 'all' ? 'bg-primary text-white' : 'text-muted hover:text-text'}`}
                                                >
                                                    Tudo
                                                </button>
                                                <button
                                                    onClick={() => setItemsFilter('product')}
                                                    className={`px-3 py-1 text-xs rounded transition-colors ${itemsFilter === 'product' ? 'bg-primary text-white' : 'text-muted hover:text-text'}`}
                                                >
                                                    Peças
                                                </button>
                                                <button
                                                    onClick={() => setItemsFilter('service')}
                                                    className={`px-3 py-1 text-xs rounded transition-colors ${itemsFilter === 'service' ? 'bg-primary text-white' : 'text-muted hover:text-text'}`}
                                                >
                                                    Serviços
                                                </button>
                                            </div>
                                        </div>

                                        {order?.items.length === 0 ? (
                                            <div className="text-center py-8 text-muted-foreground border border-dashed border-border rounded-lg">
                                                Nenhum item adicionado ainda.
                                            </div>
                                        ) : (
                                            <div className="space-y-2">
                                                {order?.items
                                                    .filter(item => itemsFilter === 'all' || item.itemType === itemsFilter)
                                                    .map(item => (
                                                        <div key={item.id} className="flex items-center justify-between p-3 bg-background rounded border border-border">
                                                            <div className="flex items-center gap-3">
                                                                <div className={`p-1.5 rounded ${item.itemType === 'product' ? 'bg-blue-500/20 text-blue-400' : 'bg-orange-500/20 text-orange-400'}`}>
                                                                    {item.itemType === 'product' ? <Package className="h-4 w-4" /> : <Wrench className="h-4 w-4" />}
                                                                </div>
                                                                <div>
                                                                    <div className="font-medium text-text">{item.description}</div>
                                                                    <div className="text-xs text-muted">
                                                                        {item.quantity}x {formatCurrency(item.unitPrice)}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-4">
                                                                <span className="font-bold text-text">{formatCurrency(item.subtotal)}</span>
                                                                <button
                                                                    onClick={() => handleRemoveItem(item.id)}
                                                                    className="text-gray-500 hover:text-red-500 transition-colors"
                                                                >
                                                                    <Trash2 className="h-4 w-4" />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ))}
                                                {itemsFilter !== 'all' && order?.items.filter(item => item.itemType === itemsFilter).length === 0 && (
                                                    <div className="text-center py-4 text-muted-foreground text-sm">
                                                        Nenhum item deste tipo.
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Observations Tab */}
                            {activeTab === 'observations' && (
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <h3 className="font-semibold text-text">Observações do Cliente</h3>
                                        <Button size="sm" onClick={handleSaveDetails} isLoading={savingDetails}>
                                            <Save className="h-4 w-4 mr-2" /> Salvar
                                        </Button>
                                    </div>
                                    <textarea
                                        className="w-full h-64 bg-background border border-input rounded-lg p-4 text-text focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                                        placeholder="Descreva aqui as observações, queixas do cliente ou detalhes iniciais..."
                                        value={observations}
                                        onChange={e => setObservations(e.target.value)}
                                    />
                                </div>
                            )}

                            {/* Technical Report Tab */}
                            {activeTab === 'technical_report' && (
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <h3 className="font-semibold text-text">Laudo Técnico</h3>
                                        <Button size="sm" onClick={handleSaveDetails} isLoading={savingDetails}>
                                            <Save className="h-4 w-4 mr-2" /> Salvar
                                        </Button>
                                    </div>
                                    <div className="bg-yellow-500/10 border border-yellow-500/20 rounded p-3 mb-4 text-sm text-yellow-200">
                                        <PenTool className="h-4 w-4 inline mr-2 mb-0.5" />
                                        Este espaço é destinado aos diagnósticos técnicos, procedimentos realizados e recomendações.
                                    </div>
                                    <textarea
                                        className="w-full h-64 bg-background border border-input rounded-lg p-4 text-text focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                                        placeholder="Descreva o laudo técnico do serviço..."
                                        value={technicalReport}
                                        onChange={e => setTechnicalReport(e.target.value)}
                                    />
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Footer / Totals */}
                <div className="bg-background border-t border-border p-4">
                    <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-6">
                        {/* Action Buttons */}
                        <div className="flex gap-2">
                            {(order?.status === 'approved' || order?.status === 'in_progress') && (
                                <Button className="bg-green-600 hover:bg-green-700" onClick={() => confirmAction('finish')}>
                                    <CheckCircle className="mr-2 h-4 w-4" />
                                    Fechar O.S.
                                </Button>
                            )}
                            {order?.status === 'finished' && (
                                <Button variant="outline" className="border-yellow-500 text-yellow-500 hover:bg-yellow-500/10" onClick={() => confirmAction('reopen')}>
                                    <RotateCcw className="mr-2 h-4 w-4" />
                                    Reabrir O.S.
                                </Button>
                            )}
                        </div>
                        {/* Totals */}
                        <div className="flex items-center gap-6">
                            <div className="text-right">
                                <div className="text-xs text-muted">Total Peças</div>
                                <div className="font-medium text-text">R$ {order?.totalProducts.toFixed(2)}</div>
                            </div>
                            <div className="text-right">
                                <div className="text-xs text-muted">Total Serviços</div>
                                <div className="font-medium text-text">R$ {order?.totalServices.toFixed(2)}</div>
                            </div>
                            <div className="text-right pl-6 border-l border-border">
                                <div className="text-sm text-gray-300">Total Geral</div>
                                <div className="text-2xl font-bold text-primary">R$ {order?.totalAmount.toFixed(2)}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </Card>

            {/* Password Confirmation Modal (Isolated Component) */}
            <PasswordConfirmModal
                isOpen={showPasswordModal}
                action={passwordAction}
                onConfirm={handleConfirmSubmit}
                onCancel={() => setShowPasswordModal(false)}
            />
        </div>
    );
}

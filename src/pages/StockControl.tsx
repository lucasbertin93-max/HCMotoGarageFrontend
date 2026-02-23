import { useEffect, useState } from "react";
import { Button } from "../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { PRODUCT_SERVICE, OS_SERVICE } from "../services/api";
import { Package, Search, ArrowUpCircle, ArrowDownCircle, FileText, AlertTriangle, Plus, Pencil, TrendingDown, Clock } from "lucide-react";
import { StockEntryModal } from "../components/Stock/StockEntryModal";
import { StockAdjustmentModal } from "../components/Stock/StockAdjustmentModal";
import { ProductModal } from "../components/Inventory/ProductModal";
import { LowStockReportModal } from "../components/Stock/LowStockReportModal";
import { Product } from "../types";
import { formatCurrency } from "../utils/format";


export function StockControl() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    // Search states
    const [searchId, setSearchId] = useState("");
    const [searchBrand, setSearchBrand] = useState("");
    const [searchName, setSearchName] = useState("");
    const [searchBarcode, setSearchBarcode] = useState("");

    // Modals
    const [isEntryModalOpen, setIsEntryModalOpen] = useState(false);
    const [isAdjustmentModalOpen, setIsAdjustmentModalOpen] = useState(false);
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [isLowStockReportOpen, setIsLowStockReportOpen] = useState(false);
    const [productToEdit, setProductToEdit] = useState<Product | null>(null);

    // Consumption data from OS history
    const [consumptionMap, setConsumptionMap] = useState<Map<number, number>>(new Map());

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const data = await PRODUCT_SERVICE.getAll();
            setProducts(data);
        } catch (error) {
            console.error("Failed to fetch products", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchConsumption = async () => {
        try {
            const allOrders = await OS_SERVICE.getAll('finished');
            const ninetyDaysAgo = new Date();
            ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

            const recentOrders = allOrders.filter(o =>
                o.finishedAt && new Date(o.finishedAt) >= ninetyDaysAgo
            );

            const map = new Map<number, number>();
            recentOrders.forEach(order => {
                order.items.forEach(item => {
                    if (item.itemType === 'product') {
                        map.set(item.itemId, (map.get(item.itemId) || 0) + item.quantity);
                    }
                });
            });
            setConsumptionMap(map);
        } catch (error) {
            console.error("Failed to fetch consumption data", error);
        }
    };

    useEffect(() => {
        fetchProducts();
        fetchConsumption();
    }, []);

    const filteredProducts = products.filter(p => {
        const matchesId = searchId ? p.id.toString().includes(searchId) : true;
        const matchesBrand = searchBrand ? p.brand?.toLowerCase().includes(searchBrand.toLowerCase()) : true;
        const matchesName = searchName ? p.name.toLowerCase().includes(searchName.toLowerCase()) : true;
        const matchesBarcode = searchBarcode ? p.barcode?.includes(searchBarcode) : true;

        return matchesId && matchesBrand && matchesName && matchesBarcode;
    });

    // Calculated Metrics
    const totalStockValue = products.reduce((acc, p) => acc + (p.quantityOnHand * (p.costPrice || 0)), 0);
    const lowStockCount = products.filter(p => p.quantityAvailable <= p.minStockLevel).length;

    // Calculate remaining days based on 90-day consumption
    const getDaysRemaining = (product: Product): number => {
        const totalConsumed = consumptionMap.get(product.id) || 0;
        const dailyAvg = totalConsumed / 90;
        if (dailyAvg <= 0) return 999; // No consumption = stagnant
        return Math.round(product.quantityAvailable / dailyAvg);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-text">Controle de Estoque</h2>
                    <p className="text-muted-foreground">Gerencie entradas, saídas e ajustes.</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" className="text-text border-text hover:bg-text hover:text-background" onClick={() => setIsAdjustmentModalOpen(true)}>
                        <ArrowDownCircle className="mr-2 h-4 w-4" /> Ajuste Manual
                    </Button>
                    <Button variant="outline" className="text-text border-text hover:bg-text hover:text-background" onClick={() => setIsEntryModalOpen(true)}>
                        <ArrowUpCircle className="mr-2 h-4 w-4" /> Registrar Nota Fiscal
                    </Button>
                    <Button onClick={() => setIsProductModalOpen(true)}>
                        <Plus className="mr-2 h-4 w-4" /> Novo Produto
                    </Button>
                </div>
            </div>

            {/* Metrics Cards */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card className="bg-surface border-border">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-gray-400">Valor Total em Estoque</CardTitle>
                        <Package className="h-4 w-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-text">{formatCurrency(totalStockValue)}</div>
                        <p className="text-xs text-muted">Baseado no preço de custo</p>
                    </CardContent>
                </Card>
                <Card
                    className="bg-surface border-border cursor-pointer hover:bg-muted/5 transition-colors select-none"
                    onDoubleClick={() => setIsLowStockReportOpen(true)}
                    title="Duplo clique para ver relatório detalhado"
                >
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-gray-400">Itens com Estoque Baixo</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-yellow-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-500">{lowStockCount}</div>
                        <p className="text-xs text-muted">Itens precisam de reposição</p>
                    </CardContent>
                </Card>
                <Card className="bg-surface border-border">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-gray-400">Entradas este Mês</CardTitle>
                        <FileText className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-text">-</div>
                        <p className="text-xs text-muted">Notas fiscais registradas</p>
                    </CardContent>
                </Card>
            </div>

            {/* Products Table */}
            <div className="rounded-md border border-border bg-surface overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-bg-muted text-muted font-medium border-b border-border">
                            <tr>
                                <th className="px-4 py-3 min-w-[80px]">
                                    <div className="flex flex-col gap-2">
                                        <Input
                                            placeholder="ID"
                                            className="h-8 text-xs"
                                            value={searchId}
                                            onChange={e => setSearchId(e.target.value)}
                                        />
                                        <span className="text-left">ID</span>
                                    </div>
                                </th>
                                <th className="px-4 py-3 min-w-[120px]">
                                    <div className="flex flex-col gap-2">
                                        <Input
                                            placeholder="Buscar Marca..."
                                            className="h-8 text-xs"
                                            value={searchBrand}
                                            onChange={e => setSearchBrand(e.target.value)}
                                        />
                                        <span className="text-left">Marca</span>
                                    </div>
                                </th>
                                <th className="px-4 py-3 min-w-[200px]">
                                    <div className="flex flex-col gap-2">
                                        <Input
                                            placeholder="Buscar Produto..."
                                            className="h-8 text-xs"
                                            value={searchName}
                                            onChange={e => setSearchName(e.target.value)}
                                        />
                                        <span className="text-left">Produto</span>
                                    </div>
                                </th>
                                <th className="px-4 py-3 min-w-[140px]">
                                    <div className="flex flex-col gap-2">
                                        <Input
                                            placeholder="Buscar EAN..."
                                            className="h-8 text-xs"
                                            value={searchBarcode}
                                            onChange={e => setSearchBarcode(e.target.value)}
                                        />
                                        <span className="text-left">EAN</span>
                                    </div>
                                </th>
                                <th className="px-4 py-3 text-center align-bottom">Mínimo</th>
                                <th className="px-4 py-3 text-center align-bottom">Físico</th>
                                <th className="px-4 py-3 text-center align-bottom">Reservado</th>
                                <th className="px-4 py-3 text-center align-bottom">Disponível</th>
                                <th className="px-4 py-3 text-center align-bottom">Dias Rest.</th>
                                <th className="px-4 py-3 text-center align-bottom">Meta (d)</th>
                                <th className="px-4 py-3 text-right"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {loading ? (
                                <tr>
                                    <td colSpan={11} className="px-4 py-8 text-center text-gray-500">Carregando estoque...</td>
                                </tr>
                            ) : filteredProducts.length === 0 ? (
                                <tr>
                                    <td colSpan={11} className="px-4 py-8 text-center text-gray-500">Nenhum produto encontrado.</td>
                                </tr>
                            ) : (
                                filteredProducts.map(product => {
                                    return (
                                        <tr key={product.id} className="hover:bg-row-hover transition-colors border-b border-border/50">
                                            <td className="px-4 py-3 font-mono text-muted">{product.id}</td>
                                            <td className="px-4 py-3 text-muted">{product.brand || "-"}</td>
                                            <td className="px-4 py-3 font-medium text-text">{product.name}</td>
                                            <td className="px-4 py-3 text-muted">{product.barcode || "-"}</td>
                                            <td className="px-4 py-3 text-center text-muted">{product.minStockLevel}</td>
                                            <td className="px-4 py-3 text-center text-text">{product.quantityOnHand}</td>
                                            <td className="px-4 py-3 text-center text-yellow-500">{product.quantityReserved}</td>
                                            <td className={`px-4 py-3 text-center font-bold ${product.quantityAvailable <= product.minStockLevel ? 'text-red-500' : 'text-green-500'}`}>
                                                {product.quantityAvailable}
                                            </td>
                                            {(() => {
                                                const daysLeft = getDaysRemaining(product);
                                                const target = product.targetStockDays || 30;
                                                const color = daysLeft === 999 ? 'text-muted' :
                                                    daysLeft <= target * 0.5 ? 'text-red-500' :
                                                        daysLeft <= target ? 'text-yellow-500' :
                                                            'text-green-500';
                                                return (
                                                    <>
                                                        <td className={`px-4 py-3 text-center font-bold ${color}`}>
                                                            <div className="flex items-center justify-center gap-1">
                                                                {daysLeft === 999 ? "—" : `${daysLeft}d`}
                                                                {daysLeft <= target * 0.5 && daysLeft !== 999 && <TrendingDown className="h-3 w-3" />}
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3 text-center text-muted">
                                                            {target}d
                                                        </td>
                                                    </>
                                                );
                                            })()}
                                            <td className="px-4 py-3 text-right">
                                                <button
                                                    onClick={() => setProductToEdit(product)}
                                                    className="text-gray-500 hover:text-primary transition-colors"
                                                    title="Editar Produto"
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <StockEntryModal
                isOpen={isEntryModalOpen}
                onClose={() => setIsEntryModalOpen(false)}
                onSuccess={fetchProducts}
            />

            <StockAdjustmentModal
                isOpen={isAdjustmentModalOpen}
                onClose={() => setIsAdjustmentModalOpen(false)}
                onSuccess={fetchProducts}
            />

            <ProductModal
                isOpen={isProductModalOpen || !!productToEdit}
                onClose={() => { setIsProductModalOpen(false); setProductToEdit(null); }}
                onSuccess={() => { setIsProductModalOpen(false); setProductToEdit(null); fetchProducts(); }}
                productToEdit={productToEdit}
            />

            <LowStockReportModal
                isOpen={isLowStockReportOpen}
                onClose={() => setIsLowStockReportOpen(false)}
                products={products}
            />
        </div >
    );
}

import { useEffect, useState } from "react";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { Card, CardContent } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { PRODUCT_SERVICE } from "../services/api";
import { ProductModal } from "../components/Inventory/ProductModal";
import { formatCurrency } from "../utils/format";
import { Package, Plus, Search, AlertTriangle, ArrowUp, ArrowDown, Pencil } from "lucide-react";

interface Product {
    id: number;
    name: string;
    barcode?: string;
    brand?: string;
    application?: string;
    reference?: string;
    sellPrice: number;
    costPrice?: number;
    minStockLevel: number;
    quantityOnHand: number;
    quantityReserved: number;
    quantityAvailable: number;
}
export function Inventory() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    // Search states
    const [searchId, setSearchId] = useState("");
    const [searchReference, setSearchReference] = useState("");
    const [searchBrand, setSearchBrand] = useState("");
    const [searchName, setSearchName] = useState("");

    const [productToEdit, setProductToEdit] = useState<Product | null>(null);
    const [sortColumn, setSortColumn] = useState<keyof Product>('name');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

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

    useEffect(() => {
        fetchProducts();
    }, []);

    const filteredProducts = products.filter(p => {
        const matchesId = searchId ? p.id.toString().includes(searchId) : true;
        const matchesReference = searchReference ? p.reference?.toLowerCase().includes(searchReference.toLowerCase()) : true;
        const matchesBrand = searchBrand ? p.brand?.toLowerCase().includes(searchBrand.toLowerCase()) : true;
        const matchesName = searchName ?
            (p.name.toLowerCase().includes(searchName.toLowerCase()) ||
                p.barcode?.includes(searchName)) : true;

        return matchesId && matchesReference && matchesBrand && matchesName;
    });

    const sortedProducts = [...filteredProducts].sort((a, b) => {
        const aValue = a[sortColumn];
        const bValue = b[sortColumn];

        if (aValue === undefined && bValue === undefined) return 0;
        if (aValue === undefined) return 1;
        if (bValue === undefined) return -1;

        if (typeof aValue === 'string' && typeof bValue === 'string') {
            return sortDirection === 'asc'
                ? aValue.localeCompare(bValue)
                : bValue.localeCompare(aValue);
        }

        if (typeof aValue === 'number' && typeof bValue === 'number') {
            return sortDirection === 'asc'
                ? aValue - bValue
                : bValue - aValue;
        }

        return 0;
    });

    const handleSort = (column: keyof Product) => {
        if (sortColumn === column) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            setSortColumn(column);
            setSortDirection('asc');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-text">Produtos</h2>
                    <p className="text-muted-foreground">Consulte preços e gerencie o estoque.</p>
                </div>
            </div>

            {/* ID Filter - separate from table for better visibility/access if needed, 
                but user requested columns. We will put ID in the table header too if consistent, 
                or keep it separate. The requirement was "individual fields above each column". 
                For ID, let's keep it consistent and put it in the table header? 
                Actually, the mock shows ID search separate on the left. 
                But let's stick to the prompt "above each column". 
                However, looking at the layout, putting inputs *inside* the TH might be cleaner or a separate row. 
                Let's try a separate filter row inside the thead or simple inputs in TH. 
                Inputs in TH might break sort click. 
                Let's use a standard search bar approach but split by column?
                No, the prompt says "above each column". 
                Let's put the inputs in the first row of THEAD or a separate div structure that matches table columns?
                Connecting inputs to columns strictly is best done inside the table structure.
            */}

            {loading ? (
                <div className="text-center text-muted-foreground">Carregando...</div>
            ) : (
                <div className="rounded-md border border-border bg-surface overflow-hidden">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-bg-muted text-muted font-medium uppercase text-xs">
                            <tr>
                                <th className="p-2 min-w-[80px]">
                                    <div className="flex flex-col gap-2">
                                        <Input
                                            placeholder="ID"
                                            className="h-8 text-xs"
                                            value={searchId}
                                            onChange={e => setSearchId(e.target.value)}
                                            onClick={e => e.stopPropagation()}
                                        />
                                        <div
                                            className="flex items-center justify-start gap-1 cursor-pointer hover:text-primary transition-colors"
                                            onClick={() => handleSort('id')}
                                        >
                                            ID
                                            {sortColumn === 'id' && (
                                                sortDirection === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />
                                            )}
                                        </div>
                                    </div>
                                </th>
                                <th className="p-2 min-w-[120px]">
                                    <div className="flex flex-col gap-2">
                                        <Input
                                            placeholder="Buscar Ref..."
                                            className="h-8 text-xs"
                                            value={searchReference}
                                            onChange={e => setSearchReference(e.target.value)}
                                            onClick={e => e.stopPropagation()}
                                        />
                                        <div
                                            className="flex items-center justify-start gap-1 cursor-pointer hover:text-primary transition-colors"
                                            onClick={() => handleSort('reference')}
                                        >
                                            Ref.
                                            {sortColumn === 'reference' && (
                                                sortDirection === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />
                                            )}
                                        </div>
                                    </div>
                                </th>
                                <th className="p-2 min-w-[120px]">
                                    <div className="flex flex-col gap-2">
                                        <Input
                                            placeholder="Buscar Marca..."
                                            className="h-8 text-xs"
                                            value={searchBrand}
                                            onChange={e => setSearchBrand(e.target.value)}
                                            onClick={e => e.stopPropagation()}
                                        />
                                        <div
                                            className="flex items-center justify-start gap-1 cursor-pointer hover:text-primary transition-colors"
                                            onClick={() => handleSort('brand')}
                                        >
                                            Marca
                                            {sortColumn === 'brand' && (
                                                sortDirection === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />
                                            )}
                                        </div>
                                    </div>
                                </th>
                                <th className="p-2 w-1/3">
                                    <div className="flex flex-col gap-2">
                                        <Input
                                            placeholder="Buscar nome ou código..."
                                            className="h-8 text-xs"
                                            value={searchName}
                                            onChange={e => setSearchName(e.target.value)}
                                            onClick={e => e.stopPropagation()}
                                        />
                                        <div
                                            className="flex items-center justify-start gap-1 cursor-pointer hover:text-primary transition-colors"
                                            onClick={() => handleSort('name')}
                                        >
                                            Descrição
                                            {sortColumn === 'name' && (
                                                sortDirection === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />
                                            )}
                                        </div>
                                    </div>
                                </th>
                                <th
                                    className="p-4 text-center cursor-pointer hover:text-primary transition-colors select-none align-bottom"
                                    onClick={() => handleSort('quantityAvailable')}
                                >
                                    <div className="flex items-center gap-1 justify-center">
                                        Qtde
                                        {sortColumn === 'quantityAvailable' && (
                                            sortDirection === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />
                                        )}
                                    </div>
                                </th>
                                <th
                                    className="p-4 text-right cursor-pointer hover:text-primary transition-colors select-none align-bottom"
                                    onClick={() => handleSort('sellPrice')}
                                >
                                    <div className="flex items-center gap-1 justify-end">
                                        Preço
                                        {sortColumn === 'sellPrice' && (
                                            sortDirection === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />
                                        )}
                                    </div>
                                </th>
                                <th className="p-4"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {sortedProducts.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="p-8 text-center text-muted-foreground">
                                        Nenhum produto encontrado.
                                    </td>
                                </tr>
                            ) : (
                                sortedProducts.map(product => {
                                    const isLowStock = product.quantityAvailable <= product.minStockLevel;
                                    return (
                                        <tr key={product.id} className="hover:bg-row-hover transition-colors group border-b border-border/50">
                                            <td className="p-4 font-mono text-muted">{product.id}</td>
                                            <td className="p-4 text-muted">{product.reference || "-"}</td>
                                            <td className="p-4 text-muted">{product.brand || "-"}</td>
                                            <td className="p-4">
                                                <div className="font-medium text-text">{product.name}</div>
                                                <div className="text-xs text-muted">{product.barcode || "S/N"}</div>
                                            </td>
                                            <td className="p-4 text-center">
                                                <div className="flex flex-col items-center">
                                                    <span className={`font-mono font-bold text-lg ${isLowStock ? 'text-red-500' : 'text-green-500'}`}>
                                                        {product.quantityAvailable}
                                                    </span>
                                                    {isLowStock && (
                                                        <Badge variant="destructive" className="text-[10px] h-4 px-1 mt-1">
                                                            Baixo
                                                        </Badge>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="p-4 text-right">
                                                <div className="font-bold text-text">{formatCurrency(product.sellPrice)}</div>
                                            </td>
                                            <td className="p-4 text-right">
                                                {/* Actions placeholder if needed */}
                                                <button
                                                    onClick={() => setProductToEdit(product)}
                                                    className="text-gray-500 hover:text-primary transition-colors opacity-0 group-hover:opacity-100"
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
            )}

            {productToEdit && (
                <ProductModal
                    isOpen={!!productToEdit}
                    onClose={() => setProductToEdit(null)}
                    onSuccess={() => { setProductToEdit(null); fetchProducts(); }}
                    productToEdit={productToEdit}
                />
            )}
        </div>
    );
}

import { useState } from "react";
import { Button } from "../ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/Card";
import { Input } from "../ui/Input";
import { PRODUCT_SERVICE } from "../../services/api";
import { Search } from "lucide-react";
import { useEscapeKey } from "../../hooks/useEscapeKey";

interface StockAdjustmentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export function StockAdjustmentModal({ isOpen, onClose, onSuccess }: StockAdjustmentModalProps) {
    useEscapeKey(onClose, isOpen);
    const [loading, setLoading] = useState(false);

    const [searchProduct, setSearchProduct] = useState("");
    const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
    const [searchResults, setSearchResults] = useState<any[]>([]);

    // Adjustment
    const [newQuantity, setNewQuantity] = useState(0);
    const [reason, setReason] = useState("");

    if (!isOpen) return null;

    const handleSearchProduct = async (term: string) => {
        setSearchProduct(term);
        if (term.length < 2) {
            setSearchResults([]);
            return;
        }
        try {
            const allProducts = await PRODUCT_SERVICE.getAll();
            const filtered = allProducts.filter((p: any) => p.name.toLowerCase().includes(term.toLowerCase()));
            setSearchResults(filtered);
        } catch (error) {
            console.error(error);
        }
    };

    const handleSelectProduct = (p: any) => {
        setSelectedProduct(p);
        setSearchProduct(p.name);
        setSearchResults([]);
        setNewQuantity(p.quantityOnHand); // Set initial value to current physics
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedProduct) return;
        setLoading(true);
        try {
            // Update product with new quantity
            await PRODUCT_SERVICE.update(selectedProduct.id, {
                ...selectedProduct,
                quantityOnHand: newQuantity
                // In real app, we would log the 'reason' in a history table e.g. StockMovements
            });

            alert("Ajuste realizado com sucesso!");
            onSuccess();
            onClose();
        } catch (error) {
            console.error("Failed to adjust stock", error);
            alert("Erro ao ajustar estoque.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <Card className="w-full max-w-lg bg-surface border-border">
                <CardHeader>
                    <CardTitle>Ajuste Manual de Estoque</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">

                        <div className="relative">
                            <label className="block text-sm font-medium text-muted">Produto</label>
                            <Search className="absolute left-2 top-8 h-4 w-4 text-muted" />
                            <Input
                                className="pl-8"
                                value={searchProduct}
                                onChange={e => handleSearchProduct(e.target.value)}
                                placeholder="Buscar produto..."
                            />
                            {searchResults.length > 0 && (
                                <div className="absolute z-10 w-full bg-surface border border-border rounded mt-1 max-h-40 overflow-y-auto">
                                    {searchResults.map((p: any) => (
                                        <div
                                            key={p.id}
                                            className="p-2 hover:bg-muted/50 cursor-pointer text-sm text-text"
                                            onClick={() => handleSelectProduct(p)}
                                        >
                                            {p.name} (Atual: {p.quantityOnHand})
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {selectedProduct && (
                            <div className="p-4 bg-background/50 rounded border border-border space-y-4">
                                <div className="text-sm text-muted">
                                    Produto Selecionado: <span className="text-text font-bold">{selectedProduct.name}</span>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs text-muted">Qtd Atual</label>
                                        <div className="text-xl font-mono text-text">{selectedProduct.quantityOnHand}</div>
                                    </div>
                                    <div>
                                        <label className="block text-xs text-muted">Nova Qtd Física</label>
                                        <Input
                                            type="number"
                                            value={newQuantity}
                                            onChange={e => setNewQuantity(Number(e.target.value))}
                                            min={0}
                                            className="border-primary"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-muted">Motivo do Ajuste</label>
                                    <Input
                                        value={reason}
                                        onChange={e => setReason(e.target.value)}
                                        placeholder="Ex: Contagem de inventário, Perda..."
                                        required
                                    />
                                </div>
                            </div>
                        )}

                        <div className="flex justify-end gap-2 pt-4">
                            <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>Cancelar</Button>
                            <Button type="submit" isLoading={loading} disabled={!selectedProduct}>Salvar Ajuste</Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}

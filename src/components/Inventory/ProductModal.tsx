import { useState, useEffect } from "react";
import { Button } from "../ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/Card";
import { Input } from "../ui/Input";
import { CurrencyInput } from "../ui/CurrencyInput";
import { PRODUCT_SERVICE } from "../../services/api";
import { useEscapeKey } from "../../hooks/useEscapeKey";

interface ProductModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    productToEdit?: any; // Should be Product type ideally
}

export function ProductModal({ isOpen, onClose, onSuccess, productToEdit }: ProductModalProps) {
    useEscapeKey(onClose, isOpen);
    const [loading, setLoading] = useState(false);

    // Form State
    const [name, setName] = useState("");
    const [barcode, setBarcode] = useState("");
    const [brand, setBrand] = useState("");
    const [application, setApplication] = useState("");
    const [reference, setReference] = useState("");
    const [sellPrice, setSellPrice] = useState(0);
    const [costPrice, setCostPrice] = useState(0);
    const [quantityOnHand, setQuantityOnHand] = useState("");
    const [minStock, setMinStock] = useState("");
    const [targetStockDays, setTargetStockDays] = useState("30");

    // Initialize form with product data when modal opens
    useEffect(() => {
        if (isOpen && productToEdit) {
            setName(productToEdit.name || "");
            setBarcode(productToEdit.barcode || "");
            setBrand(productToEdit.brand || "");
            setApplication(productToEdit.application || "");
            setReference(productToEdit.reference || "");
            setReference(productToEdit.reference || "");
            setSellPrice(productToEdit.sellPrice || 0);
            setCostPrice(productToEdit.costPrice || 0);
            setQuantityOnHand(productToEdit.quantityOnHand?.toString() || "");
            setMinStock(productToEdit.minStockLevel?.toString() || "");
            setTargetStockDays(productToEdit.targetStockDays?.toString() || "30");
        } else if (isOpen && !productToEdit) {
            // Reset form for create mode
            setName("");
            setBarcode("");
            setBrand("");
            setApplication("");
            setReference("");
            setReference("");
            setSellPrice(0);
            setCostPrice(0);
            setQuantityOnHand("");
            setMinStock("");
            setTargetStockDays("30");
        }
    }, [isOpen, productToEdit]);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const payload = {
                name,
                barcode,
                brand,
                application,
                reference,
                sellPrice,
                costPrice,
                quantityOnHand: Number(quantityOnHand),
                minStockLevel: Number(minStock),
                targetStockDays: Number(targetStockDays)
            };

            if (productToEdit) {
                await PRODUCT_SERVICE.update(productToEdit.id, payload);
            } else {
                await PRODUCT_SERVICE.create(payload);
            }

            onSuccess();
            onClose();
        } catch (error) {
            console.error(productToEdit ? "Failed to update product" : "Failed to create product", error);
            alert(productToEdit ? "Erro ao atualizar produto" : "Erro ao criar produto");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <Card className="w-full max-w-lg bg-surface border-border">
                <CardHeader>
                    <CardTitle>{productToEdit ? "Editar Produto" : "Novo Produto"}</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-300">Nome do Produto</label>
                            <Input
                                required
                                value={name}
                                onChange={e => setName(e.target.value)}
                                placeholder="Ex: Óleo de Motard"
                            />
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-300">Código de Barras</label>
                                <Input
                                    value={barcode}
                                    onChange={e => setBarcode(e.target.value)}
                                    placeholder="EAN-13"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300">Estoque Mínimo</label>
                                <Input
                                    type="number"
                                    value={minStock}
                                    onChange={e => setMinStock(e.target.value)}
                                    placeholder="Ex: 5"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300">Meta (dias)</label>
                                <Input
                                    type="number"
                                    value={targetStockDays}
                                    onChange={e => setTargetStockDays(e.target.value)}
                                    placeholder="30"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-300">Marca</label>
                                <Input
                                    value={brand}
                                    onChange={e => setBrand(e.target.value)}
                                    placeholder="Ex: Honda, Yamaha"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300">Referência</label>
                                <Input
                                    value={reference}
                                    onChange={e => setReference(e.target.value)}
                                    placeholder="Cód. Fabricante"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-300">Aplicação</label>
                            <Input
                                value={application}
                                onChange={e => setApplication(e.target.value)}
                                placeholder="Ex: CG 150 2014+, CB 300..."
                            />
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-300">Preço Custo</label>
                                <CurrencyInput
                                    value={costPrice}
                                    onChange={setCostPrice}
                                    placeholder="R$ 0,00"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300">Preço Venda</label>
                                <CurrencyInput
                                    required
                                    value={sellPrice}
                                    onChange={setSellPrice}
                                    placeholder="R$ 0,00"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-muted">Qtd Inicial</label>
                                <Input
                                    type="number"
                                    value={quantityOnHand}
                                    onChange={e => setQuantityOnHand(e.target.value)}
                                    placeholder="0"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-4">
                            <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>
                                Cancelar
                            </Button>
                            <Button type="submit" isLoading={loading}>
                                {productToEdit ? "Salvar" : "Cadastrar"}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}

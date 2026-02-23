import { useState, useEffect } from "react";
import { Button } from "../ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/Card";
import { Input } from "../ui/Input";
import { CurrencyInput } from "../ui/CurrencyInput";
import { SERVICE_SERVICE } from "../../services/api";
import { Service } from "../../types";
import { useEscapeKey } from "../../hooks/useEscapeKey";

interface ServiceModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    serviceToEdit?: Service | null;
}

export function ServiceModal({ isOpen, onClose, onSuccess, serviceToEdit }: ServiceModalProps) {
    useEscapeKey(onClose, isOpen);
    const [loading, setLoading] = useState(false);

    // Form State
    const [name, setName] = useState("");
    const [code, setCode] = useState("");
    const [basePrice, setBasePrice] = useState(0);
    const [estimatedTime, setEstimatedTime] = useState("");

    useEffect(() => {
        if (isOpen) {
            if (serviceToEdit) {
                setName(serviceToEdit.name);
                setCode(serviceToEdit.code || "");
                setBasePrice(serviceToEdit.basePrice || 0);
                setEstimatedTime(serviceToEdit.estimatedTimeMinutes?.toString() || "");
            } else {
                setName("");
                setCode("");
                setBasePrice(0);
                setEstimatedTime("");
            }
        }
    }, [isOpen, serviceToEdit]);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const payload = {
                name,
                code,
                basePrice,
                estimatedTimeMinutes: estimatedTime ? parseInt(estimatedTime) : null,
                active: true
            };

            if (serviceToEdit) {
                await SERVICE_SERVICE.update(serviceToEdit.id, payload);
            } else {
                await SERVICE_SERVICE.create(payload);
            }

            onSuccess();
            onClose();
        } catch (error) {
            console.error("Failed to save service", error);
            alert("Erro ao salvar serviço.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <Card className="w-full max-w-md bg-surface border-border">
                <CardHeader>
                    <CardTitle>{serviceToEdit ? "Editar Serviço" : "Novo Serviço"}</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-300">Nome do Serviço</label>
                            <Input
                                required
                                value={name}
                                onChange={e => setName(e.target.value)}
                                placeholder="Ex: Troca de Óleo"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-muted">Valor (R$)</label>
                                <CurrencyInput
                                    value={basePrice}
                                    onChange={setBasePrice}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-muted">Tempo Est. (min)</label>
                                <Input
                                    type="number"
                                    value={estimatedTime}
                                    onChange={e => setEstimatedTime(e.target.value)}
                                    placeholder="30"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-4">
                            <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>
                                Cancelar
                            </Button>
                            <Button type="submit" isLoading={loading}>
                                Salvar
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}

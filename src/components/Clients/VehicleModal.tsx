import { useState, useEffect } from "react";
import { Button } from "../ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/Card";
import { Input } from "../ui/Input";
import { VEHICLE_SERVICE } from "../../services/api";
import { useEscapeKey } from "../../hooks/useEscapeKey";

interface VehicleModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    clientId: number | null;
}

export function VehicleModal({ isOpen, onClose, onSuccess, clientId }: VehicleModalProps) {
    useEscapeKey(onClose, isOpen);
    const [loading, setLoading] = useState(false);

    // Form State
    const [brand, setBrand] = useState("");
    const [model, setModel] = useState("");
    const [plate, setPlate] = useState("");
    const [year, setYear] = useState("");
    const [modelYear, setModelYear] = useState("");
    const [color, setColor] = useState("");
    const [km, setKm] = useState("");

    // Reset form when opening
    useEffect(() => {
        if (isOpen) {
            setBrand("");
            setModel("");
            setPlate("");
            setYear("");
            setModelYear("");
            setColor("");
            setKm("");
        }
    }, [isOpen]);

    if (!isOpen || !clientId) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await VEHICLE_SERVICE.create({
                clientId,
                brand,
                model,
                plate,
                year: year ? parseInt(year) : null,
                modelYear: modelYear ? parseInt(modelYear) : null,
                color,
                currentKm: km ? parseInt(km) : null
            });
            onSuccess();
            onClose();
        } catch (error) {
            console.error("Failed to create vehicle", error);
            alert("Erro ao cadastrar veículo.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <Card className="w-full max-w-lg bg-surface border-border">
                <CardHeader>
                    <CardTitle>Novo Veículo</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-muted">Marca</label>
                                <Input
                                    required
                                    value={brand}
                                    onChange={e => setBrand(e.target.value)}
                                    placeholder="Ex: Honda"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-muted">Modelo</label>
                                <Input
                                    required
                                    value={model}
                                    onChange={e => setModel(e.target.value)}
                                    placeholder="Ex: CG 160"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            <div className="col-span-1">
                                <label className="block text-sm font-medium text-muted">Placa</label>
                                <Input
                                    value={plate}
                                    onChange={e => setPlate(e.target.value)}
                                    placeholder="ABC-1234"
                                />
                            </div>
                            <div className="col-span-1">
                                <label className="block text-sm font-medium text-muted">Ano Fab.</label>
                                <Input
                                    type="number"
                                    value={year}
                                    onChange={e => setYear(e.target.value)}
                                    placeholder="2023"
                                />
                            </div>
                            <div className="col-span-1">
                                <label className="block text-sm font-medium text-muted">Ano Mod.</label>
                                <Input
                                    type="number"
                                    value={modelYear}
                                    onChange={e => setModelYear(e.target.value)}
                                    placeholder="2024"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-muted">Cor</label>
                                <Input
                                    value={color}
                                    onChange={e => setColor(e.target.value)}
                                    placeholder="Vermelha"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-muted">KM Atual</label>
                                <Input
                                    type="number"
                                    value={km}
                                    onChange={e => setKm(e.target.value)}
                                    placeholder="0"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-4">
                            <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>
                                Cancelar
                            </Button>
                            <Button type="submit" isLoading={loading}>
                                Cadastrar Veículo
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}

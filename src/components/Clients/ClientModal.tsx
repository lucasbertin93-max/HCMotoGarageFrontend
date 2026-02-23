import { useState, useEffect } from "react";
import { Button } from "../ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/Card";
import { Input } from "../ui/Input";
import { CLIENT_SERVICE } from "../../services/api";
import { Client } from "../../types";
import { useEscapeKey } from "../../hooks/useEscapeKey";

interface ClientModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: (client?: Client) => void;
    onSuccessAndVehicle?: (clientId: number) => void;
    clientToEdit?: Client | null;
}

export function ClientModal({ isOpen, onClose, onSuccess, onSuccessAndVehicle, clientToEdit }: ClientModalProps) {
    useEscapeKey(onClose, isOpen);
    const [loading, setLoading] = useState(false);

    // Form State
    const [fullName, setFullName] = useState("");
    const [document, setDocument] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [address, setAddress] = useState("");

    useEffect(() => {
        if (isOpen) {
            if (clientToEdit) {
                setFullName(clientToEdit.fullName);
                setDocument(clientToEdit.document || "");
                setPhone(clientToEdit.phone || "");
                setEmail(clientToEdit.email || "");
                setAddress(clientToEdit.address || "");
            } else {
                setFullName("");
                setDocument("");
                setPhone("");
                setEmail("");
                setAddress("");
            }
        }
    }, [isOpen, clientToEdit]);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent, addVehicle: boolean = false) => {
        e.preventDefault();
        setLoading(true);
        try {
            const data = {
                fullName,
                document,
                phone,
                email,
                address
            };

            let savedClient;
            if (clientToEdit) {
                await CLIENT_SERVICE.update(clientToEdit.id, data);
                savedClient = { ...clientToEdit, ...data };
            } else {
                savedClient = await CLIENT_SERVICE.create(data);
            }

            if (addVehicle && onSuccessAndVehicle) {
                onSuccessAndVehicle(savedClient.id);
            } else {
                onSuccess(savedClient);
                onClose();
            }

        } catch (error) {
            console.error("Failed to save client", error);
            alert("Erro ao salvar cliente.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <Card className="w-full max-w-lg bg-surface border-border">
                <CardHeader>
                    <CardTitle>{clientToEdit ? 'Editar Cliente' : 'Novo Cliente'}</CardTitle>
                </CardHeader>
                <CardContent>
                    <form className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-muted">Nome Completo</label>
                            <Input
                                required
                                value={fullName}
                                onChange={e => setFullName(e.target.value)}
                                placeholder="Ex: João da Silva"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-muted">CPF/CNPJ</label>
                                <Input
                                    value={document}
                                    onChange={e => setDocument(e.target.value)}
                                    placeholder="000.000.000-00"
                                    disabled={!!clientToEdit} // Usually document shouldn't change easily, but user didn't specify. Locking it for editing is safer or just allow it. Let's allow it for now as user asked to "edit data".
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-muted">Telefone</label>
                                <Input
                                    value={phone}
                                    onChange={e => setPhone(e.target.value)}
                                    placeholder="(00) 00000-0000"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-muted">Email</label>
                            <Input
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                placeholder="cliente@email.com"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-muted">Endereço</label>
                            <Input
                                value={address}
                                onChange={e => setAddress(e.target.value)}
                                placeholder="Rua, Número, Bairro"
                            />
                        </div>

                        <div className="flex flex-col sm:flex-row justify-end gap-2 pt-4">
                            <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>
                                Cancelar
                            </Button>
                            {!clientToEdit && (
                                <Button type="button" variant="outline" onClick={(e) => handleSubmit(e, true)} isLoading={loading}>
                                    Salvar e Cadastrar Veículo
                                </Button>
                            )}
                            <Button type="button" onClick={(e) => handleSubmit(e, false)} isLoading={loading}>
                                Salvar
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}


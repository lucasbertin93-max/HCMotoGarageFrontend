import { useEffect, useState } from "react";
import { Button } from "../ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/Card";
import { Input } from "../ui/Input";

interface PasswordConfirmModalProps {
    isOpen: boolean;
    action: 'finish' | 'reopen' | null;
    onConfirm: (password: string, paymentMethod?: string) => Promise<void>;
    onCancel: () => void;
}

export function PasswordConfirmModal({ isOpen, action, onConfirm, onCancel }: PasswordConfirmModalProps) {
    const [password, setPassword] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // Reset fields when modal opens
    useEffect(() => {
        if (isOpen) {
            setPassword("");
            setPaymentMethod("");
            setSubmitting(false);
        }
    }, [isOpen]);

    const handleSubmit = async () => {
        if (!password) return;
        if (action === 'finish' && !paymentMethod) {
            alert("Selecione a forma de pagamento.");
            return;
        }
        setSubmitting(true);
        try {
            await onConfirm(password, paymentMethod || undefined);
        } catch (error: any) {
            alert(error.response?.data?.message || "Erro ao processar ação.");
        } finally {
            setSubmitting(false);
        }
    };

    if (!isOpen || !action) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <Card className="w-full max-w-sm bg-surface border-border">
                <CardHeader>
                    <CardTitle>{action === 'finish' ? 'Fechar O.S.' : 'Reabrir O.S.'}</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <p className="text-sm text-muted-foreground">
                            {action === 'finish'
                                ? 'Selecione a forma de pagamento e digite a senha para fechar esta O.S.'
                                : 'Digite a senha de administrador para reabrir esta Ordem de Serviço.'}
                        </p>
                        {action === 'finish' && (
                            <div>
                                <label className="block text-sm font-medium text-muted mb-1">Forma de Pagamento</label>
                                <select
                                    value={paymentMethod}
                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                    className="w-full h-10 px-3 py-2 rounded-md border border-input bg-background text-text text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                >
                                    <option value="">Selecione...</option>
                                    <option value="cash">Dinheiro</option>
                                    <option value="pix">PIX</option>
                                    <option value="credit_card">Cartão de Crédito</option>
                                    <option value="debit_card">Cartão de Débito</option>
                                    <option value="boleto">Boleto</option>
                                </select>
                            </div>
                        )}
                        <Input
                            type="password"
                            placeholder="Senha"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                            autoFocus={action !== 'finish'}
                        />
                        <div className="flex justify-end gap-2">
                            <Button variant="ghost" onClick={onCancel}>Cancelar</Button>
                            <Button onClick={handleSubmit} disabled={submitting}>
                                {submitting ? 'Processando...' : 'Confirmar'}
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

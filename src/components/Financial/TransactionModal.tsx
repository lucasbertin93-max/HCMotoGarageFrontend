import { useState, useEffect } from "react";
import { Button } from "../ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/Card";
import { Input } from "../ui/Input";
import { CurrencyInput } from "../ui/CurrencyInput";
import { Select } from "../ui/Select";
import { FINANCIAL_SERVICE } from "../../services/api";
import { useEscapeKey } from "../../hooks/useEscapeKey";

interface TransactionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

const INCOME_CATEGORIES = [
    { value: "standalone_sale", label: "Venda Avulsa" },
    { value: "other_income", label: "Outras Receitas" },
];

const EXPENSE_CATEGORIES = [
    { value: "rent", label: "Aluguel" },
    { value: "utilities", label: "Energia/Água" },
    { value: "suppliers", label: "Fornecedores" },
    { value: "salaries", label: "Salários" },
    { value: "taxes", label: "Impostos" },
    { value: "other_expense", label: "Outras Despesas" },
];

const PAYMENT_METHODS = [
    { value: "cash", label: "Dinheiro" },
    { value: "pix", label: "PIX" },
    { value: "credit_card", label: "Cartão de Crédito" },
    { value: "debit_card", label: "Cartão de Débito" },
    { value: "boleto", label: "Boleto" },
];

export function TransactionModal({ isOpen, onClose, onSuccess }: TransactionModalProps) {
    useEscapeKey(onClose, isOpen);

    const [type, setType] = useState("income");
    const [category, setCategory] = useState("");
    const [description, setDescription] = useState("");
    const [amount, setAmount] = useState(0);
    const [paymentMethod, setPaymentMethod] = useState("");
    const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
    const [submitting, setSubmitting] = useState(false);



    const categories = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    const isFormValid = !!category && !!description.trim() && amount > 0;

    const resetForm = () => {
        setType("income");
        setCategory("");
        setDescription("");
        setAmount(0);
        setPaymentMethod("");
        setDate(new Date().toISOString().split("T")[0]);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!category || !description || !amount) return;

        setSubmitting(true);
        try {
            await FINANCIAL_SERVICE.create({
                type,
                category,
                description,
                amount: amount,
                paymentMethod: paymentMethod || null,
                date: new Date(date + "T12:00:00").toISOString(),
            });
            resetForm();
            onSuccess();
        } catch (error) {
            console.error("Failed to create transaction", error);
            alert("Erro ao criar lançamento.");
        } finally {
            setSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <Card className="w-full max-w-lg bg-surface border-border">
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-text">Novo Lançamento</CardTitle>
                    <button onClick={onClose} className="text-muted hover:text-text">✕</button>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Type Toggle */}
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => { setType("income"); setCategory(""); }}
                                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${type === "income"
                                    ? "bg-green-600 text-white"
                                    : "bg-background border border-border text-muted hover:text-text"
                                    }`}
                            >
                                ↑ Entrada
                            </button>
                            <button
                                type="button"
                                onClick={() => { setType("expense"); setCategory(""); }}
                                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${type === "expense"
                                    ? "bg-red-600 text-white"
                                    : "bg-background border border-border text-muted hover:text-text"
                                    }`}
                            >
                                ↓ Saída
                            </button>
                        </div>

                        {/* Category */}
                        <div>
                            <label className="block text-sm font-medium text-muted mb-1">Categoria</label>
                            <Select
                                value={category}
                                onChange={e => setCategory(e.target.value)}
                                className="w-full bg-background border-input text-text"
                            >
                                <option value="">Selecione...</option>
                                {categories.map(c => (
                                    <option key={c.value} value={c.value}>{c.label}</option>
                                ))}
                            </Select>
                        </div>

                        {/* Description */}
                        <div>
                            <label className="block text-sm font-medium text-muted mb-1">Descrição</label>
                            <Input
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                                placeholder="Ex: Pagamento aluguel fevereiro"
                            />
                        </div>

                        {/* Amount + Date */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-muted mb-1">Valor (R$)</label>
                                <CurrencyInput
                                    value={amount}
                                    onChange={setAmount}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-muted mb-1">Data</label>
                                <Input
                                    type="date"
                                    value={date}
                                    onChange={e => setDate(e.target.value)}
                                />
                            </div>
                        </div>

                        {/* Payment Method */}
                        <div>
                            <label className="block text-sm font-medium text-muted mb-1">Forma de Pagamento</label>
                            <Select
                                value={paymentMethod}
                                onChange={e => setPaymentMethod(e.target.value)}
                                className="w-full bg-background border-input text-text"
                            >
                                <option value="">Não informado</option>
                                {PAYMENT_METHODS.map(p => (
                                    <option key={p.value} value={p.value}>{p.label}</option>
                                ))}
                            </Select>
                        </div>

                        {/* Submit */}
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
                            <Button type="submit" disabled={submitting || !isFormValid}>
                                {submitting ? "Salvando..." : "Salvar Lançamento"}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}

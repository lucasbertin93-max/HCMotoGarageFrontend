import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/Card";
import { Badge } from "../ui/Badge";
import { OS_SERVICE } from "../../services/api";
import { useEscapeKey } from "../../hooks/useEscapeKey";
import { formatCurrency } from "../../utils/format";
import { X, FileText, ArrowUpCircle, ArrowDownCircle, CreditCard, Calendar, Tag, Hash, Package, Wrench, User, Car } from "lucide-react";

interface Transaction {
    id: number;
    type: string;
    category: string;
    description: string;
    amount: number;
    paymentMethod?: string;
    referenceId?: number;
    referenceType?: string;
    date: string;
    createdAt: string;
}

interface TransactionDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    transaction: Transaction | null;
}

const CATEGORY_LABELS: Record<string, string> = {
    service_order: "Ordem de Serviço",
    standalone_sale: "Venda Avulsa",
    other_income: "Outras Receitas",
    rent: "Aluguel",
    utilities: "Energia/Água",
    suppliers: "Fornecedores",
    salaries: "Salários",
    taxes: "Impostos",
    other_expense: "Outras Despesas",
};

const PAYMENT_LABELS: Record<string, string> = {
    cash: "Dinheiro",
    pix: "PIX",
    credit_card: "Cartão de Crédito",
    debit_card: "Cartão de Débito",
    boleto: "Boleto",
};

const STATUS_LABELS: Record<string, string> = {
    budget: "Orçamento",
    approved: "Aprovada",
    in_progress: "Em Andamento",
    finished: "Finalizada",
    canceled: "Cancelada",
    budget_canceled: "Orçamento Cancelado",
};

export function TransactionDetailModal({ isOpen, onClose, transaction }: TransactionDetailModalProps) {
    useEscapeKey(onClose, isOpen);
    const [osData, setOsData] = useState<any>(null);
    const [loadingOs, setLoadingOs] = useState(false);

    useEffect(() => {
        if (isOpen && transaction?.referenceType === "service_order" && transaction.referenceId) {
            fetchOsData(transaction.referenceId);
        } else {
            setOsData(null);
        }
    }, [isOpen, transaction]);

    const fetchOsData = async (osId: number) => {
        setLoadingOs(true);
        try {
            const data = await OS_SERVICE.getById(osId);
            setOsData(data);
        } catch (error) {
            console.error("Failed to fetch OS data", error);
        } finally {
            setLoadingOs(false);
        }
    };

    if (!isOpen || !transaction) return null;

    const isOS = transaction.referenceType === "service_order";
    const isIncome = transaction.type === "income";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <Card className="w-full max-w-xl bg-surface border-border max-h-[90vh] overflow-y-auto">
                <CardHeader className="flex flex-row items-center justify-between sticky top-0 bg-surface z-10 border-b border-border">
                    <div className="flex items-center gap-3">
                        {isIncome ? (
                            <div className="h-10 w-10 rounded-full bg-green-500/10 flex items-center justify-center">
                                <ArrowUpCircle className="h-5 w-5 text-green-400" />
                            </div>
                        ) : (
                            <div className="h-10 w-10 rounded-full bg-red-500/10 flex items-center justify-center">
                                <ArrowDownCircle className="h-5 w-5 text-red-400" />
                            </div>
                        )}
                        <div>
                            <CardTitle className="text-text text-lg">
                                {isIncome ? "Entrada" : "Saída"} {transaction.id}
                            </CardTitle>
                            <p className="text-sm text-muted">{transaction.description}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-muted hover:text-text transition-colors">
                        <X className="h-5 w-5" />
                    </button>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                    {/* Transaction Info */}
                    <div className="grid grid-cols-2 gap-4">
                        <InfoItem icon={<Tag className="h-4 w-4" />} label="Categoria" value={CATEGORY_LABELS[transaction.category] || transaction.category} />
                        <InfoItem
                            icon={<CreditCard className="h-4 w-4" />}
                            label="Forma de Pagamento"
                            value={transaction.paymentMethod ? PAYMENT_LABELS[transaction.paymentMethod] || transaction.paymentMethod : "Não informado"}
                        />
                        <InfoItem icon={<Calendar className="h-4 w-4" />} label="Data" value={new Date(transaction.date).toLocaleDateString("pt-BR")} />
                        <InfoItem icon={<Hash className="h-4 w-4" />} label="ID da Transação" value={`${transaction.id}`} />
                    </div>

                    {/* Amount */}
                    <div className={`p-4 rounded-lg border ${isIncome ? "border-green-500/30 bg-green-500/5" : "border-red-500/30 bg-red-500/5"}`}>
                        <p className="text-xs text-muted uppercase mb-1">Valor</p>
                        <p className={`text-3xl font-bold ${isIncome ? "text-green-400" : "text-red-400"}`}>
                            {isIncome ? "+" : "-"} {formatCurrency(transaction.amount)}
                        </p>
                    </div>

                    {/* OS Details (if linked to a Service Order) */}
                    {isOS && (
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <FileText className="h-4 w-4 text-primary" />
                                <h3 className="text-sm font-semibold text-text uppercase tracking-wider">Dados da Ordem de Serviço</h3>
                            </div>

                            {loadingOs ? (
                                <p className="text-sm text-muted">Carregando dados da O.S....</p>
                            ) : osData ? (
                                <div className="bg-background rounded-lg border border-border p-4 space-y-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-text font-medium">O.S. {osData.id}</span>
                                        <Badge variant={osData.status === "finished" ? "default" : "outline"}>
                                            {STATUS_LABELS[osData.status] || osData.status}
                                        </Badge>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                        {osData.clientName && (
                                            <div className="flex items-center gap-2 text-muted">
                                                <User className="h-3.5 w-3.5 text-muted-foreground" />
                                                <span>{osData.clientName}</span>
                                            </div>
                                        )}
                                        {osData.vehicleModel && (
                                            <div className="flex items-center gap-2 text-muted">
                                                <Car className="h-3.5 w-3.5 text-muted-foreground" />
                                                <span>{osData.vehicleModel}</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* OS Items */}
                                    {osData.items && osData.items.length > 0 && (
                                        <div className="space-y-2">
                                            <p className="text-xs text-muted uppercase tracking-wider">Itens</p>
                                            <div className="space-y-1.5">
                                                {osData.items.map((item: any) => (
                                                    <div key={item.id} className="flex items-center justify-between text-sm py-1.5 px-2 rounded bg-surface">
                                                        <div className="flex items-center gap-2">
                                                            {item.itemType === "product" ? (
                                                                <Package className="h-3.5 w-3.5 text-blue-400" />
                                                            ) : (
                                                                <Wrench className="h-3.5 w-3.5 text-orange-400" />
                                                            )}
                                                            <span className="text-muted">{item.description}</span>
                                                            <span className="text-muted-foreground">x{item.quantity}</span>
                                                        </div>
                                                        <span className="text-text font-medium">{formatCurrency(item.subtotal)}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* OS Totals */}
                                    <div className="border-t border-border pt-3 space-y-1 text-sm">
                                        <div className="flex justify-between text-muted">
                                            <span>Peças</span>
                                            <span>{formatCurrency(osData.totalProducts || 0)}</span>
                                        </div>
                                        <div className="flex justify-between text-muted">
                                            <span>Serviços</span>
                                            <span>{formatCurrency(osData.totalServices || 0)}</span>
                                        </div>
                                        <div className="flex justify-between text-text font-semibold pt-1">
                                            <span>Total</span>
                                            <span>{formatCurrency(osData.totalAmount || 0)}</span>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-sm text-muted">O.S. não encontrada.</p>
                            )}
                        </div>
                    )}

                    {/* Manual Entry Details (non-OS) */}
                    {!isOS && (
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <FileText className="h-4 w-4 text-primary" />
                                <h3 className="text-sm font-semibold text-text uppercase tracking-wider">Detalhes do Lançamento</h3>
                            </div>
                            <div className="bg-background rounded-lg border border-border p-4 space-y-3 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Descrição</span>
                                    <span className="text-white">{transaction.description}</span>
                                </div>
                                <div className="bg-background rounded-lg border border-border p-4 space-y-3 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-muted">Descrição</span>
                                        <span className="text-text">{transaction.description}</span>
                                    </div>
                                    <span className={isIncome ? "text-green-400" : "text-red-400"}>{isIncome ? "Entrada" : "Saída"}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted">Categoria</span>
                                    <span className="text-text">{CATEGORY_LABELS[transaction.category] || transaction.category}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted">Forma de Pagamento</span>
                                    <span className="text-text">{transaction.paymentMethod ? PAYMENT_LABELS[transaction.paymentMethod] || transaction.paymentMethod : "—"}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted">Data</span>
                                    <span className="text-text">{new Date(transaction.date).toLocaleDateString("pt-BR")}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted">Criado em</span>
                                    <span className="text-text">{new Date(transaction.createdAt).toLocaleString("pt-BR")}</span>
                                </div>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

function InfoItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
    return (
        <div className="flex items-start gap-2">
            <div className="text-muted mt-0.5">{icon}</div>
            <div>
                <p className="text-xs text-muted">{label}</p>
                <p className="text-sm text-text">{value}</p>
            </div>
        </div>
    );
}

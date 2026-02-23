import { useEffect, useState } from "react";
import { Button } from "../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Select } from "../components/ui/Select";
import { FINANCIAL_SERVICE } from "../services/api";
import { Plus, Trash2, TrendingUp, TrendingDown, DollarSign, BarChart3, ArrowUpCircle, ArrowDownCircle } from "lucide-react";
import { TransactionModal } from "../components/Financial/TransactionModal";
import { formatCurrency } from "../utils/format";
import { TransactionDetailModal } from "../components/Financial/TransactionDetailModal";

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

interface Summary {
    totalIncome: number;
    totalExpense: number;
    netProfit: number;
    transactionCount: number;
    averageTicket: number;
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

export function Financial() {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [summary, setSummary] = useState<Summary>({ totalIncome: 0, totalExpense: 0, netProfit: 0, transactionCount: 0, averageTicket: 0 });
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);

    // Filters
    const [typeFilter, setTypeFilter] = useState("all");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [periodFilter, setPeriodFilter] = useState("month");
    const [searchTerm, setSearchTerm] = useState("");

    const getDateRange = () => {
        const now = new Date();
        let startDate: string | undefined;
        let endDate: string | undefined;

        switch (periodFilter) {
            case "today":
                startDate = now.toISOString().split("T")[0];
                endDate = startDate;
                break;
            case "week":
                const weekAgo = new Date(now);
                weekAgo.setDate(weekAgo.getDate() - 7);
                startDate = weekAgo.toISOString().split("T")[0];
                endDate = now.toISOString().split("T")[0];
                break;
            case "month":
                const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
                startDate = monthStart.toISOString().split("T")[0];
                endDate = now.toISOString().split("T")[0];
                break;
            case "all":
                break;
        }
        return { startDate, endDate };
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            const { startDate, endDate } = getDateRange();
            const params: any = {};
            if (typeFilter !== "all") params.type = typeFilter;
            if (categoryFilter !== "all") params.category = categoryFilter;
            if (startDate) params.startDate = startDate;
            if (endDate) params.endDate = endDate;

            const [txns, sum] = await Promise.all([
                FINANCIAL_SERVICE.getAll(params),
                FINANCIAL_SERVICE.getSummary({ startDate, endDate })
            ]);
            setTransactions(txns);
            setSummary(sum);
        } catch (error) {
            console.error("Failed to fetch financial data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [typeFilter, categoryFilter, periodFilter]);

    const handleDelete = async (id: number) => {
        if (!confirm("Excluir este lançamento?")) return;
        try {
            await FINANCIAL_SERVICE.delete(id);
            fetchData();
        } catch (error: any) {
            alert(error.response?.data?.message || "Erro ao excluir.");
        }
    };

    const filteredTransactions = transactions.filter(t =>
        t.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-text">Financeiro</h1>
                    <p className="text-sm text-muted">Controle de receitas e despesas</p>
                </div>
                <Button onClick={() => setShowModal(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Novo Lançamento
                </Button>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="bg-surface border-border">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-muted uppercase tracking-wider">Receitas</p>
                                <p className="text-2xl font-bold text-green-600 dark:text-green-400">{formatCurrency(summary.totalIncome)}</p>
                            </div>
                            <div className="h-12 w-12 rounded-full bg-green-500/10 flex items-center justify-center">
                                <TrendingUp className="h-6 w-6 text-green-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-surface border-border">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-muted uppercase tracking-wider">Despesas</p>
                                <p className="text-2xl font-bold text-red-600 dark:text-red-400">{formatCurrency(summary.totalExpense)}</p>
                            </div>
                            <div className="h-12 w-12 rounded-full bg-red-500/10 flex items-center justify-center">
                                <TrendingDown className="h-6 w-6 text-red-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-surface border-border">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-muted uppercase tracking-wider">Lucro Líquido</p>
                                <p className={`text-2xl font-bold ${summary.netProfit >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>
                                    {formatCurrency(summary.netProfit)}
                                </p>
                            </div>
                            <div className={`h-12 w-12 rounded-full flex items-center justify-center ${summary.netProfit >= 0 ? "bg-emerald-500/10" : "bg-red-500/10"}`}>
                                <DollarSign className={`h-6 w-6 ${summary.netProfit >= 0 ? "text-emerald-400" : "text-red-400"}`} />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-surface border-border">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-muted uppercase tracking-wider">Ticket Médio</p>
                                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{formatCurrency(summary.averageTicket)}</p>
                            </div>
                            <div className="h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center">
                                <BarChart3 className="h-6 w-6 text-blue-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <Card className="bg-surface border-border">
                <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row gap-3">
                        <Select
                            value={periodFilter}
                            onChange={e => setPeriodFilter(e.target.value)}
                            className="w-full sm:w-40 bg-background border-input text-text"
                        >
                            <option value="today">Hoje</option>
                            <option value="week">Última Semana</option>
                            <option value="month">Este Mês</option>
                            <option value="all">Tudo</option>
                        </Select>
                        <Select
                            value={typeFilter}
                            onChange={e => setTypeFilter(e.target.value)}
                            className="w-full sm:w-40 bg-background border-input text-text"
                        >
                            <option value="all">Todos</option>
                            <option value="income">Receitas</option>
                            <option value="expense">Despesas</option>
                        </Select>
                        <Select
                            value={categoryFilter}
                            onChange={e => setCategoryFilter(e.target.value)}
                            className="w-full sm:w-48 bg-background border-input text-text"
                        >
                            <option value="all">Todas Categorias</option>
                            <optgroup label="Receitas">
                                <option value="service_order">Ordem de Serviço</option>
                                <option value="standalone_sale">Venda Avulsa</option>
                                <option value="other_income">Outras Receitas</option>
                            </optgroup>
                            <optgroup label="Despesas">
                                <option value="rent">Aluguel</option>
                                <option value="utilities">Energia/Água</option>
                                <option value="suppliers">Fornecedores</option>
                                <option value="salaries">Salários</option>
                                <option value="taxes">Impostos</option>
                                <option value="other_expense">Outras Despesas</option>
                            </optgroup>
                        </Select>
                        <Input
                            placeholder="Buscar por descrição..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="flex-1"
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Transaction List */}
            <Card className="bg-surface border-border">
                <CardHeader>
                    <CardTitle className="text-text">
                        Lançamentos ({filteredTransactions.length})
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    {loading ? (
                        <div className="text-center py-12 text-gray-400">Carregando...</div>
                    ) : filteredTransactions.length === 0 ? (
                        <div className="text-center py-12 text-gray-400">Nenhum lançamento encontrado.</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-border text-left text-xs uppercase text-muted">
                                        <th className="px-4 py-3">Tipo</th>
                                        <th className="px-4 py-3">Data</th>
                                        <th className="px-4 py-3">Descrição</th>
                                        <th className="px-4 py-3">Categoria</th>
                                        <th className="px-4 py-3">Pagamento</th>
                                        <th className="px-4 py-3 text-right">Valor</th>
                                        <th className="px-4 py-3 text-center">Ações</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredTransactions.map(t => (
                                        <tr key={t.id} onClick={() => setSelectedTransaction(t)} className="border-b border-border/50 hover:bg-row-hover transition-colors cursor-pointer">
                                            <td className="px-4 py-3">
                                                {t.type === "income" ? (
                                                    <span className="inline-flex items-center gap-1 text-green-600 dark:text-green-400 text-xs font-medium">
                                                        <ArrowUpCircle className="h-4 w-4" /> Entrada
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 text-xs font-medium">
                                                        <ArrowDownCircle className="h-4 w-4" /> Saída
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-muted">
                                                {new Date(t.date).toLocaleDateString("pt-BR")}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-text">
                                                {t.description}
                                                {t.referenceType === "service_order" && (
                                                    <span className="ml-2 text-xs text-primary bg-primary/10 px-1.5 py-0.5 rounded">Auto</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-muted">
                                                {CATEGORY_LABELS[t.category] || t.category}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-muted">
                                                {t.paymentMethod ? PAYMENT_LABELS[t.paymentMethod] || t.paymentMethod : "—"}
                                            </td>
                                            <td className={`px-4 py-3 text-sm font-semibold text-right ${t.type === "income" ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
                                                {t.type === "income" ? "+" : "-"} {formatCurrency(t.amount)}
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                {t.referenceType !== "service_order" && (
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); handleDelete(t.id); }}
                                                        className="text-gray-500 hover:text-red-400 transition-colors"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Modal */}
            <TransactionModal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                onSuccess={() => {
                    setShowModal(false);
                    fetchData();
                }}
            />

            {/* Detail Modal */}
            <TransactionDetailModal
                isOpen={!!selectedTransaction}
                onClose={() => setSelectedTransaction(null)}
                transaction={selectedTransaction}
            />
        </div>
    );
}

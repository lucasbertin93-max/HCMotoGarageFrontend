import { useEffect, useState } from "react";
import { Button } from "../ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/Card";
import { OS_SERVICE } from "../../services/api"; // Assuming we can get consumption from OS history
import { Product } from "../../types";
import { X, Printer, AlertTriangle, TrendingDown } from "lucide-react";
import { useEscapeKey } from "../../hooks/useEscapeKey";

interface LowStockReportModalProps {
    isOpen: boolean;
    onClose: () => void;
    products: Product[]; // Pass all products to filter inside, or just low stock ones
}

interface ProductPrediction extends Product {
    consumption60Days: number;
    dailyConsumption: number;
    daysLeft: number;
}

export function LowStockReportModal({ isOpen, onClose, products }: LowStockReportModalProps) {
    useEscapeKey(onClose, isOpen);
    const [reportData, setReportData] = useState<ProductPrediction[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            generateReport();
        }
    }, [isOpen, products]);

    const generateReport = async () => {
        setLoading(true);
        try {
            // 1. Identify Low Stock Products
            const lowStockProducts = products.filter(p => p.quantityAvailable <= p.minStockLevel);

            // 2. Fetch History (Service Orders) to calculate consumption
            // Ideally backend should do this, but we'll simulate frontend aggregation
            const allOrders = await OS_SERVICE.getAll('finished');

            // Filter last 60 days
            const sixtyDaysAgo = new Date();
            sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

            const recentOrders = allOrders.filter(o =>
                o.finishedAt && new Date(o.finishedAt) >= sixtyDaysAgo
            );

            // 3. Calculate Consumption per Product
            const consumptionMap = new Map<number, number>(); // ProductID -> Qty Used

            recentOrders.forEach(order => {
                order.items.forEach(item => {
                    if (item.itemType === 'product') {
                        const current = consumptionMap.get(item.itemId) || 0;
                        consumptionMap.set(item.itemId, current + item.quantity);
                    }
                });
            });

            // 4. Combine Data
            const predictions: ProductPrediction[] = lowStockProducts.map(p => {
                const consumption60Days = consumptionMap.get(p.id) || 0;
                const dailyConsumption = consumption60Days / 60;

                // Avoid division by zero if no consumption (infinite days left effectively, or stagnant stock)
                // If dailyConsumption is 0, daysLeft is "Indefinite" (9999 for sorting?)
                const daysLeft = dailyConsumption > 0
                    ? Math.round(p.quantityAvailable / dailyConsumption)
                    : 999;

                return {
                    ...p,
                    consumption60Days,
                    dailyConsumption,
                    daysLeft
                };
            });

            // Sort by most critical (least days left)
            predictions.sort((a, b) => a.daysLeft - b.daysLeft);

            setReportData(predictions);
        } catch (error) {
            console.error("Failed to generate report", error);
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => {
        // Simple window print. 
        // We can hide other elements with CSS @media print if needed, 
        // or just print this modal content.
        // For better UX, we might popup a new window, but standard print often works if styled right.
        window.print();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 print:p-0 print:bg-white print:items-start">
            <Card className="w-full max-w-5xl bg-surface border-border max-h-[90vh] flex flex-col print:w-full print:max-w-none print:h-full print:max-h-none print:border-none print:shadow-none">
                <CardHeader className="flex flex-row items-center justify-between border-b border-border py-4 print:py-2">
                    <div className="flex flex-col">
                        <CardTitle className="text-xl flex items-center gap-2 text-text print:text-black">
                            <AlertTriangle className="h-5 w-5 text-yellow-500 print:text-black" />
                            Relatório de Reposição de Estoque
                        </CardTitle>
                        <p className="text-sm text-muted print:text-gray-600">
                            Itens com estoque abaixo do mínimo e previsão de término baseada nos últimos 60 dias.
                        </p>
                    </div>
                    <div className="flex items-center gap-2 print:hidden">
                        <Button variant="outline" onClick={handlePrint}>
                            <Printer className="h-4 w-4 mr-2" />
                            Imprimir PDF
                        </Button>
                        <Button variant="ghost" size="icon" onClick={onClose}>
                            <X className="h-5 w-5" />
                        </Button>
                    </div>
                </CardHeader>

                <CardContent className="flex-1 overflow-y-auto p-0 print:overflow-visible">
                    <div className="p-6 print:p-0">
                        {loading ? (
                            <div className="text-center py-10 text-muted-foreground">Calculando previsões...</div>
                        ) : reportData.length === 0 ? (
                            <div className="text-center py-10 text-muted-foreground">Nenhum item com estoque baixo encontrado.</div>
                        ) : (
                            <table className="w-full text-sm text-left">
                                <thead className="bg-bg-muted text-muted font-medium border-b border-border print:bg-gray-100 print:text-black">
                                    <tr>
                                        <th className="px-4 py-3">ID</th>
                                        <th className="px-4 py-3">Produto</th>
                                        <th className="px-4 py-3">Marca</th>
                                        <th className="px-4 py-3 text-center">Mínimo</th>
                                        <th className="px-4 py-3 text-center">Atual</th>
                                        <th className="px-4 py-3 text-center">Consumo (60d)</th>
                                        <th className="px-4 py-3 text-center">Média Diária</th>
                                        <th className="px-4 py-3 text-center font-bold text-text print:text-black">Previsão (Dias)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border print:divide-gray-200">
                                    {reportData.map(item => (
                                        <tr key={item.id} className="hover:bg-row-hover transition-colors border-b border-border/50 print:border-gray-200">
                                            <td className="px-4 py-3 font-mono text-muted print:text-black">{item.id}</td>
                                            <td className="px-4 py-3 font-medium text-text print:text-black">{item.name}</td>
                                            <td className="px-4 py-3 text-muted print:text-black">{item.brand || "-"}</td>
                                            <td className="px-4 py-3 text-center text-muted print:text-black">{item.minStockLevel}</td>
                                            <td className="px-4 py-3 text-center font-bold text-red-500 print:text-red-600">{item.quantityAvailable}</td>
                                            <td className="px-4 py-3 text-center text-muted print:text-black">{item.consumption60Days}</td>
                                            <td className="px-4 py-3 text-center text-muted print:text-black">{item.dailyConsumption.toFixed(2)}</td>
                                            <td className="px-4 py-3 text-center">
                                                <div className={`flex items-center justify-center gap-1 font-bold ${item.daysLeft <= 7 ? 'text-red-500 print:text-red-600' :
                                                    item.daysLeft <= 15 ? 'text-yellow-500 print:text-yellow-600' :
                                                        'text-green-500 print:text-green-600'
                                                    }`}>
                                                    {item.daysLeft === 999 ? "Estagnado" : `${item.daysLeft} dias`}
                                                    {item.daysLeft <= 7 && item.daysLeft !== 999 && <TrendingDown className="h-3 w-3" />}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                        <div className="mt-8 text-xs text-muted print:block hidden text-center border-t border-gray-200 pt-4">
                            Relatório gerado em {new Date().toLocaleString('pt-BR')} via HC MotoGarage System
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Print Styles */}
            <style>{`
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    .fixed.inset-0.z-50, .fixed.inset-0.z-50 * {
                        visibility: visible;
                    }
                    .fixed.inset-0.z-50 {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                        height: 100%;
                        background: white;
                        color: black;
                    }
                    /* Hide scrollbars, buttons, etc */
                    button {
                        display: none !important;
                    }
                }
            `}</style>
        </div>
    );
}

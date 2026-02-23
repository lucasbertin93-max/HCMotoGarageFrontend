import { Moon, Sun } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";

export function Settings() {
    const { theme, toggleTheme } = useTheme();

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-text">Configurações</h1>

            <Card className="bg-surface border-border">
                <CardHeader>
                    <CardTitle className="text-xl text-text">Aparência</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <h3 className="font-medium text-text">Tema do Sistema</h3>
                            <p className="text-sm text-muted">
                                Alterne entre os modos claro e escuro para melhor visualização.
                            </p>
                        </div>
                        <button
                            onClick={toggleTheme}
                            className={`
                                relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2
                                ${theme === 'dark' ? 'bg-primary' : 'bg-gray-300'}
                            `}
                        >
                            <span
                                className={`
                                    inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-200 ease-in-out flex items-center justify-center shadow-sm
                                    ${theme === 'dark' ? 'translate-x-6' : 'translate-x-1'}
                                `}
                            >
                                {theme === 'dark' ? (
                                    <Moon className="h-3 w-3 text-primary" />
                                ) : (
                                    <Sun className="h-3 w-3 text-yellow-500" />
                                )}
                            </span>
                        </button>
                    </div>
                </CardContent>
            </Card>

            <Card className="bg-surface border-border opacity-50">
                <CardHeader>
                    <CardTitle className="text-xl text-text">Minha Oficina</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted">Configurações da empresa (Em breve)</p>
                </CardContent>
            </Card>
        </div>
    );
}

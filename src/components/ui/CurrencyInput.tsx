import { useState, useEffect } from "react";
import { Input } from "./Input";

interface CurrencyInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
    value: number | string;
    onChange: (value: number) => void;
}

export function CurrencyInput({ value, onChange, className, ...props }: CurrencyInputProps) {
    const [displayValue, setDisplayValue] = useState("");

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL",
        }).format(val);
    };

    useEffect(() => {
        if (value === "" || value === undefined || value === null) {
            setDisplayValue("");
        } else {
            const num = typeof value === 'string' ? parseFloat(value) : value;
            if (!isNaN(num)) {
                setDisplayValue(formatCurrency(num));
            }
        }
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let inputValue = e.target.value;

        // Remove non-digits
        const digits = inputValue.replace(/\D/g, "");

        if (!digits) {
            onChange(0);
            return;
        }

        // Convert to number (divide by 100 for cents)
        const realValue = parseFloat(digits) / 100;

        onChange(realValue);
    };

    return (
        <Input
            {...props}
            type="text"
            inputMode="numeric"
            value={displayValue}
            onChange={handleChange}
            placeholder="R$ 0,00"
            className={className}
        />
    );
}

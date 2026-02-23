// Status Constants
export type OSStatus = 'budget' | 'approved' | 'in_progress' | 'finished' | 'canceled' | 'budget_canceled';

export interface ServiceOrderItem {
    id: number;
    itemType: 'product' | 'service';
    itemId: number;
    description: string;
    unitPrice: number;
    quantity: number;
    subtotal: number;
}

export interface ServiceOrder {
    id: number;
    clientId: number | null;
    clientName?: string;
    vehicleId: number | null;
    vehicleModel?: string;
    status: OSStatus;
    openedAt: string; // ISO Date
    finishedAt?: string;
    totalProducts: number;
    totalServices: number;
    discount: number;
    totalAmount: number;
    observations?: string;
    technicalReport?: string;
    items: ServiceOrderItem[];
}

export interface Client {
    id: number;
    fullName: string;
    document?: string;
    phone?: string;
    email?: string;
    address?: string;
}

export interface Vehicle {
    id: number;
    clientId: number;
    brand: string;
    model: string;
    plate?: string;
    year?: number;
    modelYear?: number;
    color?: string;
}

export interface Product {
    id: number;
    name: string;
    barcode?: string;
    brand?: string;
    application?: string;
    reference?: string;
    sellPrice: number;
    costPrice?: number;
    minStockLevel: number;
    quantityOnHand: number;
    quantityAvailable: number;
    quantityReserved: number;
    targetStockDays: number;
}

export interface Service {
    id: number;
    name: string;
    code?: string;
    basePrice: number;
    estimatedTimeMinutes?: number;
    active: boolean;
}

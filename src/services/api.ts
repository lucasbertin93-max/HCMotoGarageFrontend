import axios from 'axios';
import { ServiceOrder } from '../types';

// Toggle this to false when Backend is ready
const USE_MOCK = false;

const api = axios.create({
    baseURL: 'http://localhost:5077/api', // Backend URL
    headers: {
        'Content-Type': 'application/json',
    },
});

// Mock Data
const MOCK_ORDERS: ServiceOrder[] = [
    {
        id: 1,
        clientId: 1,
        clientName: "João Silva",
        vehicleId: 101,
        vehicleModel: "Honda CG 160 Titan",
        status: 'budget',
        openedAt: new Date().toISOString(),
        totalProducts: 150.00,
        totalServices: 80.00,
        discount: 0,
        totalAmount: 230.00,
        items: [],
        observations: "Barulho no motor"
    },
    {
        id: 2,
        clientId: 2,
        clientName: "Maria Oliveira",
        vehicleId: 102,
        vehicleModel: "Yamaha NMax 160",
        status: 'in_progress',
        openedAt: new Date(Date.now() - 86400000).toISOString(), // Yesterday
        totalProducts: 45.00,
        totalServices: 120.00,
        discount: 10.00,
        totalAmount: 155.00,
        items: [],
        observations: "Troca de óleo e revisão"
    },
    {
        id: 3,
        clientId: 3,
        clientName: "Pedro Santos",
        vehicleId: 103,
        vehicleModel: "Honda Biz 125",
        status: 'finished',
        openedAt: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
        finishedAt: new Date().toISOString(),
        totalProducts: 0,
        totalServices: 50.00,
        discount: 0,
        totalAmount: 50.00,
        items: [],
        observations: "Ajuste de corrente"
    }
];

export const OS_SERVICE = {
    getAll: async (status?: string): Promise<ServiceOrder[]> => {
        if (USE_MOCK) {
            // Simulate delay
            await new Promise(resolve => setTimeout(resolve, 500));
            if (status) return MOCK_ORDERS.filter(o => o.status === status);
            return MOCK_ORDERS;
        }
        const response = await api.get('/serviceorders', { params: { status } });
        return response.data;
    },

    getById: async (id: number): Promise<ServiceOrder | null> => {
        if (USE_MOCK) {
            await new Promise(resolve => setTimeout(resolve, 500));
            const order = MOCK_ORDERS.find(o => o.id === id);
            return order || null;
        }
        const response = await api.get(`/serviceorders/${id}`);
        return response.data;
    },

    create: async (data: { clientId?: number | null, vehicleId?: number | null, observations?: string }) => {
        if (USE_MOCK) {
            await new Promise(resolve => setTimeout(resolve, 800));
            const newOrder: ServiceOrder = {
                id: Math.floor(Math.random() * 1000),
                clientId: data.clientId ?? null,
                vehicleId: data.vehicleId ?? null,
                clientName: data.clientId ? "Cliente Mock" : undefined,
                vehicleModel: data.vehicleId ? "Veículo Mock" : undefined,
                status: 'budget',
                openedAt: new Date().toISOString(),
                totalProducts: 0,
                totalServices: 0,
                discount: 0,
                totalAmount: 0,
                items: []
            };
            MOCK_ORDERS.push(newOrder); // In-memory Update only
            return newOrder;
        }
        const response = await api.post('/serviceorders', data);
        return response.data;
    },

    updateStatus: async (id: number, status: string) => {
        const response = await api.put(`/serviceorders/${id}/status`, { status });
        return response.data;
    },

    updateDetails: async (id: number, data: { vehicleId?: number, clientId?: number, observations?: string, technicalReport?: string }) => {
        const response = await api.put(`/serviceorders/${id}/details`, data);
        return response.data;
    },

    addItem: async (id: number, item: any) => {
        const response = await api.post(`/serviceorders/${id}/items`, item);
        return response.data;
    },

    removeItem: async (id: number, itemId: number) => {
        const response = await api.delete(`/serviceorders/${id}/items/${itemId}`);
        return response.data;
    },

    finish: async (id: number, password: string, paymentMethod?: string) => {
        const response = await api.post(`/serviceorders/${id}/finish`, { password, paymentMethod });
        return response.data;
    },

    reopen: async (id: number, password: string) => {
        const response = await api.post(`/serviceorders/${id}/reopen`, { password });
        return response.data;
    }
};

// Mock Products
const MOCK_PRODUCTS: any[] = [
    { id: 1, name: "Óleo 10W30 Mobil", sellPrice: 45.00, costPrice: 22.00, minStockLevel: 10, quantityAvailable: 15, quantityReserved: 2, quantityOnHand: 17, barcode: "789123456", targetStockDays: 30 },
    { id: 2, name: "Pneu Traseiro CG 160", sellPrice: 280.00, costPrice: 150.00, minStockLevel: 4, quantityAvailable: 2, quantityReserved: 0, quantityOnHand: 2, barcode: "789987654", targetStockDays: 45 },
    { id: 3, name: "Kit Transmissão Vaz", sellPrice: 120.00, costPrice: 60.00, minStockLevel: 5, quantityAvailable: 8, quantityReserved: 1, quantityOnHand: 9, barcode: "789456123", targetStockDays: 30 }
];

export const PRODUCT_SERVICE = {
    getAll: async (): Promise<any[]> => {
        if (USE_MOCK) {
            await new Promise(resolve => setTimeout(resolve, 500));
            return MOCK_PRODUCTS;
        }
        const response = await api.get('/products');
        return response.data;
    },

    create: async (data: any) => {
        if (USE_MOCK) {
            await new Promise(resolve => setTimeout(resolve, 600));
            const newProduct = { ...data, id: Date.now(), quantityAvailable: data.quantityOnHand, quantityReserved: 0 };
            MOCK_PRODUCTS.push(newProduct);
            return newProduct;
        }
        const response = await api.post('/products', data);
        return response.data;
    },

    update: async (id: number, data: any) => {
        const response = await api.put(`/products/${id}`, data);
        return response.data;
    },

    delete: async (id: number) => {
        const response = await api.delete(`/products/${id}`);
        return response.data;
    }
};

export const DASHBOARD_SERVICE = {
    getMetrics: async () => {
        if (USE_MOCK) {
            await new Promise(resolve => setTimeout(resolve, 800));
            return {
                totalRevenue: 15231.89,
                revenueGrowth: 20.1,
                activeOrders: 12,
                pendingApproval: 4,
                lowStockCount: 3,
                completedServices: 48,
                completedGrowth: 12,
                revenueChartData: [
                    { name: 'Jan', value: 8500 },
                    { name: 'Fev', value: 9200 },
                    { name: 'Mar', value: 11000 },
                    { name: 'Abr', value: 10500 },
                    { name: 'Mai', value: 13800 },
                    { name: 'Jun', value: 15231 },
                ],
                osStatusData: [
                    { name: 'Em Andamento', value: 8, color: '#eab308' }, // yellow-500
                    { name: 'Finalizadas', value: 45, color: '#22c55e' }, // green-500
                    { name: 'Canceladas', value: 2, color: '#ef4444' }, // red-500
                    { name: 'Orçamento', value: 5, color: '#3b82f6' }, // blue-500
                ]
            };
        }
        const response = await api.get('/dashboard/metrics'); // Hypothetical endpoint
        return response.data;
    }
};

export const CLIENT_SERVICE = {
    getAll: async () => {
        const response = await api.get('/clients');
        return response.data;
    },
    getById: async (id: number) => {
        const response = await api.get(`/clients/${id}`);
        return response.data;
    },
    create: async (data: any) => {
        const response = await api.post('/clients', data);
        return response.data;
    },
    update: async (id: number, data: any) => {
        const response = await api.put(`/clients/${id}`, data);
        return response.data;
    },
    delete: async (id: number) => {
        const response = await api.delete(`/clients/${id}`);
        return response.data;
    }
};

export const VEHICLE_SERVICE = {
    getAll: async () => {
        const response = await api.get('/vehicles');
        return response.data;
    },
    getByClientId: async (clientId: number) => {
        const response = await api.get(`/vehicles?clientId=${clientId}`);
        return response.data;
    },
    create: async (data: any) => {
        const response = await api.post('/vehicles', data);
        return response.data;
    },
    update: async (id: number, data: any) => {
        const response = await api.put(`/vehicles/${id}`, data);
        return response.data;
    },
    delete: async (id: number) => {
        const response = await api.delete(`/vehicles/${id}`);
        return response.data;
    }
};

export const SERVICE_SERVICE = {
    getAll: async () => {
        const response = await api.get('/services');
        return response.data;
    },
    create: async (data: any) => {
        const response = await api.post('/services', data);
        return response.data;
    },
    update: async (id: number, data: any) => {
        const response = await api.put(`/services/${id}`, data);
        return response.data;
    },
    delete: async (id: number) => {
        const response = await api.delete(`/services/${id}`);
        return response.data;
    }
};

export const FINANCIAL_SERVICE = {
    getAll: async (params?: { type?: string; category?: string; startDate?: string; endDate?: string }) => {
        const response = await api.get('/financial', { params });
        return response.data;
    },
    getSummary: async (params?: { startDate?: string; endDate?: string }) => {
        const response = await api.get('/financial/summary', { params });
        return response.data;
    },
    create: async (data: any) => {
        const response = await api.post('/financial', data);
        return response.data;
    },
    delete: async (id: number) => {
        const response = await api.delete(`/financial/${id}`);
        return response.data;
    }
};

export default api;

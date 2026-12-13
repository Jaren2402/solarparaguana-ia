import mongoose from 'mongoose';

export const INVENTORY_CATEGORIES = ['panel', 'inverter', 'battery', 'accessory'];
export const WAREHOUSES = ['Coro', 'Punto Fijo'];
const UNITS = ['Wp', 'kVA', 'Ah', 'kWh', 'unit'];
const CURRENCIES = ['USD', 'VES'];

const inventorySchema = new mongoose.Schema(
    {
        sku: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            uppercase: true
        },
        category: {
            type: String,
            enum: INVENTORY_CATEGORIES,
            required: true
        },
        brand: {
            type: String,
            required: true,
            trim: true
        },
        model: {
            type: String,
            required: true,
            trim: true
        },
        capacity: {
            value: {
                type: Number,
                required: true,
                min: 0
            },
            unit: {
                type: String,
                enum: UNITS,
                required: true
            }
        },
        nominalVoltageV: {
            type: Number,
            min: 0,
            default: null
        },
        price: {
            amount: {
                type: Number,
                required: true,
                min: 0
            },
            currency: {
                type: String,
                enum: CURRENCIES,
                default: 'USD'
            }
        },
        stock: {
            warehouse: {
                type: String,
                enum: WAREHOUSES,
                required: true
            },
            available: {
                type: Number,
                required: true,
                min: 0,
                default: 0
            }
        },
        status: {
            type: Boolean,
            default: true
        }
    },
    {
        collection: 'inventory',
        timestamps: true,
        toJSON: { virtuals: true }
    }
);

inventorySchema.virtual('isAvailable').get(function isAvailable() {
    return this.status && this.stock.available > 0;
});

inventorySchema.statics.findAvailable = function findAvailable(filter = {}) {
    const { warehouses = WAREHOUSES, ...rest } = filter;
    const query = {
        ...rest,
        status: true,
        'stock.warehouse': { $in: warehouses },
        'stock.available': { $gt: 0 }
    };
    return this.find(query).lean();
};

inventorySchema.statics.groupByEquipment = function groupByEquipment(items) {
    const groups = new Map();

    items.forEach((item) => {
        const key = [
            item.category,
            item.brand,
            item.model,
            item.capacity?.value,
            item.capacity?.unit
        ].join('|');

        if (!groups.has(key)) {
            groups.set(key, {
                category: item.category,
                brand: item.brand,
                model: item.model,
                capacity: { ...item.capacity },
                nominalVoltageV: item.nominalVoltageV,
                price: { ...item.price },
                skus: new Set(),
                warehouses: new Set(),
                totalStock: 0
            });
        }

        const group = groups.get(key);
        group.totalStock += item.stock.available;
        group.warehouses.add(item.stock.warehouse);
        if (item.sku) group.skus.add(item.sku);
        if (item.price.amount < group.price.amount) {
            group.price = { ...item.price };
        }
    });

    return [...groups.values()]
        .map((group) => ({
            ...group,
            sku: [...group.skus][0] ?? null,
            warehouses: [...group.warehouses]
        }))
        .sort((a, b) => a.price.amount - b.price.amount || a.warehouses[0].localeCompare(b.warehouses[0]));
};

inventorySchema.index({ category: 1, 'stock.warehouse': 1, status: 1 });

const Inventory = mongoose.models.Inventory || mongoose.model('Inventory', inventorySchema);

export default Inventory;

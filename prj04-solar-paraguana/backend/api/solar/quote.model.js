import mongoose from 'mongoose';

const quoteItemSchema = new mongoose.Schema(
    {
        type: { type: String, required: true, trim: true },
        sku: { type: String, default: null, trim: true, uppercase: true },
        brand: { type: String, default: null, trim: true },
        model: { type: String, default: null, trim: true },
        capacity: {
            value: { type: Number, min: 0, default: null },
            unit: { type: String, default: null, trim: true }
        },
        quantity: { type: Number, required: true, min: 1 },
        unitPrice: {
            amount: { type: Number, required: true, min: 0 },
            currency: { type: String, default: 'USD', trim: true }
        },
        subtotal: {
            amount: { type: Number, required: true, min: 0 },
            currency: { type: String, default: 'USD', trim: true }
        },
        warehouses: [{ type: String, trim: true }]
    },
    { _id: false }
);

const quoteSchema = new mongoose.Schema(
    {
        quoteCode: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            uppercase: true
        },
        calculationId: {
            type: String,
            required: true,
            trim: true
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null
        },
        state: {
            type: String,
            enum: ['issued', 'accepted', 'rejected', 'expired'],
            default: 'issued'
        },
        validUntil: {
            type: Date,
            required: true
        },
        warehouses: [{ type: String, trim: true }],
        items: {
            type: [quoteItemSchema],
            default: []
        },
        budget: {
            amount: { type: Number, required: true, min: 0 },
            currency: { type: String, default: 'USD', trim: true }
        },
        quotable: {
            type: Boolean,
            default: true
        },
        observations: [{ type: String, trim: true }],
        status: {
            type: Boolean,
            default: true
        }
    },
    {
        collection: 'quotes',
        timestamps: true
    }
);

quoteSchema.index({ calculationId: 1, createdAt: -1 });

const QuoteProject = mongoose.models.QuoteProject || mongoose.model('QuoteProject', quoteSchema);

export default QuoteProject;

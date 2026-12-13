import mongoose from 'mongoose';

export const USER_ROLES = ['admin', 'tecnico', 'cliente'];

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 120
        },
        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
            unique: true,
            match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email format']
        },
        passwordHash: {
            type: String,
            required: true
        },
        role: {
            type: String,
            enum: USER_ROLES,
            default: 'cliente'
        },
        status: {
            type: Boolean,
            default: true
        }
    },
    {
        collection: 'users',
        timestamps: true
    }
);

userSchema.methods.toSafeJSON = function toSafeJSON() {
    return {
        id: this._id.toString(),
        name: this.name,
        email: this.email,
        role: this.role,
        status: this.status,
        createdAt: this.createdAt,
        updatedAt: this.updatedAt
    };
};

const User = mongoose.models.User || mongoose.model('User', userSchema);

export default User;

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './user.model.js';
import { signToken } from '../../middlewares/auth.js';

function badRequest(res, message, details = []) {
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message, details } });
}

function ensureDb(res) {
    if (mongoose.connection.readyState !== 1) {
        res.status(503).json({ error: { code: 'DB_NOT_CONNECTED', message: 'La base de datos no esta disponible.', suggestion: 'Configure MONGO_URI e intente de nuevo.' } });
        return false;
    }
    return true;
}

export async function register(req, res) {
    try {
        if (!ensureDb(res)) return;
        const { name, email, password, role } = req.body ?? {};
        const details = [];
        if (!name || String(name).trim().length < 2) details.push({ field: 'name', message: 'Nombre requerido (min 2 caracteres).' });
        const emailNorm = String(email || '').trim().toLowerCase();
        if (!emailNorm || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNorm)) details.push({ field: 'email', message: 'Email invalido.' });
        if (!password || String(password).length < 6) details.push({ field: 'password', message: 'Password requerido (min 6 caracteres).' });
        const allowedRoles = ['admin', 'tecnico', 'cliente'];
        const safeRole = role && allowedRoles.includes(role) ? role : 'cliente';
        // No permitir auto-registro admin si ya existe alguno, salvo que no haya usuarios (bootstrap)
        if (details.length) return badRequest(res, 'Datos invalidos para registro.', details);

        const exists = await User.findOne({ email: emailNorm }).lean();
        if (exists) {
            return res.status(409).json({ error: { code: 'EMAIL_IN_USE', message: 'El email ya esta registrado.' } });
        }

        const usersCount = await User.countDocuments();
        let finalRole = safeRole;
        if (safeRole === 'admin' && usersCount > 0) {
            // solo el primer usuario puede ser admin por auto-registro
            finalRole = 'cliente';
        }

        const passwordHash = await bcrypt.hash(String(password), 10);
        const user = await User.create({ name: String(name).trim(), email: emailNorm, passwordHash, role: finalRole, status: true });
        const token = signToken(user);
        return res.status(201).json({ token, user: user.toSafeJSON() });
    } catch (error) {
        if (error?.code === 11000) {
            return res.status(409).json({ error: { code: 'EMAIL_IN_USE', message: 'El email ya esta registrado.' } });
        }
        return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'No se pudo registrar el usuario.' } });
    }
}

export async function login(req, res) {
    try {
        if (!ensureDb(res)) return;
        const { email, password } = req.body ?? {};
        const emailNorm = String(email || '').trim().toLowerCase();
        const pass = String(password || '');
        if (!emailNorm || !pass) {
            return badRequest(res, 'Email y password son requeridos.', [
                ...(!emailNorm ? [{ field: 'email', message: 'Email requerido.' }] : []),
                ...(!pass ? [{ field: 'password', message: 'Password requerido.' }] : [])
            ]);
        }

        const user = await User.findOne({ email: emailNorm });
        if (!user || user.status === false) {
            return res.status(401).json({ error: { code: 'INVALID_CREDENTIALS', message: 'Credenciales invalidas.' } });
        }

        const ok = await bcrypt.compare(pass, user.passwordHash);
        if (!ok) {
            return res.status(401).json({ error: { code: 'INVALID_CREDENTIALS', message: 'Credenciales invalidas.' } });
        }

        const token = signToken(user);
        return res.status(200).json({ token, user: user.toSafeJSON() });
    } catch (_error) {
        return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'No se pudo iniciar sesion.' } });
    }
}

export async function me(req, res) {
    return res.status(200).json({ user: req.user });
}

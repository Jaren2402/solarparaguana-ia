import { randomUUID } from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import Inventory, { WAREHOUSES, INVENTORY_CATEGORIES } from './inventory.model.js';
import QuoteProject from './quote.model.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const CONSTANTES = Object.freeze({
    hsp: 6.0,
    eficienciaGlobal: 0.80,
    factorSeguridadInversor: 1.25,
    panelWp: 550,
    factorArranqueMotor: 3,
    factorPotenciaPorDefecto: 0.90,
    autonomiaDiasPorDefecto: 1,
    voltajeBancoPorDefecto: 48,
    bateriaReferenciaPorDefecto: Object.freeze({ voltajeV: 12, capacidadAh: 200 }),
    dodPorTecnologia: Object.freeze({ LITIO: 0.80, GEL_AGM: 0.50 }),
    umbralConfianzaOCR: 0.85,
    tamanoMaximoImagenBytes: 10 * 1024 * 1024,
    formatosImagen: Object.freeze({
        'image/jpeg': 'jpg',
        'image/png': 'png',
        'image/webp': 'webp'
    })
});

const RANGOS_SOBREESCRITURA = Object.freeze({
    hsp: [3.0, 7.0],
    eficienciaGlobal: [0.60, 0.95],
    factorSeguridadInversor: [1.00, 1.50]
});

const borradoresOCR = new Map();
const calculosGuardados = new Map();

const esNumero = (valor) => typeof valor === 'number' && Number.isFinite(valor);
const esPositivo = (valor) => esNumero(valor) && valor > 0;
const redondear = (valor, decimales = 3) => Number(valor.toFixed(decimales));

function responderError(res, status, code, message, suggestan, details = []) {
    return res.status(status).json({
        error: {
            code,
            message,
            suggestan,
            details,
            traceId: `tr_${randomUUID()}`
        }
    });
}

export class SolarError extends Error {
    constructor(status, code, message, suggestan, details = []) {
        super(message);
        this.name = 'SolarError';
        this.status = status;
        this.code = code;
        this.suggestan = suggestan;
        this.details = details;
    }
}

function responderErrorDesdeExcepcion(res, error) {
    if (error instanceof SolarError) {
        return responderError(res, error.status, error.code, error.message, error.suggestan, error.details);
    }
    return responderError(
        res,
        500,
        'INTERNAL_ERROR',
        'Ocurrio un problema al procesar la solicitud.',
        'Intente de nuevo en unos segundos o contacte al administrador.'
    );
}

function normalizarTexto(texto) {
    return String(texto ?? '').replace(/\s+/g, ' ').trim();
}

function aNumero(valor) {
    const numero = Number(String(valor).replace(',', '.'));
    return Number.isFinite(numero) ? numero : null;
}

function extraerCampos(texto) {
    const patrones = {
        potenciaW: {
            etiquetados: [
                /(?:potencia|watts?|watt)\s*[:=]?\s*(\d{1,5}(?:[.,]\d{1,2})?)\s*w\b/i,
                /\bpotencia\s*[:=]?\s*(\d{1,5}(?:[.,]\d{1,2})?)/i
            ],
            genericos: [/\b(\d{1,5}(?:[.,]\d{1,2})?)\s*w(?:atts?)?\b/i]
        },
        horasDia: {
            etiquetados: [
                /(?:horas?|hrs?|horas\s+de\s+uso|h\/d[i]a)\s*[:=]?\s*(\d{1,2}(?:[.,]\d{1,2})?)/i
            ],
            genericos: [/\b(\d{1,2}(?:[.,]\d{1,2})?)\s*(?:h|hrs?)(?:\/d[i]a)?\b/i]
        },
        voltajeV: {
            etiquetados: [/(?:voltaje|volts?)\s*[:=]?\s*(\d{2,3})\s*v\b/i],
            genericos: [/\b(\d{2,3})\s*v\b/i]
        }
    };

    const extraidos = {};
    Object.entries(patrones).forEach(([campo, grupos]) => {
        let encontrado = null;
        for (const patron of grupos.etiquetados) {
            const coincidencia = texto.match(patron);
            if (coincidencia) {
                encontrado = { valor: aNumero(coincidencia[1]), confianza: 0.88 };
                break;
            }
        }
        if (!encontrado) {
            for (const patron of grupos.genericos) {
                const coincidencia = texto.match(patron);
                if (coincidencia) {
                    encontrado = { valor: aNumero(coincidencia[1]), confianza: 0.72 };
                    break;
                }
            }
        }
        extraidos[campo] = encontrado ?? { valor: null, confianza: 0 };
    });
    return extraidos;
}

function construirCamposOCR(extraidos) {
    return Object.entries(extraidos).map(([campo, { valor, confianza }]) => {
        let requiereRevision = confianza < CONSTANTES.umbralConfianzaOCR || valor === null;
        if (campo === 'potenciaW' && (!esNumero(valor) || valor < 1 || valor > 10000)) requiereRevision = true;
        if (campo === 'horasDia' && (!esNumero(valor) || valor <= 0 || valor > 24)) requiereRevision = true;
        if (campo === 'voltajeV' && valor !== null && (!esNumero(valor) || valor < 110 || valor > 240)) {
            requiereRevision = true;
        }
        return { campo, valor, confianza, requiereRevision };
    });
}

function validarCuerpo(body, req) {
    const detalles = [];
    const agregar = (field, message) => detalles.push({ field, message });

    const origen = body.origen ?? 'MANUAL';
    if (!['MANUAL', 'OCR'].includes(origen)) {
        agregar('origen', 'Use MANUAL u OCR.');
    }
    if (origen === 'OCR' && (typeof body.ocrId !== 'string' || body.ocrId.trim() === '')) {
        agregar('ocrId', 'Indique el identificador del borrador OCR confirmado.');
    }

    const tieneEquipos = Array.isArray(body.equipos) && body.equipos.length > 0;
    const tieneFactura = esPositivo(body.consumoMensualKWh);

    if (tieneEquipos === tieneFactura) {
        agregar(
            'equipos / consumoMensualKWh',
            'Envie una lista de equipos o el consumo mensual de la factura.'
        );
    }

    if (tieneEquipos) {
        body.equipos.forEach((equipo, indice) => {
            const prefijo = `equipos[${indice}]`;
            const potencia = equipo?.potenciaW ?? equipo?.powerW;
            const horas = equipo?.horasUso ?? equipo?.hoursPerDay ?? equipo?.horasDia;
            if (!esNumero(potencia) || potencia < 1 || potencia > 100000) {
                agregar(`${prefijo}.potenciaW`, 'Use un valor entre 1 y 100000 vatios.');
            }
            if (!esNumero(horas) || horas <= 0 || horas > 24) {
                agregar(`${prefijo}.horasUso`, 'Use un valor mayor que cero y menor o igual que 24 horas.');
            }
            if (equipo?.voltajeV !== undefined && (!esNumero(equipo.voltajeV) || equipo.voltajeV < 80 || equipo.voltajeV > 260)) {
                agregar(`${prefijo}.voltajeV`, 'Use un voltaje entre 80 y 260 V.');
            }
            const tipo = equipo?.tipo ?? equipo?.type;
            if (tipo && !['GENERAL', 'MOTOR'].includes(tipo)) {
                agregar(`${prefijo}.tipo`, 'Use GENERAL o MOTOR.');
            }
        });
    }

    if (tieneFactura) {
        if (body.diasDelMes !== undefined && (!Number.isInteger(body.diasDelMes) || body.diasDelMes < 1 || body.diasDelMes > 31)) {
            agregar('diasDelMes', 'Indique un numero entero entre 1 y 31.');
        }
    }

    if (body.cargaPicoKW !== undefined && (!esNumero(body.cargaPicoKW) || body.cargaPicoKW <= 0 || body.cargaPicoKW > 10000)) {
        agregar('cargaPicoKW', 'Use un valor mayor que cero y menor o igual a 10000 kW.');
    }

    const factorPotencia = body.factorPotencia ?? CONSTANTES.factorPotenciaPorDefecto;
    if (!esNumero(factorPotencia) || factorPotencia < 0.5 || factorPotencia > 1.00) {
        agregar('factorPotencia', 'Use un factor de potencia entre 0.50 y 1.00.');
    }

    const autonomiaDias = body.autonomiaDias ?? CONSTANTES.autonomiaDiasPorDefecto;
    if (!Number.isInteger(autonomiaDias) || autonomiaDias < 1 || autonomiaDias > 3) {
        agregar('autonomiaDias', 'Use un entero entre 1 y 3 dias.');
    }

    const tecnologia = body.tecnologiaBateria ?? 'LITIO';
    if (!Object.hasOwn(CONSTANTES.dodPorTecnologia, tecnologia)) {
        agregar('tecnologiaBateria', 'Use LITIO o GEL_AGM.');
    }

    if (body.dod !== undefined) {
        const dodMaximo = CONSTANTES.dodPorTecnologia[tecnologia] ?? CONSTANTES.dodPorTecnologia.LITIO;
        if (!esPositivo(body.dod) || body.dod > dodMaximo) {
            agregar('dod', `Use un DoD mayor que cero y menor o igual que ${dodMaximo} para ${tecnologia}.`);
        }
    }

    const voltajeBancoV = body.voltajeBancoV ?? CONSTANTES.voltajeBancoPorDefecto;
    if (![12, 24, 48].includes(voltajeBancoV)) {
        agregar('voltajeBancoV', 'Use 12, 24 o 48 V.');
    }

    const bateria = body.bateriaReferencia ?? CONSTANTES.bateriaReferenciaPorDefecto;
    if (!esPositivo(bateria?.voltajeV) || !esPositivo(bateria?.capacidadAh)) {
        agregar('bateriaReferencia', 'Indique voltajeV y capacidadAh mayores que cero.');
    } else if (!Number.isInteger(voltajeBancoV / bateria.voltajeV)) {
        agregar(
            'bateriaReferencia.voltajeV',
            `El voltaje de la bateria debe dividir exactamente el banco de ${voltajeBancoV} V (por ejemplo 12 V).`
        );
    }

    if (body.constantes !== undefined) {
        if (!body.constantes || typeof body.constantes !== 'object' || Array.isArray(body.constantes)) {
            agregar('constantes', 'Envie un objeto con las constantes a sobreescribir.');
        } else {
            const userRole = req.user?.role || req.user?.rol;
            if (!['tecnico', 'admin'].includes(userRole)) {
                agregar('constantes', 'Solo un tecnico o administrador puede sobreescribir constantes.');
            }
            Object.entries(body.constantes).forEach(([clave, valor]) => {
                const rango = RANGOS_SOBREESCRITURA[clave];
                if (!rango) {
                    agregar(`constantes.${clave}`, 'Constante no editable.');
                    return;
                }
                if (!esNumero(valor) || valor < rango[0] || valor > rango[1]) {
                    agregar(`constantes.${clave}`, `Use un valor entre ${rango[0]} y ${rango[1]}.`);
                }
            });
        }
    }

    return detalles;
}

export const getConstants = (req, res) => {
    return res.status(200).json({
        hsp: CONSTANTES.hsp,
        eficienciaGlobal: CONSTANTES.eficienciaGlobal,
        factorSeguridadInversor: CONSTANTES.factorSeguridadInversor,
        panelReferenciaWp: CONSTANTES.panelWp,
        factorArranqueMotor: CONSTANTES.factorArranqueMotor,
        umbralConfianzaOCR: CONSTANTES.umbralConfianzaOCR,
        parametrosPorDefecto: {
            factorPotencia: CONSTANTES.factorPotenciaPorDefecto,
            autonomiaDias: CONSTANTES.autonomiaDiasPorDefecto,
            voltajeBancoV: CONSTANTES.voltajeBancoPorDefecto
        }
    });
};

export const parsearOCR = async (req, res) => {
    let archivo = req.files?.imagen ?? req.files?.file ?? req.files?.image;
    if (Array.isArray(archivo)) archivo = archivo[0];

    if (!archivo) {
        return responderError(
            res,
            400,
            'ARCHIVO_REQUERIDO',
            'No recibimos la imagen de la etiqueta o factura.',
            "Envie la imagen en el campo 'imagen' con multipart/form-dia."
        );
    }

    const extension = CONSTANTES.formatosImagen[archivo.mimetype];
    if (!extension) {
        return responderError(
            res,
            415,
            'FORMATO_NO_SOPORTADO',
            'El formato de la imagen no es compatible.',
            'Use una imagen JPEG, PNG o WebP.'
        );
    }

    if (archivo.size > CONSTANTES.tamanoMaximoImagenBytes || archivo.truncated) {
        return responderError(
            res,
            413,
            'IMAGEN_MUY_GRANDE',
            'La imagen supera el tamano permitido.',
            'Envie una imagen de 10 MB o menos.'
        );
    }

    const id = `ocr_${randomUUID().slice(0, 8)}`;
    const nombreArchivo = `${id}.${extension}`;
    const destino = path.join(__dirname, '../../uploads/images', nombreArchivo);

    try {
        await fs.mkdir(path.dirname(destino), { recursive: true });
        await archivo.mv(destino);
    } catch (error) {
        return responderError(
            res,
            500,
            'ERROR_GUARDANDO_IMAGEN',
            'No pudimos guardar la imagen recibida.',
            'Intente de nuevo en unos segundos o contacte al administrador.'
        );
    }

    const texto = normalizarTexto(`${req.body?.texto ?? ''} ${path.basename(archivo.name ?? '')}`);
    const campos = construirCamposOCR(extraerCampos(texto));

    const borrador = {
        id,
        estado: 'pendiente_confirmacion',
        imagenUrl: `/uploads/images/${nombreArchivo}`,
        umbralConfianza: CONSTANTES.umbralConfianzaOCR,
        campos,
        creadoEn: new Date().toISOString()
    };
    borradoresOCR.set(id, borrador);

    return res.status(201).json({
        ...borrador,
        sugerencia: 'Revise los campos extraidos, corrija los que estan marcados y confirme antes de calcular.'
    });
};

export const confirmarOCR = (req, res) => {
    const id = req.body?.ocrId ?? req.params?.id;
    const borrador = borradoresOCR.get(id);

    if (!borrador) {
        return responderError(
            res,
            404,
            'OCR_NO_ENCONTRADO',
            'No encontramos el borrador OCR indicado.',
            'Vuelva a subir la imagen con POST /api/solar/ocr-parse.'
        );
    }
    const confirmed = req.body?.confirmado ?? req.body?.confirmed;
    if (confirmed === false) {
        return responderError(
            res,
            422,
            'OCR_NO_CONFIRMADO',
            'El borrador no fue confirmado.',
            'Envie confirmado: true junto con los campos revisados para continuar.'
        );
    }
    if (borrador.estado === 'confirmado') {
        return responderError(
            res,
            409,
            'OCR_YA_CONFIRMADO',
            'Este borrador ya fue confirmado.',
            'Use el ocrId confirmado para ejecutar el calculo.'
        );
    }

    const camposEnviados = Array.isArray(req.body?.campos) ? req.body.campos : borrador.campos;
    const camposConfirmados = {};
    const detalles = [];

    camposEnviados.forEach((campo) => {
        const valor = campo?.valor;
        if (campo?.campo === 'potenciaW') {
            if (!esNumero(valor) || valor < 1 || valor > 10000) {
                detalles.push({ field: 'potenciaW', message: 'Use un valor entre 1 y 10000 vatios.' });
            } else {
                camposConfirmados.potenciaW = valor;
            }
        }
        if (campo?.campo === 'horasDia') {
            if (!esNumero(valor) || valor <= 0 || valor > 24) {
                detalles.push({ field: 'horasDia', message: 'Use un valor mayor que cero y menor o igual que 24 horas.' });
            } else {
                camposConfirmados.horasDia = valor;
            }
        }
        if (campo?.campo === 'voltajeV' && valor !== null && valor !== undefined) {
            if (!esNumero(valor) || valor < 110 || valor > 240) {
                detalles.push({ field: 'voltajeV', message: 'Use un voltaje entre 110 y 240 V.' });
            } else {
                camposConfirmados.voltajeV = valor;
            }
        }
    });

    if (!esNumero(camposConfirmados.potenciaW)) {
        detalles.push({ field: 'potenciaW', message: 'La potencia confirmada es obligatoria.' });
    }
    if (!esNumero(camposConfirmados.horasDia)) {
        detalles.push({ field: 'horasDia', message: 'Las horas de uso confirmadas son obligatorias.' });
    }

    if (detalles.length > 0) {
        return responderError(
            res,
            422,
            'CAMPOS_OCR_INVALIDOS',
            'Los datos confirmados del OCR no son validos.',
            'Corrija los campos indicados y confirme nuevamente.',
            detalles
        );
    }

    borrador.estado = 'confirmado';
    borrador.camposConfirmados = camposConfirmados;
    borrador.confirmadoEn = new Date().toISOString();

    return res.status(200).json({
        id: borrador.id,
        estado: borrador.estado,
        camposConfirmados,
        confirmadoEn: borrador.confirmadoEn,
        sugerencia: 'Ya puede ejecutar POST /api/energy/calculate con origen OCR y este ocrId.'
    });
};

function normalizarEquipos(equipos = []) {
    return (Array.isArray(equipos) ? equipos : []).map((equipo, indice) => ({
        nombre: equipo?.nombre ?? equipo?.name ?? `Equipo ${indice + 1}`,
        potenciaW: equipo?.potenciaW ?? equipo?.powerW,
        horasUso: equipo?.horasUso ?? equipo?.hoursPerDay ?? equipo?.horasDia,
        horasDia: equipo?.horasDia ?? equipo?.horasUso ?? equipo?.hoursPerDay,
        voltajeV: equipo?.voltajeV,
        tipo: equipo?.tipo ?? equipo?.type ?? 'GENERAL',
        cantidad: equipo?.cantidad ?? equipo?.quantity ?? 1
    }));
}

function normalizarCuerpoCalculo(cuerpo = {}) {
    const out = { ...cuerpo };
    if (out.equipment && !out.equipos) out.equipos = out.equipment;
    if (out.monthlyConsumptionKWh !== undefined && out.consumoMensualKWh === undefined) out.consumoMensualKWh = out.monthlyConsumptionKWh;
    if (out.peakLoadKW !== undefined && out.cargaPicoKW === undefined) out.cargaPicoKW = out.peakLoadKW;
    if (out.technology && !out.tecnologia) out.tecnologia = out.technology;
    if (out.autonomiays !== undefined && out.autonomiaDias === undefined) out.autonomiaDias = out.autonomiays;
    if (out.bankVoltageV !== undefined && out.voltajeBancoV === undefined) out.voltajeBancoV = out.bankVoltageV;
    if (out.powerFactor !== undefined && out.factorPotencia === undefined) out.factorPotencia = out.powerFactor;
    if (out.batteryReference && !out.bateriaReferencia) out.bateriaReferencia = out.batteryReference;
    if (out.bateriaReferencia) {
        const b = { ...out.bateriaReferencia };
        if (b.voltageV !== undefined && b.voltajeV === undefined) b.voltajeV = b.voltageV;
        if (b.capacityAh !== undefined && b.capacidadAh === undefined) b.capacidadAh = b.capacityAh;
        out.bateriaReferencia = b;
    }
    if (out.overrides) {
        const o = { ...out.overrides };
        if (o.efficiency !== undefined && o.eficienciaGlobal === undefined) o.eficienciaGlobal = o.efficiency;
        if (o.inverterSafetyFactor !== undefined && o.factorSeguridadInversor === undefined) o.factorSeguridadInversor = o.inverterSafetyFactor;
        out.overrides = o;
    }
    if (Array.isArray(out.equipos)) out.equipos = normalizarEquipos(out.equipos);
    return out;
}

function prepararCuerpoCalculo(body, req) {
    const origen = body.origen ?? 'MANUAL';
    let cuerpo = body;

    if (origen === 'OCR') {
        if (typeof body.ocrId !== 'string' || body.ocrId.trim() === '') {
            throw new SolarError(
                422,
                'OCR_ID_REQUERIDO',
                'Falta el identificador del borrador OCR.',
                'Ejecute POST /api/solar/ocr-parse y confirme los campos antes de calcular.'
            );
        }
        const borrador = borradoresOCR.get(body.ocrId);
        if (!borrador) {
            throw new SolarError(
                404,
                'OCR_NO_ENCONTRADO',
                'No encontramos el borrador OCR indicado.',
                'Vuelva a subir la imagen y confirme los datos antes de calcular.'
            );
        }
        if (borrador.estado !== 'confirmado') {
            throw new SolarError(
                422,
                'OCR_PENDIENTE_CONFIRMACION',
                'Los datos del OCR todavia no fueron confirmados.',
                'Revise los campos extraidos, confirmelos y vuelva a enviar el calculo.'
            );
        }
        cuerpo = {
            ...body,
            equipos: body.equipos ?? [
                {
                    nombre: 'Equipo detectado por OCR',
                    potenciaW: borrador.camposConfirmados.potenciaW,
                    horasDia: borrador.camposConfirmados.horasDia,
                    voltajeV: borrador.camposConfirmados.voltajeV ?? 120,
                    tipo: 'GENERAL'
                }
            ]
        };
    }
    return cuerpo;
}

export function calcularDimensionamiento(body, req = {}) {
    const cuerpo = normalizarCuerpoCalculo(prepararCuerpoCalculo(body, req));
    const detalles = validarCuerpo(cuerpo, req);
    if (detalles.length > 0) {
        throw new SolarError(
            400,
            'VALIDATION_ERROR',
            'No pudimos calcular el sistema con los datos recibidos.',
            'Corrija los campos indicados y vuelva a intentarlo.',
            detalles
        );
    }

    const origen = cuerpo.origen ?? 'MANUAL';
    const constantes = { ...CONSTANTES, ...(cuerpo.constantes ?? {}) };
    const tieneEquipos = Array.isArray(cuerpo.equipos) && cuerpo.equipos.length > 0;
    const equipos = normalizarEquipos(cuerpo.equipos ?? []);
    const factorPotencia = cuerpo.factorPotencia ?? constantes.factorPotenciaPorDefecto;
    const autonomiaDias = cuerpo.autonomiaDias ?? constantes.autonomiaDiasPorDefecto;
    const voltajeBancoV = cuerpo.voltajeBancoV ?? constantes.voltajeBancoPorDefecto;
    const tecnologia = cuerpo.tecnologiaBateria ?? cuerpo.tecnologia ?? 'LITIO';
    const dod = cuerpo.dod ?? constantes.dodPorTecnologia[tecnologia];
    const bateria = cuerpo.bateriaReferencia ?? constantes.bateriaReferenciaPorDefecto;

    let consumoDiarioKWh;
    let metodoConsumo;
    if (tieneEquipos) {
        consumoDiarioKWh = equipos.reduce(
            (total, equipo) => total + (equipo.potenciaW * (equipo.horasUso ?? equipo.horasDia ?? 0) * (equipo.cantidad ?? 1)),
            0
        ) / 1000;
        metodoConsumo = 'equipos';
    } else {
        const dias = (Number.isInteger(cuerpo.diasDelMes) && cuerpo.diasDelMes >= 1 && cuerpo.diasDelMes <= 31) ? cuerpo.diasDelMes : 30;
        consumoDiarioKWh = cuerpo.consumoMensualKWh / dias;
        metodoConsumo = 'factura';
    }

    if (consumoDiarioKWh < 0.1 || consumoDiarioKWh > 1000) {
        throw new SolarError(
            400,
            'VALIDATION_ERROR',
            'El consumo diario calculado esta fuera del rango atendible.',
            'Verifique las horas de uso o el consumo mensual; el rango permitido es 0.1 a 1000 kWh/dia.'
        );
    }

    const motores = tieneEquipos
        ? equipos.filter((equipo) => (equipo.tipo ?? 'GENERAL') === 'MOTOR')
        : [];
    const cargaContinuaKW = tieneEquipos
        ? equipos
              .filter((equipo) => (equipo.tipo ?? 'GENERAL') !== 'MOTOR')
              .reduce((total, equipo) => total + (equipo.potenciaW * (equipo.cantidad ?? 1)), 0) / 1000
        : 0;
    const cargaMotoresKW = motores.reduce((total, equipo) => total + (equipo.potenciaW * (equipo.cantidad ?? 1)), 0) / 1000;
    const picoDerivadoKW = cargaContinuaKW + cargaMotoresKW * constantes.factorArranqueMotor;
    const cargaPicoKW = esPositivo(cuerpo.cargaPicoKW) ? cuerpo.cargaPicoKW : picoDerivadoKW;

    const generacionRequeridaKWh = consumoDiarioKWh / constantes.eficienciaGlobal;
    const potenciaArrayKWp = generacionRequeridaKWh / constantes.hsp;
    const cantidadPaneles = Math.ceil(potenciaArrayKWp / (constantes.panelWp / 1000));

    const potenciaInversorKW = cargaPicoKW * constantes.factorSeguridadInversor;
    const capacidadInversorKVA = potenciaInversorKW / factorPotencia;

    const energiaRequeridaKWh = consumoDiarioKWh * autonomiaDias;
    const energiaNominalKWh = energiaRequeridaKWh / (dod * constantes.eficienciaGlobal);
    const capacidadBancoAh = (energiaNominalKWh * 1000) / voltajeBancoV;
    const unidadesSerie = voltajeBancoV / bateria.voltajeV;
    const unidadesParalelo = Math.ceil(capacidadBancoAh / bateria.capacidadAh);
    const totalUnidades = unidadesSerie * unidadesParalelo;

    const calculo = {
        id: `calc_${randomUUID().slice(0, 8)}`,
        estado: 'calculado',
        status: 'ok',
        consumo: {
            diarioKWh: redondear(consumoDiarioKWh),
            metodo: metodoConsumo
        },
        generacion: {
            requeridaKWhDia: redondear(generacionRequeridaKWh),
            potenciaArrayKWp: redondear(potenciaArrayKWp)
        },
        paneles: {
            potenciaUnitariaWp: constantes.panelWp,
            cantidad: cantidadPaneles
        },
        inversor: {
            cargaPicoUsadaKW: redondear(cargaPicoKW),
            picosArranqueAplicados: motores.length > 0 && cuerpo.cargaPicoKW === undefined,
            potenciaNecesariaKW: redondear(potenciaInversorKW),
            capacidadRequeridaKVA: redondear(capacidadInversorKVA, 2),
            factorPotenciaUsado: factorPotencia
        },
        bancoBaterias: {
            tecnologia,
            dod,
            autonomiaDias,
            energiaRequeridaKWh: redondear(energiaRequeridaKWh),
            energiaNominalKWh: redondear(energiaNominalKWh),
            capacidadRequeridaAh: redondear(capacidadBancoAh),
            voltajeBancoV,
            referencia: {
                voltajeV: bateria.voltajeV,
                capacidadAh: bateria.capacidadAh
            },
            configuracion: {
                unidadesSerie,
                unidadesParalelo,
                totalUnidades
            }
        },
        // Bloque compatible con el contrato del Manual Maestro (subprompt 0.1.1)
        calculation: {
            totalKwhDay: redondear(consumoDiarioKWh),
            recommendedInverterKva: redondear(capacidadInversorKVA, 2),
            totalPanels: cantidadPaneles,
            batteryBankAh: redondear(capacidadBancoAh)
        },
        localQuote: null,
        auditoria: {
            origen,
            ocrId: origen === 'OCR' ? cuerpo.ocrId : null,
            constantesUsadas: {
                hsp: constantes.hsp,
                eficienciaGlobal: constantes.eficienciaGlobal,
                factorSeguridadInversor: constantes.factorSeguridadInversor,
                panelWp: constantes.panelWp,
                factorArranqueMotor: constantes.factorArranqueMotor
            },
            formulas: {
                consumoDiario: 'sum(P_i * h_i) / 1000',
                generacion: 'E_d / eficiencia',
                potenciaArray: 'E_gen / HSP',
                paneles: 'ceil(P_array / 0.550)',
                inversorKW: 'Carga pico (kW) * 1.25',
                inversorKVA: 'kW / FP',
                bateria: 'E_d * autonomia / (DoD * eficiencia)'
            }
        },
        siguientePaso: {
            cotizable: true,
            accion: 'POST /api/solar/quote'
        }
    };

    calculosGuardados.set(calculo.id, calculo);
    return calculo;
}

export const calculate = (req, res) => {
    try {
        return res.status(200).json(calcularDimensionamiento(req.body ?? {}, req));
    } catch (error) {
        return responderErrorDesdeExcepcion(res, error);
    }
};

async function seleccionarEquipos(calculo) {
    const requerimientos = [
        {
            type: 'panel',
            filtro: {
                category: 'panel',
                'capacity.unit': 'Wp',
                'capacity.value': { $gte: calculo.paneles.potenciaUnitariaWp }
            },
            quantity: calculo.paneles.cantidad
        },
        {
            type: 'inverter',
            filtro: {
                category: 'inverter',
                'capacity.unit': 'kVA',
                'capacity.value': { $gte: calculo.inversor.capacidadRequeridaKVA }
            },
            quantity: 1
        },
        {
            type: 'battery',
            filtro: {
                category: 'battery',
                'capacity.unit': 'Ah',
                'capacity.value': { $gte: calculo.bancoBaterias.referencia.capacidadAh },
                nominalVoltageV: calculo.bancoBaterias.referencia.voltajeV
            },
            quantity: calculo.bancoBaterias.configuracion.totalUnidades
        }
    ];

    const seleccion = [];
    for (const requerimiento of requerimientos) {
        const items = await Inventory.findAvailable(requerimiento.filtro);
        const grupos = Inventory.groupByEquipment(items);
        const grupo = grupos.find((candidato) => candidato.totalStock >= requerimiento.quantity);

        if (!grupo) {
            seleccion.push({
                type: requerimiento.type,
                brand: null,
                model: null,
                quantity: requerimiento.quantity,
                available: grupos.reduce((total, candidato) => total + candidato.totalStock, 0),
                price: { amount: 0, currency: 'USD' },
                warehouses: [],
                sufficient: false
            });
            continue;
        }

        seleccion.push({
            type: requerimiento.type,
            sku: grupo.sku,
            brand: grupo.brand,
            model: grupo.model,
            capacity: grupo.capacity,
            quantity: requerimiento.quantity,
            available: grupo.totalStock,
            price: { amount: grupo.price.amount, currency: grupo.price.currency },
            warehouses: grupo.warehouses,
            sufficient: true
        });
    }
    return seleccion;
}

export async function cotizarCalculo(calculoId) {
    const calculo = calculosGuardados.get(calculoId);

    if (!calculo) {
        throw new SolarError(
            404,
            'CALCULO_NO_ENCONTRADO',
            'No encontramos el calculo indicado.',
            'Ejecute POST /api/energy/calculate y use el calc_ devuelto.'
        );
    }

    const seleccion = await seleccionarEquipos(calculo);
    const insuficientes = seleccion.filter((item) => item.sufficient === false);

    if (insuficientes.length > 0) {
        const detalles = insuficientes.map((item) => ({
            field: item.type,
            message: `Se requieren ${item.quantity} unidades y hay ${item.available} disponibles en Coro o Punto Fijo.`
        }));
        throw new SolarError(
            409,
            'SIN_STOCK_LOCAL',
            'No hay stock local suficiente para cubrir el dimensionamiento.',
            'Revise el inventario de Coro y Punto Fijo, ajuste cantidades o autorice una alternativa equivalente.',
            detalles
        );
    }

    const monedas = [...new Set(seleccion.map((item) => item.price.currency))];
    if (monedas.length > 1) {
        throw new SolarError(
            409,
            'MONEDA_MIXTA',
            'Los equipos seleccionados tienen monedas distintas.',
            'Unifique la moneda del inventario antes de emitir la cotizacion.'
        );
    }

    const moneda = monedas[0] ?? 'USD';
    const total = seleccion.reduce((suma, item) => suma + item.price.amount * item.quantity, 0);
    const vigencia = new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

    const cotizacion = {
        id: `cot_${randomUUID().slice(0, 8)}`,
        estado: 'emitida',
        calculoId,
        vigencia,
        validUntil: vigencia,
        warehouses: WAREHOUSES,
        items: seleccion.map((item) => ({
            type: item.type,
            sku: item.sku ?? null,
            brand: item.brand,
            model: item.model,
            capacity: item.capacity,
            quantity: item.quantity,
            unitPrice: { amount: item.price.amount, currency: item.price.currency },
            subtotal: { amount: redondear(item.price.amount * item.quantity, 2), currency: item.price.currency },
            warehouses: item.warehouses
        })),
        budget: {
            amount: redondear(total, 2),
            currency: moneda
        },
        advertencias: [],
        mensaje: 'Presupuesto generado con stock local de Coro y Punto Fijo.'
    };

    // Persistencia best-effort (no bloquea la cotizacion si la BD no esta disponible)
    try {
        if (QuoteProject.db?.readyState === 1) {
            await QuoteProject.create({
                quoteCode: cotizacion.id.toUpperCase(),
                calculationId: calculoId,
                state: 'issued',
                validUntil: new Date(vigencia),
                warehouses: cotizacion.warehouses,
                items: cotizacion.items,
                budget: cotizacion.budget,
                quotable: true,
                observations: [],
                status: true
            });
        }
    } catch (persistError) {
        console.warn('[quote] No se pudo guardar la cotizacion:', persistError?.message ?? persistError);
    }

    return cotizacion;
}

export const cotizar = async (req, res) => {
    try {
        const calculationId = req.body?.calculoId || req.body?.calculationId;
        return res.status(201).json(await cotizarCalculo(calculationId));
    } catch (error) {
        if (error instanceof SolarError) {
            return responderErrorDesdeExcepcion(res, error);
        }
        return responderError(
            res,
            500,
            'INTERNAL_ERROR',
            'No pudimos consultar el inventario para generar el presupuesto.',
            'Intente de nuevo en unos segundos o contacte al administrador.'
        );
    }
};

export const listarInventario = async (req, res) => {
    try {
        const { warehouse: warehouseQuery, category: categoryQuery, almacen, tipo } = req.query;
        const warehouse = warehouseQuery || almacen;
        const category = categoryQuery || tipo;
        const onlyAvailable = req.query.onlyAvailable !== 'false' && req.query.soloDisponible !== 'false';

        if (warehouse && !WAREHOUSES.includes(warehouse)) {
            return responderError(
                res,
                400,
                'VALIDATION_ERROR',
                'El almacen indicado no esta disponible.',
                'Use Coro o Punto Fijo.'
            );
        }
        if (category && !INVENTORY_CATEGORIES.includes(category)) {
            return responderError(
                res,
                400,
                'VALIDATION_ERROR',
                'La categoria indicada no es valida.',
                'Use panel, inverter, battery o accessory.'
            );
        }

        const filtro = { status: true };
        if (warehouse) filtro['stock.warehouse'] = warehouse;
        if (category) filtro.category = category;
        if (onlyAvailable) filtro['stock.available'] = { $gt: 0 };

        const items = await Inventory.find(filtro).lean();

        return res.status(200).json({
            warehouses: WAREHOUSES,
            items: items.map((item) => ({
                sku: item.sku,
                category: item.category,
                brand: item.brand,
                model: item.model,
                powerWp: item.category === 'panel' ? item.capacity?.value ?? null : null,
                capacityKVA: item.category === 'inverter' ? item.capacity?.value ?? null : null,
                capacityAh: item.category === 'battery' ? item.capacity?.value ?? null : null,
                stock: {
                    warehouse: item.stock?.warehouse,
                    available: item.stock?.available
                },
                available: item.status && (item.stock?.available ?? 0) > 0,
                price: {
                    amount: item.price?.amount,
                    currency: item.price?.currency
                },
                status: item.status
            }))
        });
    } catch (error) {
        return responderError(
            res,
            500,
            'INTERNAL_ERROR',
            'No pudimos consultar el inventario local en este momento.',
            'Intente de nuevo en unos segundos o contacte al administrador.'
        );
    }
};

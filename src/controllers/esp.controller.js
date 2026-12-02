import { createAccessToken } from "../lib/jwt.js";
// import EspModel from "../models/esp.model.js"; 
import Esp from "../models/esp.model.js";

export const guardarDatos = async (req,res) => {

    const {ph,temperatura,solidosdisueltos,conductividad,producto,temperturaactivo} = req.body;
    try
    {
        //Nota: Los atributos del modelo (Esp) deben de nombrarse de la misma manera en la cual se nombra en las coleccion de la base de datos
        const newRegisterEsp = new Esp({
            ph,
            temperatura,
            solidosdisueltos,
            conductividad,
            producto,
            temperturaactivo
        });

        const registerEsp = await newRegisterEsp.save();

        res.status(200).send("carga de informacion correcta");

    }catch(err){
        res.status(500).send("Ocurrio un error al guardar el registro");
    }
};

export const obtenerDatos = async (req,res) => {
    try{
        // CORRECCIÓN IMPORTANTE:
        // 1. .sort({ _id: -1 }): Ordena del más nuevo al más viejo.
        // 2. .limit(25): Toma solo los últimos 25.
        const documentosRecientes = await Esp.find({}).sort({ _id: -1 }).limit(25);
        
        // 3. .reverse(): Invertimos el array para enviarlo cronológicamente (antiguo -> nuevo)
        // Esto permite que tu frontend siga usando "datos[datos.length - 1]" para ver el último.
        const documentosOrdenados = documentosRecientes.reverse();

        res.status(200).json({valor: documentosOrdenados});
        
    }catch(err){
        res.status(500).send(err.message);
    }
};

const RANGOS_HISTORICOS = {
    dia: { dias: 1, formato: "%Y-%m-%d %H:00" },
    semana: { dias: 7, formato: "%Y-%m-%d" },
    mes: { dias: 30, formato: "%Y-%m-%d" },
};

export const obtenerHistoricos = async (req, res) => {
    try {
        res.set({
            "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
            Pragma: "no-cache",
            Expires: "0",
            "Surrogate-Control": "no-store",
        });

        const rango = typeof req.query.rango === "string" ? req.query.rango.toLowerCase() : "semana";
        const configRango = RANGOS_HISTORICOS[rango] || RANGOS_HISTORICOS.semana;

        const tzParam = typeof req.query.tz === "string" ? req.query.tz.trim() : "";
        const tzValida = /^[A-Za-z_]+(?:\/[A-Za-z0-9_+-]+)+$|^[+-]\d{2}:\d{2}$/.test(tzParam)
            ? tzParam
            : "America/Mexico_City";

        const fechaInicio = new Date(Date.now() - configRango.dias * 24 * 60 * 60 * 1000);

        const datos = await Esp.aggregate([
            {
                $addFields: {
                    fechaBase: { $ifNull: ["$createdAt", { $toDate: "$_id" }] },
                },
            },
            {
                $match: {
                    fechaBase: { $gte: fechaInicio },
                },
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: configRango.formato,
                            date: "$fechaBase",
                            timezone: tzValida,
                        },
                    },
                    fechaOrden: { $min: "$fechaBase" },
                    ph: { $avg: "$ph" },
                    temperatura: { $avg: "$temperatura" },
                    solidosdisueltos: { $avg: "$solidosdisueltos" },
                    conductividad: { $avg: "$conductividad" },
                    muestras: { $sum: 1 },
                },
            },
            {
                $sort: { fechaOrden: 1 },
            },
            {
                $project: {
                    _id: 0,
                    fecha: "$_id",
                    ph: { $round: ["$ph", 2] },
                    temperatura: { $round: ["$temperatura", 2] },
                    solidos: { $round: ["$solidosdisueltos", 2] },
                    conductividad: { $round: ["$conductividad", 2] },
                    muestras: 1,
                },
            },
        ]);

        res.status(200).json({ rango, datos });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

import express from "express";
import { Resend } from "resend";

const router = express.Router();

// Inicializa Resend con tu clave del archivo .env
const resend = new Resend(process.env.RESEND_API_KEY);

// --- MEMORIA DEL SERVIDOR (BANDERAS) ---
// Estas variables recuerdan si ya se envió el correo.
let alertaConductividadEnviada = false;
let alertaSolidosEnviada = false;
let alertaTemperaturaEnviada = false;
let alertaPhEnviada = false;

// Función auxiliar para enviar correos y no repetir código
async function enviarCorreo({ asunto, parametro, valorActual, limite, recomendacion }) {
  const fechaHora = new Date().toLocaleString("es-MX", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  try {
    await resend.emails.send({
      from: "SORA Monitoreo <onboarding@resend.dev>",
      to: "zt220110386@zapotlanejo.tecmm.edu.mx",
      subject: `[SORA Alerta] ${asunto}`,
      html: `
        <div style="margin: 0; padding: 24px; background-color: #f3f6f4; font-family: 'Segoe UI', Arial, sans-serif; color: #1f2937;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 560px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e5e7eb; box-shadow: 0 4px 14px rgba(0, 0, 0, 0.06);">
            <tr>
              <td style="background: linear-gradient(135deg, #062319, #287b60); padding: 24px 28px; color: #ffffff;">
                <p style="margin: 0 0 6px; font-size: 12px; letter-spacing: 1.2px; text-transform: uppercase; color: #c4fde5; font-weight: 600;">
                  Sistema Acuapónico SORA
                </p>
                <h1 style="margin: 0; font-size: 20px; font-weight: 700; color: #ffffff;">
                  Alerta de Parámetro Fuera de Rango
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding: 24px 28px;">
                <div style="display: inline-block; padding: 6px 12px; background-color: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; border-radius: 9999px; font-size: 12px; font-weight: 600; margin-bottom: 16px;">
                  ⚠️ Atención requerida · ${asunto}
                </div>
                <p style="margin: 0 0 18px; font-size: 14px; line-height: 1.6; color: #374151;">
                  El sistema de monitoreo ha detectado una lectura fuera del umbral seguro configurado para el parámetro <strong>${parametro}</strong>.
                </p>

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; margin-bottom: 20px;">
                  <tr>
                    <td style="padding: 12px 16px; border-bottom: 1px solid #e5e7eb; font-size: 13px; color: #6b7280;">Parámetro</td>
                    <td style="padding: 12px 16px; border-bottom: 1px solid #e5e7eb; font-size: 13px; font-weight: 600; color: #111827; text-align: right;">${parametro}</td>
                  </tr>
                  <tr>
                    <td style="padding: 12px 16px; border-bottom: 1px solid #e5e7eb; font-size: 13px; color: #6b7280;">Valor registrado</td>
                    <td style="padding: 12px 16px; border-bottom: 1px solid #e5e7eb; font-size: 15px; font-weight: 700; color: #dc2626; text-align: right;">${valorActual}</td>
                  </tr>
                  <tr>
                    <td style="padding: 12px 16px; border-bottom: 1px solid #e5e7eb; font-size: 13px; color: #6b7280;">Umbral de alerta</td>
                    <td style="padding: 12px 16px; border-bottom: 1px solid #e5e7eb; font-size: 13px; font-weight: 600; color: #111827; text-align: right;">${limite}</td>
                  </tr>
                  <tr>
                    <td style="padding: 12px 16px; font-size: 13px; color: #6b7280;">Fecha y hora</td>
                    <td style="padding: 12px 16px; font-size: 13px; color: #374151; text-align: right;">${fechaHora}</td>
                  </tr>
                </table>

                <div style="background-color: #ecfdf5; border-left: 4px solid #287b60; padding: 12px 14px; border-radius: 4px; font-size: 13px; line-height: 1.5; color: #064e3b;">
                  <strong>Recomendación:</strong> ${recomendacion}
                </div>
              </td>
            </tr>
            <tr>
              <td style="background-color: #f9fafb; padding: 16px 28px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #6b7280; text-align: center;">
                Notificación automática generada por el Sistema de Monitoreo Acuapónico SORA.
              </td>
            </tr>
          </table>
        </div>
      `,
    });
    console.log(`---------> Correo enviado: ${asunto}`);
    return true;
  } catch (error) {
    console.error("-----------------> Error enviando correo:", error);
    return false;
  }
}

router.post("/send-alert", async (req, res) => {
  try {
    const { conductividad, solidos, temperatura, ph } = req.body;

    // --- 1. CONDUCTIVIDAD (> 200) ---
    if (typeof conductividad === "number") {
      const LIMITE = 200;
      if (conductividad > LIMITE && !alertaConductividadEnviada) {
        await enviarCorreo({
          asunto: "Conductividad Alta",
          parametro: "Conductividad eléctrica",
          valorActual: `${conductividad} mS/cm`,
          limite: `> ${LIMITE} mS/cm`,
          recomendacion: "Verifique la concentración de sales y nutrientes en el tanque y considere realizar un recambio parcial de agua.",
        });
        alertaConductividadEnviada = true; // Bloqueamos
      } else if (conductividad <= LIMITE && alertaConductividadEnviada) {
        alertaConductividadEnviada = false; // Desbloqueamos
        console.log("-> Conductividad normalizada.");
      }
    }

    // --- 2. SÓLIDOS (> 500) ---
    if (typeof solidos === "number") {
      const LIMITE = 500;
      if (solidos > LIMITE && !alertaSolidosEnviada) {
        await enviarCorreo({
          asunto: "Sólidos Disueltos Altos",
          parametro: "Sólidos disueltos (TDS)",
          valorActual: `${solidos} ppm`,
          limite: `> ${LIMITE} ppm`,
          recomendacion: "Revise los filtros mecánicos y el biofiltro, y evalúe limpiar los sedimentos acumulados en el sistema.",
        });
        alertaSolidosEnviada = true;
      } else if (solidos <= LIMITE && alertaSolidosEnviada) {
        alertaSolidosEnviada = false;
        console.log("-> Sólidos normalizados.");
      }
    }

    // --- 3. TEMPERATURA (> 34) ---
    if (typeof temperatura === "number") {
      const LIMITE = 34;
      if (temperatura > LIMITE && !alertaTemperaturaEnviada) {
        await enviarCorreo({
          asunto: "Temperatura Alta",
          parametro: "Temperatura del agua",
          valorActual: `${temperatura} °C`,
          limite: `> ${LIMITE} °C`,
          recomendacion: "Aumente la aireación, verifique la sombra o enfriamiento del estanque para proteger a los peces y las plantas.",
        });
        alertaTemperaturaEnviada = true;
      } else if (temperatura <= LIMITE && alertaTemperaturaEnviada) {
        alertaTemperaturaEnviada = false;
        console.log("-> Temperatura normalizada.");
      }
    }

    // --- 4. pH (>= 8) ---
    if (typeof ph === "number") {
      const LIMITE = 8;
      if (ph >= LIMITE && !alertaPhEnviada) {
        await enviarCorreo({
          asunto: "Nivel de pH Alto",
          parametro: "Potencial de hidrógeno (pH)",
          valorActual: `${ph} pH`,
          limite: `>= ${LIMITE} pH`,
          recomendacion: "El agua se encuentra alcalina. Revise el sistema y ajuste el pH gradualmente para mantenerlo en el rango óptimo (6.5 - 7.5).",
        });
        alertaPhEnviada = true;
      } else if (ph < LIMITE && alertaPhEnviada) {
        alertaPhEnviada = false;
        console.log("-> pH normalizado.");
      }
    }

    return res.json({ success: true });

  } catch (error) {
    console.error("Error en send-alert:", error);
    return res.status(500).json({ error: error.message });
  }
});

// Ruta para reiniciar manualmente (útil para pruebas)
router.post("/reset-flags", (req, res) => {
    alertaConductividadEnviada = false;
    alertaSolidosEnviada = false;
    alertaTemperaturaEnviada = false;
    alertaPhEnviada = false;
    res.json({ message: "Todas las alertas reiniciadas." });
});

export default router;
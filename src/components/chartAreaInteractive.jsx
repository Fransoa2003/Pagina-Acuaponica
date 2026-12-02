import React from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { HOST_SERVER } from "@/config";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";

const PARAMETROS = {
  ph: {
    key: "ph",
    label: "pH",
    unit: "pH",
    color: "#2563eb",
  },
  solidos: {
    key: "solidos",
    label: "Sólidos",
    unit: "ppm",
    color: "#d97706",
  },
  conductividad: {
    key: "conductividad",
    label: "Conductividad",
    unit: "mS/cm",
    color: "#0d9488",
  },
  temperatura: {
    key: "temperatura",
    label: "Temperatura",
    unit: "°C",
    color: "#e11d48",
  },
};

const LISTA_PARAMETROS = Object.values(PARAMETROS);

const RANGOS = [
  { key: "dia", label: "Día", dias: 1, descripcion: "Últimas 24 horas (por hora)" },
  { key: "semana", label: "Semana", dias: 7, descripcion: "Últimos 7 días (por día)" },
  { key: "mes", label: "Mes", dias: 30, descripcion: "Últimos 30 días (por día)" },
];

const chartConfig = {
  ph: { label: "pH", color: PARAMETROS.ph.color },
  solidos: { label: "Sólidos (ppm)", color: PARAMETROS.solidos.color },
  conductividad: { label: "Conductividad (mS/cm)", color: PARAMETROS.conductividad.color },
  temperatura: { label: "Temperatura (°C)", color: PARAMETROS.temperatura.color },
};

function obtenerFechaDocumento(doc) {
  if (doc?.createdAt) {
    const fecha = new Date(doc.createdAt);
    if (!Number.isNaN(fecha.getTime())) return fecha;
  }
  if (typeof doc?._id === "string" && doc._id.length >= 8) {
    const timestamp = parseInt(doc._id.slice(0, 8), 16) * 1000;
    if (!Number.isNaN(timestamp)) return new Date(timestamp);
  }
  return null;
}

function pad2(num) {
  return String(num).padStart(2, "0");
}

function agruparRegistrosLocal(registros, rangoKey) {
  const rangoInfo = RANGOS.find((r) => r.key === rangoKey) || RANGOS[1];
  const limite = Date.now() - rangoInfo.dias * 24 * 60 * 60 * 1000;
  const grupos = new Map();

  for (const item of registros) {
    const fecha = obtenerFechaDocumento(item);
    if (!fecha || fecha.getTime() < limite) continue;

    const anio = fecha.getFullYear();
    const mes = pad2(fecha.getMonth() + 1);
    const dia = pad2(fecha.getDate());
    const hora = pad2(fecha.getHours());
    const clave =
      rangoKey === "dia" ? `${anio}-${mes}-${dia} ${hora}:00` : `${anio}-${mes}-${dia}`;

    if (!grupos.has(clave)) {
      grupos.set(clave, {
        fecha: clave,
        orden: fecha.getTime(),
        phSum: 0,
        phCount: 0,
        solidosSum: 0,
        solidosCount: 0,
        conductividadSum: 0,
        conductividadCount: 0,
        temperaturaSum: 0,
        temperaturaCount: 0,
        muestras: 0,
      });
    }

    const g = grupos.get(clave);
    g.muestras += 1;

    const ph = Number(item.ph);
    const solidos = Number(item.solidosdisueltos ?? item.solidos);
    const conductividad = Number(item.conductividad);
    const temperatura = Number(item.temperatura);

    if (!Number.isNaN(ph)) {
      g.phSum += ph;
      g.phCount += 1;
    }
    if (!Number.isNaN(solidos)) {
      g.solidosSum += solidos;
      g.solidosCount += 1;
    }
    if (!Number.isNaN(conductividad)) {
      g.conductividadSum += conductividad;
      g.conductividadCount += 1;
    }
    if (!Number.isNaN(temperatura)) {
      g.temperaturaSum += temperatura;
      g.temperaturaCount += 1;
    }
  }

  return Array.from(grupos.values())
    .sort((a, b) => a.orden - b.orden)
    .map((g) => ({
      fecha: g.fecha,
      ph: g.phCount ? Number((g.phSum / g.phCount).toFixed(2)) : null,
      solidos: g.solidosCount ? Number((g.solidosSum / g.solidosCount).toFixed(2)) : null,
      conductividad: g.conductividadCount
        ? Number((g.conductividadSum / g.conductividadCount).toFixed(2))
        : null,
      temperatura: g.temperaturaCount
        ? Number((g.temperaturaSum / g.temperaturaCount).toFixed(2))
        : null,
      muestras: g.muestras,
    }));
}

function parsearFechaClave(valor) {
  if (typeof valor !== "string") return null;
  const [parteFecha, parteHora] = valor.split(" ");
  const [anio, mes, dia] = parteFecha.split("-").map(Number);
  if (!anio || !mes || !dia) return null;

  if (parteHora) {
    const [hora, min] = parteHora.split(":").map(Number);
    return new Date(anio, mes - 1, dia, hora || 0, min || 0);
  }
  return new Date(anio, mes - 1, dia, 12, 0, 0);
}

function formatearEjeX(valor, rangoKey) {
  if (rangoKey === "dia" && typeof valor === "string" && valor.includes(" ")) {
    return valor.split(" ")[1];
  }
  const fecha = parsearFechaClave(valor);
  if (!fecha) return valor;
  return fecha.toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
  });
}

function formatearTituloTooltip(valor, rangoKey) {
  const fecha = parsearFechaClave(valor);
  if (!fecha) return valor;

  if (rangoKey === "dia") {
    return fecha.toLocaleString("es-MX", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  return fecha.toLocaleDateString("es-MX", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function ChartAreaInteractive() {
  const [timeRange, setTimeRange] = React.useState("semana");
  const [parametroFiltro, setParametroFiltro] = React.useState("todos");
  const [datos, setDatos] = React.useState([]);
  const [usandoRespaldo, setUsandoRespaldo] = React.useState(false);
  const [cargando, setCargando] = React.useState(true);
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    let cancelado = false;

    async function cargarHistoricos() {
      setCargando(true);
      setError(null);

      try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Mexico_City";

        let datosCargados = null;
        try {
          const res = await fetch(
            `${HOST_SERVER}/api/esp/historicos?rango=${encodeURIComponent(timeRange)}&tz=${encodeURIComponent(tz)}`
          );
          const contentType = res.headers.get("content-type") || "";
          if (res.ok && contentType.includes("application/json")) {
            const json = await res.json();
            if (Array.isArray(json?.datos)) {
              datosCargados = json.datos;
            }
          }
        } catch {
          // Si /api/esp/historicos no está disponible en el servidor remoto, pasamos al respaldo
        }

        if (datosCargados !== null) {
          if (!cancelado) {
            setDatos(datosCargados);
            setUsandoRespaldo(false);
          }
          return;
        }

        // Respaldo si el servidor remoto aún no tiene /api/esp/historicos
        const resFallback = await fetch(`${HOST_SERVER}/api/esp/traer-datos`);
        if (!resFallback.ok) {
          throw new Error("No se pudieron obtener los registros históricos.");
        }
        const jsonFallback = await resFallback.json();
        const lista = Array.isArray(jsonFallback.valor) ? jsonFallback.valor : [];
        if (!cancelado) {
          setDatos(agruparRegistrosLocal(lista, timeRange));
          setUsandoRespaldo(true);
        }
      } catch (err) {
        if (!cancelado) {
          console.error("Error cargando históricos:", err);
          setError("No fue posible cargar el historial desde la base de datos.");
        }
      } finally {
        if (!cancelado) {
          setCargando(false);
        }
      }
    }

    cargarHistoricos();
    const interval = setInterval(cargarHistoricos, 50000);
    return () => {
      cancelado = true;
      clearInterval(interval);
    };
  }, [timeRange]);

  const rangoActual = RANGOS.find((r) => r.key === timeRange) || RANGOS[1];
  const parametrosVisibles = React.useMemo(() => {
    if (parametroFiltro === "todos") return LISTA_PARAMETROS;
    const encontrado = PARAMETROS[parametroFiltro];
    return encontrado ? [encontrado] : LISTA_PARAMETROS;
  }, [parametroFiltro]);

  const resumenParametro = React.useMemo(() => {
    if (parametroFiltro === "todos" || datos.length === 0) return null;
    const valores = datos
      .map((d) => Number(d[parametroFiltro]))
      .filter((v) => !Number.isNaN(v));
    if (valores.length === 0) return null;

    const suma = valores.reduce((acc, v) => acc + v, 0);
    const totalMuestras = datos.reduce((acc, d) => acc + (Number(d.muestras) || 1), 0);
    return {
      promedio: (suma / valores.length).toFixed(2),
      minimo: Math.min(...valores).toFixed(2),
      maximo: Math.max(...valores).toFixed(2),
      muestras: totalMuestras,
    };
  }, [datos, parametroFiltro]);

  const totalMuestrasGeneral = React.useMemo(
    () => datos.reduce((acc, d) => acc + (Number(d.muestras) || 1), 0),
    [datos]
  );

  return (
    <Card className="w-full max-w-5xl mx-auto bg-white/95 backdrop-blur-md border border-white/20 shadow-2xl shadow-black/40">
      <CardHeader className="flex flex-col gap-4 border-b pb-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-xl text-gray-900">
              Históricos de Calidad del Agua
            </CardTitle>
            <CardDescription>
              {rangoActual.descripcion}
              {totalMuestrasGeneral > 0
                ? ` · ${totalMuestrasGeneral.toLocaleString()} lecturas registradas`
                : ""}
              {usandoRespaldo ? " · Respaldo (/traer-datos)" : ""}
            </CardDescription>
          </div>

          {/* Selector de período: Día, Semana, Mes */}
          <div
            role="group"
            aria-label="Filtrar por período"
            className="inline-flex rounded-lg border border-gray-200 bg-gray-100 p-1 self-start sm:self-auto"
          >
            {RANGOS.map((rango) => {
              const activo = timeRange === rango.key;
              return (
                <button
                  key={rango.key}
                  type="button"
                  onClick={() => setTimeRange(rango.key)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition cursor-pointer ${
                    activo
                      ? "bg-[#287b60] text-white shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {rango.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Filtros por parámetro: Todos, pH, Sólidos, Conductividad, Temperatura */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-gray-500 mr-1">Parámetro:</span>
          <button
            type="button"
            onClick={() => setParametroFiltro("todos")}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
              parametroFiltro === "todos"
                ? "bg-gray-900 text-white border-gray-900"
                : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
            }`}
          >
            Todos
          </button>

          {LISTA_PARAMETROS.map((param) => {
            const activo = parametroFiltro === param.key;
            return (
              <button
                key={param.key}
                type="button"
                onClick={() => setParametroFiltro(param.key)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                  activo
                    ? "bg-gray-900 text-white border-gray-900"
                    : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: param.color }}
                />
                {param.label}
              </button>
            );
          })}
        </div>

        {/* Resumen rápido cuando se filtra un parámetro */}
        {resumenParametro && PARAMETROS[parametroFiltro] && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <div className="rounded-lg bg-gray-50 border border-gray-100 px-3 py-2">
              <p className="text-[11px] text-gray-500">Promedio</p>
              <p className="text-sm font-semibold text-gray-900">
                {resumenParametro.promedio} {PARAMETROS[parametroFiltro].unit}
              </p>
            </div>
            <div className="rounded-lg bg-gray-50 border border-gray-100 px-3 py-2">
              <p className="text-[11px] text-gray-500">Mínimo</p>
              <p className="text-sm font-semibold text-gray-900">
                {resumenParametro.minimo} {PARAMETROS[parametroFiltro].unit}
              </p>
            </div>
            <div className="rounded-lg bg-gray-50 border border-gray-100 px-3 py-2">
              <p className="text-[11px] text-gray-500">Máximo</p>
              <p className="text-sm font-semibold text-gray-900">
                {resumenParametro.maximo} {PARAMETROS[parametroFiltro].unit}
              </p>
            </div>
            <div className="rounded-lg bg-gray-50 border border-gray-100 px-3 py-2">
              <p className="text-[11px] text-gray-500">Lecturas</p>
              <p className="text-sm font-semibold text-gray-900">
                {resumenParametro.muestras.toLocaleString()}
              </p>
            </div>
          </div>
        )}
      </CardHeader>

      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        {cargando && datos.length === 0 ? (
          <div className="flex h-[280px] items-center justify-center text-sm text-gray-500">
            Cargando históricos desde la base de datos...
          </div>
        ) : error ? (
          <div className="flex h-[280px] items-center justify-center text-sm text-red-600">
            {error}
          </div>
        ) : datos.length === 0 ? (
          <div className="flex h-[280px] items-center justify-center text-sm text-gray-500">
            No hay registros en la base de datos para este período.
          </div>
        ) : (
          <ChartContainer config={chartConfig} className="h-[280px] w-full">
            <AreaChart data={datos} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
              <defs>
                {LISTA_PARAMETROS.map((param) => (
                  <linearGradient
                    key={param.key}
                    id={`fill-${param.key}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor={param.color} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={param.color} stopOpacity={0.02} />
                  </linearGradient>
                ))}
              </defs>

              <CartesianGrid vertical={false} strokeDasharray="3 3" />

              <XAxis
                dataKey="fecha"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={24}
                tickFormatter={(value) => formatearEjeX(value, timeRange)}
              />

              {parametrosVisibles.map((param) => (
                <YAxis
                  key={param.key}
                  yAxisId={param.key}
                  hide={parametroFiltro === "todos"}
                  tickLine={false}
                  axisLine={false}
                  width={48}
                  domain={["auto", "auto"]}
                />
              ))}

              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    indicator="dot"
                    labelFormatter={(value) => formatearTituloTooltip(value, timeRange)}
                    formatter={(value, name) => {
                      const info = PARAMETROS[name];
                      const etiqueta = info ? info.label : name;
                      const unidad = info ? ` ${info.unit}` : "";
                      const valorTexto =
                        value === null || value === undefined ? "—" : `${value}${unidad}`;
                      return (
                        <div className="flex flex-1 items-center justify-between gap-4">
                          <span className="text-muted-foreground flex items-center gap-1.5">
                            <span
                              className="h-2 w-2 rounded-[2px]"
                              style={{ backgroundColor: info?.color || "#888" }}
                            />
                            {etiqueta}
                          </span>
                          <span className="text-foreground font-mono font-medium tabular-nums">
                            {valorTexto}
                          </span>
                        </div>
                      );
                    }}
                  />
                }
              />

              {parametrosVisibles.map((param) => (
                <Area
                  key={param.key}
                  yAxisId={param.key}
                  dataKey={param.key}
                  type="monotone"
                  fill={`url(#fill-${param.key})`}
                  stroke={param.color}
                  strokeWidth={2}
                  dot={
                    datos.length <= 2
                      ? { r: 4, fill: param.color, strokeWidth: 2, stroke: "#ffffff" }
                      : false
                  }
                  connectNulls
                />
              ))}

              <ChartLegend content={<ChartLegendContent />} />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}

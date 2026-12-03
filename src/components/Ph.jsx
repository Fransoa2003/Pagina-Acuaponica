import React from "react";
import { HOST_SERVER } from "@/config";
import { TrendingUp } from "lucide-react";
import { Label, PolarRadiusAxis, RadialBar, RadialBarChart } from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

export const Ph = () => {
  const [phdata, setPhData] = React.useState(0);
    
    // Límite visual: Si llega a 8 o más se marca rojo
    const color = phdata >= 8 ? '#F54927' : "var(--chart-2)";
  
    // --- FUNCIÓN PARA ENVIAR AL BACKEND ---
    async function enviarAlerta(valor) {
      try {
        // Enviamos el valor al backend siempre.
        // El backend decidirá si es alerta (si sube) o reset (si baja).
        await fetch(`${HOST_SERVER}/api/email/send-alert`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          // Enviamos la clave 'ph' que es la que espera tu ruta
          body: JSON.stringify({ ph: valor })
        });
      } catch (error) {
        console.error("Error reportando pH:", error);
      }
    }
  
    React.useEffect(() => {
      async function fetchData() {
        try {
          const respuesta = await fetch(`${HOST_SERVER}/api/esp/traer-datos`);
          if (!respuesta.ok) return;
  
          const dataJson = await respuesta.json();
          const datos = dataJson.valor;
  
          // Validamos que existan datos
          if (datos && Array.isArray(datos) && datos.length > 0) {
             // 2. Tomamos solo el último dato (el más reciente)
             const ultimoDato = datos[datos.length - 1];
             
             // Usamos el campo específico de tu base de datos: 'ph'
             const valorPh = Number(ultimoDato.ph);
  
             if (!isNaN(valorPh)) {
               setPhData(valorPh);
               
               // 3. Enviamos el dato al backend para gestionar la alerta
               enviarAlerta(valorPh);
             }
          }
        } catch (error) {
          console.error("Error fetching data:", error);
        }
      }
  
      fetchData(); // Ejecutar inmediatamente al cargar
      const interval = setInterval(fetchData, 50000); // Repetir cada 50s
      return () => clearInterval(interval);
    }, []);
  const PH_MAX = 10;
  const chartData = [
    { month: "actual", ph: phdata, PhMax: Math.max(0, PH_MAX - phdata) },
  ];

  const chartConfig = {
    ph: {
      label: "pH",
      color: color,
    },
    PhMax: {
      label: "PhMax",
      color: "var(--chart-1)",
    },
  };
  return (
    <Card className="flex flex-col max-w-sm w-full h-[150px] bg-[#FFFFFF] backdrop-blur-md border border-white/20 shadow-2xl shadow-black/40 ">
      <CardContent className="flex flex-1 items-center pb-0">
        <ChartContainer
          config={chartConfig}
          className="items-center justify-center mx-auto aspect-square w-full max-w-[180px]"
        >
          <RadialBarChart
            data={chartData}
            endAngle={180}
            innerRadius={80}
            outerRadius={130}
          >
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  hideLabel
                  formatter={(value, name, item) => {
                    const esMax = name === "PhMax";
                    const etiqueta = esMax ? "PhMax" : "pH";
                    const valorMostrado = esMax ? PH_MAX : phdata;
                    const indicadorColor = esMax
                      ? "var(--chart-1)"
                      : item?.payload?.fill || color;

                    return (
                      <div className="flex flex-1 items-center justify-between gap-4">
                        <span className="text-muted-foreground flex items-center gap-1.5">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                            style={{ backgroundColor: indicadorColor }}
                          />
                          {etiqueta}
                        </span>
                        <span className="text-foreground font-mono font-medium tabular-nums">
                          {valorMostrado}
                        </span>
                      </div>
                    );
                  }}
                />
              }
            />
            <PolarRadiusAxis tick={false} tickLine={false} axisLine={false}>
              <Label
                content={({ viewBox }) => {
                  if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                    return (
                      <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle">
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) - 16}
                          className="fill-black text-2xl font-bold"
                        >
                          {/* {totalVisitors.toLocaleString()} */}
                          {phdata}
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) + 10}
                          className="fill-black"
                        >
                          Ph
                        </tspan>
                      </text>
                    );
                  }
                  return null;
                }}
              />
            </PolarRadiusAxis>
            <RadialBar
              dataKey="PhMax"
              stackId="a"
              cornerRadius={5}
              fill="var(--chart-1)"
              className="stroke-transparent stroke-2"
            />
            <RadialBar
              dataKey="ph"
              fill={color}
              stackId="a"
              cornerRadius={5}
              className="stroke-transparent stroke-2"
            />
          </RadialBarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
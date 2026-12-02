import React, { useState } from "react";
import { Ph } from "./Ph";
import { Temperatura } from "./temperatura";
import { Conductividad } from "./conductividad";
import { Solidos } from "./solidos";
import img from "../assets/Sora-Logo.png";
import planta from "../assets/planta.jpg";
import { ChartAreaInteractive } from "./chartAreaInteractive";
import { NavLink, useNavigate } from "react-router-dom";
import { HOST_SERVER } from "@/config";

export const Dashboard = () => {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const navigate = useNavigate();
  const handleLogout = async () => {
    try {
      const res = await fetch(`${HOST_SERVER}/api/logout`, {
        method: "POST", 
        credentials: "include",
      });

      if (res.ok) {
        navigate("/");
      } else {
        alert("Error al cerrar sesión");
      }
    } catch (error) {
      console.error(error);
      alert("Error de conexión con el servidor");
    }
  };
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#c4fde5] to-[#efeae4]">
      {/* NAVBAR */}
      <nav className="relative bg-[#373737] after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-white/10 z-10">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
          <div className="relative flex min-h-16 items-center justify-between gap-2 py-2">
            {/* Logo */}
            <div className="flex flex-1 items-center justify-start min-w-0">
              <div className="flex shrink-0 items-center">
                <img
                  src={img}
                  alt="Your Company"
                  className="h-8 sm:h-10 w-auto"
                />
              </div>
              {/* Links */}
              <div className="ml-3 sm:ml-6">
                <div className="flex flex-wrap gap-1.5 sm:gap-4">
                  <NavLink
                    to="/dashboard"
                    className={({ isActive }) =>
                      `rounded-md px-2.5 py-1.5 sm:px-3 sm:py-2 text-xs sm:text-sm font-medium whitespace-nowrap ${
                        isActive
                          ? "bg-gray-950/50 text-white"
                          : "text-gray-300 hover:bg-white/5 hover:text-white"
                      }`
                    }
                  >
                    Centro de datos
                  </NavLink>
                  <NavLink
                    to="/about"
                    className={({ isActive }) =>
                      `rounded-md px-2.5 py-1.5 sm:px-3 sm:py-2 text-xs sm:text-sm font-medium whitespace-nowrap ${
                        isActive
                          ? "bg-gray-950/50 text-white"
                          : "text-gray-300 hover:bg-white/5 hover:text-white"
                      }`
                    }
                  >
                    Sobre nosotros
                  </NavLink>
                </div>
              </div>
            </div>

            {/* Perfil*/}
            <div className="flex shrink-0 items-center ml-2 sm:ml-6">
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center justify-center h-9 w-9 sm:h-10 sm:w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2"
                >
                  <span className="sr-only">Open user menu</span>
                  <img
                    className="h-9 w-9 sm:h-10 sm:w-10 rounded-full object-cover"
                    src={planta}
                    alt="User"
                  />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 origin-top-right rounded-md bg-gray-800 py-1 shadow-lg ring-1 ring-white/10 z-50">
                    <a
                      href="#"
                      onClick={handleLogout}
                      className="block px-4 py-2 text-sm text-gray-300 hover:bg-white/5"
                    >
                      Cerrar sesión
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Graficas de sensores*/}
      <div className="flex items-center justify-center p-3 sm:p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 w-full max-w-5xl justify-items-center">
          <Ph />
          <Temperatura />
          <Conductividad />
          <Solidos />
          
        </div>
        
      </div>
      <div className="justify-center p-3 sm:p-6">
      <ChartAreaInteractive />
      </div>
    </div>
  );
};

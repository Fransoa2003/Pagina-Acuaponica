import { NavLink } from "react-router-dom";
import styles from "./aboutUs.module.css";
import logo from "../assets/Sora-Logo.png";
import franciscoImg from "../assets/about/francisco.png";
import jesusImg from "../assets/about/jesus.png";
import vianiImg from "../assets/about/viani.png";
import giselaImg from "../assets/about/gisela.png";
import grupoImg from "../assets/about/grupo.jpg";

export const AboutUs = () => {
  const members = [
    {
      name: "Francisco Eduardo Vazquez Carvajal",
      role: "Estudiante en Ingeniería en Informática",
      img: franciscoImg,
    },
    {
      name: "Jesús Emmanuel López Ramírez",
      role: "Estudiante en Ingeniería en Informática",
      img: jesusImg,
      imgStyle: {
        objectPosition: "50% 85%",
        transform: "scale(1.35)",
        transformOrigin: "50% 60%",
      },
    },
    {
      name: "Viani Anabell Sánchez Hernández",
      role: "Estudiante de Ingeniería en Innovación Agrícola Sustentable",
      img: vianiImg,
      imgStyle: {
        objectPosition: "50% 48%",
        transform: "scale(1.2)",
        transformOrigin: "50% 25%",
      },
    },
    {
      name: "Gisela Ramírez Pimentel",
      role: "Maestra · Maestría en Sistemas Computacionales y Maestría en Internet de las Cosas (IoT)",
      img: giselaImg,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="relative bg-[#373737] after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-white/10 z-10">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
          <div className="relative flex min-h-16 items-center justify-between gap-2 py-2">
            <div className="flex flex-1 items-center justify-start min-w-0">
              <div className="flex shrink-0 items-center">
                <img src={logo} alt="Sora" className="h-8 sm:h-10 w-auto" />
              </div>
              <div className="ml-3 sm:ml-6 flex flex-wrap gap-1.5 sm:gap-4">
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
        </div>
      </nav>

      <section className={styles.container}>
        <h1 className={styles.title}>Sobre Nosotros</h1>
        <p className={styles.subtitle}>
          Conoce al equipo detrás del sistema de monitoreo de calidad del agua.
        </p>

        <div className={styles.grid}>
          {members.map((m, i) => (
            <div key={i} className={styles.card}>
              <div className={styles.imgWrapper}>
                <img
                  src={m.img}
                  alt={m.name}
                  className={styles.photo}
                  style={m.imgStyle}
                />
              </div>
              <h2 className={styles.name}>{m.name}</h2>
              <p className={styles.role}>{m.role}</p>
            </div>
          ))}
        </div>

        <div className={styles.groupSection}>
          <img src={grupoImg} alt="Equipo completo" className={styles.groupPhoto} />
        <div className={styles.thanksBox}>
          <h2 className={styles.thanksTitle}>Agradecimientos</h2>
          <p className={styles.thanks}>
            Queremos expresar nuestro más sincero agradecimiento a nuestra maestra{" "}
            <strong>Gisela Ramírez Pimentel</strong> por su guía, dedicación y apoyo
            incondicional durante todo el desarrollo de este proyecto. Su conocimiento
            y compromiso fueron fundamentales para lograr los objetivos planteados.
          </p>
          <p className={styles.thanks}>
            Este proyecto es el resultado del trabajo en equipo, el esfuerzo conjunto
            y las ganas de aprender de cada uno de nosotros. ¡Gracias a todos por
            hacer esto posible!
          </p>
          </div>
        </div>
      </section>
    </div>
  );
};

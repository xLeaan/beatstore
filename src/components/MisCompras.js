import { useEffect, useState } from "react";
import "../styles/PagoConfirmado.css";
import { LuArrowLeft } from "react-icons/lu";
import { useUser } from "../context/UserContext";
import { getMisCompras } from "../services/pagoService";
import { BeatsComprados } from "./BeatsComprados";

// Traduce el error de /api/wompi/compras a un mensaje para el usuario
const mensajeDeError = (err) => {
  if (err instanceof TypeError) {
    // fetch lanza TypeError cuando no hay conexión con el servidor
    return "No pudimos conectarnos con la tienda. Revisa tu conexión e inténtalo de nuevo.";
  }
  switch (err.status) {
    case 401:
      return "Tu sesión expiró. Vuelve a iniciar sesión para ver tus compras.";
    case 404:
      return "Tus compras no están disponibles en este momento. Inténtalo de nuevo en unos minutos.";
    default:
      return err.mensajeServidor || "No pudimos cargar tus compras. Inténtalo de nuevo más tarde.";
  }
};

export const MisCompras = ({ setActiveHeaderComponent }) => {
  const { user } = useUser();
  const [compras, setCompras] = useState(null);
  const [error, setError] = useState(null); // { mensaje, status }
  const [intento, setIntento] = useState(0);

  const token = user?.session?.access_token;

  useEffect(() => {
    if (!token) return;
    let cancelado = false;
    setCompras(null);
    setError(null);
    getMisCompras()
      .then((datos) => !cancelado && setCompras(datos))
      .catch((err) => !cancelado && setError({ mensaje: mensajeDeError(err), status: err.status }));
    return () => {
      cancelado = true;
    };
  }, [token, intento]);

  const fecha = (iso) =>
    new Date(iso).toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="page mis-compras">
      <div className="page-head">
        <button className="volver-link" onClick={() => setActiveHeaderComponent(null)}>
          <LuArrowLeft /> Volver a beats
        </button>
        <div className="eyebrow" style={{ marginTop: 24 }}>
          <b>[{compras ? String(compras.length).padStart(2, "0") : "··"}]</b> Mis compras
        </div>
        <h1 className="display">Tus beats.</h1>
      </div>

      {!user && (
        <div className="card pago-card">
          <div className="pago-mensaje">
            <p>Inicia sesión para ver y descargar tus compras.</p>
            <button className="btn btn-primary" onClick={() => setActiveHeaderComponent("Perfil")}>
              Iniciar sesión →
            </button>
          </div>
        </div>
      )}

      {user && error && (
        <div className="card pago-card">
          <div className="pago-mensaje" role="alert">
            <p>{error.mensaje}</p>
            {error.status === 401 ? (
              <button className="btn btn-primary" onClick={() => setActiveHeaderComponent("Perfil")}>
                Iniciar sesión →
              </button>
            ) : (
              <button className="btn" onClick={() => setIntento((n) => n + 1)}>
                Reintentar
              </button>
            )}
          </div>
        </div>
      )}

      {user && !error && !compras && (
        <div className="card pago-card">
          <p className="pago-mensaje">Cargando tus compras…</p>
        </div>
      )}

      {compras && compras.length === 0 && (
        <div className="card pago-card">
          <p className="pago-mensaje">Todavía no has comprado beats.</p>
        </div>
      )}

      {compras?.map((pedido) => (
        <section key={pedido.referencia} className="card pago-card compra-card">
          <div className="eyebrow compra-fecha">{fecha(pedido.fecha)}</div>
          <BeatsComprados pedido={pedido} />
        </section>
      ))}
    </div>
  );
};

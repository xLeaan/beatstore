import { useEffect, useState } from "react";
import "../styles/PagoConfirmado.css";
import { LuArrowLeft } from "react-icons/lu";
import { useUser } from "../context/UserContext";
import { getPedidoWompi } from "../services/pagoService";
import { BeatsComprados } from "./BeatsComprados";

// Mientras Wompi no tenga una respuesta final (PSE, Nequi...), se vuelve a preguntar
const INTERVALO_MS = 4000;
const MAX_INTENTOS = 30; // ~2 minutos

const TEXTOS = {
  APPROVED: { eyebrow: "Pago aprobado", titulo: "Tus beats están listos." },
  PENDING: { eyebrow: "Pago en proceso", titulo: "Estamos confirmando tu pago." },
  DECLINED: { eyebrow: "Pago rechazado", titulo: "No se pudo completar el pago." },
  VOIDED: { eyebrow: "Pago anulado", titulo: "Este pago fue anulado." },
  ERROR: { eyebrow: "Error en el pago", titulo: "Hubo un problema con el pago." },
  MONTO_INVALIDO: { eyebrow: "Pago en revisión", titulo: "Necesitamos revisar tu pago." },
};

export const PagoConfirmado = ({ transaccionId, onSalir, onIniciarSesion, onVerCompras }) => {
  const { user } = useUser();
  const [pedido, setPedido] = useState(null);
  const [error, setError] = useState("");
  const [agotado, setAgotado] = useState(false);

  const token = user?.session?.access_token;

  useEffect(() => {
    setPedido(null);
    setError("");
    setAgotado(false);

    if (!transaccionId) {
      setError("No encontramos la información del pago.");
      return;
    }
    // Sin sesión no se consulta: el pedido solo se muestra a su dueño
    if (!token) return;

    let cancelado = false;
    let temporizador;

    const consultar = async (intento) => {
      try {
        const datos = await getPedidoWompi(transaccionId);
        if (cancelado) return;
        setPedido(datos);
        if (datos.estado === "PENDING") {
          if (intento < MAX_INTENTOS) temporizador = setTimeout(() => consultar(intento + 1), INTERVALO_MS);
          else setAgotado(true);
        }
      } catch (err) {
        if (!cancelado) setError(err.message);
      }
    };

    consultar(1);
    return () => {
      cancelado = true;
      clearTimeout(temporizador);
    };
  }, [transaccionId, token]);

  const sinSesion = !user && !error;
  const estado = pedido?.estado;
  const textos = sinSesion
    ? { eyebrow: "Cuenta", titulo: "Inicia sesión para ver tu compra." }
    : error
      ? { eyebrow: "Error", titulo: "Algo salió mal." }
      : TEXTOS[estado] || { eyebrow: "Pago", titulo: "Consultando tu pago…" };

  return (
    <div className="page pago-confirmado">
      <div className="page-head">
        <button className="volver-link" onClick={onSalir}>
          <LuArrowLeft /> Volver a beats
        </button>
        <div className="eyebrow" style={{ marginTop: 24 }}>
          <b>[{error ? "!" : estado === "APPROVED" ? "OK" : "··"}]</b> {textos.eyebrow}
        </div>
        <h1 className="display">{textos.titulo}</h1>
      </div>

      <div className="card pago-card">
        {sinSesion && (
          <div className="pago-mensaje">
            <p>Tus descargas están ligadas a la cuenta con la que pagaste.</p>
            <button className="btn btn-primary" onClick={onIniciarSesion}>
              Iniciar sesión →
            </button>
          </div>
        )}

        {error && <p className="pago-mensaje">{error}</p>}

        {!sinSesion && !error && !pedido && (
          <p className="pago-mensaje">Consultando el estado del pago con Wompi…</p>
        )}

        {!error && estado === "PENDING" && (
          <p className="pago-mensaje">
            {agotado
              ? "Tu banco aún no confirma el pago. Cuando se apruebe, tus beats aparecerán en Mis compras."
              : "Esto puede tardar unos segundos. No cierres esta página."}
          </p>
        )}

        {!error && (estado === "DECLINED" || estado === "VOIDED" || estado === "ERROR") && (
          <p className="pago-mensaje">No se hizo ningún cobro por estos beats. Puedes volver a intentarlo desde el carrito.</p>
        )}

        {!error && estado === "MONTO_INVALIDO" && (
          <p className="pago-mensaje">
            El monto pagado no coincide con el del pedido. Escríbenos con la referencia{" "}
            <code>{pedido.referencia}</code> y lo revisamos.
          </p>
        )}

        {pedido && !error && <BeatsComprados pedido={pedido} />}

        {estado === "APPROVED" && (
          <p className="pago-nota">
            Estos beats quedan en{" "}
            <button className="pago-enlace" onClick={onVerCompras}>Mis compras</button>
            : puedes descargarlos de nuevo cuando quieras.
          </p>
        )}
      </div>
    </div>
  );
};

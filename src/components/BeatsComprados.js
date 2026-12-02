import { LuDownload } from "react-icons/lu";
import "../styles/PagoConfirmado.css";

// Lista de beats de un pedido. Si está aprobado, muestra imagen y botón de descarga.
export const BeatsComprados = ({ pedido }) => {
  const aprobado = pedido.estado === "APPROVED";

  return (
    <>
      <ul className="pago-lista">
        {pedido.beats.map((beat, i) => (
          <li key={beat.id_beat} className="pago-item">
            <span className="pago-item-num">{String(i + 1).padStart(2, "0")}</span>
            {aprobado && (
              <img src={beat.imagen_beat || "/unnamed.png"} alt={beat.nombre_beat} className="pago-item-image" />
            )}
            <div className="pago-item-info">
              <span className="pago-item-name">{beat.nombre_beat}</span>
              <span className="pago-item-sub">${Number(beat.precio).toLocaleString("es-CO")} COP</span>
            </div>
            {aprobado &&
              (beat.descarga ? (
                <a className="btn btn-primary pago-descargar" href={beat.descarga} download>
                  <LuDownload /> Descargar
                </a>
              ) : (
                <span className="pago-item-sub">No disponible, contáctanos</span>
              ))}
          </li>
        ))}
      </ul>

      <div className="pago-pie">
        <span>Ref. {pedido.referencia}</span>
        <span>
          Total ${Number(pedido.total).toLocaleString("es-CO")} {pedido.moneda}
        </span>
      </div>
    </>
  );
};

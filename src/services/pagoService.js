// adminFetch envía el token de la sesión guardada; sirve para cualquier usuario,
// no solo admins (el backend decide qué permisos exige cada ruta).
import { adminFetch } from "./adminFetch";

// Crea el pedido a nombre del usuario y devuelve lo que necesita el widget de Wompi
export function crearPagoWompi(beatIds) {
  return adminFetch("/api/wompi/firma", { method: "POST", body: { beatIds } });
}

// Estado de un pedido del usuario (y enlaces de descarga si está aprobado)
export function getPedidoWompi(transaccionId) {
  return adminFetch(`/api/wompi/pedido/${encodeURIComponent(transaccionId)}`);
}

// Compras aprobadas del usuario, con enlaces de descarga nuevos
export function getMisCompras() {
  return adminFetch("/api/wompi/compras");
}

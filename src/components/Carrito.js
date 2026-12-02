import React, { useState } from "react";
import "../styles/Carrito.css";
import { LuArrowLeft, LuTrash2 } from "react-icons/lu";
import { useCart } from "../context/CartContext";
import { useUser } from "../context/UserContext";
import { crearPagoWompi } from "../services/pagoService";

export const Carrito = ({ setActiveHeaderComponent }) => {
  const { cartItems, removeFromCart } = useCart();
  const { user } = useUser();
  const total = cartItems.reduce((acc, item) => acc + (Number(item.precio) || 0), 0);

  const [pagando, setPagando] = useState(false);
  const [errorPago, setErrorPago] = useState("");

  const pagarConWompi = async () => {
    // Las compras quedan ligadas a la cuenta: solo su dueño puede descargarlas
    if (!user) {
      setActiveHeaderComponent("Perfil");
      return;
    }
    if (!window.WidgetCheckout) {
      setErrorPago("No se pudo cargar la pasarela de pago. Recarga la página.");
      return;
    }

    setPagando(true);
    setErrorPago("");
    try {
      // El backend calcula el total con los precios reales, crea el pedido y firma la transacción
      const datos = await crearPagoWompi(cartItems.map((item) => item.id_beat));

      const checkout = new window.WidgetCheckout({
        currency: datos.currency,
        amountInCents: datos.amountInCents,
        reference: datos.reference,
        publicKey: datos.publicKey,
        signature: { integrity: datos.integrity },
        redirectUrl: `${window.location.origin}/pago-confirmado`,
        customerData: {
          email: user.email,
          fullName: [user.nombre, user.apellido].filter(Boolean).join(" "),
        },
      });

      // Si el widget termina sin redirigir, llevamos al usuario a la confirmación nosotros
      checkout.open((resultado) => {
        const id = resultado?.transaction?.id;
        if (id) window.location.assign(`/pago-confirmado?id=${encodeURIComponent(id)}`);
      });
    } catch (err) {
      setErrorPago(err.message);
    } finally {
      setPagando(false);
    }
  };


  return (
    <div className="page container-carrito">
      <div className="page-head">
        <button className="volver-link" onClick={() => setActiveHeaderComponent(null)}>
          <LuArrowLeft /> Volver a beats
        </button>
        <div className="eyebrow" style={{ marginTop: 24 }}>
          <b>[{String(cartItems.length).padStart(2, "0")}]</b> Checkout
        </div>
        <h1 className="display">Tu carrito.</h1>
      </div>

      <div className="carrito-grid">
        <div className="card carrito-lista-card">
          {cartItems.length > 0 ? (
            <ul className="lista-carrito">
              {cartItems.map((item, i) => (
                <li key={item.id_beat} className="cart-item">
                  <span className="cart-item-num">{String(i + 1).padStart(2, "0")}</span>
                  <img
                    src={item.imagen_beat || "/unnamed.png"}
                    alt={item.nombre_beat}
                    className="cart-item-image"
                  />
                  <div className="cart-item-info">
                    <span className="cart-item-name">{item.nombre_beat}</span>
                    <span className="cart-item-sub">Licencia de beat</span>
                  </div>
                  <span className="cart-item-price">${Number(item.precio).toLocaleString("es-CO")}</span>
                  <button
                    className="remove-btn"
                    onClick={() => removeFromCart(item.id_beat)}
                    aria-label={`Quitar ${item.nombre_beat}`}
                  >
                    <LuTrash2 />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="carrito-vacio">Tu carrito está vacío</p>
          )}
        </div>

        <aside className="card resumen">
          <div className="eyebrow">Resumen</div>
          <div className="resumen-fila">
            <span>Beats</span>
            <span>{cartItems.length}</span>
          </div>
          <div className="resumen-fila">
            <span>Impuestos</span>
            <span>$0</span>
          </div>
          <div className="total-carrito">
            <span>Total</span>
            <span>${total.toLocaleString("es-CO")} <small>COP</small></span>
          </div>

          <button
            className="btn btn-primary btn-block pagar-btn"
            onClick={pagarConWompi}
            disabled={cartItems.length === 0 || pagando}
          >
            {pagando ? "Preparando pago…" : user ? "Ir al pago →" : "Inicia sesión para pagar →"}
          </button>

          {!user && cartItems.length > 0 && (
            <p className="carrito-aviso">Tus compras quedan en tu cuenta para descargarlas cuando quieras.</p>
          )}

          {errorPago && <p className="carrito-error" role="alert">{errorPago}</p>}

          <button
            className="btn btn-block volver-btn"
            onClick={() => setActiveHeaderComponent(null)}
          >
            Seguir comprando
          </button>
        </aside>
      </div>
    </div>
  );
};

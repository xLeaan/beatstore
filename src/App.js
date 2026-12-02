import React, { useState } from "react";
import { Header } from "./components/Header";
import { SideBar } from "./components/SideBar";
import { Beats } from "./components/Beats";
import { Shows } from "./components/Shows";
import { Acerca } from "./components/Acerca";
import { Perfil } from "./components/Perfil";
import { Carrito } from "./components/Carrito";
import { Admin } from "./components/Admin";
import { PagoConfirmado } from "./components/PagoConfirmado";
import { MisCompras } from "./components/MisCompras";
import { CartProvider } from "./context/CartContext";
import "./App.css";


const App = () => {
  const [menuOpen, setMenuOpen] = useState(true);
  const [activeView, setActiveView] = useState("Beats");
   const [activeHeaderComponent, setActiveHeaderComponent] = useState(null);

  // Wompi redirige a /pago-confirmado?id=<transacción> al terminar el pago
  const [transaccionPago, setTransaccionPago] = useState(() =>
    window.location.pathname === "/pago-confirmado"
      ? new URLSearchParams(window.location.search).get("id") || ""
      : null
  );

  // Cierra la vista de pago (y limpia la URL) al navegar a cualquier otra sección
  const dejarPago = () => {
    if (transaccionPago === null) return;
    window.history.replaceState(null, "", "/");
    setTransaccionPago(null);
  };

  const salirDePago = () => {
    dejarPago();
    irAlInicio();
  };

  const cambiarVista = (vista) => {
    dejarPago();
    setActiveView(vista);
  };

  // Perfil, carrito o compras se muestran encima de la vista de pago sin cerrarla:
  // así, tras iniciar sesión desde la confirmación, se vuelve a ella.
  // Ir al inicio (null) sí la cierra.
  const abrirHeader = (componente) => {
    if (componente === null) dejarPago();
    setActiveHeaderComponent(componente);
  };

  const verCompras = () => {
    dejarPago();
    setActiveHeaderComponent("Compras");
  };

  const toggleMenu = () => setMenuOpen(!menuOpen);

  // Vuelve al inicio, en la sección de Beats
  const irAlInicio = () => {
    setActiveView("Beats");
    setActiveHeaderComponent(null);
  };

  const renderContent = () => {
    switch (activeView) {
      case "Beats":
        return <Beats />;
      case "Shows":
        return <Shows />;
      case "Acerca":
        return <Acerca />;
      case "Admin":
        return <Admin />;
      default:
        return <Beats />;
    }
  };

   const renderHeaderContent = () => {
    switch (activeHeaderComponent) {
      case "Perfil":
        return <Perfil setActiveHeaderComponent={setActiveHeaderComponent} irAlInicio={irAlInicio} />;
      case "Carrito":
        return <Carrito setActiveHeaderComponent={setActiveHeaderComponent} />
      case "Compras":
        return <MisCompras setActiveHeaderComponent={setActiveHeaderComponent} />
      default:
        return null;
    }
  };

  return (
    <CartProvider>
    <div className="app-shell">
      <Header 
        toggleMenu={toggleMenu}  
        setActiveHeaderComponent={abrirHeader}
        activeHeaderComponent={activeHeaderComponent}
      />

      <div className="app-body">
        {!activeHeaderComponent && menuOpen && <SideBar activeView={activeView} setActiveView={cambiarVista} />}
        <main className="app-main">
          {activeHeaderComponent
            ? renderHeaderContent()
            : transaccionPago !== null
              ? <PagoConfirmado
                  transaccionId={transaccionPago}
                  onSalir={salirDePago}
                  onIniciarSesion={() => setActiveHeaderComponent("Perfil")}
                  onVerCompras={verCompras}
                />
              : renderContent()}
        </main>
      </div>
    </div>
    </CartProvider>
  );
};

export default App;

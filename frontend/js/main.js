// =============================
// CONFIGURACION
// =============================
const API = "http://localhost:3000/api";

let selServicios = [];
let selProductos = [];
let selProfesional = null;

// =============================
// INICIALIZAR TODO
// =============================
document.addEventListener("DOMContentLoaded", () => {
  cargarServicios();
  cargarProductos();
  cargarProfesionales();

  // Escuchamos cambios en el input del cliente
  document.getElementById("input-cliente").addEventListener("input", validarBoton);

  // Escuchamos click en generar ticket
  const btnGenerar = document.getElementById("btn-generar");
  btnGenerar.addEventListener("click", generarTicket);
});


// ======================================================
// HABILITAR/DESHABILITAR BOTON
// - Nombre y al menos un servicio son obligatorios
// - Productos y profesional son opcionales
// ======================================================
function validarBoton() {
  const nombre = document.getElementById("input-cliente").value.trim();
  const btn = document.getElementById("btn-generar");

  // Nombre + al menos 1 servicio
  btn.disabled = !(nombre && selServicios.length > 0);
}

// ======================================================
// 1) CARGAR SERVICIOS DESDE API
//   - Solo 1 servicio por categoria
//   - Servicio obligatorio
// ======================================================
async function cargarServicios() {
  try {
    const res = await fetch(`${API}/servicios`);
    const servicios = await res.json();

    const cont = document.getElementById("lista-servicios");

    servicios.forEach(serv => {
      if (!serv.activo) return;

      const card = document.createElement("div");
      card.className = "card";
      card.dataset.cat = serv.categoriaServicio;

      card.innerHTML = `
        <img src="http://localhost:3000/uploads/${serv.imagen}">
        <h4>${serv.nombreServicio}</h4>
        <p>$${serv.precioBase}</p>
      `;

      card.addEventListener("click", () => {
        const categoria = serv.categoriaServicio;

        // Si ya estaba seleccionado, lo quitamos
        if (card.classList.contains("selected")) {
          card.classList.remove("selected");
          selServicios = selServicios.filter(s => s.id !== serv.id);
          validarBoton();
          return;
        }

        // Solo 1 servicio por categoria: quitamos otros de esa categoria
        document.querySelectorAll("#lista-servicios .card").forEach(c => {
          if (c.dataset.cat === categoria) {
            c.classList.remove("selected");
          }
        });

        // Quitamos servicios de esa categoria del array
        selServicios = selServicios.filter(s => s.categoriaServicio !== categoria);

        // Seleccionamos el nuevo
        card.classList.add("selected");
        selServicios.push(serv);

        validarBoton();
      });

      cont.appendChild(card);
    });

  } catch (error) {
    console.error("Error cargando servicios:", error);
  }
}

// ======================================================
// 2) CARGAR PRODUCTOS
//   - Productos opcionales, se pueden elegir varios
// ======================================================
async function cargarProductos() {
  try {
    const res = await fetch(`${API}/productos`);
    const productos = await res.json();

    const cont = document.getElementById("lista-productos");

    productos.forEach(prod => {
      if (!prod.activo) return;

      const card = document.createElement("div");
      card.className = "card";
      card.dataset.cat = prod.categoria;

      card.innerHTML = `
        <img src="http://localhost:3000/uploads/${prod.imagen}">
        <h4>${prod.nombreProducto}</h4>
        <p>$${prod.precio}</p>
      `;

      // Se pueden elegir o quitar libremente
      card.addEventListener("click", () => {
        card.classList.toggle("selected");

        if (card.classList.contains("selected")) {
          selProductos.push(prod);
        } else {
          selProductos = selProductos.filter(p => p.id !== prod.id);
        }

        // Productos no son obligatorios, pero podemos actualizar el boton igual
        validarBoton();
      });

      cont.appendChild(card);
    });

  } catch (error) {
    console.error("Error cargando productos:", error);
  }
}

// ======================================================
// 3) CARGAR PROFESIONALES
//   - Profesional opcional
//   - Seleccion unica con deseleccion al volver a clickear
// ======================================================
async function cargarProfesionales() {
  try {
    const res = await fetch(`${API}/profesionales`);
    const profesionales = await res.json();

    const cont = document.getElementById("lista-profesionales");

    profesionales.forEach(prof => {
      const card = document.createElement("div");
      card.className = "card";

      card.innerHTML = `
        <img src="http://localhost:3000/uploads/${prof.fotoUsuario || "default.png"}">
        <h4>${prof.nombreUsuario}</h4>
      `;

      card.addEventListener("click", () => {
        // Si ya estaba seleccionado, lo deseleccionamos
        if (card.classList.contains("selected")) {
          card.classList.remove("selected");
          selProfesional = null;
          return;
        }

        // Si no, limpiamos otros y seleccionamos este
        document.querySelectorAll("#lista-profesionales .card")
          .forEach(c => c.classList.remove("selected"));

        card.classList.add("selected");
        selProfesional = prof;
      });

      cont.appendChild(card);
    });

  } catch (error) {
    console.error("Error cargando profesionales:", error);
  }
}

// ======================================================
// 4) GENERAR TICKET (visual + backend)
// ======================================================
async function generarTicket() {
  const nombre = document.getElementById("input-cliente").value.trim();
  const estado = document.getElementById("mensaje-estado");
  const ticketBox = document.getElementById("ticket-preview");

  // Validacion de seguridad por las dudas
  if (!nombre || selServicios.length === 0) {
    estado.textContent = "Debes ingresar tu nombre y al menos un servicio.";
    estado.style.color = "red";
    return;
  }

  // Ticket visual
  ticketBox.innerHTML = `
    <div class="ticket-card">
      <h3>Ticket previo</h3>
      <p><strong>Cliente:</strong> ${nombre}</p>
      <p><strong>Profesional:</strong> ${selProfesional?.nombreUsuario || "Cualquiera"}</p>
      <p><strong>Servicios:</strong> ${selServicios.map(s => s.nombreServicio).join(", ")}</p>
      <p><strong>Productos:</strong> ${
        selProductos.length > 0
          ? selProductos.map(p => p.nombreProducto).join(", ")
          : "Ninguno"
      }</p>
    </div>
  `;
  ticketBox.classList.remove("ticket-oculto");

  // Armar body para backend
  const body = {
    cliente: nombre,
    servicios: selServicios.map(s => s.id),
    productos: selProductos.map(p => p.id),
    profesional: selProfesional?.id || null
  };

  try {
    const res = await fetch("http://localhost:3000/totem/crear-ticket", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(body)
    });

    const json = await res.json();
    console.log("Respuesta totem:", json);

    // Si el backend no devuelve ticketId, mostramos error claro
    if (!res.ok || !json.ticketId) {
      estado.textContent = json.error || "No se pudo generar el ticket.";
      estado.style.color = "red";
      return;
    }

    estado.textContent = "Ticket generado. Numero " + json.ticketId;
    estado.style.color = "green";

  } catch (error) {
    console.error("Error al crear ticket:", error);
    estado.textContent = "Error inesperado.";
    estado.style.color = "red";
  }
}

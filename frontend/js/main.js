// =============================
//      CONFIGURACION
// =============================
const API = "http://localhost:3000/api";

let selServicios = [];
let selProductos = [];
let selProfesional = null;

// =============================
//      INICIALIZAR TODO
// =============================
document.addEventListener("DOMContentLoaded", () => {
  cargarServicios();
  cargarProductos();
  cargarProfesionales();

  document.getElementById("input-cliente")
    .addEventListener("input", actualizarVistaTicket);

  document.getElementById("btn-generar")
    .addEventListener("click", generarTicket);
});


// ======================================================
// CALCULAR SUBTOTAL
// ======================================================
function calcularSubtotal() {
  const totalServicios = selServicios.reduce((acc, s) => acc + s.precioBase, 0);
  const totalProductos = selProductos.reduce((acc, p) => acc + p.precio, 0);
  return totalServicios + totalProductos;
}


// ======================================================
// ACTUALIZAR TICKET EN VIVO
// ======================================================
function actualizarVistaTicket() {
  const ticketBox = document.getElementById("ticket-preview");
  const nombre = document.getElementById("input-cliente").value.trim();
  const subtotal = calcularSubtotal();

  ticketBox.innerHTML = `
    <div class="ticket-card">
      <h3>Ticket previo</h3>
      
      <p><strong>Cliente:</strong> ${nombre || "(sin nombre)"}</p>
      <p><strong>Profesional:</strong> ${selProfesional?.nombreUsuario || "Cualquiera"}</p>
      
      <p><strong>Servicios:</strong> ${
        selServicios.length > 0
          ? selServicios.map(s => `${s.nombreServicio} ($${s.precioBase})`).join("<br>")
          : "(ninguno)"
      }</p>

      <p><strong>Productos:</strong> ${
        selProductos.length > 0
          ? selProductos.map(p => `${p.nombreProducto} ($${p.precio})`).join("<br>")
          : "(ninguno)"
      }</p>

      <hr>
      <p><strong>Subtotal:</strong> $${subtotal}</p>
    </div>
  `;

  ticketBox.classList.remove("ticket-oculto");
  validarBoton();
}


// ======================================================
// HABILITAR / DESHABILITAR BOTON
// ======================================================
function validarBoton() {
  const nombre = document.getElementById("input-cliente").value.trim();
  const btn = document.getElementById("btn-generar");

  btn.disabled = !(nombre && selServicios.length > 0);
}



// ======================================================
// 1) CARGAR SERVICIOS – selección única por categoría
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

        if (card.classList.contains("selected")) {
          card.classList.remove("selected");
          selServicios = selServicios.filter(s => s.id !== serv.id);
          actualizarVistaTicket();
          return;
        }

        document.querySelectorAll("#lista-servicios .card").forEach(c => {
          if (c.dataset.cat === categoria) c.classList.remove("selected");
        });

        selServicios = selServicios.filter(s => s.categoriaServicio !== categoria);

        card.classList.add("selected");
        selServicios.push(serv);

        actualizarVistaTicket();
      });

      cont.appendChild(card);
    });

  } catch (error) {
    console.error("Error cargando servicios:", error);
  }
}



// ======================================================
// 2) CARGAR PRODUCTOS – selección única por categoría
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

      card.addEventListener("click", () => {
        const categoria = prod.categoria;

        if (card.classList.contains("selected")) {
          card.classList.remove("selected");
          selProductos = selProductos.filter(p => p.id !== prod.id);
          actualizarVistaTicket();
          return;
        }

        document.querySelectorAll("#lista-productos .card").forEach(c => {
          if (c.dataset.cat === categoria) c.classList.remove("selected");
        });

        selProductos = selProductos.filter(p => p.categoria !== categoria);

        card.classList.add("selected");
        selProductos.push(prod);

        actualizarVistaTicket();
      });

      cont.appendChild(card);
    });

  } catch (error) {
    console.error("Error cargando productos:", error);
  }
}



// ======================================================
// 3) CARGAR PROFESIONALES – selección única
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
        if (card.classList.contains("selected")) {
          card.classList.remove("selected");
          selProfesional = null;
          actualizarVistaTicket();
          return;
        }

        document.querySelectorAll("#lista-profesionales .card")
          .forEach(c => c.classList.remove("selected"));

        card.classList.add("selected");
        selProfesional = prof;

        actualizarVistaTicket();
      });

      cont.appendChild(card);
    });

  } catch (error) {
    console.error("Error cargando profesionales:", error);
  }
}



// ======================================================
// 4) GENERAR TICKET – enviar al backend
// ======================================================
async function generarTicket() {
  const nombre = document.getElementById("input-cliente").value.trim();
  const estado = document.getElementById("mensaje-estado");
  const btnGenerar = document.getElementById("btn-generar");

  btnGenerar.disabled = true;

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

    if (!res.ok || !json.ticketId) {
      estado.textContent = json.error || "No se pudo generar el ticket.";
      estado.style.color = "red";
      btnGenerar.disabled = false;
      return;
    }

    estado.textContent = "✔ Ticket generado: #" + json.ticketId;
    estado.style.color = "green";

    limpiarTodo();

  } catch (error) {
    estado.textContent = "Error inesperado.";
    estado.style.color = "red";
    btnGenerar.disabled = false;
  }
}



// ======================================================
// LIMPIAR TODO PARA EL SIGUIENTE CLIENTE
// ======================================================
function limpiarTodo() {
  selServicios = [];
  selProductos = [];
  selProfesional = null;

  document.getElementById("input-cliente").value = "";

  document.querySelectorAll(".card").forEach(card =>
    card.classList.remove("selected")
  );

  document.getElementById("ticket-preview").classList.add("ticket-oculto");

  document.getElementById("btn-generar").disabled = true;
}

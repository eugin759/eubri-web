/*
 * EUBRI - configuración de contacto y navegación.
 * Sustituye los valores de ejemplo antes de publicar el sitio.
 */
const EUBRI_CONFIG = {
  // Formato internacional, solo números. México: 52 + número de 10 dígitos.
  whatsappNumber: "523311492540",
  // Correo empresarial que quieres mostrar públicamente.
  email: "contacto@eubri.mx"
};

const isConfiguredPhone = /^\d{10,15}$/.test(EUBRI_CONFIG.whatsappNumber);
const isConfiguredEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(EUBRI_CONFIG.email)
  && !EUBRI_CONFIG.email.startsWith("TU_CORREO");

document.querySelectorAll("[data-whatsapp]").forEach((link) => {
  const message = link.dataset.whatsappMessage
    || "Hola, me gustaría recibir información sobre las soluciones de EUBRI.";
  if (isConfiguredPhone) {
    link.href = `https://wa.me/${EUBRI_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  } else {
    link.href = "#contacto";
    link.addEventListener("click", (event) => {
      event.preventDefault();
      alert("Configura el número de WhatsApp en script.js antes de publicar el sitio.");
    });
  }
});

document.querySelectorAll("[data-email]").forEach((link) => {
  if (isConfiguredEmail) {
    link.href = `mailto:${EUBRI_CONFIG.email}`;
    link.textContent = EUBRI_CONFIG.email;
  } else {
    link.href = "#contacto";
    link.textContent = "Configura tu correo en script.js";
  }
});

const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav-links");
menuButton.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
});
nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});
document.getElementById("year").textContent = new Date().getFullYear();

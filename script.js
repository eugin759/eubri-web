/**
 * @file script.js
 * @brief Provides navigation, catalog rendering, WhatsApp links, and promotional dialog behavior.
 */
"use strict";

const EUBRI_CONFIG = {
  whatsappNumber: "523311492540",
  email: "contacto@eubri.mx"
};

const CATALOG_URL = "data/catalogo.json";
const PROMO_URL = "data/promo.json";

/**
 * @brief Builds a WhatsApp deep link with a prefilled message.
 * @param {string} message Message to encode in the WhatsApp URL.
 * @return {string|null} WhatsApp URL, or null when the configured phone is invalid.
 */
function buildWhatsappUrl(message) {
  if (!/^\d{10,15}$/.test(EUBRI_CONFIG.whatsappNumber)) {
    return null;
  }
  return `https://wa.me/${EUBRI_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/**
 * @brief Applies the configured WhatsApp and email destinations to page links.
 * @return {void}
 */
function initializeContactLinks() {
  document.querySelectorAll("[data-whatsapp]").forEach((link) => {
    const message = link.dataset.whatsappMessage
      || "Hola, me gustaría recibir información sobre las soluciones de EUBRI.";
    const url = buildWhatsappUrl(message);
    if (url) {
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    } else {
      link.href = "contacto.html";
      link.addEventListener("click", (event) => {
        event.preventDefault();
        console.error("EUBRI WhatsApp phone configuration is invalid.");
      });
    }
  });

  document.querySelectorAll("[data-email]").forEach((link) => {
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(EUBRI_CONFIG.email)) {
      link.href = `mailto:${EUBRI_CONFIG.email}`;
      link.textContent = EUBRI_CONFIG.email;
    } else {
      link.href = "contacto.html";
      link.textContent = "Correo no disponible";
      console.error("EUBRI email configuration is invalid.");
    }
  });
}

/**
 * @brief Initializes the responsive navigation menu and copyright year.
 * @return {void}
 */
function initializeSiteChrome() {
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".nav-links");

  if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
      const isOpen = navigation.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
    });

    navigation.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navigation.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Abrir menú");
      });
    });
  }

  document.querySelectorAll("[data-year]").forEach((element) => {
    element.textContent = new Date().getFullYear();
  });
}

/**
 * @brief Keeps the floating WhatsApp link above the footer when it enters the viewport.
 * @return {void}
 */
function initializeWhatsappFloat() {
  const whatsappFloat = document.querySelector(".whatsapp-float");
  const footer = document.querySelector(".site-footer");
  if (!whatsappFloat || !footer) {
    return;
  }

  let animationFrame = null;
  const updateBottomOffset = () => {
    animationFrame = null;
    const footerTop = footer.getBoundingClientRect().top;
    const footerGap = 16;
    const footerClearance = window.innerHeight - footerTop + footerGap;
    whatsappFloat.style.bottom = `${Math.max(22, footerClearance)}px`;
  };
  const scheduleBottomOffsetUpdate = () => {
    if (animationFrame === null) {
      animationFrame = window.requestAnimationFrame(updateBottomOffset);
    }
  };

  window.addEventListener("scroll", scheduleBottomOffsetUpdate, { passive: true });
  window.addEventListener("resize", scheduleBottomOffsetUpdate);
  updateBottomOffset();
}

/**
 * @brief Creates a safe text node wrapper for catalog and loading messages.
 * @param {string} message Message to display.
 * @param {string} className CSS class to assign.
 * @return {HTMLParagraphElement} Paragraph containing the message.
 */
function createMessage(message, className) {
  const paragraph = document.createElement("p");
  paragraph.className = className;
  paragraph.textContent = message;
  return paragraph;
}

/**
 * @brief Builds a product card without injecting catalog content as HTML.
 * @param {Object} product Product record from data/catalogo.json.
 * @return {HTMLElement} Accessible product card.
 */
function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";

  const imageFrame = document.createElement("div");
  imageFrame.className = "product-image-frame";
  const image = document.createElement("img");
  image.src = product.imagen || "assets/logo.webp";
  image.alt = product.imagen
    ? `${product.marca} ${product.modelo}`
    : `Imagen no disponible para ${product.marca} ${product.modelo}`;
  image.loading = "lazy";
  imageFrame.append(image);

  const content = document.createElement("div");
  content.className = "product-card-content";
  const category = document.createElement("p");
  category.className = "product-category";
  category.textContent = product.categoria;
  const brand = document.createElement("p");
  brand.className = "product-brand";
  brand.textContent = product.marca;
  const heading = document.createElement("h3");
  heading.textContent = product.modelo;
  const title = document.createElement("p");
  title.className = "product-title";
  title.textContent = product.titulo;
  const features = document.createElement("ul");
  features.className = "product-features";
  (Array.isArray(product.caracteristicas) ? product.caracteristicas : []).forEach((feature) => {
    const item = document.createElement("li");
    item.textContent = feature;
    features.append(item);
  });

  const quote = document.createElement("a");
  quote.className = "button button-primary product-quote";
  quote.textContent = "Cotizar por WhatsApp";
  const quoteUrl = buildWhatsappUrl(`Hola, me interesa solicitar una cotización del modelo ${product.modelo}.`);
  if (quoteUrl) {
    quote.href = quoteUrl;
    quote.target = "_blank";
    quote.rel = "noopener noreferrer";
  } else {
    quote.href = "contacto.html";
  }

  content.append(category, brand, heading, title, features, quote);
  card.append(imageFrame, content);
  return card;
}

/**
 * @brief Sorts and returns distinct non-empty product values for filter controls.
 * @param {Array<Object>} products Catalog records.
 * @param {string} field Product property to collect.
 * @return {Array<string>} Alphabetically sorted unique values.
 */
function getCatalogOptions(products, field) {
  return [...new Set(products.map((product) => product[field]).filter(Boolean))]
    .sort((first, second) => first.localeCompare(second, "es"));
}

/**
 * @brief Creates catalog-derived toggle buttons inside a category or brand filter group.
 * @param {HTMLElement} container Filter group that will contain the buttons.
 * @param {Array<string>} options Values available in the catalog.
 * @param {string} defaultLabel Label for the unfiltered option.
 * @param {Function} onSelect Callback receiving the selected filter value.
 * @return {void}
 */
function populateFilterButtons(container, options, defaultLabel, onSelect) {
  if (!container) {
    return;
  }

  const values = [["", defaultLabel], ...options.map((value) => [value, value])];
  container.replaceChildren(...values.map(([value, label], index) => {
    const button = document.createElement("button");
    button.className = "filter-chip";
    button.type = "button";
    button.dataset.filterValue = value;
    button.textContent = label;
    button.setAttribute("aria-pressed", String(index === 0));
    button.addEventListener("click", () => {
      container.querySelectorAll("button").forEach((item) => {
        item.setAttribute("aria-pressed", String(item === button));
      });
      onSelect(value);
    });
    return button;
  }));
}

/**
 * @brief Resets a filter button group to its unfiltered selection.
 * @param {HTMLElement} container Filter group to reset.
 * @return {void}
 */
function resetFilterButtons(container) {
  if (!container) {
    return;
  }
  container.querySelectorAll("button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.filterValue === ""));
  });
}

/**
 * @brief Renders the catalog and applies the current text, category, and brand filters.
 * @param {Array<Object>} products Catalog records.
 * @return {void}
 */
function initializeCatalog(products) {
  const grid = document.querySelector("[data-product-grid]");
  if (!grid) {
    return;
  }

  const search = document.querySelector("[data-catalog-search]");
  const categoryFilter = document.querySelector("[data-category-filter]");
  const brandFilter = document.querySelector("[data-brand-filter]");
  const resultCount = document.querySelector("[data-catalog-count]");
  const emptyContainer = document.querySelector("[data-catalog-empty-container]");
  let selectedCategory = "";
  let selectedBrand = "";

  const clearFilters = () => {
    if (search) search.value = "";
    selectedCategory = "";
    selectedBrand = "";
    resetFilterButtons(categoryFilter);
    resetFilterButtons(brandFilter);
    render();
    if (search) search.focus();
  };

  const render = () => {
    const query = (search ? search.value : "").trim().toLocaleLowerCase("es");
    const visibleProducts = products.filter((product) => {
      const searchableText = [
        product.modelo,
        product.marca,
        product.categoria,
        product.titulo,
        ...(Array.isArray(product.caracteristicas) ? product.caracteristicas : [])
      ].join(" ").toLocaleLowerCase("es");
      return (!query || searchableText.includes(query))
        && (!selectedCategory || product.categoria === selectedCategory)
        && (!selectedBrand || product.marca === selectedBrand);
    });

    grid.replaceChildren(...visibleProducts.map(createProductCard));
    if (resultCount) {
      resultCount.textContent = `${visibleProducts.length} ${visibleProducts.length === 1 ? "producto" : "productos"}`;
    }
    if (emptyContainer) {
      if (visibleProducts.length === 0) {
        const emptyState = document.createElement("section");
        emptyState.className = "catalog-empty";
        const heading = document.createElement("h2");
        heading.textContent = "No encontramos productos con esos filtros.";
        const message = document.createElement("p");
        message.textContent = "Prueba con otra búsqueda o restablece los filtros.";
        const clearButton = document.createElement("button");
        clearButton.className = "button button-primary";
        clearButton.type = "button";
        clearButton.textContent = "Limpiar filtros";
        clearButton.addEventListener("click", clearFilters);
        emptyState.append(heading, message, clearButton);
        emptyContainer.replaceChildren(emptyState);
      } else {
        emptyContainer.replaceChildren();
      }
    }
    grid.hidden = visibleProducts.length === 0;
    grid.setAttribute("aria-busy", "false");
  };

  populateFilterButtons(
    categoryFilter,
    getCatalogOptions(products, "categoria"),
    "Todas",
    (value) => { selectedCategory = value; render(); }
  );
  populateFilterButtons(
    brandFilter,
    getCatalogOptions(products, "marca"),
    "Todas",
    (value) => { selectedBrand = value; render(); }
  );
  if (search) {
    search.addEventListener("input", render);
  }
  render();
}

/**
 * @brief Renders one highlighted product and updates the carousel position.
 * @param {Array<Object>} products Highlighted catalog records.
 * @param {number} index Zero-based selected product index.
 * @return {void}
 */
function renderFeaturedProduct(products, index) {
  const container = document.querySelector("[data-featured-product]");
  const position = document.querySelector("[data-featured-position]");
  if (!container || products.length === 0) {
    return;
  }

  const product = products[index];
  const card = createProductCard(product);
  card.classList.add("featured-product-card");
  container.replaceChildren(card);
  if (position) {
    position.textContent = `${index + 1} / ${products.length}`;
  }
}

/**
 * @brief Initializes manual and five-second automatic controls for the featured products.
 * @param {Array<Object>} products Highlighted catalog records.
 * @return {void}
 */
function initializeFeaturedCarousel(products) {
  const carousel = document.querySelector("[data-featured-carousel]");
  const container = document.querySelector("[data-featured-product]");
  if (!carousel || !container) {
    return;
  }
  if (products.length === 0) {
    container.replaceChildren(createMessage("No hay productos destacados disponibles por el momento.", "loading-message"));
    return;
  }

  let currentIndex = 0;
  let timerId = null;
  let pointerInside = false;
  let focusWithin = false;
  const previous = carousel.querySelector("[data-featured-prev]");
  const next = carousel.querySelector("[data-featured-next]");
  const show = (step) => {
    currentIndex = (currentIndex + step + products.length) % products.length;
    renderFeaturedProduct(products, currentIndex);
  };
  const stopTimer = () => {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  };
  const startTimer = () => {
    stopTimer();
    if (products.length > 1 && !pointerInside && !focusWithin
      && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      timerId = window.setInterval(() => show(1), 5000);
    }
  };

  renderFeaturedProduct(products, currentIndex);
  if (previous) previous.addEventListener("click", () => { show(-1); startTimer(); });
  if (next) next.addEventListener("click", () => { show(1); startTimer(); });
  carousel.addEventListener("pointerenter", () => { pointerInside = true; stopTimer(); });
  carousel.addEventListener("pointerleave", () => { pointerInside = false; startTimer(); });
  carousel.addEventListener("focusin", () => { focusWithin = true; stopTimer(); });
  carousel.addEventListener("focusout", (event) => {
    if (!carousel.contains(event.relatedTarget)) {
      focusWithin = false;
      startTimer();
    }
  });
  startTimer();
}

/**
 * @brief Loads the public catalog and initializes the catalog page or featured carousel.
 * @return {Promise<void>} Resolves after catalog rendering has been attempted.
 */
async function loadCatalog() {
  const grid = document.querySelector("[data-product-grid]");
  const featuredContainer = document.querySelector("[data-featured-product]");
  if (!grid && !featuredContainer) {
    return;
  }

  try {
    const response = await fetch(CATALOG_URL);
    if (!response.ok) {
      throw new Error(`Catalog request failed with status ${response.status}.`);
    }
    const products = await response.json();
    if (!Array.isArray(products)) {
      throw new TypeError("The catalog must contain a JSON array.");
    }

    initializeCatalog(products);
    initializeFeaturedCarousel(products.filter((product) => product.destacado === true));
  } catch (error) {
    console.error("Unable to load the EUBRI product catalog.", error);
    if (grid) {
      grid.hidden = false;
      grid.setAttribute("aria-busy", "false");
      grid.replaceChildren(createMessage("No fue posible cargar el catálogo. Intenta de nuevo más tarde.", "catalog-error"));
      const resultCount = document.querySelector("[data-catalog-count]");
      if (resultCount) resultCount.textContent = "Catálogo no disponible";
    }
    if (featuredContainer) {
      featuredContainer.replaceChildren(createMessage("No fue posible cargar los productos destacados.", "catalog-error"));
    }
  }
}

/**
 * @brief Creates a session-dismissible promotional dialog from the promotion configuration.
 * @param {Object} promotion Promotion configuration loaded from data/promo.json.
 * @return {void}
 */
function showPromotion(promotion) {
  if (promotion.activo !== true || sessionStorage.getItem("eubri-promo-shown") === "true") {
    return;
  }
  if (!promotion.titulo || !promotion.mensaje || !promotion.textoBoton || !promotion.mensajeWhatsapp) {
    throw new TypeError("Active promotions require titulo, mensaje, textoBoton, and mensajeWhatsapp.");
  }

  const dialog = document.createElement("dialog");
  dialog.className = "promo-dialog";
  dialog.setAttribute("aria-labelledby", "promo-title");
  const closeButton = document.createElement("button");
  closeButton.className = "promo-close";
  closeButton.type = "button";
  closeButton.setAttribute("aria-label", "Cerrar promoción");
  closeButton.textContent = "×";
  closeButton.addEventListener("click", () => dialog.close());
  const eyebrow = createMessage("AVISO EUBRI", "eyebrow");
  const heading = document.createElement("h2");
  heading.id = "promo-title";
  heading.textContent = promotion.titulo;
  const message = document.createElement("p");
  message.textContent = promotion.mensaje;
  const action = document.createElement("a");
  action.className = "button button-primary";
  action.textContent = promotion.textoBoton;
  action.href = buildWhatsappUrl(promotion.mensajeWhatsapp) || "contacto.html";
  action.target = "_blank";
  action.rel = "noopener noreferrer";
  const content = document.createElement("div");
  content.className = "promo-content";
  content.append(eyebrow, heading, message, action);
  dialog.append(closeButton, content);
  document.body.append(dialog);
  sessionStorage.setItem("eubri-promo-shown", "true");
  dialog.showModal();
}

/**
 * @brief Fetches and displays an active promotion once per browser session.
 * @return {Promise<void>} Resolves after the promotion configuration has been checked.
 */
async function initializePromotion() {
  try {
    const response = await fetch(PROMO_URL);
    if (!response.ok) {
      throw new Error(`Promotion request failed with status ${response.status}.`);
    }
    const promotion = await response.json();
    showPromotion(promotion);
  } catch (error) {
    console.error("Unable to load the EUBRI promotion configuration.", error);
  }
}

initializeSiteChrome();
initializeWhatsappFloat();
initializeContactLinks();
loadCatalog();
initializePromotion();

/**
 * @brief Prepara la solicitud en el navegador y la envía a WhatsApp solo al confirmar.
 */
function initializeQuote() {
  const form = document.getElementById("quote");
  if (!form) return;
  const service = form.querySelector("#service");
  const city = form.querySelector("#city");
  const equipment = form.querySelector("#equipment");
  const scope = form.querySelector("#scope");
  const selected = new URLSearchParams(location.search).get("servicio");
  if ([...service.options].some(option => option.value === selected)) service.value = selected;

  function updateMessage() {
    scope.setCustomValidity(scope.value.trim() ? "" : "Describe lo que necesitas.");
    const message = [
      "Hola, EUBRI. Quisiera solicitar una cotización en línea.",
      service.value && "Servicio: " + service.selectedOptions[0].textContent,
      city.value.trim() && "Municipio: " + city.value.trim(),
      equipment.value.trim() && "Equipo o software: " + equipment.value.trim(),
      scope.value.trim()
    ].filter(Boolean).join("\n");
    form.querySelector("#message").textContent = message;
    form.querySelector("#payload").value = message;
  }
  form.addEventListener("input", updateMessage);
  form.addEventListener("submit", updateMessage);
  window.addEventListener("pageshow", updateMessage);
  updateMessage();
}
initializeQuote();

const contactLinks = document.querySelectorAll("[data-whatsapp]");
const contactBase = contactLinks[0].href;
const quoteForm = document.querySelector("#quote-form");
const productField = quoteForm.elements.product;

function whatsappUrl(message) {
  const url = new URL(contactBase);
  url.searchParams.set("text", message);
  return url.href;
}

for (const link of contactLinks) {
  link.href = whatsappUrl("Olá! Gostaria de conhecer as soluções da TopTap para meu estabelecimento.");
}

const helpOption = productField.querySelector('[value="ajuda"]');
for (const card of document.querySelectorAll(".product-card")) {
  const productName = card.querySelector('[itemprop="name"]').textContent.trim();
  productField.add(new Option(productName, card.id), helpOption);

  const quoteLink = card.querySelector(".quote-link");
  quoteLink.href = whatsappUrl(`Olá! Gostaria de solicitar um orçamento para o ${productName}.`);
  quoteLink.target = "_blank";
  quoteLink.rel = "noopener noreferrer";
}

document.querySelector("[data-select-product]").addEventListener("click", (event) => {
  productField.value = event.currentTarget.dataset.selectProduct;
});

const menuToggle = document.querySelector(".menu-toggle");
const menuLabel = menuToggle.querySelector(".sr-only");
const mainNav = document.querySelector("#main-nav");
const mobileLayout = window.matchMedia("(max-width: 760px)");

function setMenu(open) {
  menuToggle.setAttribute("aria-expanded", String(open));
  menuLabel.textContent = open ? "Fechar menu" : "Abrir menu";
  mainNav.classList.toggle("is-open", open);
}

menuToggle.hidden = false;
menuToggle.addEventListener("click", () => setMenu(menuToggle.getAttribute("aria-expanded") === "false"));
mobileLayout.addEventListener("change", () => setMenu(false));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && mainNav.classList.contains("is-open")) {
    setMenu(false);
    menuToggle.focus();
  }
});

document.addEventListener("click", (event) => {
  if (event.target.closest("a") || !event.target.closest(".header-inner")) {
    setMenu(false);
  }
});

const { name: nameField, business: businessField, phone: phoneField } = quoteForm.elements;

for (const field of [nameField, businessField, phoneField]) {
  field.addEventListener("input", () => field.setCustomValidity(""));
}

quoteForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = nameField.value.trim();
  const business = businessField.value.trim();
  const phone = phoneField.value.trim();
  const digits = phone.replace(/\D/g, "");
  const nationalNumber = digits.length >= 12 && digits.startsWith("55") ? digits.slice(2) : digits;
  const validPhone = /^\+?[\d\s()-]+$/.test(phone) && /^[1-9]\d{9,10}$/.test(nationalNumber);

  nameField.setCustomValidity(name ? "" : "Informe seu nome.");
  businessField.setCustomValidity(business ? "" : "Informe o nome do estabelecimento.");
  phoneField.setCustomValidity(validPhone ? "" : "Informe um número brasileiro com DDD.");
  if (!quoteForm.reportValidity()) return;

  const message = [
    "Olá! Gostaria de solicitar um orçamento TopTap.",
    "",
    `Nome: ${name}`,
    `Estabelecimento: ${business}`,
    `Meu WhatsApp: ${phone}`,
    `Produto: ${productField.selectedOptions[0].text}`,
    `Quantidade: ${quoteForm.elements.quantity.value}`,
  ].join("\n");

  window.open(whatsappUrl(message), "_blank", "noopener,noreferrer");
});

quoteForm.querySelector("button[type=submit]").disabled = false;

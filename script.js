/* ============================================
   GRAIN & LIGHT — Catalog + Cart Logic
   ============================================ */

// ----- Product data -----
const PRODUCTS = [
  { id: 1,  name: "Contax T2 Point & Shoot", category: "Cameras",     price: 850, spec: "38mm f/2.8",      icon: "📷", desc: "Titanium body, Zeiss glass, autofocus. The cult classic." },
  { id: 2,  name: "Nikon FM2 Body",          category: "Cameras",     price: 420, spec: "Full manual",     icon: "📸", desc: "All-mechanical 35mm SLR that never needs a battery to fire." },
  { id: 3,  name: "Pentax K1000",            category: "Cameras",     price: 280, spec: "50mm kit",        icon: "📷", desc: "The classroom camera. Simple, sturdy, forgiving." },
  { id: 4,  name: "Kodak Portra 400 (5-pk)", category: "Film",        price: 65,  spec: "ISO 400 · 35mm",  icon: "🎞️", desc: "Warm skin tones and wide exposure latitude for color work." },
  { id: 5,  name: "Ilford HP5 Plus (5-pk)",  category: "Film",        price: 48,  spec: "ISO 400 · B&W",   icon: "🎞️", desc: "The classic black and white workhorse stock." },
  { id: 6,  name: "Fujifilm 200 (3-pk)",     category: "Film",        price: 28,  spec: "ISO 200 · 35mm",  icon: "🎞️", desc: "Punchy color and fine grain at a friendly price." },
  { id: 7,  name: "Cinestill 800T",          category: "Film",        price: 16,  spec: "ISO 800 · Tungsten", icon: "🎞️", desc: "Cinema-stock halation glow, built for shooting at night." },
  { id: 8,  name: "D-76 Developer",          category: "Darkroom",    price: 14,  spec: "1L concentrate",  icon: "🧪", desc: "Standard black and white developer, reliable and neutral." },
  { id: 9,  name: "Paterson Tank System",    category: "Darkroom",    price: 38,  spec: "2-reel",          icon: "🫙", desc: "Daylight-loading tank for home developing, no darkroom needed." },
  { id: 10, name: "Changing Bag",            category: "Darkroom",    price: 22,  spec: "Light-tight",     icon: "🎒", desc: "Load film onto reels anywhere, in total darkness." },
  { id: 11, name: "Leather Camera Strap",    category: "Accessories", price: 45,  spec: "Hand-stitched",   icon: "🎗️", desc: "Full-grain leather strap that softens and darkens with wear." },
  { id: 12, name: "UV Filter 52mm",          category: "Accessories", price: 18,  spec: "Multi-coated",    icon: "🔘", desc: "Protects the front element without touching your exposure." },
];

// ----- State -----
let activeCategory = "all";
let searchTerm = "";
let sortMode = "featured";
let cart = loadCart();

// ----- DOM refs -----
const productGrid   = document.getElementById("productGrid");
const resultCount   = document.getElementById("resultCount");
const noResults     = document.getElementById("noResults");
const categoryChips = document.getElementById("categoryChips");
const searchInput   = document.getElementById("searchInput");
const sortSelect    = document.getElementById("sortSelect");

const cartToggle  = document.getElementById("cartToggle");
const cartOverlay = document.getElementById("cartOverlay");
const cartDrawer  = document.getElementById("cartDrawer");
const cartClose   = document.getElementById("cartClose");
const cartItemsEl = document.getElementById("cartItems");
const cartEmptyEl = document.getElementById("cartEmpty");
const cartCountEl = document.getElementById("cartCount");
const cartSubtotalEl = document.getElementById("cartSubtotal");
const checkoutBtn = document.getElementById("checkoutBtn");

const checkoutOverlay = document.getElementById("checkoutOverlay");
const checkoutClose   = document.getElementById("checkoutClose");
const checkoutForm    = document.getElementById("checkoutForm");
const checkoutSuccess = document.getElementById("checkoutSuccess");
const orderForm       = document.getElementById("orderForm");
const modalTotalEl    = document.getElementById("modalTotal");
const orderNumberEl   = document.getElementById("orderNumber");
const orderEmailEl    = document.getElementById("orderEmail");
const continueShoppingBtn = document.getElementById("continueShoppingBtn");

// ============================================
// CART PERSISTENCE (localStorage)
// ============================================
function loadCart() {
  try {
    const raw = localStorage.getItem("grainAndLightCart");
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function saveCart() {
  localStorage.setItem("grainAndLightCart", JSON.stringify(cart));
}

// ============================================
// RENDER: PRODUCT GRID
// ============================================
function getFilteredSortedProducts() {
  let list = PRODUCTS.filter(p => {
    const matchesCategory = activeCategory === "all" || p.category === activeCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase())
      || p.desc.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  switch (sortMode) {
    case "price-asc":  list = list.slice().sort((a, b) => a.price - b.price); break;
    case "price-desc": list = list.slice().sort((a, b) => b.price - a.price); break;
    case "name-asc":   list = list.slice().sort((a, b) => a.name.localeCompare(b.name)); break;
    default: break; // featured = original order
  }
  return list;
}

function renderProducts() {
  const list = getFilteredSortedProducts();
  productGrid.innerHTML = "";

  resultCount.textContent = `${list.length} frame${list.length !== 1 ? "s" : ""}`;
  noResults.hidden = list.length !== 0;

  list.forEach((p, index) => {
    const frameNum = String(p.id).padStart(2, "0");
    const card = document.createElement("article");
    card.className = "frame-card";
    card.innerHTML = `
      <div class="frame-sprocket-top"></div>
      <div class="frame-body">
        <div class="frame-top-row">
          <span>FRAME ${frameNum}</span>
          <span class="frame-category">${p.category}</span>
        </div>
        <div class="frame-icon">${p.icon}</div>
        <h3 class="frame-name">${p.name}</h3>
        <div class="frame-spec">${p.spec}</div>
        <p class="frame-desc">${p.desc}</p>
        <div class="frame-bottom-row">
          <span class="frame-price">$${p.price.toFixed(2)}</span>
          <button class="add-btn" data-id="${p.id}">ADD TO ROLL</button>
        </div>
      </div>
      <div class="frame-sprocket-bottom"></div>
    `;
    productGrid.appendChild(card);
  });

  // Wire up add-to-cart buttons
  productGrid.querySelectorAll(".add-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      addToCart(Number(btn.dataset.id));
      btn.textContent = "ADDED ✓";
      btn.classList.add("added");
      setTimeout(() => {
        btn.textContent = "ADD TO ROLL";
        btn.classList.remove("added");
      }, 900);
    });
  });
}

// ============================================
// CART LOGIC
// ============================================
function addToCart(productId) {
  cart[productId] = (cart[productId] || 0) + 1;
  saveCart();
  renderCart();
}

function updateQty(productId, delta) {
  if (!cart[productId]) return;
  cart[productId] += delta;
  if (cart[productId] <= 0) delete cart[productId];
  saveCart();
  renderCart();
}

function removeFromCart(productId) {
  delete cart[productId];
  saveCart();
  renderCart();
}

function getCartEntries() {
  return Object.entries(cart).map(([id, qty]) => {
    const product = PRODUCTS.find(p => p.id === Number(id));
    return { ...product, qty };
  }).filter(entry => entry.id); // guard against stale ids
}

function getCartTotal() {
  return getCartEntries().reduce((sum, item) => sum + item.price * item.qty, 0);
}

function getCartCount() {
  return Object.values(cart).reduce((sum, qty) => sum + qty, 0);
}

function renderCart() {
  const entries = getCartEntries();
  cartCountEl.textContent = getCartCount();

  cartItemsEl.innerHTML = "";
  cartEmptyEl.classList.toggle("is-visible", entries.length === 0);

  entries.forEach(item => {
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <div class="cart-item-icon">${item.icon}</div>
      <div class="cart-item-info">
        <p class="cart-item-name">${item.name}</p>
        <div class="cart-item-price">$${item.price.toFixed(2)} each</div>
        <div class="cart-item-qty">
          <button class="qty-btn" data-action="dec" data-id="${item.id}">−</button>
          <span class="qty-value">${item.qty}</span>
          <button class="qty-btn" data-action="inc" data-id="${item.id}">+</button>
          <button class="remove-btn" data-id="${item.id}">Remove</button>
        </div>
      </div>
    `;
    cartItemsEl.appendChild(row);
  });

  cartItemsEl.querySelectorAll('[data-action="inc"]').forEach(btn =>
    btn.addEventListener("click", () => updateQty(Number(btn.dataset.id), 1)));
  cartItemsEl.querySelectorAll('[data-action="dec"]').forEach(btn =>
    btn.addEventListener("click", () => updateQty(Number(btn.dataset.id), -1)));
  cartItemsEl.querySelectorAll(".remove-btn").forEach(btn =>
    btn.addEventListener("click", () => removeFromCart(Number(btn.dataset.id))));

  const total = getCartTotal();
  cartSubtotalEl.textContent = `$${total.toFixed(2)}`;
  checkoutBtn.disabled = entries.length === 0;
}

// ============================================
// CART DRAWER OPEN/CLOSE
// ============================================
function openCart() {
  cartDrawer.classList.add("is-open");
  cartOverlay.classList.add("is-open");
}
function closeCart() {
  cartDrawer.classList.remove("is-open");
  cartOverlay.classList.remove("is-open");
}

cartToggle.addEventListener("click", openCart);
cartClose.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

// ============================================
// CHECKOUT MODAL (mock flow)
// ============================================
function openCheckout() {
  if (getCartCount() === 0) return;
  modalTotalEl.textContent = `$${getCartTotal().toFixed(2)}`;
  checkoutForm.hidden = false;
  checkoutSuccess.hidden = true;
  checkoutOverlay.classList.add("is-open");
  closeCart();
}

function closeCheckout() {
  checkoutOverlay.classList.remove("is-open");
}

checkoutBtn.addEventListener("click", openCheckout);
checkoutClose.addEventListener("click", closeCheckout);
checkoutOverlay.addEventListener("click", (e) => {
  if (e.target === checkoutOverlay) closeCheckout();
});

orderForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("custEmail").value;
  const orderNum = "GL-" + Math.floor(1000 + Math.random() * 9000);

  orderNumberEl.textContent = `#${orderNum}`;
  orderEmailEl.textContent = email;

  checkoutForm.hidden = true;
  checkoutSuccess.hidden = false;

  // Clear cart after "successful" mock order
  cart = {};
  saveCart();
  renderCart();
  orderForm.reset();
});

continueShoppingBtn.addEventListener("click", closeCheckout);

// ============================================
// FILTER / SEARCH / SORT EVENTS
// ============================================
categoryChips.addEventListener("click", (e) => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  categoryChips.querySelectorAll(".chip").forEach(c => c.classList.remove("is-active"));
  chip.classList.add("is-active");
  activeCategory = chip.dataset.category;
  renderProducts();
});

searchInput.addEventListener("input", (e) => {
  searchTerm = e.target.value;
  renderProducts();
});

sortSelect.addEventListener("change", (e) => {
  sortMode = e.target.value;
  renderProducts();
});

// Card number auto-formatting (mock, cosmetic only)
document.getElementById("custCard").addEventListener("input", (e) => {
  let v = e.target.value.replace(/\D/g, "").slice(0, 16);
  e.target.value = v.replace(/(.{4})/g, "$1 ").trim();
});
document.getElementById("custExpiry").addEventListener("input", (e) => {
  let v = e.target.value.replace(/\D/g, "").slice(0, 4);
  if (v.length > 2) v = v.slice(0, 2) + "/" + v.slice(2);
  e.target.value = v;
});

// ============================================
// AI SUPPORT CHATBOT
// ============================================
const chatFab      = document.getElementById("chatFab");
const chatPanel     = document.getElementById("chatPanel");
const chatClose     = document.getElementById("chatClose");
const chatMessages  = document.getElementById("chatMessages");
const chatInput     = document.getElementById("chatInput");
const chatSend      = document.getElementById("chatSend");

let chatHistory = []; // { role: "user" | "assistant", content: "..." }

function openChat() {
  chatPanel.classList.add("is-open");
  chatInput.focus();
}
function closeChat() {
  chatPanel.classList.remove("is-open");
}

chatFab.addEventListener("click", () => {
  chatPanel.classList.contains("is-open") ? closeChat() : openChat();
});
chatClose.addEventListener("click", closeChat);

function appendMessage(role, text) {
  const div = document.createElement("div");
  div.className = `chat-msg ${role === "user" ? "chat-msg-user" : "chat-msg-bot"}`;
  div.textContent = text;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return div;
}

function appendTypingIndicator() {
  const div = document.createElement("div");
  div.className = "chat-msg-typing";
  div.id = "typingIndicator";
  div.textContent = "Assistant is typing…";
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeTypingIndicator() {
  const el = document.getElementById("typingIndicator");
  if (el) el.remove();
}

// Build a compact catalog summary so the model can answer product questions accurately
function buildCatalogContext() {
  return PRODUCTS.map(p =>
    `${p.name} — ${p.category}, $${p.price}, ${p.spec}: ${p.desc}`
  ).join("\n");
}

const SYSTEM_PROMPT = `You are the support assistant for Grain & Light, an online shop selling film cameras,
film stock, and darkroom chemistry. Be concise, warm, and knowledgeable about analog photography.
Only recommend products from the catalog below. If asked about something outside film photography
or this shop, gently redirect. Keep answers under 80 words unless the user asks for detail.

CATALOG:
${buildCatalogContext()}`;

async function sendChatMessage() {
  const text = chatInput.value.trim();
  if (!text) return;

  appendMessage("user", text);
  chatHistory.push({ role: "user", content: text });
  chatInput.value = "";
  appendTypingIndicator();

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 300,
        system: SYSTEM_PROMPT,
        messages: chatHistory,
      }),
    });

    const data = await response.json();
    removeTypingIndicator();

    const replyText = (data.content || [])
      .filter(block => block.type === "text")
      .map(block => block.text)
      .join("\n") || "Sorry, I couldn't process that — try asking again.";

    appendMessage("bot", replyText);
    chatHistory.push({ role: "assistant", content: replyText });

  } catch (err) {
    removeTypingIndicator();
    appendMessage("bot", "Something went wrong reaching the assistant. Please try again in a moment.");
    console.error("Chat error:", err);
  }
}

chatSend.addEventListener("click", sendChatMessage);
chatInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") sendChatMessage();
});

// ============================================
// INIT
// ============================================
renderProducts();
renderCart();
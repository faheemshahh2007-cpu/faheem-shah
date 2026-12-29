/**
 * TERRANEXAS — Storefront Logic (Vanilla JavaScript, Zero Dependencies)
 * Ready for direct Netlify Drop deployment.
 *
 * To customize before going live:
 * 1. Update `whatsappNumber` below (country code + number, digits only, e.g. 923XXXXXXXXX).
 * 2. Update `email` below if desired.
 * 3. Replace product photographs inside `/images/` keeping the same filenames:
 *    - images/himalayan-shilajit.jpg
 *    - images/apricot-kernels.jpg
 */

(function () {
  'use strict';

  const STORE_CONFIG = {
    brandName: 'TERRANEXAS',
    currencyPrefix: 'Rs.',
    currencyCode: 'PKR',
    whatsappNumber: '923000000000', // Replace with your active WhatsApp Business number
    whatsappDisplay: '+92 300 0000000',
    email: 'hello@terranexas.pk',
    storageKey: 'terranexas_cart_v1',
  };

  const PRODUCTS = [
    {
      id: 'himalayan-shilajit-10g',
      number: '01',
      name: 'Himalayan Shilajit',
      format: '10g · Mineral Resin',
      price: 1730,
      image: './images/himalayan-shilajit.jpg',
      imageAlt: 'Dark glass apothecary jar of Himalayan Shilajit resin with brass spoon on travertine stone',
      shortDescription:
        'Dense, dark mineral resin harvested from high-altitude mountain rock formations and sealed in a 10g dark glass jar.',
      fullDescription:
        'Sourced from the northern Himalayan belt of Pakistan, this natural mineral resin is bottled without artificial additives or sweeteners in a protective dark glass jar to preserve texture and aroma.',
      facts: [
        { label: 'Net Weight', value: '10g' },
        { label: 'Origin', value: 'Northern Pakistan' },
        { label: 'Form', value: 'Soft solid resin' },
        { label: 'Packaging', value: 'Dark glass apothecary jar' },
        { label: 'Storage', value: 'Keep tightly sealed in a cool, dry place' },
      ],
    },
    {
      id: 'apricot-kernels',
      number: '02',
      name: 'Apricot Kernels',
      format: 'Natural Sun-Dried · Whole Kernels',
      price: 1038,
      image: './images/apricot-kernels.jpg',
      imageAlt: 'Whole natural sun-dried apricot kernels in a matte stoneware ceramic bowl on travertine',
      shortDescription:
        'Whole, unbleached apricot kernels sun-dried naturally in mountain air and packed clean for everyday pantry use.',
      fullDescription:
        'Gathered from high-valley orchards in northern Pakistan and dried gradually under natural sunlight. Selected for clean appearance, uniform size, and crisp texture with no added salt or coatings.',
      facts: [
        { label: 'Selection', value: 'Whole raw kernels' },
        { label: 'Origin', value: 'Northern Pakistan' },
        { label: 'Preparation', value: 'Naturally sun-dried' },
        { label: 'Packaging', value: 'Sealed food-grade pouch' },
        { label: 'Storage', value: 'Store airtight away from moisture & heat' },
      ],
    },
  ];

  /* --------------------------------------------------------------------------
     State & Helpers
     -------------------------------------------------------------------------- */
  let cart = loadCart();
  let lastFocusedElement = null;
  let toastTimer = null;

  function formatPKR(amount) {
    return `${STORE_CONFIG.currencyPrefix} ${Number(amount).toLocaleString('en-PK')}`;
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function loadCart() {
    try {
      const saved = window.localStorage.getItem(STORE_CONFIG.storageKey);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((item) => item && typeof item.id === 'string' && Number(item.qty) > 0)
        .filter((item) => PRODUCTS.some((p) => p.id === item.id))
        .map((item) => ({ id: item.id, qty: Math.min(99, Math.floor(Number(item.qty))) }));
    } catch {
      return [];
    }
  }

  function saveCart() {
    try {
      window.localStorage.setItem(STORE_CONFIG.storageKey, JSON.stringify(cart));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }

  function getProductById(id) {
    return PRODUCTS.find((product) => product.id === id) || null;
  }

  function getCartTotals() {
    let totalItems = 0;
    let subtotal = 0;
    for (const item of cart) {
      const product = getProductById(item.id);
      if (!product) continue;
      totalItems += item.qty;
      subtotal += product.price * item.qty;
    }
    return { totalItems, subtotal };
  }

  /* --------------------------------------------------------------------------
     Toast Feedback
     -------------------------------------------------------------------------- */
  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;

    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);

    window.requestAnimationFrame(() => {
      toast.classList.add('is-visible');
    });

    toastTimer = window.setTimeout(() => {
      toast.classList.remove('is-visible');
      window.setTimeout(() => {
        if (!toast.classList.contains('is-visible')) {
          toast.hidden = true;
        }
      }, 200);
    }, 2400);
  }

  /* --------------------------------------------------------------------------
     Image Fallback Resilience (Zero-Broken-Image Policy)
     -------------------------------------------------------------------------- */
  function bindImageFallback(imgEl, fallbackTitle) {
    imgEl.addEventListener(
      'error',
      () => {
        const wrapper = document.createElement('div');
        wrapper.className = 'image-fallback';
        wrapper.innerHTML = `
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="1"></rect>
            <circle cx="8.5" cy="8.5" r="1.5"></circle>
            <path d="m21 15-5-5L5 21"></path>
          </svg>
          <span>${escapeHTML(fallbackTitle)}</span>
        `;
        imgEl.replaceWith(wrapper);
      },
      { once: true }
    );
  }

  /* --------------------------------------------------------------------------
     Product Grid Rendering
     -------------------------------------------------------------------------- */
  function renderProducts() {
    const grid = document.getElementById('product-grid');
    if (!grid) return;

    grid.innerHTML = PRODUCTS.map(
      (product) => `
      <article class="product-card" data-product-id="${escapeHTML(product.id)}">
        <div class="product-media">
          <button
            type="button"
            class="product-media-btn"
            data-action="view-details"
            data-id="${escapeHTML(product.id)}"
            aria-label="View details for ${escapeHTML(product.name)}"
          >
            <img
              src="${escapeHTML(product.image)}"
              alt="${escapeHTML(product.imageAlt)}"
              class="product-image"
              referrerpolicy="no-referrer"
              loading="eager"
            />
          </button>
        </div>

        <div class="product-body">
          <p class="product-meta">${escapeHTML(product.number)}. ${escapeHTML(product.format)}</p>
          <div class="product-title-row">
            <h3 class="product-title">${escapeHTML(product.name)}</h3>
            <span class="product-price tabular-nums">${escapeHTML(formatPKR(product.price))}</span>
          </div>
          <p class="product-description">${escapeHTML(product.shortDescription)}</p>

          <div class="product-actions">
            <button
              type="button"
              class="btn btn-primary"
              data-action="add-to-cart"
              data-id="${escapeHTML(product.id)}"
            >
              Add to Cart
            </button>
            <button
              type="button"
              class="btn btn-outline"
              data-action="view-details"
              data-id="${escapeHTML(product.id)}"
            >
              Details
            </button>
          </div>
        </div>
      </article>
    `
    ).join('');

    grid.querySelectorAll('img.product-image').forEach((imgEl, index) => {
      bindImageFallback(imgEl, PRODUCTS[index]?.name || STORE_CONFIG.brandName);
    });
  }

  /* --------------------------------------------------------------------------
     Cart Operations
     -------------------------------------------------------------------------- */
  function addToCart(productId, quantity = 1) {
    const product = getProductById(productId);
    if (!product) return;

    const existing = cart.find((item) => item.id === productId);
    if (existing) {
      existing.qty = Math.min(99, existing.qty + quantity);
    } else {
      cart.push({ id: productId, qty: Math.min(99, Math.max(1, quantity)) });
    }

    saveCart();
    renderCart();
    showToast(`Added to bag — ${product.name}`);
  }

  function updateItemQuantity(productId, delta) {
    const item = cart.find((entry) => entry.id === productId);
    if (!item) return;

    item.qty += delta;
    if (item.qty <= 0) {
      cart = cart.filter((entry) => entry.id !== productId);
    } else if (item.qty > 99) {
      item.qty = 99;
    }

    saveCart();
    renderCart();
  }

  function removeItemFromCart(productId) {
    cart = cart.filter((entry) => entry.id !== productId);
    saveCart();
    renderCart();
  }

  function clearCart() {
    cart = [];
    saveCart();
    renderCart();
    showToast('Shopping bag cleared');
  }

  function buildOrderMessage() {
    const { subtotal } = getCartTotals();
    const nameInput = document.getElementById('order-name');
    const cityInput = document.getElementById('order-city');
    const addressInput = document.getElementById('order-address');
    const noteInput = document.getElementById('order-note');

    const lines = [`Hello ${STORE_CONFIG.brandName}, I would like to place an order:`, ''];

    cart.forEach((item, idx) => {
      const product = getProductById(item.id);
      if (!product) return;
      const lineTotal = product.price * item.qty;
      lines.push(
        `${idx + 1}. ${product.name} (${product.format})`,
        `   Qty: ${item.qty} × ${formatPKR(product.price)} = ${formatPKR(lineTotal)}`
      );
    });

    lines.push('', `Subtotal: ${formatPKR(subtotal)} (${STORE_CONFIG.currencyCode})`);
    lines.push('Delivery: Please confirm charges for my city.');

    const name = nameInput?.value.trim();
    const city = cityInput?.value.trim();
    const address = addressInput?.value.trim();
    const note = noteInput?.value.trim();

    if (name || city || address || note) {
      lines.push('', 'Delivery Details:');
      if (name) lines.push(`Name: ${name}`);
      if (city) lines.push(`City: ${city}`);
      if (address) lines.push(`Address: ${address}`);
      if (note) lines.push(`Note: ${note}`);
    }

    return lines.join('\n');
  }

  function updateWhatsAppCheckoutLink() {
    const waBtn = document.getElementById('whatsapp-checkout-btn');
    if (!waBtn) return;
    const message = buildOrderMessage();
    waBtn.href = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
  }

  function renderCart() {
    const { totalItems, subtotal } = getCartTotals();

    const headerCount = document.getElementById('header-cart-count');
    if (headerCount) headerCount.textContent = String(totalItems);

    const summaryEl = document.getElementById('cart-item-summary');
    if (summaryEl) {
      summaryEl.textContent = `${totalItems} ${totalItems === 1 ? 'item' : 'items'}`;
    }

    const emptyState = document.getElementById('cart-empty-state');
    const itemsList = document.getElementById('cart-items-list');
    const deliverySection = document.getElementById('cart-delivery-section');
    const footer = document.getElementById('cart-drawer-footer');

    if (!emptyState || !itemsList || !deliverySection || !footer) return;

    if (cart.length === 0) {
      emptyState.hidden = false;
      itemsList.innerHTML = '';
      deliverySection.hidden = true;
      footer.hidden = true;
      return;
    }

    emptyState.hidden = true;
    deliverySection.hidden = false;
    footer.hidden = false;

    itemsList.innerHTML = cart
      .map((item) => {
        const product = getProductById(item.id);
        if (!product) return '';
        const lineTotal = product.price * item.qty;
        return `
        <li class="cart-item" data-cart-id="${escapeHTML(product.id)}">
          <img
            src="${escapeHTML(product.image)}"
            alt="${escapeHTML(product.name)}"
            class="cart-item-thumb"
            referrerpolicy="no-referrer"
          />
          <div class="cart-item-info">
            <div class="cart-item-top">
              <h3 class="cart-item-title">${escapeHTML(product.name)}</h3>
              <span class="cart-item-line-total tabular-nums">${escapeHTML(formatPKR(lineTotal))}</span>
            </div>
            <p class="cart-item-meta">${escapeHTML(product.format)} &middot; ${escapeHTML(formatPKR(product.price))} each</p>
            <div class="cart-item-controls">
              <div class="qty-stepper" aria-label="Quantity for ${escapeHTML(product.name)}">
                <button
                  type="button"
                  class="qty-btn"
                  data-cart-action="dec"
                  data-id="${escapeHTML(product.id)}"
                  aria-label="Decrease quantity of ${escapeHTML(product.name)}"
                >&minus;</button>
                <span class="qty-value tabular-nums">${item.qty}</span>
                <button
                  type="button"
                  class="qty-btn"
                  data-cart-action="inc"
                  data-id="${escapeHTML(product.id)}"
                  aria-label="Increase quantity of ${escapeHTML(product.name)}"
                >+</button>
              </div>
              <button
                type="button"
                class="remove-item-btn"
                data-cart-action="remove"
                data-id="${escapeHTML(product.id)}"
              >
                Remove
              </button>
            </div>
          </div>
        </li>
      `;
      })
      .join('');

    const subtotalEl = document.getElementById('cart-subtotal');
    const totalEl = document.getElementById('cart-total');
    if (subtotalEl) subtotalEl.textContent = formatPKR(subtotal);
    if (totalEl) totalEl.textContent = formatPKR(subtotal);

    updateWhatsAppCheckoutLink();
  }

  /* --------------------------------------------------------------------------
     Drawer & Modal Controls
     -------------------------------------------------------------------------- */
  function openCartDrawer() {
    const drawer = document.getElementById('cart-drawer');
    const backdrop = document.getElementById('cart-backdrop');
    const trigger = document.getElementById('open-cart-btn');
    if (!drawer || !backdrop) return;

    lastFocusedElement = document.activeElement;
    drawer.hidden = false;
    backdrop.hidden = false;
    document.body.classList.add('scroll-locked');
    if (trigger) trigger.setAttribute('aria-expanded', 'true');

    window.requestAnimationFrame(() => {
      drawer.classList.add('is-open');
      backdrop.classList.add('is-open');
      document.getElementById('close-cart-btn')?.focus();
    });
  }

  function closeCartDrawer() {
    const drawer = document.getElementById('cart-drawer');
    const backdrop = document.getElementById('cart-backdrop');
    const trigger = document.getElementById('open-cart-btn');
    if (!drawer || !backdrop || drawer.hidden) return;

    drawer.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');

    window.setTimeout(() => {
      drawer.hidden = true;
      backdrop.hidden = true;
      if (document.getElementById('product-modal')?.hidden) {
        document.body.classList.remove('scroll-locked');
      }
      if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus();
      }
    }, 240);
  }

  function openProductModal(productId) {
    const product = getProductById(productId);
    const modal = document.getElementById('product-modal');
    const backdrop = document.getElementById('product-modal-backdrop');
    const content = document.getElementById('modal-content');
    if (!product || !modal || !backdrop || !content) return;

    let modalQty = 1;
    lastFocusedElement = document.activeElement;

    content.innerHTML = `
      <div class="modal-image-wrap">
        <img
          src="${escapeHTML(product.image)}"
          alt="${escapeHTML(product.imageAlt)}"
          class="modal-image"
          referrerpolicy="no-referrer"
        />
      </div>
      <div class="modal-body">
        <p class="modal-kicker">${escapeHTML(product.number)}. ${escapeHTML(product.format)}</p>
        <h2 class="modal-title" id="modal-product-title">${escapeHTML(product.name)}</h2>
        <p class="modal-price tabular-nums">${escapeHTML(formatPKR(product.price))} <span style="font-size:0.8rem;font-weight:400;color:#5d625a;">(${escapeHTML(STORE_CONFIG.currencyCode)})</span></p>
        <p class="modal-description">${escapeHTML(product.fullDescription)}</p>

        <ul class="modal-facts">
          ${product.facts
            .map(
              (fact) => `
            <li>
              <span class="fact-label">${escapeHTML(fact.label)}</span>
              <span class="fact-value">${escapeHTML(fact.value)}</span>
            </li>
          `
            )
            .join('')}
        </ul>

        <div class="modal-purchase-row">
          <div class="qty-stepper" aria-label="Select quantity">
            <button type="button" class="qty-btn" id="modal-qty-dec" aria-label="Decrease quantity">&minus;</button>
            <span class="qty-value tabular-nums" id="modal-qty-val">1</span>
            <button type="button" class="qty-btn" id="modal-qty-inc" aria-label="Increase quantity">+</button>
          </div>
          <button type="button" class="btn btn-primary" id="modal-add-btn">
            Add to Cart &middot; ${escapeHTML(formatPKR(product.price))}
          </button>
        </div>
      </div>
    `;

    const modalImg = content.querySelector('img.modal-image');
    if (modalImg) bindImageFallback(modalImg, product.name);

    const qtyVal = content.querySelector('#modal-qty-val');
    const addBtn = content.querySelector('#modal-add-btn');

    const syncModalTotal = () => {
      if (qtyVal) qtyVal.textContent = String(modalQty);
      if (addBtn) addBtn.textContent = `Add to Cart · ${formatPKR(product.price * modalQty)}`;
    };

    content.querySelector('#modal-qty-dec')?.addEventListener('click', () => {
      modalQty = Math.max(1, modalQty - 1);
      syncModalTotal();
    });

    content.querySelector('#modal-qty-inc')?.addEventListener('click', () => {
      modalQty = Math.min(99, modalQty + 1);
      syncModalTotal();
    });

    addBtn?.addEventListener('click', () => {
      addToCart(product.id, modalQty);
      closeProductModal();
      openCartDrawer();
    });

    modal.hidden = false;
    backdrop.hidden = false;
    document.body.classList.add('scroll-locked');

    window.requestAnimationFrame(() => {
      modal.classList.add('is-open');
      backdrop.classList.add('is-open');
      document.getElementById('close-modal-btn')?.focus();
    });
  }

  function closeProductModal() {
    const modal = document.getElementById('product-modal');
    const backdrop = document.getElementById('product-modal-backdrop');
    if (!modal || !backdrop || modal.hidden) return;

    modal.classList.remove('is-open');
    backdrop.classList.remove('is-open');

    window.setTimeout(() => {
      modal.hidden = true;
      backdrop.hidden = true;
      if (document.getElementById('cart-drawer')?.hidden) {
        document.body.classList.remove('scroll-locked');
      }
      if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus();
      }
    }, 240);
  }

  /* --------------------------------------------------------------------------
     Contact Form Validation & WhatsApp Handoff
     -------------------------------------------------------------------------- */
  function initContactForm() {
    const form = document.getElementById('contact-form');
    const confirmation = document.getElementById('contact-confirmation');
    const waLink = document.getElementById('confirmation-wa-link');
    const resetBtn = document.getElementById('reset-contact-form-btn');

    if (!form || !confirmation || !waLink) return;

    const setFieldError = (id, msg) => {
      const el = document.getElementById(id);
      if (el) el.textContent = msg;
    };

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = document.getElementById('contact-name')?.value.trim() || '';
      const phone = document.getElementById('contact-phone')?.value.trim() || '';
      const message = document.getElementById('contact-message')?.value.trim() || '';

      let isValid = true;

      if (name.length < 2) {
        setFieldError('error-contact-name', 'Please enter your name.');
        isValid = false;
      } else {
        setFieldError('error-contact-name', '');
      }

      if (phone.replace(/\D/g, '').length < 7) {
        setFieldError('error-contact-phone', 'Please enter a valid phone or WhatsApp number.');
        isValid = false;
      } else {
        setFieldError('error-contact-phone', '');
      }

      if (message.length < 5) {
        setFieldError('error-contact-message', 'Please enter a brief message.');
        isValid = false;
      } else {
        setFieldError('error-contact-message', '');
      }

      if (!isValid) return;

      const text = [
        `Hello ${STORE_CONFIG.brandName},`,
        '',
        `Name: ${name}`,
        `Phone: ${phone}`,
        '',
        message,
      ].join('\n');

      waLink.href = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;
      form.hidden = true;
      confirmation.hidden = false;
    });

    resetBtn?.addEventListener('click', () => {
      form.reset();
      setFieldError('error-contact-name', '');
      setFieldError('error-contact-phone', '');
      setFieldError('error-contact-message', '');
      confirmation.hidden = true;
      form.hidden = false;
    });
  }

  /* --------------------------------------------------------------------------
     Mobile Navigation
     -------------------------------------------------------------------------- */
  function initMobileMenu() {
    const toggle = document.getElementById('mobile-menu-toggle');
    const menu = document.getElementById('mobile-nav');
    if (!toggle || !menu) return;

    const closeMenu = () => {
      toggle.setAttribute('aria-expanded', 'false');
      menu.hidden = true;
    };

    toggle.addEventListener('click', () => {
      const isExpanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!isExpanded));
      menu.hidden = isExpanded;
    });

    menu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
  }

  /* --------------------------------------------------------------------------
     Initialize Storefront
     -------------------------------------------------------------------------- */
  function init() {
    // Sync footer year & store contact links from STORE_CONFIG
    const yearEl = document.getElementById('current-year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    const directWa = document.getElementById('direct-whatsapp-link');
    if (directWa) {
      directWa.textContent = STORE_CONFIG.whatsappDisplay;
      directWa.href = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
        `Hello ${STORE_CONFIG.brandName}, I would like to inquire about your products.`
      )}`;
    }

    const contactWaBtn = document.getElementById('contact-whatsapp-btn');
    if (contactWaBtn) {
      contactWaBtn.href = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
        `Hello ${STORE_CONFIG.brandName}, I would like to place an order.`
      )}`;
    }

    // Bind hero/editorial image fallbacks
    const heroImg = document.querySelector('.hero-image');
    if (heroImg) bindImageFallback(heroImg, 'TERRANEXAS');
    const originsImg = document.querySelector('.origins-image');
    if (originsImg) bindImageFallback(originsImg, 'Northern Pakistan Sourcing');

    renderProducts();
    renderCart();
    initContactForm();
    initMobileMenu();

    // Product grid delegated actions
    document.getElementById('product-grid')?.addEventListener('click', (event) => {
      const target = event.target.closest('[data-action]');
      if (!target) return;
      const action = target.getAttribute('data-action');
      const id = target.getAttribute('data-id');
      if (!id) return;

      if (action === 'add-to-cart') {
        addToCart(id, 1);
      } else if (action === 'view-details') {
        openProductModal(id);
      }
    });

    // Cart drawer delegated item controls
    document.getElementById('cart-items-list')?.addEventListener('click', (event) => {
      const target = event.target.closest('[data-cart-action]');
      if (!target) return;
      const action = target.getAttribute('data-cart-action');
      const id = target.getAttribute('data-id');
      if (!id) return;

      if (action === 'inc') updateItemQuantity(id, 1);
      if (action === 'dec') updateItemQuantity(id, -1);
      if (action === 'remove') removeItemFromCart(id);
    });

    // Live-update WhatsApp link when customer types delivery details
    ['order-name', 'order-city', 'order-address', 'order-note'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', updateWhatsAppCheckoutLink);
    });

    // Drawer triggers
    document.getElementById('open-cart-btn')?.addEventListener('click', openCartDrawer);
    document.getElementById('close-cart-btn')?.addEventListener('click', closeCartDrawer);
    document.getElementById('cart-backdrop')?.addEventListener('click', closeCartDrawer);
    document.getElementById('empty-browse-btn')?.addEventListener('click', () => {
      closeCartDrawer();
      document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
    });

    // Copy Order Summary to clipboard
    document.getElementById('copy-order-btn')?.addEventListener('click', async () => {
      const summary = buildOrderMessage();
      try {
        await navigator.clipboard.writeText(summary);
        showToast('Order summary copied');
      } catch {
        // Fallback copy for older browsers / restricted iframes
        const temp = document.createElement('textarea');
        temp.value = summary;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        try {
          document.execCommand('copy');
          showToast('Order summary copied');
        } catch {
          showToast('Unable to copy automatically');
        }
        document.body.removeChild(temp);
      }
    });

    document.getElementById('clear-cart-btn')?.addEventListener('click', clearCart);

    // Modal triggers
    document.getElementById('close-modal-btn')?.addEventListener('click', closeProductModal);
    document.getElementById('product-modal-backdrop')?.addEventListener('click', closeProductModal);

    // Escape key closes open drawers/modals
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      if (!document.getElementById('product-modal')?.hidden) {
        closeProductModal();
      } else if (!document.getElementById('cart-drawer')?.hidden) {
        closeCartDrawer();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

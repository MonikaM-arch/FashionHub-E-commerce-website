document.addEventListener('DOMContentLoaded', () => {
  const CART_KEY = 'fashionHubCart';

  function getCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function cartCount(cart) {
    return cart.reduce((sum, item) => sum + (Number(item?.quantity) || 0), 0);
  }

  function updateCartBadges() {
    const count = cartCount(getCart());
    document.querySelectorAll('[data-cart-count]').forEach((el) => {
      el.textContent = String(count);
      el.hidden = count <= 0;
    });
  }

  function ensureToastHost() {
    let host = document.querySelector('.toast-host');
    if (!host) {
      host = document.createElement('div');
      host.className = 'toast-host';
      document.body.appendChild(host);
    }
    return host;
  }

  function showToast(message, options = {}) {
    const host = ensureToastHost();
    const toast = document.createElement('div');
    toast.className = 'toast';

    const title = document.createElement('div');
    title.className = 'text';
    title.textContent = message;

    const wrap = document.createElement('div');
    wrap.style.display = 'grid';
    wrap.style.gap = '2px';
    wrap.appendChild(title);

    if (options.sub) {
      const sub = document.createElement('div');
      sub.className = 'sub';
      sub.textContent = options.sub;
      wrap.appendChild(sub);
    }

    toast.innerHTML = `<span class="dot"></span>`;
    toast.appendChild(wrap);
    host.appendChild(toast);

    const durationMs = typeof options.durationMs === 'number' ? options.durationMs : 1700;
    window.setTimeout(() => {
      toast.style.animation = 'toast-out 220ms ease forwards';
      window.setTimeout(() => toast.remove(), 240);
    }, durationMs);
  }

  // Expose for other scripts
  window.FashionHubUI = {
    showToast,
    updateCartBadges,
  };

  function enhanceAddToCartButtons() {
    const buttons = document.querySelectorAll('.add-to-cart, .add-to-cart-btn');
    buttons.forEach((btn) => {
      if (btn.querySelector('.cart-btn-icon')) return;
      const icon = document.createElement('i');
      icon.className = 'fas fa-cart-plus cart-btn-icon';
      icon.setAttribute('aria-hidden', 'true');
      btn.prepend(icon);
    });
  }

  function ensureSearchResultLabel() {
    // Removed UI label above the page (keep search filtering only).
    return null;
  }

  function normalizeText(text) {
    return String(text || '').toLowerCase();
  }

  function tokenize(query) {
    return normalizeText(query).trim().split(/\s+/).filter(Boolean);
  }

  function productMatchesQuery(product, query) {
    const tokens = tokenize(query);
    if (tokens.length === 0) return true;

    const haystack = [
      product?.name,
      product?.categoryLabel,
      product?.category,
      ...(Array.isArray(product?.keywords) ? product.keywords : []),
    ]
      .map(normalizeText)
      .join(' ');

    return tokens.every((t) => haystack.includes(t));
  }

  function domCardMatchesQuery(card, query) {
    const tokens = tokenize(query);
    if (tokens.length === 0) return true;

    const name = card.querySelector('h2, h3')?.textContent || '';
    const category = card.closest('main')?.querySelector('h1')?.textContent || '';
    const keywords = card.getAttribute('data-keywords') || '';
    const haystack = [name, category, keywords].map(normalizeText).join(' ');
    return tokens.every((t) => haystack.includes(t));
  }

  function filterDomProductsByQuery(query) {
    const cards = document.querySelectorAll('.product-card, .product-item');
    if (cards.length === 0) return;

    cards.forEach((card) => {
      const matches = domCardMatchesQuery(card, query);
      card.style.display = matches ? '' : 'none';
    });
  }

  function getAllProductsForSuggestions() {
    const global = window.FashionHubProducts;
    if (Array.isArray(global) && global.length) return global;

    // Fallback: build from visible DOM cards (basic)
    const cards = Array.from(document.querySelectorAll('.product-card, .product-item'));
    return cards
      .map((card, idx) => ({
        id: `dom-${idx}`,
        name: card.querySelector('h2, h3')?.textContent?.trim() || 'Product',
        price: card.querySelector('.price')?.textContent?.trim() || '-',
        categoryLabel: card.closest('main')?.querySelector('h1')?.textContent?.trim() || '',
        category: '',
        keywords: (card.getAttribute('data-keywords') || '').split(',').map((s) => s.trim()).filter(Boolean),
        imageUrl: card.querySelector('img')?.getAttribute('src') || '',
        rating: 4,
        description: '',
        specs: [],
      }))
      .filter((p) => p.name);
  }

  function ensureSuggestionBox(input) {
    const parent = input.closest('.header-icons');
    if (!parent) return null;
    parent.style.position = parent.style.position || 'relative';

    let box = parent.querySelector('.search-suggestions');
    if (!box) {
      box = document.createElement('div');
      box.className = 'search-suggestions';
      box.hidden = true;
      parent.appendChild(box);
    }
    return box;
  }

  function openProduct(product) {
    const galleryImages = product.galleryImages || buildGalleryImages(product.imageUrl, product.name);
    const params = new URLSearchParams({
      name: product.name || '',
      price: product.price ? (typeof product.price === 'number' ? `₹${product.price}` : product.price) : '-',
      rating: String(product.rating || 4),
      img: product.imageUrl || '',
      imgs: galleryImages.join('|'),
      desc:
        product.description ||
        `${product.name} is designed for everyday style with comfort and durability. A versatile choice for casual and smart looks.`,
      specs: Array.isArray(product.specs) && product.specs.length ? product.specs.join('|') : 'Premium quality material|Comfort fit design|Easy-care fabric',
    });
    window.location.href = `page3.html?${params.toString()}`;
  }

  function buildGalleryImages(primaryImage, productName = '') {
    const name = normalizeText(productName);
    const productSpecific = [
      primaryImage,
      name.includes('denim') || name.includes('jeans') ? 'assets/denim-jeans-detail-1.jpg' : '',
      name.includes('denim') || name.includes('jeans') ? 'assets/denim-jeans-detail-2.jpg' : '',
      name.includes('denim') || name.includes('jeans') ? 'assets/denim-jeans-detail-3.jpg' : '',
      name.includes('sneaker') || name.includes('shoe') ? 'assets/sneaker-detail.jpg' : '',
      name.includes('watch') ? 'assets/watch-detail.jpg' : '',
      name.includes('bag') || name.includes('handbag') ? 'assets/bag-detail.jpg' : '',
      'assets/fashion-store.jpg',
      'assets/sneaker-detail.jpg',
      'assets/watch-detail.jpg',
      'assets/bag-detail.jpg',
    ];

    return [...new Set(productSpecific.filter(Boolean))].slice(0, 4);
  }

  function updateSuggestions(input, query) {
    const box = ensureSuggestionBox(input);
    if (!box) return;

    const q = query.trim();
    if (!q) {
      box.hidden = true;
      box.innerHTML = '';
      return;
    }

    const products = getAllProductsForSuggestions();
    const matches = products.filter((p) => productMatchesQuery(p, q)).slice(0, 7);

    box.innerHTML = '';
    box.hidden = false;

    if (matches.length === 0) {
      box.innerHTML = `<div class="suggestion-item suggestion-empty">No products found</div>`;
      return;
    }

    matches.forEach((p) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'suggestion-item';
      item.innerHTML = `
        <span class="suggestion-name">${p.name}</span>
        <span class="suggestion-meta">${p.categoryLabel || p.category || ''}</span>
      `;
      item.addEventListener('click', () => openProduct(p));
      box.appendChild(item);
    });
  }

  function setupSearchBars() {
    const inputs = document.querySelectorAll('.header-icons input[type="text"]');
    inputs.forEach((input) => {
      input.setAttribute('autocomplete', 'off');
      input.addEventListener('input', () => {
        const query = input.value;
        updateSuggestions(input, query);

        // Live filtering for pages that already have static product cards
        const onListing = window.location.pathname.toLowerCase().endsWith('listing.html');
        if (!onListing) filterDomProductsByQuery(query);
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const query = input.value.trim();
          if (!query) return;

          // If we're on the listing page, just filter in-place.
          const onListing = window.location.pathname.toLowerCase().endsWith('listing.html');
          if (onListing) {
            // listing.js will handle filtering on input already
            updateSuggestions(input, query);
            return;
          }

          // Otherwise, redirect to listing page and show searched product(s).
          window.location.href = `listing.html?search=${encodeURIComponent(query)}`;
        }

        if (e.key === 'Escape') {
          const box = ensureSuggestionBox(input);
          if (box) box.hidden = true;
        }
      });

      // Close suggestions when clicking elsewhere
      document.addEventListener('click', (e) => {
        const box = input.closest('.header-icons')?.querySelector('.search-suggestions');
        if (!box) return;
        if (e.target === input || box.contains(e.target)) return;
        box.hidden = true;
      });
    });
  }

  function getProductMeta(card) {
    const name = card.querySelector('h2, h3')?.textContent?.trim() || 'Product';
    const price = card.querySelector('.price')?.textContent?.trim() || '-';
    const fullStars = card.querySelectorAll('.rating .fa-star').length;
    const halfStars = card.querySelectorAll('.rating .fa-star-half-alt').length;
    const rating = fullStars + (halfStars ? 0.5 : 0) || 4;
    const imageUrl = card.querySelector('img')?.getAttribute('src') || '';
    return {
      name,
      price,
      rating,
      imageUrl,
      galleryImages: buildGalleryImages(imageUrl, name),
      specs: [
        'Premium quality material',
        'Comfort fit design',
        'Easy-care fabric',
      ],
      description: `${name} is designed for everyday style with comfort and durability. A versatile choice for casual and smart looks.`,
    };
  }

  function setupProductSelection() {
    document.addEventListener('click', (e) => {
      const card = e.target.closest('.product-card, .product-item');
      if (!card) return;
      if (e.target.closest('button')) return; // keep add-to-cart behavior
      const meta = getProductMeta(card);
      const params = new URLSearchParams({
        name: meta.name,
        price: meta.price,
        rating: String(meta.rating),
        img: meta.imageUrl,
        imgs: meta.galleryImages.join('|'),
        desc: meta.description,
        specs: meta.specs.join('|'),
      });
      window.location.href = `page3.html?${params.toString()}`;
    });
  }

  function ensureInfoModal() {
    let modal = document.getElementById('site-info-modal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'site-info-modal';
    modal.className = 'site-info-modal';
    modal.hidden = true;
    modal.innerHTML = `
      <div class="site-info-modal-card">
        <button class="site-info-close" type="button" aria-label="Close">×</button>
        <h3 data-info-title></h3>
        <div data-info-body></div>
      </div>
    `;
    document.body.appendChild(modal);

    const closeModal = () => {
      const card = modal.querySelector('.site-info-modal-card');
      card.classList.remove('modal-enter');
      card.classList.add('modal-exit');
      modal.classList.add('modal-backdrop-exit');
      window.setTimeout(() => {
        modal.hidden = true;
        card.classList.remove('modal-exit');
        modal.classList.remove('modal-backdrop-exit');
      }, 220);
    };

    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('.site-info-close')) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.hidden) closeModal();
    });

    modal.closeInfoModal = closeModal;
    return modal;
  }

  function setupFooterInfoLinks() {
    const content = {
      'about us': {
        title: 'ABOUT FASHIONHUB',
        body: '<p>FashionHub is an online fashion store focused on curated styles for Men, Women, Kids, and Accessories. Our goal is to provide trendy products at affordable prices with a smooth shopping experience.</p>',
      },
      'privacy policy': {
        title: 'PRIVACY POLICY',
        body: '<ul><li>We collect only basic account and order information.</li><li>Your data is used to process orders and improve experience.</li><li>We do not sell your personal data to third parties.</li><li>You can request data deletion by contacting support.</li></ul>',
      },
      'terms of service': {
        title: 'TERMS OF SERVICE',
        body: '<ul><li>Orders are confirmed only after successful payment.</li><li>Prices and stock are subject to change without notice.</li><li>Returns are accepted within the eligible policy window.</li><li>Misuse of the website may result in account restrictions.</li></ul>',
      },
      faq: {
        title: 'FAQ',
        body: '<p><strong>Q: How long is delivery?</strong><br>A: Usually 3-7 business days.</p><p><strong>Q: Can I cancel my order?</strong><br>A: Yes, before shipment.</p><p><strong>Q: How do I track my order?</strong><br>A: Tracking details are shared after dispatch.</p>',
      },
    };

    const modal = ensureInfoModal();

    document.addEventListener('click', (e) => {
      const link = e.target.closest('a');
      if (!link) return;
      const key = link.textContent.trim().toLowerCase();
      const matched = content[key];
      if (!matched) return;

      e.preventDefault();
      modal.querySelector('[data-info-title]').textContent = matched.title;
      modal.querySelector('[data-info-body]').innerHTML = matched.body;
      modal.hidden = false;
      modal.classList.remove('modal-backdrop-exit');
      const card = modal.querySelector('.site-info-modal-card');
      card.classList.remove('modal-exit');
      card.classList.add('modal-enter');
      window.setTimeout(() => card.classList.remove('modal-enter'), 220);
    });
  }

  function setupSocialLinks() {
    const map = [
      { icon: '.fa-facebook-f', url: 'https://www.facebook.com/zara' },
      { icon: '.fa-twitter', url: 'https://x.com/zara' },
      { icon: '.fa-instagram', url: 'https://www.instagram.com/zara/' },
      { icon: '.fa-linkedin-in', url: 'https://www.linkedin.com/company/zara' },
    ];

    map.forEach(({ icon, url }) => {
      document.querySelectorAll('a').forEach((a) => {
        if (!a.querySelector(icon)) return;
        a.href = url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      });
    });
  }

  function setupMobileHeader() {
    document.querySelectorAll('header').forEach((header, index) => {
      const container = header.querySelector('.container');
      const nav = header.querySelector('nav');
      if (!container || !nav || container.querySelector('.mobile-menu-toggle')) return;

      const menuId = nav.id || `mobile-menu-${index + 1}`;
      nav.id = menuId;

      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'mobile-menu-toggle';
      toggle.setAttribute('aria-label', 'Open menu');
      toggle.setAttribute('aria-controls', menuId);
      toggle.setAttribute('aria-expanded', 'false');
      toggle.innerHTML = '<span></span><span></span><span></span>';
      container.appendChild(toggle);

      const closeMenu = () => {
        header.classList.remove('mobile-nav-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open menu');
      };

      const toggleMenu = () => {
        const isOpen = header.classList.toggle('mobile-nav-open');
        toggle.setAttribute('aria-expanded', String(isOpen));
        toggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
      };

      toggle.addEventListener('click', toggleMenu);

      header.querySelectorAll('nav a, .header-icons a').forEach((link) => {
        link.addEventListener('click', closeMenu);
      });

      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeMenu();
      });

      document.addEventListener('click', (event) => {
        if (!header.classList.contains('mobile-nav-open')) return;
        if (header.contains(event.target)) return;
        closeMenu();
      });
    });
  }

  // Initial paint
  updateCartBadges();
  // Remove the old label if it exists from previous version
  document.getElementById('search-result-label')?.remove();
  enhanceAddToCartButtons();
  setupSearchBars();
  setupProductSelection();
  setupFooterInfoLinks();
  setupSocialLinks();
  setupMobileHeader();

  // Make cart icon navigate to cart page (works even if it's not wrapped in a link)
  document.querySelectorAll('.cart-icon').forEach((el) => {
    el.style.cursor = 'pointer';
    el.addEventListener('click', () => {
      if (!window.location.pathname.toLowerCase().endsWith('page4.html')) {
        window.location.href = 'page4.html';
      }
    });
  });

  // Keep badge updated when another tab/page updates cart
  window.addEventListener('storage', (e) => {
    if (e.key === CART_KEY) updateCartBadges();
  });
});


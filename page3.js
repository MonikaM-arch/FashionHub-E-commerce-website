document.addEventListener('DOMContentLoaded', () => {
    const CART_KEY = 'fashionHubCart';

    function parsePriceNumber(priceText) {
        if (!priceText) return NaN;
        const cleaned = String(priceText).replace(/,/g, '').replace(/[^\d.]/g, '');
        return Number.parseFloat(cleaned);
    }

    function getCartFromLocalStorage() {
        try {
            const raw = localStorage.getItem(CART_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    function saveCartToLocalStorage(cart) {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
    }

    function renderStarsHTML(rating) {
        const full = Math.floor(rating);
        const half = rating % 1 >= 0.5 ? 1 : 0;
        const empty = 5 - full - half;
        return `
            ${'<i class="fas fa-star"></i>'.repeat(full)}
            ${half ? '<i class="fas fa-star-half-alt"></i>' : ''}
            ${'<i class="far fa-star"></i>'.repeat(empty)}
        `;
    }

    function initProductFromQuery() {
        const params = new URLSearchParams(window.location.search);
        const name = params.get('name');
        const price = params.get('price');
        const img = params.get('img');
        const imgs = params.get('imgs'); // optional pipe-separated list of images
        const desc = params.get('desc');
        const specs = params.get('specs');
        const ratingVal = Number.parseFloat(params.get('rating') || '4');

        if (name) document.getElementById('product-name').textContent = name;
        if (price) document.getElementById('product-price').textContent = price;
        if (desc) document.querySelector('#description p').textContent = desc;
        if (specs) {
            const ul = document.querySelector('#specifications ul');
            ul.innerHTML = '';
            specs.split('|').forEach((s) => {
                const li = document.createElement('li');
                li.textContent = s;
                ul.appendChild(li);
            });
        }

        const mainImage = document.getElementById('main-product-image');

        const fallbackThumbs = [
            'assets/fashion-store.jpg',
            'assets/sneaker-detail.jpg',
            'assets/watch-detail.jpg',
            'assets/bag-detail.jpg',
        ];

        const galleryImages = (imgs ? imgs.split('|') : [])
            .map((s) => s.trim())
            .filter(Boolean);

        if (img && galleryImages.length === 0) galleryImages.push(img);
        if ((name || '').toLowerCase().includes('denim') || (name || '').toLowerCase().includes('jeans')) {
            [
                'assets/denim-jeans-detail-1.jpg',
                'assets/denim-jeans-detail-2.jpg',
                'assets/denim-jeans-detail-3.jpg',
            ].forEach((src) => {
                if (!galleryImages.includes(src)) galleryImages.push(src);
            });
        }
        while (galleryImages.length < 4) galleryImages.push(fallbackThumbs[galleryImages.length]);
        const finalGalleryImages = galleryImages.slice(0, 4);

        // Set main image
        if (finalGalleryImages[0]) {
            mainImage.src = finalGalleryImages[0];
            mainImage.alt = name || 'Product Image';
        }

        const ratingContainer = document.getElementById('product-rating');
        const safeRating = Number.isFinite(ratingVal) ? Math.max(1, Math.min(5, ratingVal)) : 4;
        ratingContainer.innerHTML = `${renderStarsHTML(safeRating)} <span>(${Math.round(safeRating * 40)} reviews)</span>`;
    }

    initProductFromQuery();

    const mainProductImage = document.getElementById('main-product-image');

    // --- Tab Functionality ---
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabPanes = document.querySelectorAll('.tab-pane');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove 'active' class from all buttons and panes
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabPanes.forEach(pane => pane.classList.remove('active'));

            // Add 'active' class to the clicked button and its corresponding pane
            button.classList.add('active');
            const targetTab = document.getElementById(button.getAttribute('data-tab'));
            if (targetTab) {
                targetTab.classList.add('active');
            }
        });
    });

    // --- Add to Cart Functionality (Basic Example) ---
    const addToCartButton = document.querySelector('.add-to-cart-btn');
    const quantityInput = document.getElementById('quantity');
    const sizeSelect = document.getElementById('size');
    const colorSelect = document.getElementById('color');

    addToCartButton.addEventListener('click', () => {
        const productName = document.getElementById('product-name').textContent;
        const productPrice = document.getElementById('product-price').textContent;
        const quantity = Number.parseInt(quantityInput.value, 10) || 1;
        const selectedSize = sizeSelect.value;
        const selectedColor = colorSelect.value;
        const imageUrl = mainProductImage.getAttribute('src') || '';
        const priceNumber = parsePriceNumber(productPrice);

        if (!Number.isFinite(priceNumber) || priceNumber <= 0) {
            window.FashionHubUI?.showToast?.('Could not add this product', {
                sub: 'Invalid price information.',
                durationMs: 2000,
            });
            return;
        }

        const cart = getCartFromLocalStorage();
        const productId = `${productName}-${selectedSize}-${selectedColor}`.toLowerCase().replace(/\s+/g, '-');
        const existing = cart.find((item) => item && item.id === productId);

        if (existing) {
            existing.quantity = (existing.quantity || 0) + quantity;
        } else {
            cart.push({
                id: productId,
                name: productName,
                price: priceNumber,
                imageUrl,
                quantity,
                size: selectedSize.toUpperCase(),
                color: selectedColor,
            });
        }
        saveCartToLocalStorage(cart);
        window.FashionHubUI?.updateCartBadges?.();
        window.FashionHubUI?.showToast?.('Added to cart', {
            sub: `${quantity} x ${productName}`,
        });

        // Optionally reset quantity after adding to cart
        // quantityInput.value = 1;
    });

    // --- Related Product Add to Cart (if needed, similar to above) ---
    const relatedProductButtons = document.querySelectorAll('.related-products .add-to-cart');
    relatedProductButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const parentCard = e.target.closest('.product-card');
            const productName = parentCard.querySelector('h3').textContent;
            const productPrice = parentCard.querySelector('.price').textContent;
            const imageUrl = parentCard.querySelector('img')?.getAttribute('src') || '';
            const priceNumber = parsePriceNumber(productPrice);

            if (!Number.isFinite(priceNumber) || priceNumber <= 0) {
                window.FashionHubUI?.showToast?.('Could not add this product', {
                    sub: 'Invalid price information.',
                    durationMs: 2000,
                });
                return;
            }

            const productId = `related-${productName}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
            const cart = getCartFromLocalStorage();
            const existing = cart.find((item) => String(item.id) === productId);

            if (existing) {
                existing.quantity = (Number(existing.quantity) || 0) + 1;
            } else {
                cart.push({
                    id: productId,
                    name: productName,
                    price: priceNumber,
                    imageUrl,
                    quantity: 1,
                    size: 'N/A',
                    color: 'N/A',
                });
            }

            saveCartToLocalStorage(cart);
            window.FashionHubUI?.updateCartBadges?.();
            window.FashionHubUI?.showToast?.('Added to cart', {
                sub: productName,
            });
        });
    });

    // --- Example: Update stock availability text (can be dynamic) ---
    // For demonstration, let's assume we check if stock is low based on quantity.
    // In a real scenario, this would come from backend data.
    const stockAvailabilityEl = document.getElementById('stock-availability');
    quantityInput.addEventListener('change', () => {
        const currentStock = 5; // Example: Imagine we have 5 items in stock
        const requestedQuantity = parseInt(quantityInput.value);
        if (requestedQuantity > currentStock) {
            stockAvailabilityEl.textContent = 'Out of Stock';
            stockAvailabilityEl.classList.add('out-of-stock');
            addToCartButton.disabled = true;
        } else {
            stockAvailabilityEl.textContent = 'In Stock';
            stockAvailabilityEl.classList.remove('out-of-stock');
            addToCartButton.disabled = false;
        }
    });

});

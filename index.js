document.addEventListener('DOMContentLoaded', () => {
    const CART_KEY = 'fashionHubCart';

    function getCartFromLocalStorage() {
        try {
            const cart = localStorage.getItem(CART_KEY);
            if (!cart) return [];
            const parsed = JSON.parse(cart);
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    function saveCartToLocalStorage(cart) {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
    }

    function parsePrice(priceText) {
        if (!priceText) return NaN;
        const cleaned = String(priceText).replace(/,/g, '').replace(/[^\d.]/g, '');
        return Number.parseFloat(cleaned);
    }

    function getProductFromButton(button) {
        const productCard = button.closest('.product-card');
        if (!productCard) return null;

        const id = Number.parseInt(button.getAttribute('data-product-id'), 10);
        const img = productCard.querySelector('img');
        const titleEl = productCard.querySelector('h3');
        const priceEl = productCard.querySelector('.price');

        const name =
            (titleEl?.textContent || '').trim() ||
            (img?.getAttribute('alt') || '').trim() ||
            `Product ${Number.isFinite(id) ? id : ''}`.trim();

        const imageUrl = (img?.getAttribute('src') || '').trim();
        const price = parsePrice(priceEl?.textContent);

        if (!Number.isFinite(id) || !name || !Number.isFinite(price) || price <= 0) return null;

        return { id, name, price, imageUrl, quantity: 1 };
    }

    function addToCart(product) {
        const cart = getCartFromLocalStorage();
        const existing = cart.find((item) => item && item.id === product.id);

        if (existing) {
            existing.quantity = (existing.quantity || 0) + 1;
        } else {
            cart.push(product);
        }

        saveCartToLocalStorage(cart);
    }

    // Initialize empty cart (first visit)
    if (localStorage.getItem(CART_KEY) === null) {
        saveCartToLocalStorage([]);
    }

    const addToCartButtons = document.querySelectorAll('.add-to-cart');
    addToCartButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const product = getProductFromButton(button);

            if (!product) {
                window.FashionHubUI?.showToast?.('Could not add this product', {
                    sub: 'Missing name or price on the card.',
                    durationMs: 2200,
                });
                return;
            }

            addToCart(product);
            window.FashionHubUI?.updateCartBadges?.();
            window.FashionHubUI?.showToast?.('Added to cart', {
                sub: product.name,
            });
        });
    });
});

document.addEventListener('DOMContentLoaded', () => {
    const CART_KEY = 'fashionHubCart';

    function getCartFromLocalStorage() {
        try {
            const cart = localStorage.getItem(CART_KEY);
            const parsed = cart ? JSON.parse(cart) : [];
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
        // Keep digits + decimal point (handles "₹493a", "₹1,299", "$79.99", "899")
        const cleaned = String(priceText).replace(/,/g, '').replace(/[^\d.]/g, '');
        return Number.parseFloat(cleaned);
    }

    function getProductFromButton(button) {
        const productItem = button.closest('.product-item');
        if (!productItem) return null;

        const id = Number.parseInt(button.getAttribute('data-product-id'), 10);
        const img = productItem.querySelector('img');
        const titleEl = productItem.querySelector('h2');
        const priceEl = productItem.querySelector('.price');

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

    const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');

    addToCartButtons.forEach(button => {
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

    // You can add more JavaScript functionality here, for example:
    // - Search functionality for the input field
    // - Smooth scrolling for navigation links
    // - Image carousels (if you had more images per product)
});
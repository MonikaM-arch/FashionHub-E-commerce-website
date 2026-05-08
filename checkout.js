document.addEventListener('DOMContentLoaded', () => {
    const CART_KEY = 'fashionHubCart';
    const PROMO_KEY = 'fashionHubPromo';
    const ORDER_KEY = 'fashionHubLastOrder';

    const form = document.getElementById('checkout-form');
    const itemsHost = document.getElementById('checkout-items');
    const subtotalEl = document.getElementById('checkout-subtotal');
    const discountEl = document.getElementById('checkout-discount');
    const totalEl = document.getElementById('checkout-total');

    function readJson(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch {
            return fallback;
        }
    }

    function money(value) {
        return `₹${Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
    }

    function getCart() {
        const cart = readJson(CART_KEY, []);
        return Array.isArray(cart) ? cart : [];
    }

    function getTotals(cart) {
        const subtotal = cart.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0), 0);
        const promo = readJson(PROMO_KEY, {});
        const discountPercentage = Number(promo.discountPercentage) || 0;
        const discount = subtotal * (discountPercentage / 100);
        return {
            subtotal,
            discount,
            total: Math.max(0, subtotal - discount),
            promoCode: promo.code || '',
            discountPercentage,
        };
    }

    function renderSummary() {
        const cart = getCart();
        if (cart.length === 0) {
            window.location.href = 'page4.html';
            return;
        }

        itemsHost.innerHTML = cart.map((item) => `
            <div class="checkout-item">
                <img src="${item.imageUrl || 'assets/fashion-store.jpg'}" alt="${item.name || 'Product'}">
                <div>
                    <h3>${item.name || 'Product'}</h3>
                    <p>Qty ${item.quantity || 1}</p>
                </div>
                <strong>${money((Number(item.price) || 0) * (Number(item.quantity) || 0))}</strong>
            </div>
        `).join('');

        const totals = getTotals(cart);
        subtotalEl.textContent = money(totals.subtotal);
        discountEl.textContent = money(totals.discount);
        totalEl.textContent = money(totals.total);
    }

    function setError(id, message) {
        const el = document.getElementById(id);
        if (el) el.textContent = message;
    }

    function clearErrors() {
        document.querySelectorAll('.error-message').forEach((el) => {
            el.textContent = '';
        });
    }

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        clearErrors();

        const cart = getCart();
        const firstName = document.getElementById('first-name').value.trim();
        const lastName = document.getElementById('last-name').value.trim();
        const address = document.getElementById('address').value.trim();
        const paymentMethod = document.getElementById('payment-method').value;
        let isValid = true;

        if (!firstName) {
            setError('first-name-error', 'First name is required.');
            isValid = false;
        }
        if (!lastName) {
            setError('last-name-error', 'Last name is required.');
            isValid = false;
        }
        if (!address) {
            setError('address-error', 'Address is required.');
            isValid = false;
        }
        if (!paymentMethod) {
            setError('payment-method-error', 'Select a payment method.');
            isValid = false;
        }
        if (cart.length === 0) {
            window.location.href = 'page4.html';
            return;
        }
        if (!isValid) return;

        const totals = getTotals(cart);
        const order = {
            id: `FH${Date.now().toString().slice(-8)}`,
            customer: { firstName, lastName, address, paymentMethod },
            items: cart,
            totals,
            placedAt: new Date().toISOString(),
        };

        localStorage.setItem(ORDER_KEY, JSON.stringify(order));
        localStorage.setItem(CART_KEY, JSON.stringify([]));
        localStorage.removeItem(PROMO_KEY);
        window.FashionHubUI?.updateCartBadges?.();
        window.location.href = 'order-success.html';
    });

    renderSummary();
});

document.addEventListener('DOMContentLoaded', () => {
    const cartContainer = document.getElementById('cart-container');
    const cartItemsContainer = document.getElementById('cart-items');
    const emptyCartMessage = document.getElementById('empty-cart-message');
    const subtotalAmountSpan = document.getElementById('subtotal-amount');
    const discountAmountSpan = document.getElementById('discount-amount');
    const totalAmountSpan = document.getElementById('total-amount');
    const promoCodeInput = document.getElementById('promo-code');
    const applyPromoBtn = document.getElementById('apply-promo-btn');
    const proceedToCheckoutBtn = document.getElementById('proceed-to-checkout-btn');

    let cartItems = []; // Array to store cart items
    let discountPercentage = 0; // Default discount is 0%
    let appliedPromoCode = '';
    const CART_KEY = 'fashionHubCart';
    const PROMO_KEY = 'fashionHubPromo';

    // --- Local Storage Functions ---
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

    // --- Helper Functions ---

    // Function to render the cart items
    function renderCart() {
        cartItems = getCartFromLocalStorage(); // Load items from localStorage

        if (cartItems.length === 0) {
            if (cartItemsContainer) cartItemsContainer.innerHTML = '';
            emptyCartMessage.style.display = 'block';
            updateOrderSummary(); // Update summary to reflect empty cart
            proceedToCheckoutBtn.disabled = true;
            return;
        }

        emptyCartMessage.style.display = 'none';
        cartItemsContainer.innerHTML = ''; // Clear previous items

        cartItems.forEach(item => {
            const cartItemElement = document.createElement('div');
            cartItemElement.classList.add('cart-item');
            cartItemElement.classList.add('cart-item-animate');
            cartItemElement.dataset.id = item.id; // Store item ID for manipulation

            cartItemElement.innerHTML = `
                <img src="${item.imageUrl}" alt="${item.name}">
                <div class="cart-item-details">
                    <h3>${item.name}</h3>
                    <!-- You might want to add placeholder for size/color if they are part of cart item -->
                    <p>Size: ${item.size || 'N/A'}, Color: ${item.color || 'N/A'}</p>
                </div>
                <div class="quantity-controls">
                    <button class="quantity-decrease">-</button>
                    <input type="number" value="${item.quantity}" min="1" readonly>
                    <button class="quantity-increase">+</button>
                </div>
                <span class="cart-item-price">₹${(item.price * item.quantity).toLocaleString()}</span>
                <button class="remove-item-btn"><i class="fas fa-trash"></i> Remove</button>
            `;
            cartItemsContainer.appendChild(cartItemElement);
        });

        updateOrderSummary();
        proceedToCheckoutBtn.disabled = false;
    }

    // Function to update the order summary panel
    function updateOrderSummary() {
        let subtotal = 0;
        cartItems.forEach(item => {
            subtotal += item.price * item.quantity;
        });

        const discountAmount = subtotal * (discountPercentage / 100);
        const total = subtotal - discountAmount;

        subtotalAmountSpan.textContent = `₹${subtotal.toLocaleString()}`;
        discountAmountSpan.textContent = `₹${discountAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
        totalAmountSpan.textContent = `₹${total.toLocaleString()}`;

        localStorage.setItem(PROMO_KEY, JSON.stringify({
            code: appliedPromoCode,
            discountPercentage,
            discountAmount,
            total,
        }));

        // Enable/disable checkout button based on cart content
        proceedToCheckoutBtn.disabled = cartItems.length === 0;
    }

    // --- Event Listeners ---

    // Initialize cart display on page load
    if (localStorage.getItem(CART_KEY) === null) {
        saveCartToLocalStorage([]);
    }
    renderCart();

    // Event delegation for quantity controls and remove buttons
    cartItemsContainer.addEventListener('click', (e) => {
        const target = e.target;
        const cartItemElement = target.closest('.cart-item');
        if (!cartItemElement) return; // If the click wasn't inside a cart item

        // cart item ids can be strings (e.g. from product specs page)
        const itemId = String(cartItemElement.dataset.id);

        // Handle Quantity Increase
        if (target.classList.contains('quantity-increase')) {
            const item = cartItems.find((i) => String(i.id) === itemId);
            if (item) {
                item.quantity += 1;
                const quantityInput = cartItemElement.querySelector('input[type="number"]');
                quantityInput.value = item.quantity;
                const priceSpan = cartItemElement.querySelector('.cart-item-price');
                priceSpan.textContent = `₹${(item.price * item.quantity).toLocaleString()}`;
                saveCartToLocalStorage(cartItems);
                updateOrderSummary();
            }
        }

        // Handle Quantity Decrease
        else if (target.classList.contains('quantity-decrease')) {
            const item = cartItems.find((i) => String(i.id) === itemId);
            if (item && item.quantity > 1) {
                item.quantity -= 1;
                const quantityInput = cartItemElement.querySelector('input[type="number"]');
                quantityInput.value = item.quantity;
                const priceSpan = cartItemElement.querySelector('.cart-item-price');
                priceSpan.textContent = `₹${(item.price * item.quantity).toLocaleString()}`;
                saveCartToLocalStorage(cartItems);
                updateOrderSummary();
            }
        }

        // Handle Remove Item
        else if (target.classList.contains('remove-item-btn') || target.closest('.remove-item-btn')) {
            if (confirm('Are you sure you want to remove this item from your cart?')) {
                cartItems = cartItems.filter((item) => String(item.id) !== itemId);
                saveCartToLocalStorage(cartItems);
                renderCart(); // Re-render the whole cart to update display and check for empty state
            }
        }
    });

    // Handle Promo Code Application
    applyPromoBtn.addEventListener('click', () => {
        const promoCode = promoCodeInput.value.trim().toUpperCase();
        if (promoCode === "MONIKA50") {
            discountPercentage = 50;
            appliedPromoCode = promoCode;
            applyPromoBtn.textContent = "50% Applied";
            applyPromoBtn.disabled = true;
            window.FashionHubUI?.showToast?.('Promo applied', { sub: 'monika50 reduced your cart by 50%' });
        } else if (promoCode === "SAVE10") {
            discountPercentage = 10;
            appliedPromoCode = promoCode;
            applyPromoBtn.textContent = "Applied!";
            applyPromoBtn.disabled = true;
            window.FashionHubUI?.showToast?.('Promo applied', { sub: '10% discount applied' });
        } else if (promoCode === "BIGSAVE20") {
             discountPercentage = 20;
             appliedPromoCode = promoCode;
             applyPromoBtn.textContent = "Applied!";
             applyPromoBtn.disabled = true;
             window.FashionHubUI?.showToast?.('Promo applied', { sub: '20% discount applied' });
        } else {
            discountPercentage = 0;
            appliedPromoCode = '';
            localStorage.removeItem(PROMO_KEY);
            applyPromoBtn.textContent = "Apply";
            applyPromoBtn.disabled = false;
            window.FashionHubUI?.showToast?.('Invalid promo code', { sub: 'Try monika50 for 50% off', durationMs: 2200 });
        }
        updateOrderSummary(); // Update summary with new discount
    });

    promoCodeInput.addEventListener('input', () => {
        const currentCode = promoCodeInput.value.trim().toUpperCase();
        if (appliedPromoCode && currentCode === appliedPromoCode) return;
        applyPromoBtn.textContent = 'Apply';
        applyPromoBtn.disabled = false;
    });

    // Handle Proceed to Checkout button
    proceedToCheckoutBtn.addEventListener('click', () => {
        if (cartItems.length > 0) {
            window.location.href = 'checkout.html';
        } else {
            alert('Your cart is empty!');
        }
    });
});

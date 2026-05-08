document.addEventListener('DOMContentLoaded', () => {
    const ORDER_KEY = 'fashionHubLastOrder';

    function readOrder() {
        try {
            const raw = localStorage.getItem(ORDER_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    }

    function money(value) {
        return `₹${Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
    }

    function productUrl(item) {
        const name = item.name || 'Product';
        const price = money(item.price || 0);
        const imageUrl = item.imageUrl || 'assets/fashion-store.jpg';
        const params = new URLSearchParams({
            name,
            price,
            rating: String(item.rating || 4),
            img: imageUrl,
            desc: `${name} is designed for everyday style with comfort and durability. A versatile choice for casual and smart looks.`,
            specs: 'Premium quality material|Comfort fit design|Easy-care fabric',
        });
        return `page3.html?${params.toString()}`;
    }

    const order = readOrder();
    if (!order) {
        window.location.href = 'listing.html';
        return;
    }

    document.getElementById('order-id').textContent = order.id || 'FH00000000';
    document.getElementById('order-payment').textContent = order.customer?.paymentMethod || '-';
    document.getElementById('order-total').textContent = money(order.totals?.total);
    document.getElementById('delivery-address').textContent = `${order.customer?.firstName || ''} ${order.customer?.lastName || ''}, ${order.customer?.address || ''}`.trim();

    const productsHost = document.getElementById('ordered-products');
    const items = Array.isArray(order.items) ? order.items : [];
    productsHost.innerHTML = items.slice(0, 4).map((item) => `
        <button class="ordered-product" type="button" data-product-url="${productUrl(item)}">
            <img src="${item.imageUrl || 'assets/fashion-store.jpg'}" alt="${item.name || 'Product'}">
            <span>${item.name || 'Product'}</span>
        </button>
    `).join('');

    productsHost.addEventListener('click', (event) => {
        const productTile = event.target.closest('.ordered-product');
        if (!productTile) return;
        window.location.href = productTile.dataset.productUrl;
    });
});

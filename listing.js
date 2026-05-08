document.addEventListener('DOMContentLoaded', () => {
    const productsContainer = document.getElementById('products-container');
    const sortDropdown = document.getElementById('sort-by');
    const viewGridBtn = document.querySelector('.view-grid');
    const viewListBtn = document.querySelector('.view-list');
    const priceSlider = document.getElementById('price-min');
    const priceValueSpan = document.getElementById('price-value');
    const applyFiltersBtn = document.querySelector('.apply-filters-btn');
    const clearFiltersBtn = document.querySelector('.clear-filters-btn');
    const ratingInputs = document.querySelectorAll('input[name="rating"]');
    const categoryCheckboxes = document.querySelectorAll('input[name="category"]');
    const emptyState = document.getElementById('empty-state');

    const prevPageBtn = document.getElementById('prev-page');
    const nextPageBtn = document.getElementById('next-page');
    const pageInfoSpan = document.getElementById('page-info');

    let allProducts = []; // To store all products fetched initially
    let displayedProducts = []; // To store products after filtering and sorting
    let currentPage = 1;
    const productsPerPage = 12; // Number of products per page
    const initialSearchQuery = new URLSearchParams(window.location.search).get('search')?.trim() || '';

    // Mock Product Data (with keywords for search)
    const mockProducts = [
        { id: 1, name: "Classic Cotton T-Shirt", price: 799, category: "tshirts", categoryLabel: "Tshirts", keywords: ["tshirt", "casual", "cotton", "daily"], rating: 4.5, imageUrl: "classictshirt.jfif", popularity: 150 },
        { id: 2, name: "Slim Fit Denim Jeans", price: 1299, category: "jeans", categoryLabel: "Jeans", keywords: ["jeans", "denim", "slim", "casual"], rating: 4.2, imageUrl: "slimfit.jfif", popularity: 200 },
        { id: 3, name: "Floral Summer Dress", price: 1999, category: "dresses", categoryLabel: "Dresses", keywords: ["dress", "summer", "floral", "party"], rating: 4.8, imageUrl: "floralsummer.jfif", popularity: 180 },
        { id: 4, name: "Genuine Leather Jacket", price: 4599, category: "jackets", categoryLabel: "Jackets", keywords: ["jacket", "leather", "winter", "stylish"], rating: 4.6, imageUrl: "genuinejacket.jfif", popularity: 120 },
        { id: 5, name: "Casual Running Sneakers", price: 2499, category: "sneakers", categoryLabel: "Sneakers", keywords: ["sneakers", "shoes", "running", "casual"], rating: 4.3, imageUrl: "casualsneakers.jfif", popularity: 220 },
        { id: 6, name: "Elegant Handbag", price: 3299, category: "handbags", categoryLabel: "Handbags", keywords: ["bag", "handbag", "elegant", "women"], rating: 4.7, imageUrl: "elegnanthandbag.jfif", popularity: 160 },
        { id: 7, name: "Graphic Print T-Shirt", price: 899, category: "tshirts", categoryLabel: "Tshirts", keywords: ["tshirt", "graphic", "casual"], rating: 4.1, imageUrl: "printtshirt.jfif", popularity: 130 },
        { id: 8, name: "Distressed Skinny Jeans", price: 1499, category: "jeans", categoryLabel: "Jeans", keywords: ["jeans", "skinny", "denim", "casual"], rating: 4.0, imageUrl: "skinnyjeans.jfif", popularity: 190 },
        { id: 9, name: "Evening Party Dress", price: 2999, category: "dresses", categoryLabel: "Dresses", keywords: ["dress", "party", "evening"], rating: 4.9, imageUrl: "partydress.jfif", popularity: 170 },
        { id: 10, name: "Bomber Jacket", price: 3999, category: "jackets", categoryLabel: "Jackets", keywords: ["jacket", "bomber", "winter"], rating: 4.4, imageUrl: "bomberjacket.jfif", popularity: 140 },
        { id: 11, name: "High-Top Sneakers", price: 2799, category: "sneakers", categoryLabel: "Sneakers", keywords: ["sneakers", "high-top", "shoes"], rating: 4.1, imageUrl: "topsneaker.jfif", popularity: 190 },
        { id: 12, name: "Crossbody Bag", price: 2199, category: "handbags", categoryLabel: "Handbags", keywords: ["bag", "crossbody", "casual"], rating: 4.3, imageUrl: "crossbodybag.jfif", popularity: 150 },
        { id: 13, name: "V-Neck T-Shirt", price: 699, category: "tshirts", categoryLabel: "Tshirts", keywords: ["tshirt", "v-neck", "casual"], rating: 3.9, imageUrl: "vnecktshirt.avif", popularity: 100 },
        { id: 14, name: "Straight Leg Jeans", price: 1199, category: "jeans", categoryLabel: "Jeans", keywords: ["jeans", "straight", "denim"], rating: 4.0, imageUrl: "straightlegjeans.jfif", popularity: 160 },
        { id: 15, name: "Maxi Dress", price: 2299, category: "dresses", categoryLabel: "Dresses", keywords: ["dress", "maxi", "casual"], rating: 4.5, imageUrl: "maxi.jfif", popularity: 150 },
        { id: 16, name: "Denim Jacket", price: 3599, category: "jackets", categoryLabel: "Jackets", keywords: ["jacket", "denim", "casual"], rating: 4.2, imageUrl: "denimjacket.jfif", popularity: 130 },
        { id: 17, name: "Canvas Sneakers", price: 1999, category: "sneakers", categoryLabel: "Sneakers", keywords: ["sneakers", "canvas", "casual"], rating: 3.8, imageUrl: "canvassneakers.jfif", popularity: 110 },
        { id: 18, name: "Tote Bag", price: 2899, category: "handbags", categoryLabel: "Handbags", keywords: ["bag", "tote", "daily"], rating: 4.0, imageUrl: "totebag.jfif", popularity: 140 },
    ];

    // --- Local Storage Functions ---
    function getCartFromLocalStorage() {
        const cart = localStorage.getItem('fashionHubCart');
        return cart ? JSON.parse(cart) : [];
    }

    function saveCartToLocalStorage(cart) {
        localStorage.setItem('fashionHubCart', JSON.stringify(cart));
    }

    function addToCart(product) {
        const cart = getCartFromLocalStorage();
        const existingItemIndex = cart.findIndex(item => item.id === product.id);

        if (existingItemIndex > -1) {
            // Item already exists, increase quantity
            cart[existingItemIndex].quantity += 1;
            window.FashionHubUI?.updateCartBadges?.();
            window.FashionHubUI?.showToast?.('Cart updated', { sub: `${product.name} quantity increased` });
        } else {
            // Add new item to cart
            cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                imageUrl: product.imageUrl, // Make sure this matches the property name
                quantity: 1
            });
            window.FashionHubUI?.updateCartBadges?.();
            window.FashionHubUI?.showToast?.('Added to cart', { sub: product.name });
        }
        saveCartToLocalStorage(cart);
    }

    // --- Helper Functions ---

    function renderProducts(products) {
        productsContainer.innerHTML = ''; // Clear existing products
        if (products.length === 0) {
            productsContainer.style.display = 'none';
            emptyState.style.display = 'block';
            updatePagination();
            return;
        }
        productsContainer.style.display = 'grid';
        emptyState.style.display = 'none';

        const startIndex = (currentPage - 1) * productsPerPage;
        const endIndex = startIndex + productsPerPage;
        const paginatedProducts = products.slice(startIndex, endIndex);

        paginatedProducts.forEach(product => {
            const productCard = document.createElement('div');
            productCard.classList.add('product-card');
            productCard.innerHTML = `
                <img src="${product.imageUrl}" alt="${product.name}">
                <div class="details">
                    <h3>${product.name}</h3>
                    <p class="price">₹${product.price.toLocaleString()}</p>
                    <div class="rating">
                        ${renderStars(product.rating)}
                    </div>
                </div>
                <button class="add-to-cart" data-id="${product.id}" data-name="${product.name}" data-price="${product.price}" data-imageurl="${product.imageUrl}">Add to Cart</button>
            `;
            productsContainer.appendChild(productCard);
        });
        updatePagination();
    }

    function renderStars(rating) {
        let stars = '';
        for (let i = 0; i < 5; i++) {
            if (i < Math.floor(rating)) {
                stars += '<i class="fas fa-star"></i>';
            } else if (i === Math.floor(rating) && rating % 1 !== 0) {
                stars += '<i class="fas fa-star-half-alt"></i>';
            } else {
                stars += '<i class="far fa-star"></i>';
            }
        }
        return stars;
    }

    let searchQuery = initialSearchQuery;

    function normalizeText(text) {
        return String(text || '').toLowerCase();
    }

    function matchesSearch(product, query) {
        const q = normalizeText(query).trim();
        if (!q) return true;
        const tokens = q.split(/\s+/).filter(Boolean);
        const haystack = [
            product.name,
            product.categoryLabel,
            product.category,
            ...(Array.isArray(product.keywords) ? product.keywords : [])
        ].map(normalizeText).join(' ');
        return tokens.every((t) => haystack.includes(t));
    }

    function applyFilters() {
        const selectedCategories = Array.from(categoryCheckboxes)
            .filter(checkbox => checkbox.checked)
            .map(checkbox => checkbox.value);

        const maxPrice = parseInt(priceSlider.value);
        const minRating = parseFloat(document.querySelector('input[name="rating"]:checked')?.value || 0);

        displayedProducts = allProducts.filter(product => {
            const categoryMatch = selectedCategories.length === 0 || selectedCategories.includes(product.category);
            const priceMatch = product.price <= maxPrice;
            const ratingMatch = product.rating >= minRating;
            const searchMatch = matchesSearch(product, searchQuery);
            return categoryMatch && priceMatch && ratingMatch && searchMatch;
        });

        sortProducts();
        currentPage = 1; // Reset to first page after filtering
        renderProducts(displayedProducts);
    }

    function sortProducts() {
        const sortBy = sortDropdown.value;
        displayedProducts.sort((a, b) => {
            switch (sortBy) {
                case 'price-asc':
                    return a.price - b.price;
                case 'price-desc':
                    return b.price - a.price;
                case 'newest':
                    return b.id - a.id; // Assuming higher ID means newer
                case 'popularity':
                    return b.popularity - a.popularity;
                default:
                    return 0;
            }
        });
    }

    function updatePagination() {
        const totalPages = Math.ceil(displayedProducts.length / productsPerPage);
        pageInfoSpan.textContent = `Page ${currentPage} of ${totalPages}`;
        prevPageBtn.disabled = currentPage === 1;
        nextPageBtn.disabled = currentPage === totalPages || totalPages === 0; // Disable next if no products
    }

    // --- Event Listeners ---

    // Initialize products on page load
    allProducts = mockProducts;
    // Provide product data globally for suggestions
    window.FashionHubProducts = allProducts;
    displayedProducts = [...allProducts]; // Start with all products

    // Put query into the header search input for clarity and apply it
    const headerSearch = document.querySelector('.header-icons input[type="text"]');
    if (headerSearch) headerSearch.value = initialSearchQuery;
    applyFilters();

    // Sorting
    sortDropdown.addEventListener('change', () => {
        sortProducts();
        renderProducts(displayedProducts);
    });

    // View switching
    viewGridBtn.addEventListener('click', () => {
        productsContainer.classList.remove('product-list-view');
        productsContainer.classList.add('product-grid');
        viewGridBtn.classList.add('active');
        viewListBtn.classList.remove('active');
    });

    viewListBtn.addEventListener('click', () => {
        productsContainer.classList.remove('product-grid');
        productsContainer.classList.add('product-list-view');
        viewListBtn.classList.add('active');
        viewGridBtn.classList.remove('active');
    });

    // Price Slider
    priceSlider.addEventListener('input', () => {
        priceValueSpan.textContent = `₹${parseInt(priceSlider.value).toLocaleString()}`;
    });

    // Header search: live filtering
    if (headerSearch) {
        headerSearch.addEventListener('input', () => {
            searchQuery = headerSearch.value;
            applyFilters();
        });
    }

    // Filter Buttons
    applyFiltersBtn.addEventListener('click', applyFilters);

    clearFiltersBtn.addEventListener('click', () => {
        // Reset checkboxes
        categoryCheckboxes.forEach(cb => cb.checked = false);
        // Reset radio buttons
        ratingInputs.forEach(ri => ri.checked = false);
        // Reset price slider
        priceSlider.value = priceSlider.defaultValue;
        priceValueSpan.textContent = `₹${parseInt(priceSlider.value).toLocaleString()}`;
        // Apply filters to reset the view
        applyFilters();
    });

    // Add to Cart button functionality using event delegation
    productsContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('add-to-cart')) {
            const productButton = e.target;
            const product = {
                id: parseInt(productButton.dataset.id),
                name: productButton.dataset.name,
                price: parseFloat(productButton.dataset.price),
                imageUrl: productButton.dataset.imageurl,
                // Add other necessary properties if needed for cart (like size/color selection later)
            };
            addToCart(product);
        }
    });

    // Pagination
    prevPageBtn.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            renderProducts(displayedProducts);
        }
    });

    nextPageBtn.addEventListener('click', () => {
        const totalPages = Math.ceil(displayedProducts.length / productsPerPage);
        if (currentPage < totalPages) {
            currentPage++;
            renderProducts(displayedProducts);
        }
    });

    // Initial rendering
    renderProducts(displayedProducts);
});


// DOM Elements
const productsContainer = document.getElementById('products-container');
const categoriesList = document.getElementById('categories');
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const cartCount = document.getElementById('cart-count');
const viewTitle = document.getElementById('view-title');

// Number of products shown on the home page
const FEATURED_COUNT = 20;

// State
let cart = [];
let products = [];
let categories = [];

// Initialize the app
async function init() {
    loadCart();
    await Promise.all([fetchProducts(), fetchCategories()]);
    renderCategories(categories);
    window.addEventListener('hashchange', showView);
    showView();
}

// Show the view named in the address: #/, #/products, #/categories,
// #/category/<slug>, #/search/<term> or #/cart
function showView() {
    const [view, value = ''] = location.hash.replace(/^#\/?/, '').split('/');
    const param = decodeURIComponent(value);

    setActiveLinks(view, param);
    searchInput.value = view === 'search' ? param : '';
    window.scrollTo(0, 0);

    if (view === 'cart') {
        viewTitle.textContent = 'Your Cart';
        renderCart();
    } else if (products.length === 0) {
        viewTitle.textContent = 'Products';
        showMessage('Products could not be loaded. Please try again later.');
    } else if (view === 'products') {
        viewTitle.textContent = 'All Products';
        renderProducts(products);
    } else if (view === 'categories') {
        viewTitle.textContent = 'Categories';
        renderCategoryCards();
    } else if (view === 'category') {
        const category = categories.find(c => c.slug === param);
        viewTitle.textContent = category ? category.name : 'Category';
        renderProducts(products.filter(product => product.category === param));
    } else if (view === 'search') {
        viewTitle.textContent = `Results for "${param}"`;
        renderProducts(searchProducts(param));
    } else {
        viewTitle.textContent = 'Featured Products';
        renderProducts(products.slice(0, FEATURED_COUNT));
    }
}

// Highlight the current page in the menu and in the sidebar
function setActiveLinks(view, param) {
    const menuView = view === 'category' ? 'categories' : view || 'home';
    document.querySelectorAll('nav a').forEach(link => {
        link.classList.toggle('active', link.dataset.view === menuView);
    });

    const category = view === 'products' ? 'all' : view === 'category' ? param : null;
    document.querySelectorAll('.category-link').forEach(link => {
        link.classList.toggle('active', link.dataset.category === category);
    });
}

// Show a single message instead of a grid
function showMessage(text) {
    productsContainer.className = '';
    productsContainer.innerHTML = '<p></p>';
    productsContainer.firstChild.textContent = text;
}

// Fetch products from DummyJSON API
async function fetchProducts() {
    try {
        const response = await fetch('https://dummyjson.com/products?limit=0');
        const data = await response.json();
        products = data.products;
    } catch (error) {
        console.error('Error fetching products:', error);
    }
}

// Fetch categories from DummyJSON API
async function fetchCategories() {
    try {
        const response = await fetch('https://dummyjson.com/products/categories');
        const data = await response.json();
        categories = data;
    } catch (error) {
        console.error('Error fetching categories:', error);
    }
}

// Render products to the DOM
function renderProducts(productsToRender) {
    if (productsToRender.length === 0) {
        showMessage('No products found.');
        return;
    }

    productsContainer.className = 'products-grid';
    productsContainer.innerHTML = '';

    productsToRender.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';

        productCard.innerHTML = `
            <div class="product-image">
                <img src="${product.thumbnail}" alt="${product.title}">
            </div>
            <div class="product-info">
                <h3 class="product-title">${product.title}</h3>
                <p class="product-price">${formatPrice(product.price)}</p>
                <button class="add-to-cart" data-id="${product.id}">Add to Cart</button>
            </div>
        `;

        productsContainer.appendChild(productCard);
    });

    // Add event listeners to all "Add to Cart" buttons
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', addToCart);
    });
}

// Render categories to the DOM
function renderCategories(categories) {
    categoriesList.innerHTML = '';

    // Add "All" category
    const allItem = document.createElement('li');
    allItem.innerHTML = '<a href="#/products" class="category-link" data-category="all">All Products</a>';
    categoriesList.appendChild(allItem);

    // Add other categories
    categories.forEach(category => {
        const categoryItem = document.createElement('li');
        categoryItem.innerHTML = `<a href="#/category/${category.slug}" class="category-link" data-category="${category.slug}">${category.name}</a>`;
        categoriesList.appendChild(categoryItem);
    });
}

// Render one card per category, with its number of products
function renderCategoryCards() {
    productsContainer.className = 'products-grid';
    productsContainer.innerHTML = '';

    categories.forEach(category => {
        const count = products.filter(product => product.category === category.slug).length;
        const card = document.createElement('a');
        card.className = 'category-card';
        card.href = `#/category/${category.slug}`;
        card.innerHTML = `
            <span class="product-title">${category.name}</span>
            <span>${count} ${count === 1 ? 'product' : 'products'}</span>
        `;
        productsContainer.appendChild(card);
    });
}

// Find products by title or description
function searchProducts(term) {
    const searchTerm = term.toLowerCase();

    return products.filter(product =>
        product.title.toLowerCase().includes(searchTerm) ||
        product.description.toLowerCase().includes(searchTerm)
    );
}

// Open the results page for the text typed in the search box
function submitSearch() {
    const term = searchInput.value.trim();
    location.hash = term ? `#/search/${encodeURIComponent(term)}` : '#/products';
}

// Add product to cart
function addToCart(e) {
    const productId = parseInt(e.target.dataset.id);
    const product = products.find(p => p.id === productId);

    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    saveCart();
    updateCartCount();
}

// Render the cart: quantities, line totals and total
function renderCart() {
    if (cart.length === 0) {
        showMessage('Your cart is empty.');
        return;
    }

    productsContainer.className = 'cart';
    productsContainer.innerHTML = '';

    cart.forEach(item => {
        const row = document.createElement('div');
        row.className = 'cart-item';
        row.innerHTML = `
            <img src="${item.thumbnail}" alt="">
            <div class="cart-item-info">
                <h3 class="product-title">${item.title}</h3>
                <p>${formatPrice(item.price)} each</p>
            </div>
            <div class="cart-quantity">
                <button data-change="-1" aria-label="Remove one ${item.title}">&minus;</button>
                <span>${item.quantity}</span>
                <button data-change="1" aria-label="Add one ${item.title}">+</button>
            </div>
            <p class="cart-line-total">${formatPrice(item.price * item.quantity)}</p>
            <button class="cart-remove" aria-label="Remove ${item.title} from cart">Remove</button>
        `;
        row.querySelectorAll('[data-change]').forEach(button => {
            button.addEventListener('click', () => {
                setQuantity(item.id, item.quantity + Number(button.dataset.change));
            });
        });
        row.querySelector('.cart-remove').addEventListener('click', () => setQuantity(item.id, 0));
        productsContainer.appendChild(row);
    });

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const totalRow = document.createElement('p');
    totalRow.className = 'cart-total';
    totalRow.textContent = `Total: ${formatPrice(total)}`;
    productsContainer.appendChild(totalRow);
}

// Change the quantity of a cart item; zero removes it
function setQuantity(productId, quantity) {
    if (quantity <= 0) {
        cart = cart.filter(item => item.id !== productId);
    } else {
        cart.find(item => item.id === productId).quantity = quantity;
    }

    saveCart();
    updateCartCount();
    renderCart();
}

// Format a price in dollars
function formatPrice(price) {
    return `$${price.toFixed(2)}`;
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Load cart from localStorage
function loadCart() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCartCount();
    }
}

// Update cart count display
function updateCartCount() {
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    cartCount.textContent = totalItems;
}

// Event Listeners
searchBtn.addEventListener('click', submitSearch);
searchInput.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') {
        submitSearch();
    }
});

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', init);
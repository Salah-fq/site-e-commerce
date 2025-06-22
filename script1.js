// DOM Elements
const productsContainer = document.getElementById('products-container');
const categoriesList = document.getElementById('categories');
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const cartCount = document.getElementById('cart-count');

// State
let cart = [];
let products = [];
let categories = [];

// Initialize the app
async function init() {
    await fetchProducts();
    await fetchCategories();
    renderProducts(products);
    renderCategories(categories);
    loadCart();
}

// Fetch products from DummyJSON API
async function fetchProducts() {
    try {
        const response = await fetch('https://dummyjson.com/products?limit=20');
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
    productsContainer.innerHTML = '';

    if (productsToRender.length === 0) {
        productsContainer.innerHTML = '<p>No products found.</p>';
        return;
    }

    productsToRender.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';

        productCard.innerHTML = `
            <div class="product-image">
                <img src="${product.thumbnail}" alt="${product.title}">
            </div>
            <div class="product-info">
                <h3 class="product-title">${product.title}</h3>
                <p class="product-price">$${product.price}</p>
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
    allItem.innerHTML = '<a href="#" class="category-link" data-category="all">All Products</a>';
    categoriesList.appendChild(allItem);

    // Add other categories
    categories.forEach(category => {
        const categoryItem = document.createElement('li');
        categoryItem.innerHTML = `<a href="#" class="category-link" data-category="${category}">${formatCategoryName(category)}</a>`;
        categoriesList.appendChild(categoryItem);
    });

    // Add event listeners to category links
    document.querySelectorAll('.category-link').forEach(link => {
        link.addEventListener('click', filterByCategory);
    });
}

// Format category name for display
function formatCategoryName(category) {
    return category
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

// Filter products by category
function filterByCategory(e) {
    e.preventDefault();
    const category = e.target.dataset.category;

    // Update active category
    document.querySelectorAll('.category-link').forEach(link => {
        link.classList.remove('active');
    });
    e.target.classList.add('active');

    if (category === 'all') {
        renderProducts(products);
    } else {
        const filteredProducts = products.filter(product => product.category === category);
        renderProducts(filteredProducts);
    }
}

// Search products
function searchProducts() {
    const searchTerm = searchInput.value.toLowerCase();

    if (searchTerm.trim() === '') {
        renderProducts(products);
        return;
    }

    const filteredProducts = products.filter(product => 
        product.title.toLowerCase().includes(searchTerm) || 
        product.description.toLowerCase().includes(searchTerm)
    );

    renderProducts(filteredProducts);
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
searchBtn.addEventListener('click', searchProducts);
searchInput.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') {
        searchProducts();
    }
});

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', init);
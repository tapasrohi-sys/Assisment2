const API_URL = 'http://localhost:3001';

// --- Selectors ---
const searchInput = document.getElementById('search-input');
const categorySelect = document.getElementById('category-select');
const minPriceInput = document.getElementById('min-price');
const maxPriceInput = document.getElementById('max-price');
const resetBtn = document.getElementById('reset-btn');
const resultsContainer = document.getElementById('results-container');
const resultsCount = document.getElementById('results-count');
const loadingIndicator = document.getElementById('loading-indicator');
const emptyState = document.getElementById('empty-state');
const errorState = document.getElementById('error-state');
const priceValidationError = document.getElementById('price-validation-error');

// --- State ---
let debounceTimer;
let isInitialLoad = true;

// --- Initialize ---
async function init() {
    setupEventListeners();
    await fetchCategories();
    await fetchInventory(); // Initial load: Fetch all products
}

// --- API Layer ---
async function fetchCategories() {
    try {
        const response = await fetch(`${API_URL}/categories`);
        if (!response.ok) throw new Error('Failed to fetch categories');
        const categories = await response.json();
        
        categorySelect.innerHTML = categories.map(cat => 
            `<option value="${cat}">${cat === 'All' ? 'All Categories' : cat}</option>`
        ).join('');
    } catch (err) {
        console.error('Category Fetch Error:', err);
    }
}

async function fetchInventory() {
    const q = searchInput.value.trim();
    const category = categorySelect.value;
    const minPrice = minPriceInput.value;
    const maxPrice = maxPriceInput.value;

    // Validation check before fetching
    if (!validatePriceRange()) return;

    toggleLoading(true);
    hideFeedbackStates();

    try {
        const params = new URLSearchParams();
        if (q) params.append('q', q);
        if (category && category !== 'All') params.append('category', category);
        if (minPrice) params.append('minPrice', minPrice);
        if (maxPrice) params.append('maxPrice', maxPrice);

        // If no filters are present and it's not initial load, we still fetch
        // but the prompt says: "If no filters -> return all results" (handled by backend)
        
        const endpoint = (isInitialLoad && !q && category === 'All' && !minPrice && !maxPrice) 
            ? `${API_URL}/inventory` 
            : `${API_URL}/search?${params.toString()}`;

        const response = await fetch(endpoint);
        if (!response.ok) throw new Error('API Error');
        
        const data = await response.json();
        renderResults(data);
        isInitialLoad = false;
    } catch (err) {
        console.error('Inventory Fetch Error:', err);
        showErrorState(true);
    } finally {
        toggleLoading(false);
    }
}

// --- Business Logic & Validation ---
function validatePriceRange() {
    const min = parseFloat(minPriceInput.value);
    const max = parseFloat(maxPriceInput.value);

    if (!isNaN(min) && !isNaN(max) && min > max) {
        priceValidationError.classList.remove('hidden');
        minPriceInput.style.borderColor = 'var(--danger)';
        maxPriceInput.style.borderColor = 'var(--danger)';
        return false;
    }

    priceValidationError.classList.add('hidden');
    minPriceInput.style.borderColor = '';
    maxPriceInput.style.borderColor = '';
    return true;
}

function handleFilterChange() {
    clearTimeout(debounceTimer);
    
    // Immediate validation feedback
    if (!validatePriceRange()) {
        resultsCount.textContent = 'Invalid price range';
        return;
    }

    debounceTimer = setTimeout(() => {
        fetchInventory();
    }, 300);
}

function resetFilters() {
    searchInput.value = '';
    categorySelect.value = 'All';
    minPriceInput.value = '';
    maxPriceInput.value = '';
    priceValidationError.classList.add('hidden');
    minPriceInput.style.borderColor = '';
    maxPriceInput.style.borderColor = '';
    
    fetchInventory();
}

// --- Render Engine ---
function renderResults(products) {
    resultsContainer.innerHTML = '';
    
    if (products.length === 0) {
        resultsCount.textContent = '0 matches found';
        // Only show empty state if not initial load or filters are active
        if (!isInitialLoad) {
            emptyState.classList.remove('hidden');
        }
        return;
    }

    resultsCount.textContent = `Displaying ${products.length} product${products.length === 1 ? '' : 's'}`;

    const fragment = document.createDocumentFragment();
    products.forEach((product, index) => {
        const card = createProductCard(product, index);
        fragment.appendChild(card);
    });
    
    resultsContainer.appendChild(fragment);
}

function createProductCard(product, index) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.style.animationDelay = `${index * 0.05}s`;
    
    card.innerHTML = `
        <div class="card-top">
            <span class="category-badge">${product.category}</span>
            <span class="price-text">$${product.price.toFixed(2)}</span>
        </div>
        <div class="card-body">
            <h3>${product.product_name}</h3>
        </div>
        <div class="supplier-info">
            <span>${product.supplier_name} • ${product.supplier_city}</span>
            <span class="stock-pill">${product.quantity} in stock</span>
        </div>
    `;
    return card;
}

// --- UI Helpers ---
function toggleLoading(isLoading) {
    if (isLoading) {
        loadingIndicator.classList.remove('hidden');
        resultsCount.textContent = 'Scanning inventory...';
    } else {
        loadingIndicator.classList.add('hidden');
    }
}

function hideFeedbackStates() {
    emptyState.classList.add('hidden');
    errorState.classList.add('hidden');
}

function showErrorState(show) {
    if (show) {
        errorState.classList.remove('hidden');
        resultsCount.textContent = 'System offline';
    } else {
        errorState.classList.add('hidden');
    }
}

// --- Event Setup ---
function setupEventListeners() {
    searchInput.addEventListener('input', handleFilterChange);
    categorySelect.addEventListener('change', handleFilterChange);
    minPriceInput.addEventListener('input', handleFilterChange);
    maxPriceInput.addEventListener('input', handleFilterChange);
    resetBtn.addEventListener('click', resetFilters);
}

// Fire!
init();

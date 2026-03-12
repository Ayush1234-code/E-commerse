// Configuration
const API_URL = 'http://localhost:5000/api';

// State Management
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let user = JSON.parse(localStorage.getItem('user')) || null;
let products = [];
let selectedPaymentMethod = '';

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    fetchProducts();
    updateCartUI();
});

// --- Navigation Functions ---
function showPage(pageId) {
    document.getElementById('home-page').classList.add('d-none');
    document.getElementById('login-page').classList.add('d-none');
    document.getElementById('register-page').classList.add('d-none');
    
    document.getElementById(pageId + '-page').classList.remove('d-none');
    window.scrollTo(0, 0);
}

// --- Authentication Functions ---
function checkAuth() {
    const userInfo = document.getElementById('user-info');
    const usernameDisplay = document.getElementById('username-display');
    
    if (user) {
        userInfo.style.display = 'block';
        usernameDisplay.textContent = user.username;
    } else {
        userInfo.style.display = 'none';
    }
}

// Login Form Handler
document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (res.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            user = data.user;
            checkAuth();
            showPage('home');
            alert('Login Successful!');
        } else {
            alert(data.msg || 'Login failed');
        }
    } catch (err) {
        alert('Server error. Please try again.');
    }
});

// Register Form Handler
document.getElementById('register-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('reg-username').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;

    try {
        const res = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password })
        });
        const data = await res.json();
        if (res.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            user = data.user;
            checkAuth();
            showPage('home');
            alert('Registration Successful!');
        } else {
            alert(data.msg || 'Registration failed');
        }
    } catch (err) {
        alert('Server error. Please try again.');
    }
});

// Logout Function
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    user = null;
    checkAuth();
    showPage('home');
}

// --- Product Functions ---
async function fetchProducts() {
    try {
        const res = await fetch(`${API_URL}/products`);
        products = await res.json();
        renderProducts();
    } catch (err) {
        console.error('Error fetching products:', err);
        document.getElementById('product-list').innerHTML = `
            <div class="col-12 text-center py-5">
                <p class="text-danger">Failed to load products. Please ensure the server is running.</p>
                <a href="http://localhost:5000/api/seed" target="_blank" class="btn btn-primary mt-3">Seed Database</a>
            </div>
        `;
    }
}

function renderProducts() {
    const productList = document.getElementById('product-list');
    productList.innerHTML = '';

    if (products.length === 0) {
        productList.innerHTML = `
            <div class="col-12 text-center py-5">
                <p class="text-muted">No products available. <a href="http://localhost:5000/api/seed" target="_blank">Click here to seed database</a></p>
            </div>
        `;
        return;
    }

    products.forEach((product, index) => {
        const productCard = document.createElement('div');
        productCard.className = 'col-md-3 col-sm-6 fade-in';
        productCard.style.animationDelay = `${index * 0.1}s`;
        productCard.innerHTML = `
            <div class="card product-card h-100">
                <img src="${product.image}" class="card-img-top" alt="${product.name}" onerror="this.src='https://via.placeholder.com/300x200?text=No+Image'">
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title fw-bold">${product.name}</h5>
                    <p class="card-text text-muted small">${product.description}</p>
                    <div class="mt-auto">
                        <div class="d-flex justify-content-between align-items-center mb-3">
                            <span class="price">$${product.price.toFixed(2)}</span>
                            <span class="badge bg-secondary">${product.category}</span>
                        </div>
                        <div class="d-flex gap-2">
                            <button class="btn btn-add flex-fill" onclick="addToCart('${product._id}')">
                                <i class="fas fa-cart-plus me-2"></i>Add to Cart
                            </button>
                            <button class="btn btn-success" onclick="buyNow('${product._id}')">
                                <i class="fas fa-shopping-bag me-2"></i>Buy Now
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        productList.appendChild(productCard);
    });
}

// --- Cart Functions ---
function addToCart(productId) {
    const product = products.find(p => p._id === productId);
    const existingItem = cart.find(item => item.product._id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            product: product,
            quantity: 1
        });
    }

    saveCart();
    updateCartUI();
    alert(`${product.name} added to cart!`);
}

function buyNow(productId) {
    const product = products.find(p => p._id === productId);
    
    if (!product) {
        alert('Product not found!');
        return;
    }

    // Check if user is logged in
    if (!user) {
        alert('Please login to checkout!');
        showPage('login');
        return;
    }

    // Add to cart temporarily
    cart.push({
        product: product,
        quantity: 1
    });
    
    saveCart();
    updateCartUI();
    
    // Open payment modal directly
    openPaymentModal();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.product._id !== productId);
    saveCart();
    updateCartUI();
}

function updateQuantity(productId, change) {
    const item = cart.find(item => item.product._id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart();
            updateCartUI();
        }
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartUI() {
    // Update cart badge
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cart-count').textContent = totalItems;

    // Update cart modal
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalElement = document.getElementById('cart-total');

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="text-center text-muted py-4">Your cart is empty.</p>';
        cartTotalElement.textContent = '$0.00';
        return;
    }

    let total = 0;
    cartItemsContainer.innerHTML = '';

    cart.forEach(item => {
        const itemTotal = item.product.price * item.quantity;
        total += itemTotal;

        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <img src="${item.product.image}" alt="${item.product.name}">
            <div class="cart-item-details">
                <h6 class="mb-1">${item.product.name}</h6>
                <p class="text-muted mb-1">$${item.product.price.toFixed(2)} x ${item.quantity}</p>
            </div>
            <div class="cart-item-quantity">
                <button class="btn-qty" onclick="updateQuantity('${item.product._id}', -1)">-</button>
                <span>${item.quantity}</span>
                <button class="btn-qty" onclick="updateQuantity('${item.product._id}', 1)">+</button>
            </div>
            <div class="ms-3">
                <button class="btn btn-sm btn-outline-danger" onclick="removeFromCart('${item.product._id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        cartItemsContainer.appendChild(cartItem);
    });

    cartTotalElement.textContent = `$${total.toFixed(2)}`;
}

function toggleCart() {
    const cartModal = new bootstrap.Modal(document.getElementById('cartModal'));
    cartModal.show();
}

// --- Payment Functions ---
function openPaymentModal() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    if (!user) {
        alert('Please login to checkout!');
        showPage('login');
        return;
    }

    // Update payment order summary
    const paymentOrderSummary = document.getElementById('payment-order-summary');
    const paymentTotal = document.getElementById('payment-total');
    const qrAmount = document.getElementById('qr-amount');
    
    let summaryHTML = '';
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.product.price * item.quantity;
        total += itemTotal;
        summaryHTML += `
            <div class="d-flex justify-content-between mb-2">
                <span>${item.product.name} x ${item.quantity}</span>
                <span>$${itemTotal.toFixed(2)}</span>
            </div>
        `;
    });
    
    paymentOrderSummary.innerHTML = summaryHTML;
    paymentTotal.textContent = `$${total.toFixed(2)}`;
    qrAmount.textContent = `$${total.toFixed(2)}`;

    // Show payment modal
    const paymentModal = new bootstrap.Modal(document.getElementById('paymentModal'));
    paymentModal.show();
}

// Select Payment Method
function selectPayment(method) {
    selectedPaymentMethod = method;
    
    // Update UI to show selected payment
    document.querySelectorAll('.payment-option').forEach(option => {
        option.classList.remove('selected');
    });
    
    const selectedOption = document.querySelector(`[data-payment="${method}"]`);
    if (selectedOption) {
        selectedOption.classList.add('selected');
    }

    // Show/hide QR section
    const qrSection = document.getElementById('qr-section');
    const upiSection = document.getElementById('upi-section');
    
    if (method === 'upi') {
        qrSection.style.display = 'block';
        upiSection.style.display = 'block';
    } else {
        qrSection.style.display = 'none';
        upiSection.style.display = 'none';
    }
}

// Open Payment App
function openPaymentApp(app) {
    selectedPaymentMethod = app;
    
    // Update UI to show selected payment
    document.querySelectorAll('.payment-option').forEach(option => {
        option.classList.remove('selected');
    });
    
    const selectedOption = document.querySelector(`[data-payment="${app}"]`);
    if (selectedOption) {
        selectedOption.classList.add('selected');
    }

    // Open payment app based on platform
    const totalAmount = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    const amount = totalAmount.toFixed(2);
    
    // Payment app URLs (for demo purposes)
    const paymentLinks = {
        'phonepe': `https://www.phonepe.com/pay/${amount}`,
        'gpay': `https://g.co/pay/app?amount=${amount}`,
        'paytm': `https://paytm.com/pay/${amount}`,
        'upi': `upi://pay?pa=modernshop@upi&pn=ModernShop&am=${amount}&cu=USD`
    };

    // Open payment app
    if (paymentLinks[app]) {
        window.open(paymentLinks[app], '_blank');
        alert(`Opening ${app}... Please complete your payment.`);
    } else {
        alert('Payment app not available for this platform.');
    }
}

// Process Payment
async function processPayment() {
    const paymentMethod = selectedPaymentMethod || 'upi';
    
    // Validate billing address
    const billingStreet = document.getElementById('billing-street').value;
    const billingCity = document.getElementById('billing-city').value;
    const billingState = document.getElementById('billing-state').value;
    const billingZip = document.getElementById('billing-zip').value;
    const billingCountry = document.getElementById('billing-country').value;
    const billingPhone = document.getElementById('billing-phone').value;
    
    if (!billingStreet || !billingCity || !billingState || !billingZip || !billingCountry || !billingPhone) {
        alert('Please fill in all billing address details!');
        return;
    }

    try {
        const totalAmount = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
        
        const orderData = {
            items: cart.map(item => ({
                product: item.product._id,
                quantity: item.quantity
            })),
            totalAmount: totalAmount,
            paymentMethod: paymentMethod,
            billingAddress: {
                street: billingStreet,
                city: billingCity,
                state: billingState,
                zip: billingZip,
                country: billingCountry,
                phone: billingPhone
            }
        };

        const res = await fetch(`${API_URL}/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': localStorage.getItem('token')
            },
            body: JSON.stringify(orderData)
        });

        if (res.ok) {
            const data = await res.json();
            
            // Hide payment modal
            const paymentModal = bootstrap.Modal.getInstance(document.getElementById('paymentModal'));
            paymentModal.hide();
            
            // Clear cart
            cart = [];
            saveCart();
            updateCartUI();
            
            // Show success modal
            document.getElementById('order-id').textContent = 'Order ID: ' + data.order._id;
            document.getElementById('payment-method-display').textContent = `Payment Method: ${paymentMethod.toUpperCase()}`;
            const successModal = new bootstrap.Modal(document.getElementById('successModal'));
            successModal.show();
            
            alert('Order placed successfully!');
        } else {
            const error = await res.json();
            alert('Checkout failed: ' + (error.msg || 'Unknown error'));
        }
    } catch (err) {
        console.error('Checkout error:', err);
        alert('Server error during checkout.');
    }
}

// --- Order History ---
async function getOrderHistory() {
    try {
        const res = await fetch(`${API_URL}/orders/my-orders`, {
            headers: {
                'x-auth-token': localStorage.getItem('token')
            }
        });
        
        if (res.ok) {
            const data = await res.json();
            console.log('Order History:', data.orders);
        }
    } catch (err) {
        console.error('Error fetching order history:', err);
    }
}

// Initialize order history on page load
if (user) {
    getOrderHistory();
}
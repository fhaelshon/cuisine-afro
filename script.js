// ============================================
// STATE MANAGEMENT
// ============================================
let cart = [];
let orders = [];

// Load cart and orders from localStorage
function loadData() {
    const savedCart = localStorage.getItem('cart');
    const savedOrders = localStorage.getItem('orders');
    
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCartUI();
    }
    
    if (savedOrders) {
        orders = JSON.parse(savedOrders);
    }
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Save orders to localStorage
function saveOrders() {
    localStorage.setItem('orders', JSON.stringify(orders));
}

// ============================================
// CART FUNCTIONALITY
// ============================================

// Add to cart
function addToCart(name, price) {
    const existingItem = cart.find(item => item.name === name);
    
    if (existingItem) {
        existingItem.qty += 1;
    } else {
        cart.push({ name, price, qty: 1 });
    }
    
    saveCart();
    updateCartUI();
    showNotification(`${name} ajouté au panier!`);
}

// Remove from cart
function removeFromCart(name) {
    cart = cart.filter(item => item.name !== name);
    saveCart();
    updateCartUI();
}

// Update quantity
function updateQty(name, newQty) {
    if (newQty <= 0) {
        removeFromCart(name);
    } else {
        const item = cart.find(item => item.name === name);
        if (item) {
            item.qty = newQty;
            saveCart();
            updateCartUI();
        }
    }
}

// Update cart UI
function updateCartUI() {
    const cartCount = document.getElementById('cartCount');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    // Update count
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    cartCount.textContent = totalQty;
    
    // Update items
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Votre panier est vide</p>';
    } else {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-header">
                    <span class="cart-item-name">${item.name}</span>
                    <button class="cart-item-remove" onclick="removeFromCart('${item.name}')">✕</button>
                </div>
                <div class="cart-item-qty">
                    <button class="qty-btn" onclick="updateQty('${item.name}', ${item.qty - 1})">−</button>
                    <span>${item.qty}</span>
                    <button class="qty-btn" onclick="updateQty('${item.name}', ${item.qty + 1})">+</button>
                    <span style="margin-left: auto;">${item.price * item.qty} XOF</span>
                </div>
            </div>
        `).join('');
    }
    
    // Update total
    const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    cartTotal.textContent = `${total} XOF`;
}

// ============================================
// CART SIDEBAR
// ============================================

const cartButton = document.getElementById('cartButton');
const cartSidebar = document.getElementById('cartSidebar');
const closeSidebar = document.getElementById('closeSidebar');

cartButton.addEventListener('click', () => {
    cartSidebar.classList.add('active');
});

closeSidebar.addEventListener('click', () => {
    cartSidebar.classList.remove('active');
});

// Close sidebar when clicking outside
document.addEventListener('click', (e) => {
    if (!cartSidebar.contains(e.target) && !cartButton.contains(e.target)) {
        cartSidebar.classList.remove('active');
    }
});

// ============================================
// PAYMENT MODAL
// ============================================

const paymentModal = document.getElementById('paymentModal');
const checkoutBtn = document.getElementById('checkoutBtn');
const confirmPaymentBtn = document.getElementById('confirmPaymentBtn');
const cancelPaymentBtn = document.getElementById('cancelPaymentBtn');
const paymentMessage = document.getElementById('paymentMessage');

checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) {
        showMessage(paymentMessage, 'Votre panier est vide!', 'error');
        return;
    }
    paymentModal.classList.add('active');
});

confirmPaymentBtn.addEventListener('click', () => {
    const selectedPayment = document.querySelector('input[name="payment"]:checked');
    const phoneNumber = document.getElementById('phoneNumber').value.trim();
    
    if (!selectedPayment) {
        showMessage(paymentMessage, 'Veuillez sélectionner un moyen de paiement', 'error');
        return;
    }
    
    if (!phoneNumber) {
        showMessage(paymentMessage, 'Veuillez entrer votre numéro de téléphone', 'error');
        return;
    }
    
    // Simulate payment
    confirmPaymentBtn.disabled = true;
    confirmPaymentBtn.textContent = 'Traitement...';
    
    setTimeout(() => {
        // Save order
        const order = {
            id: Date.now(),
            date: new Date().toLocaleString('fr-FR'),
            items: [...cart],
            total: cart.reduce((sum, item) => sum + (item.price * item.qty), 0),
            payment: selectedPayment.value,
            phone: phoneNumber
        };
        
        orders.push(order);
        saveOrders();
        
        // Clear cart
        cart = [];
        saveCart();
        updateCartUI();
        
        // Close modal
        paymentModal.classList.remove('active');
        cartSidebar.classList.remove('active');
        
        // Reset form
        confirmPaymentBtn.disabled = false;
        confirmPaymentBtn.textContent = 'Confirmer le paiement';
        document.getElementById('phoneNumber').value = '';
        paymentMessage.textContent = '';
        document.querySelector('input[name="payment"]:checked').checked = false;
        
        showNotification('Commande confirmée! 🎉');
    }, 2000);
});

cancelPaymentBtn.addEventListener('click', () => {
    paymentModal.classList.remove('active');
    paymentMessage.textContent = '';
});

// Close modal when clicking the X button
document.querySelectorAll('.close-modal').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.target.closest('.modal').classList.remove('active');
    });
});

// ============================================
// ADMIN MODAL
// ============================================

const adminBtn = document.getElementById('adminBtn');
const adminModal = document.getElementById('adminModal');
const ordersList = document.getElementById('ordersList');

adminBtn.addEventListener('click', () => {
    updateAdminPanel();
    adminModal.classList.add('active');
});

function updateAdminPanel() {
    if (orders.length === 0) {
        ordersList.innerHTML = '<p>Aucune commande enregistrée</p>';
    } else {
        ordersList.innerHTML = orders.map(order => `
            <div class="order-item">
                <div class="order-date">Commande #${order.id} - ${order.date}</div>
                <div class="order-items">
                    ${order.items.map(item => `${item.name} x${item.qty}`).join(', ')}
                </div>
                <div class="order-total">Total: ${order.total} XOF</div>
                <div style="font-size: 0.85rem; color: #666; margin-top: 0.5rem;">
                    Paiement: ${getPaymentName(order.payment)} | Tél: ${order.phone}
                </div>
            </div>
        `).reverse().join('');
    }
}

function getPaymentName(value) {
    const names = {
        'mPesa': 'M-Pesa',
        'orangeMoney': 'Orange Money',
        'mtn': 'MTN Mobile Money',
        'airtel': 'Airtel Money',
        'ecoCash': 'EcoCash'
    };
    return names[value] || value;
}

// ============================================
// DISH CARDS FUNCTIONALITY
// ============================================

// Add to cart button
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('add-to-cart')) {
        const card = e.target.closest('.dish-card');
        const name = card.dataset.name;
        const price = parseInt(card.dataset.price);
        addToCart(name, price);
    }
});

// Prep toggle
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('prep-toggle')) {
        const prepDetails = e.target.closest('.dish-info').querySelector('.prep-details');
        prepDetails.classList.toggle('hidden');
        e.target.textContent = prepDetails.classList.contains('hidden') ? 'Voir préparation' : 'Masquer préparation';
    }
});

// ============================================
// NOTIFICATIONS
// ============================================

function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background-color: var(--accent-color);
        color: white;
        padding: 15px 20px;
        border-radius: 5px;
        box-shadow: var(--shadow-lg);
        z-index: 200;
        animation: slideDown 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

function showMessage(element, message, type) {
    element.textContent = message;
    element.className = `form-message ${type}`;
}

// ============================================
// SMOOTH SCROLLING
// ============================================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// ============================================
// CONTACT FORM
// ============================================

const contactForm = document.getElementById('contactForm');
const formMessage = document.getElementById('formMessage');

if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const message = document.getElementById('message').value.trim();

        if (!name || !email || !message) {
            showMessage(formMessage, 'Veuillez remplir tous les champs.', 'error');
            return;
        }

        if (!validateEmail(email)) {
            showMessage(formMessage, 'Veuillez entrer une adresse email valide.', 'error');
            return;
        }

        const submitButton = contactForm.querySelector('button[type="submit"]');
        const originalText = submitButton.textContent;
        submitButton.textContent = 'Envoi...';
        submitButton.disabled = true;

        setTimeout(() => {
            contactForm.reset();
            submitButton.textContent = originalText;
            submitButton.disabled = false;

            showMessage(formMessage, 'Merci! Votre message a été envoyé avec succès. 🎉', 'success');

            setTimeout(() => {
                formMessage.textContent = '';
                formMessage.className = 'form-message';
            }, 5000);
        }, 1500);
    });
}

function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// ============================================
// SCROLL ANIMATIONS
// ============================================

const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'slideUp 0.6s ease forwards';
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('.dish-card').forEach(card => {
    card.style.opacity = '0';
    observer.observe(card);
});

// ============================================
// PARALLAX EFFECT
// ============================================

window.addEventListener('scroll', function() {
    const hero = document.querySelector('.hero');
    if (hero && window.scrollY < window.innerHeight) {
        hero.style.backgroundPosition = `center ${window.scrollY * 0.5}px`;
    }
});

// ============================================
// ACTIVE NAV HIGHLIGHTING
// ============================================

window.addEventListener('scroll', function() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-links a');

    let currentSection = '';

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (window.scrollY >= sectionTop - 200) {
            currentSection = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.style.color = '';
        if (link.getAttribute('href') === `#${currentSection}`) {
            link.style.color = 'var(--primary-color)';
            link.style.fontWeight = 'bold';
        }
    });
});

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    loadData();
    console.log('%cBienvenue sur Saveurs d\'Afrique!', 'font-size: 20px; color: #E67E22; font-weight: bold;');
    console.log('%cDécouvrez les délices culinaires du Bénin, du Gabon et de la Côte d\'Ivoire', 'font-size: 14px; color: #2C3E50;');
});

// Navigation
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
});

// Image Slider
let currentSlide = 0;
const slides = document.querySelectorAll('.slider img');

function showSlide(index) {
    slides.forEach(slide => slide.classList.remove('active'));
    slides[index].classList.add('active');
}

function nextSlide() {
    currentSlide = (currentSlide + 1) % slides.length;
    showSlide(currentSlide);
}

setInterval(nextSlide, 2000);

// Cart functionality
let cart = JSON.parse(localStorage.getItem('cart')) || [];

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = count;
}

function addToCart(product) {
    const existing = cart.find(item => item.id === product.id);
    if(existing) {
        existing.quantity++;
    } else {
        cart.push({...product, quantity: 1});
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
}
function renderCart() {
    const cartItems = document.getElementById('cartItems');
    const totalPrice = document.getElementById('totalPrice');
    
    let html = '';
    let total = 0;
    
    cart.forEach(item => {
        total += item.price * item.quantity;
        html += `
            <div class="cart-item">
                <h4>${item.name}</h4>
                <p>৳${item.price} x ${item.quantity}</p>
                <button onclick="updateQuantity(${item.id}, -1)">-</button>
                <button onclick="updateQuantity(${item.id}, 1)">+</button>
            </div>
        `;
    });
    
    // Calculate delivery
    const delivery = total > 500 ? 60 : 0;
    total += delivery;
    
    cartItems.innerHTML = html;
    totalPrice.innerHTML = `
        <p>Delivery: ৳${delivery}</p>
        <p>Total: ৳${total}</p>
    `;
}

function updateQuantity(id, change) {
    const item = cart.find(i => i.id === id);
    if(item) {
        item.quantity += change;
        if(item.quantity < 1) {
            cart = cart.filter(i => i.id !== id);
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        renderCart();
        updateCartCount();
    }
}

function showOrderForm() {
    document.getElementById('orderForm').style.display = 'block';
}

// Initialize cart on page load
if(document.getElementById('cartItems')) {
    renderCart();
}
// Common JavaScript for all pages
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    
    // Update footer year
    const yearSpan = document.getElementById('currentYear');
    if(yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }
});

// Add this to your existing cart functionality
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = count;
}

document.addEventListener('DOMContentLoaded', function() {
    const reviews = document.querySelectorAll('.review-item');
    const indicators = document.querySelector('.indicators');
    let currentIndex = 0;
    let autoRotateInterval;

    // Create indicators
    reviews.forEach((_, index) => {
        const dot = document.createElement('span');
        if(index === 0) dot.classList.add('active');
        dot.addEventListener('click', () => goToReview(index));
        indicators.appendChild(dot);
    });

    // Auto-rotate every 5 seconds
    function startAutoRotate() {
        autoRotateInterval = setInterval(nextReview, 5000);
    }
    startAutoRotate();

    function nextReview() {
        const newIndex = currentIndex === reviews.length - 1 ? 0 : currentIndex + 1;
        goToReview(newIndex);
    }

    function prevReview() {
        const newIndex = currentIndex === 0 ? reviews.length - 1 : currentIndex - 1;
        goToReview(newIndex);
    }

    function goToReview(index) {
        reviews[currentIndex].classList.remove('active');
        indicators.children[currentIndex].classList.remove('active');
        
        currentIndex = index;
        
        reviews[currentIndex].classList.add('active');
        indicators.children[currentIndex].classList.add('active');
        
        // Reset auto-rotate timer
        clearInterval(autoRotateInterval);
        startAutoRotate();
    }

    // Button controls
    document.querySelector('.next-btn').addEventListener('click', nextReview);
    document.querySelector('.prev-btn').addEventListener('click', prevReview);

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') prevReview();
        if (e.key === 'ArrowRight') nextReview();
    });
});
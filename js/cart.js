// js/cart.js

const DELIVERY_FEE = 60;

document.addEventListener('DOMContentLoaded', renderCart);

function renderCart() {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const cartItemsDiv = document.getElementById('cartItems');
    const totalDiv = document.getElementById('totalPrice');
    cartItemsDiv.innerHTML = '';

    if (cart.length === 0) {
        cartItemsDiv.innerHTML = '<p>Your cart is empty.</p>';
        totalDiv.innerHTML = '';
        updateCartCount();
        return;
    }

    let subtotal = 0;
    cart.forEach((item, idx) => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        cartItemsDiv.innerHTML += `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <p>Size: ${item.size}</p>
                    <p>Price: ৳${item.price}</p>
                    <div class="cart-qty">
                        <button onclick="updateCartItem(${idx}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button onclick="updateCartItem(${idx}, 1)">+</button>
                    </div>
                    <p>Subtotal: ৳${itemTotal}</p>
                </div>
            </div>
        `;
    });

    totalDiv.innerHTML = `
        <p>Subtotal: <strong>৳${subtotal}</strong></p>
        <p>Delivery Fee: <strong>৳${DELIVERY_FEE}</strong></p>
        <p>Total: <strong>৳${subtotal + DELIVERY_FEE}</strong></p>
    `;

    updateCartCount();
}

// Update quantity or remove item
function updateCartItem(index, change) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (!cart[index]) return;
    cart[index].quantity += change;
    if (cart[index].quantity < 1) {
        cart.splice(index, 1);
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCart();
}

// Update cart count in nav
function updateCartCount() {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    let count = cart.reduce((acc, item) => acc + item.quantity, 0);
    document.querySelectorAll('#cartCount').forEach(el => el.textContent = count);
}

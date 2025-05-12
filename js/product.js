// js/product.js

document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id'));
    const product = products.find(p => p.id === productId);

    if(product) {
        renderProduct(product);
        initProductInteractions();
    } else {
        window.location.href = 'products.html';
    }
});

function renderProduct(product) {
    const container = document.getElementById('productContainer');
    container.innerHTML = `
        <div class="product-images">
            <img src="${product.image}" class="main-image" id="mainImage">
            <div class="thumbnails">
                ${product.images.map((img, index) => `
                    <img src="${img}" class="thumbnail ${index === 0 ? 'active' : ''}">
                `).join('')}
            </div>
        </div>
        <div class="product-info">
            <h1 class="product-title">${product.name}</h1>
            <p class="product-price">৳${product.price}</p>
            ${product.sizes ? `
            <div class="size-selector">
                <h3>Select Size</h3>
                <div class="size-options">
                    ${product.sizes.map(size => `<button class="size-btn">${size}</button>`).join('')}
                </div>
            </div>` : ''}
            <div class="quantity-selector">
                <button class="quantity-btn" onclick="adjustQuantity(-1)">-</button>
                <input type="number" class="quantity-input" value="1" min="1" id="quantity">
                <button class="quantity-btn" onclick="adjustQuantity(1)">+</button>
            </div>
            <button class="add-to-cart" onclick="addToCart()">Add to Cart</button>
            <div class="product-description">
                <h3>Product Details</h3>
                <p>${product.description}</p>
                ${product.features ? `<ul>${product.features.map(f => `<li>${f}</li>`).join('')}</ul>` : ''}
            </div>
        </div>
    `;
}

function initProductInteractions() {
    document.querySelectorAll('.thumbnail').forEach(thumbnail => {
        thumbnail.addEventListener('click', () => {
            document.querySelectorAll('.thumbnail').forEach(t => t.classList.remove('active'));
            thumbnail.classList.add('active');
            document.getElementById('mainImage').src = thumbnail.src;
        });
    });

    document.querySelectorAll('.size-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });
}

function adjustQuantity(change) {
    const input = document.getElementById('quantity');
    let value = parseInt(input.value) + change;
    input.value = value < 1 ? 1 : value;
}

function addToCart() {
    const productId = parseInt(new URLSearchParams(window.location.search).get('id'));
    const product = products.find(p => p.id === productId);
    const size = document.querySelector('.size-btn.active')?.textContent || 'One Size';
    const quantity = parseInt(document.getElementById('quantity').value);

    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const existingItem = cart.find(item => item.id === productId && item.size === size);

    if(existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id: productId,
            name: product.name,
            price: product.price,
            size: size,
            quantity: quantity,
            image: product.image
        });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    alert('Item added to cart!');
}

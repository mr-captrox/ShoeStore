const products = [
    {
        id: 1,
        name: "Men's Running Shoes",
        price: 1500,
        image: "assets/products/1.jpg",
        images: ["assets/products/1.jpg", "assets/products/1-2.jpg", "assets/products/1-3.jpg"],
        description: "High-performance running shoes with breathable mesh",
        sizes: [38, 39, 40, 41, 42],
        features: ["Lightweight design", "Shock-absorbing midsole", "Rubber outsole", "Machine washable"]
    },
    {
        id: 2,
        name: "Men's Leather Loafers",
        price: 2200,
        image: "assets/products/2.jpg",
        images: ["assets/products/2.jpg", "assets/products/2-2.jpg", "assets/products/2-3.jpg"],
        description: "Elegant leather loafers perfect for office and casual wear",
        sizes: [39, 40, 41, 42, 43],
        features: ["Premium leather", "Slip-on style", "Cushioned insole", "Durable outsole"]
    },
    {
        id: 3,
        name: "Men's Hiking Boots",
        price: 3000,
        image: "assets/products/3.jpg",
        images: ["assets/products/3.jpg", "assets/products/3-2.jpg", "assets/products/3-3.jpg"],
        description: "Rugged boots designed for tough terrains and long treks",
        sizes: [40, 41, 42, 43, 44],
        features: ["Water-resistant", "Ankle support", "Thick rubber sole", "Reinforced toe"]
    },
    {
        id: 4,
        name: "Men's Casual Sneakers",
        price: 1800,
        image: "assets/products/4.jpg",
        images: ["assets/products/4.jpg", "assets/products/4-2.jpg", "assets/products/4-3.jpg"],
        description: "Trendy sneakers for everyday use with modern styling",
        sizes: [38, 39, 40, 41, 42],
        features: ["Stylish design", "Padded collar", "Breathable fabric", "Flexible sole"]
    },
    {
        id: 5,
        name: "Men's Formal Oxford Shoes",
        price: 2700,
        image: "assets/products/5.jpg",
        images: ["assets/products/5.jpg", "assets/products/5-2.jpg", "assets/products/5-3.jpg"],
        description: "Classic oxford shoes suitable for formal occasions",
        sizes: [39, 40, 41, 42, 43],
        features: ["Polished leather", "Lace-up closure", "Comfort lining", "Anti-slip sole"]
    },
    {
        id: 6,
        name: "Men's Slide Sandals",
        price: 900,
        image: "assets/products/6.jpg",
        images: ["assets/products/6.jpg", "assets/products/6-2.jpg", "assets/products/6-3.jpg"],
        description: "Comfortable slide sandals ideal for indoor and pool use",
        sizes: [40, 41, 42, 43, 44],
        features: ["Soft footbed", "Slip-on design", "Waterproof material", "Textured sole"]
    },
    {
        id: 7,
        name: "Men's Sports Cleats",
        price: 2500,
        image: "assets/products/7.jpg",
        images: ["assets/products/7.jpg", "assets/products/7-2.jpg", "assets/products/7-3.jpg"],
        description: "Performance cleats for field sports with superior grip",
        sizes: [39, 40, 41, 42, 43],
        features: ["Firm-ground studs", "Synthetic upper", "Lace-up fit", "Enhanced traction"]
    },
    {
        id: 8,
        name: "Men's Canvas Slip-ons",
        price: 1300,
        image: "assets/products/8.jpg",
        images: ["assets/products/8.jpg", "assets/products/8-2.jpg", "assets/products/8-3.jpg"],
        description: "Easy-to-wear canvas slip-ons perfect for casual outfits",
        sizes: [38, 39, 40, 41, 42],
        features: ["Canvas upper", "Elastic goring", "Lightweight sole", "Breathable interior"]
    }
];


// Render products on products.html
if(document.querySelector('.products-grid')) {
    const grid = document.querySelector('.products-grid');
    grid.innerHTML = products.map(product => `
        <div class="product-card">
            <img src="${product.image}" alt="${product.name}">
            <h3>${product.name}</h3>
            <p>${product.description}</p>
            <p>৳${product.price}</p>
            <a href="product.html?id=${product.id}">View Details</a>
            <button onclick="addToCartFromList(${product.id})">Add to Cart</button>
        </div>
    `).join('');
}

// Add to cart from product list (default quantity 1, no size)
function addToCartFromList(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const existingItem = cart.find(item => item.id === productId && item.size === 'One Size');
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            size: 'One Size',
            quantity: 1,
            image: product.image
        });
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    alert('Item added to cart!');
}

// Update cart count in nav
function updateCartCount() {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    let count = cart.reduce((acc, item) => acc + item.quantity, 0);
    document.querySelectorAll('#cartCount').forEach(el => el.textContent = count);
}

// On page load, update cart count
document.addEventListener('DOMContentLoaded', updateCartCount);

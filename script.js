const products = [
    {
        id: 1,
        title: 'FIGURA DE ACCIÓN',
        price: 25.00,
        image: 'img/boa.jpg',
        category: 'figuras',
        description: 'Figura de acción premium de alta calidad con detalles impresionantes.',
        rating: 4.8,
        images: [{url: 'img/boa.jpg', order: 1}]
    },
    {
        id: 2,
        title: 'MANGA VOL. 01',
        price: 12.00,
        image: 'img/spy.jpg',
        category: 'manga',
        description: 'Volumen 1 de manga bestseller con ilustraciones espectaculares.',
        rating: 4.9,
        images: [{url: 'img/spy.jpg', order: 1}]
    },
    {
        id: 3,
        title: 'SUDADERA SHONEN',
        price: 45.00,
        image: 'img/demon slayer.jpg',
        category: 'ropa',
        description: 'Sudadera cómoda de tela premium con diseño exclusivo.',
        rating: 4.7,
        images: [{url: 'img/demon slayer.jpg', order: 1}]
    }
];

let cart = [];
let currentFilter = 'todos';

document.addEventListener('DOMContentLoaded', () => {
    // Cargar productos del admin si existen
    loadProductsFromAdmin();
    initializeEventListeners();
    renderProducts(products);
});

function loadProductsFromAdmin() {
    try {
        const adminProducts = localStorage.getItem('pocho_products');
        if (adminProducts) {
            const adminProds = JSON.parse(adminProducts);
            // Mezclar productos del admin con los por defecto
            products.push(...adminProds.filter(p => !products.find(dp => dp.id === p.id)));
        }
    } catch (error) {
        console.warn('Error loading admin products:', error);
    }
}

function initializeEventListeners() {
    try {
        const searchInput = document.getElementById('searchInput');
        const filterButtons = document.querySelectorAll('.filter-btn');
        const modal = document.getElementById('productModal');

        if (searchInput) {
            searchInput.addEventListener('input', handleSearch);
        }

        if (filterButtons.length > 0) {
            filterButtons.forEach(btn => {
                btn.addEventListener('click', handleFilter);
            });
        }

        if (modal) {
            document.addEventListener('click', (e) => {
                if (e.target === modal) {
                    closeModal();
                }
            });
        }

        const closeBtn = document.querySelector('.close-modal');
        if (closeBtn) {
            closeBtn.addEventListener('click', closeModal);
        }

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const cartSidebar = document.getElementById('cartSidebar');
                if (cartSidebar && cartSidebar.classList.contains('open')) {
                    toggleCart();
                }
            }
        });

        const qtyMinusBtn = document.querySelector('.qty-btn:first-child');
        const qtyPlusBtn = document.querySelector('.qty-btn:last-child');
        const qtyInput = document.querySelector('.qty-input');

        if (qtyMinusBtn && qtyPlusBtn && qtyInput) {
            qtyMinusBtn.addEventListener('click', () => {
                let qty = parseInt(qtyInput.value);
                if (qty > 1) qtyInput.value = qty - 1;
            });

            qtyPlusBtn.addEventListener('click', () => {
                qtyInput.value = parseInt(qtyInput.value) + 1;
            });
        }
    } catch (error) {
        console.warn('Error initializing event listeners:', error);
    }
}

function renderProducts(productsToRender) {
    try {
        const grid = document.querySelector('.product-grid');
        if (!grid) return;

        grid.innerHTML = productsToRender.map(product => {
            const mainImage = product.images && product.images.length > 0 
                ? product.images[0].url 
                : product.image;
            
            return `
            <div class="product-card" onclick="openProduct(${product.id})" style="cursor: pointer;">
                <div class="product-img-container">
                    <img src="${mainImage}" alt="${product.title}" class="product-img">
                </div>
                <h3>${product.title}</h3>
                <p class="product-description">${product.description}</p>
                <div class="rating">${'⭐'.repeat(Math.floor(product.rating))} ${product.rating}</div>
                <div class="price-tag">$${product.price.toFixed(2)}</div>
            </div>
        `;
        }).join('');
    } catch (error) {
        console.warn('Error rendering products:', error);
    }
}

function openProduct(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const mainImage = product.images && product.images.length > 0 
        ? product.images[0].url 
        : product.image;

    const modal = document.getElementById('productModal');
    document.getElementById('modalImg').src = mainImage;
    document.getElementById('modalTitle').textContent = product.title;
    document.getElementById('modalPrice').textContent = `$${product.price.toFixed(2)}`;
    document.querySelector('.modal-rating').textContent = `⭐ ${product.rating} • Calificación`;
    document.querySelector('.modal-description').textContent = product.description;
    document.querySelector('.qty-input').value = 1;

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';

    document.querySelector('.btn-continue').onclick = () => addToCart(productId);
    
    // Crear mensaje personalizado para WhatsApp
    const whatsappMessage = `¡Hola! 👋\n\nMe interesa el siguiente producto:\n\n📦 ${product.title}\n💰 Precio: $${product.price.toFixed(2)}\n⭐ Calificación: ${product.rating}/5\n📝 Descripción: ${product.description}\n\n¿Está disponible? ¿Cuál es el proceso de compra?`;
    
    document.querySelector('.btn-whatsapp').href = `https://wa.me/?text=${encodeURIComponent(whatsappMessage)}`;
}

function closeModal() {
    try {
        const modal = document.getElementById('productModal');
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    } catch (error) {
        console.warn('Error closing modal:', error);
    }
}

function addToCart(productId) {
    try {
        const product = products.find(p => p.id === productId);
        if (!product) return;
        
        const qtyInput = document.querySelector('.qty-input');
        const quantity = qtyInput ? parseInt(qtyInput.value) : 1;

        const existingItem = cart.find(item => item.id === productId);

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.push({
                ...product,
                quantity: quantity
            });
        }

        updateCartCount();
        renderCartSidebar();
        showNotification(`${product.title} agregado al carrito`);
        closeModal();
        toggleCart();
    } catch (error) {
        console.warn('Error adding to cart:', error);
        showNotification('Error al agregar al carrito', 'error');
    }
}

function updateCartCount() {
    try {
        const count = cart.reduce((total, item) => total + item.quantity, 0);
        const cartCount = document.querySelector('.cart-count');
        if (cartCount) {
            cartCount.textContent = count;
            cartCount.style.display = count > 0 ? 'flex' : 'none';
        }
    } catch (error) {
        console.warn('Error updating cart count:', error);
    }
}

function toggleCart() {
    try {
        const cartSidebar = document.getElementById('cartSidebar');
        const cartOverlay = document.getElementById('cartOverlay');
        
        if (cartSidebar && cartOverlay) {
            const isOpen = cartSidebar.classList.contains('open');
            
            if (isOpen) {
                // Cerrar carrito
                cartSidebar.classList.remove('open');
                cartOverlay.classList.remove('open');
                document.body.style.overflow = 'auto';
            } else {
                // Abrir carrito
                cartSidebar.classList.add('open');
                cartOverlay.classList.add('open');
                document.body.style.overflow = 'hidden';
            }
        }
    } catch (error) {
        console.warn('Error toggling cart:', error);
    }
}

function renderCartSidebar() {
    try {
        const cartItems = document.getElementById('cartItems');
        const cartTotalPrice = document.getElementById('cartTotalPrice');

        if (!cartItems || !cartTotalPrice) return;

        if (cart.length === 0) {
            cartItems.innerHTML = `
                <div class="cart-empty">
                    <i class="fas fa-shopping-cart"></i>
                    <p>Tu carrito está vacío</p>
                </div>
            `;
            cartTotalPrice.textContent = '$0.00';
            return;
        }

        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartTotalPrice.textContent = `$${total.toFixed(2)}`;

        cartItems.innerHTML = cart.map((item, index) => {
            const itemImage = item.images && item.images.length > 0 
                ? item.images[0].url 
                : item.image;
            return `
            <div class="cart-item">
                <div class="cart-item-image-container">
                    <img src="${itemImage}" alt="${item.title}" class="cart-item-image">
                </div>
                <div class="cart-item-details">
                    <div class="cart-item-header">
                        <h4 class="cart-item-title">${item.title}</h4>
                        <button class="cart-item-remove" onclick="removeFromCart(${index})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                    <div class="cart-item-info">Cantidad: ${item.quantity}</div>
                    <div class="cart-item-info">Unitario: $${item.price.toFixed(2)}</div>
                    <div class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
                </div>
            </div>
        `;
        }).join('');
    } catch (error) {
        console.warn('Error rendering cart:', error);
    }
}

function goToAdmin() {
    window.location.href = 'admin.html';
}

function toggleBurgerMenu() {
    try {
        const navMenu = document.getElementById('navMenu');
        if (navMenu) {
            navMenu.classList.toggle('active');
        }
    } catch (error) {
        console.warn('Error toggling burger menu:', error);
    }
}

function closeBurgerMenu() {
    try {
        const navMenu = document.getElementById('navMenu');
        if (navMenu) {
            navMenu.classList.remove('active');
        }
    } catch (error) {
        console.warn('Error closing burger menu:', error);
    }
}

function openAdminAccess(event) {
    event.preventDefault();
    closeBurgerMenu();
    window.location.href = 'admin.html';
}

function removeFromCart(index) {
    try {
        cart.splice(index, 1);
        updateCartCount();
        renderCartSidebar();
        showNotification('Producto eliminado del carrito', 'info');
    } catch (error) {
        console.warn('Error removing from cart:', error);
    }
}

function resetCart() {
    try {
        if (confirm('¿Deseas vaciar todo el carrito?')) {
            cart = [];
            updateCartCount();
            renderCartSidebar();
            showNotification('Carrito vaciado', 'info');
        }
    } catch (error) {
        console.warn('Error resetting cart:', error);
    }
}

function checkoutCart() {
    try {
        if (cart.length === 0) {
            showNotification('El carrito está vacío', 'error');
            return;
        }

        const cartTotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        
        const cartMessage = cart.map(item => {
            return `✓ ${item.title}\n   Cantidad: ${item.quantity} x $${item.price}\n   Subtotal: $${(item.price * item.quantity).toFixed(2)}`;
        }).join('\n\n');
        
        const message = `¡Hola! 👋\n\nMe interesa comprar los siguientes productos:\n\n${cartMessage}\n\nTotal: $${cartTotal.toFixed(2)}\n\n¿Cuál es el siguiente paso para completar mi compra?`;
        
        const encodedMessage = encodeURIComponent(message);
        window.open(`https://wa.me/?text=${encodedMessage}`, '_blank');
        showNotification('Abriéndote WhatsApp...', 'success');
    } catch (error) {
        console.warn('Error in checkout:', error);
        showNotification('Error en el checkout', 'error');
    }
}

function handleSearch(e) {
    try {
        const searchTerm = e.target.value.toLowerCase();
        const filtered = products.filter(product =>
            product.title.toLowerCase().includes(searchTerm) ||
            product.description.toLowerCase().includes(searchTerm)
        );
        renderProducts(filtered);
    } catch (error) {
        console.warn('Error handling search:', error);
    }
}

function handleFilter(e) {
    try {
        const filterValue = e.target.dataset.filter;
        
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        e.target.classList.add('active');

        currentFilter = filterValue;
        const filtered = filterValue === 'todos' 
            ? products 
            : products.filter(p => p.category === filterValue);
        
        renderProducts(filtered);
    } catch (error) {
        console.warn('Error handling filter:', error);
    }
}

function showNotification(message) {
    try {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            background-color: #25D366;
            color: white;
            padding: 15px 25px;
            border-radius: 5px;
            box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
            z-index: 2000;
            font-family: 'Bangers', cursive;
            animation: slideInRight 0.3s ease;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }, 2000);
    } catch (error) {
        console.warn('Error showing notification:', error);
    }
}

// ===== ADMIN LOGIN FUNCTIONS =====
function openAdminLogin() {
    document.getElementById('adminLoginModal').classList.add('active');
}

function closeAdminLogin() {
    document.getElementById('adminLoginModal').classList.remove('active');
}

function loginWithGoogle() {
    showNotification('Google Auth se configurará cuando Firebase esté listo', 'info');
    // En el futuro, aquí irá la lógica de autenticación con Google
}

// Error handler global para promesas rechazadas
window.addEventListener('unhandledrejection', event => {
    console.warn('Promise rejection:', event.reason);
    event.preventDefault();
});

// Error handler global para errores
window.addEventListener('error', event => {
    console.warn('Global error:', event.error);
});

const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

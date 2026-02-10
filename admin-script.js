// ===== STATE MANAGEMENT =====
let currentUser = null;
let allProducts = [];
let editingProductId = null;

// ===== REDIRECCION SI NO HAY SESION =====
document.addEventListener('DOMContentLoaded', () => {
    const savedUser = localStorage.getItem(STORAGE_KEYS.admin_user);
    // Si accedes a admin.html directamente sin sesión, redirige a la tienda
    if (!savedUser) {
        // Espera un poco para que se cargue la página (mejor UX)
        setTimeout(() => {
            // Verifica una segunda vez antes de redirigir
            const checkUser = localStorage.getItem(STORAGE_KEYS.admin_user);
            if (!checkUser) {
                // No redirige automáticamente, permite que vea el login
                // El usuario puede hacer clic en "Volver a la Tienda"
            }
        }, 500);
    }
});

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    // Cargar productos
    loadProducts();
    
    // Inicializar formulario de categorías
    addCategoryOptions();
    
    // Event Listeners
    setupEventListeners();
    setupDragAndDrop();
    setupTabSwitching();
    
    // Verificar si ya hay sesión
    const savedUser = localStorage.getItem(STORAGE_KEYS.admin_user);
    if (savedUser) {
        showAdminPanel();
    }
});

function setupEventListeners() {
    // Tab switching
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const tabName = e.currentTarget.dataset.tab;
            switchTab(tabName);
        });
    });
}

function setupTabSwitching() {
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const tabName = e.currentTarget.dataset.tab;
            
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
            e.currentTarget.classList.add('active');

            document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
            document.getElementById(`tab-${tabName}`).classList.add('active');
        });
    });
}

function setupDragAndDrop() {
    const dragDropArea = document.getElementById('dragDropArea');
    if (!dragDropArea) return;

    dragDropArea.addEventListener('click', () => {
        document.getElementById('imageInput').click();
    });

    dragDropArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        dragDropArea.classList.add('dragover');
    });

    dragDropArea.addEventListener('dragleave', () => {
        dragDropArea.classList.remove('dragover');
    });

    dragDropArea.addEventListener('drop', (e) => {
        e.preventDefault();
        dragDropArea.classList.remove('dragover');
        handleImageDrop(e.dataTransfer.files);
    });

    document.getElementById('imageInput').addEventListener('change', (e) => {
        handleImageDrop(e.target.files);
    });
}

function addCategoryOptions() {
    const select = document.getElementById('productCategory');
    if (!select) return;
    
    CATEGORIES.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat.value;
        option.textContent = cat.label;
        select.appendChild(option);
    });
}

// ===== LOGIN FUNCTIONS =====
function handleLogin(event) {
    event.preventDefault();

    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;

    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
        currentUser = username;
        localStorage.setItem(STORAGE_KEYS.admin_user, username);
        showAdminPanel();
        showNotification('Bienvenido al panel admin', 'success');
    } else {
        showNotification('Credenciales incorrectas', 'error');
    }
}

function handleLogout() {
    if (confirm('¿Seguro que deseas salir?')) {
        currentUser = null;
        localStorage.removeItem(STORAGE_KEYS.admin_user);
        showLoginScreen();
        document.getElementById('loginForm').reset();
        showNotification('Sesión cerrada', 'info');
    }
}

function showLoginScreen() {
    document.getElementById('loginScreen').classList.add('active');
    document.getElementById('adminPanel').style.display = 'none';
}

function showAdminPanel() {
    document.getElementById('loginScreen').classList.remove('active');
    document.getElementById('adminPanel').style.display = 'flex';
}

// ===== PRODUCTS FUNCTIONS =====
function loadProducts() {
    const stored = localStorage.getItem(STORAGE_KEYS.products);
    allProducts = stored ? JSON.parse(stored) : [];
    renderProductsList();
}

function saveProducts() {
    localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(allProducts));
    renderProductsList();
}

function renderProductsList() {
    const container = document.getElementById('productsContainer');
    if (!container) return;

    if (allProducts.length === 0) {
        container.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #999;">
                <i class="fas fa-box" style="font-size: 3rem; margin-bottom: 20px; display: block;"></i>
                <p style="font-family: 'Bangers', cursive; font-size: 1.3rem;">No hay productos aún. ¡Crea uno nuevo!</p>
            </div>
        `;
        return;
    }

    container.innerHTML = allProducts.map((product, index) => `
        <div class="product-item">
            <img src="${product.images.length > 0 ? product.images[0].url : 'https://via.placeholder.com/300'}" 
                 alt="${product.title}" class="product-item-image">
            <div class="product-item-info">
                <h4>${product.title}</h4>
                <p>${product.description.substring(0, 50)}...</p>
                <div class="product-item-price">$${product.price.toFixed(2)}</div>
                <div class="product-item-actions">
                    <button class="btn-edit" onclick="editProduct(${index})">
                        <i class="fas fa-edit"></i> Editar
                    </button>
                    <button class="btn-delete" onclick="deleteProduct(${index})">
                        <i class="fas fa-trash"></i> Eliminar
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function showNewProductForm() {
    editingProductId = null;
    document.getElementById('formTitle').textContent = 'Nuevo Producto';
    document.getElementById('productForm').reset();
    document.getElementById('imagesContainer').innerHTML = '';
    document.getElementById('productModal').classList.add('active');
}

function editProduct(index) {
    editingProductId = index;
    const product = allProducts[index];

    document.getElementById('formTitle').textContent = 'Editar Producto';
    document.getElementById('productTitle').value = product.title;
    document.getElementById('productDescription').value = product.description;
    document.getElementById('productPrice').value = product.price;
    document.getElementById('productCategory').value = product.category;
    document.getElementById('productRating').value = product.rating;
    document.getElementById('productFeatured').checked = product.featured;

    renderExistingImages(product.images);
    document.getElementById('productModal').classList.add('active');
}

function renderExistingImages(images) {
    const container = document.getElementById('imagesContainer');
    container.innerHTML = images
        .sort((a, b) => a.order - b.order)
        .map((img, idx) => `
        <div class="image-item" draggable="true">
            <img src="${img.url}" alt="Imagen ${idx + 1}">
            <div class="image-order">${idx + 1}</div>
            <div class="image-item-overlay">
                <button onclick="changeImageOrder(${idx}, 'up')" title="Subir">
                    <i class="fas fa-arrow-up"></i>
                </button>
                <button onclick="removeImage(${idx})" title="Eliminar">
                    <i class="fas fa-trash"></i>
                </button>
                <button onclick="changeImageOrder(${idx}, 'down')" title="Bajar">
                    <i class="fas fa-arrow-down"></i>
                </button>
            </div>
        </div>
    `).join('');

    setupImageDragAndDrop();
}

function handleImageDrop(files) {
    const imageFiles = Array.from(files).filter(f => f.type.startsWith('image/'));
    
    if (imageFiles.length === 0) {
        showNotification('Solo se aceptan imágenes', 'error');
        return;
    }

    showNotification(`Procesando ${imageFiles.length} imagen(s)...`, 'info');

    const container = document.getElementById('imagesContainer');
    const currentImages = container.querySelectorAll('.image-item').length;

    imageFiles.forEach((file, index) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const order = currentImages + index + 1;
            const imageData = {
                name: file.name,
                url: e.target.result,
                order: order
            };

            addImageToContainer(imageData, order - 1);
        };
        reader.readAsDataURL(file);
    });
}

function addImageToContainer(imageData, index) {
    const container = document.getElementById('imagesContainer');
    const imageItem = document.createElement('div');
    imageItem.className = 'image-item';
    imageItem.draggable = true;
    imageItem.innerHTML = `
        <img src="${imageData.url}" alt="${imageData.name}">
        <div class="image-order">${imageData.order}</div>
        <div class="image-item-overlay">
            <button onclick="changeImageOrder(this, 'up')" title="Subir">
                <i class="fas fa-arrow-up"></i>
            </button>
            <button onclick="removeImage(this)" title="Eliminar">
                <i class="fas fa-trash"></i>
            </button>
            <button onclick="changeImageOrder(this, 'down')" title="Bajar">
                <i class="fas fa-arrow-down"></i>
            </button>
        </div>
    `;

    imageItem.addEventListener('dragstart', handleDragStart);
    imageItem.addEventListener('dragend', handleDragEnd);

    container.appendChild(imageItem);
    setupImageDragAndDrop();
}

function changeImageOrder(element, direction) {
    const container = document.getElementById('imagesContainer');
    const items = Array.from(container.querySelectorAll('.image-item'));
    let currentItem = typeof element === 'number' 
        ? items[element] 
        : element.closest('.image-item');
    
    let index = items.indexOf(currentItem);

    if (direction === 'up' && index > 0) {
        const temp = items[index];
        items[index] = items[index - 1];
        items[index - 1] = temp;
    } else if (direction === 'down' && index < items.length - 1) {
        const temp = items[index];
        items[index] = items[index + 1];
        items[index + 1] = temp;
    }

    container.innerHTML = '';
    items.forEach((item, idx) => {
        item.querySelector('.image-order').textContent = idx + 1;
        container.appendChild(item);
    });

    setupImageDragAndDrop();
}

function removeImage(element) {
    const container = document.getElementById('imagesContainer');
    if (typeof element === 'number') {
        container.querySelectorAll('.image-item')[element].remove();
    } else {
        element.closest('.image-item').remove();
    }

    // Actualizar números de orden
    const items = container.querySelectorAll('.image-item');
    items.forEach((item, idx) => {
        item.querySelector('.image-order').textContent = idx + 1;
    });
}

function handleDragStart(e) {
    this.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
}

function handleDragEnd(e) {
    this.classList.remove('dragging');
}

function setupImageDragAndDrop() {
    const items = document.querySelectorAll('.image-item');
    items.forEach(item => {
        item.addEventListener('dragover', (e) => {
            e.preventDefault();
            const afterElement = getDragAfterElement(e.clientX);
            const container = document.getElementById('imagesContainer');
            const dragging = container.querySelector('.dragging');

            if (afterElement == null) {
                container.appendChild(dragging);
            } else {
                container.insertBefore(dragging, afterElement);
            }
        });
    });
}

function getDragAfterElement(x) {
    const container = document.getElementById('imagesContainer');
    const draggableElements = [...container.querySelectorAll('.image-item:not(.dragging)')];

    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = x - box.left - box.width / 2;

        if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
        } else {
            return closest;
        }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}

function handleSaveProduct(event) {
    event.preventDefault();

    const images = Array.from(document.querySelectorAll('.image-item')).map((item, idx) => ({
        url: item.querySelector('img').src,
        name: item.querySelector('img').alt,
        order: idx + 1
    }));

    if (images.length === 0) {
        showNotification('Debes agregar al menos una imagen', 'error');
        return;
    }

    const productData = {
        id: editingProductId !== null ? allProducts[editingProductId].id : Date.now(),
        title: document.getElementById('productTitle').value,
        description: document.getElementById('productDescription').value,
        price: parseFloat(document.getElementById('productPrice').value),
        category: document.getElementById('productCategory').value,
        rating: parseFloat(document.getElementById('productRating').value),
        featured: document.getElementById('productFeatured').checked,
        images: images,
        active: true,
        createdAt: editingProductId !== null ? allProducts[editingProductId].createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    if (editingProductId !== null) {
        allProducts[editingProductId] = productData;
        showNotification('Producto actualizado exitosamente', 'success');
    } else {
        allProducts.push(productData);
        showNotification('Producto creado exitosamente', 'success');
    }

    saveProducts();
    closeProductModal();
}

function deleteProduct(index) {
    if (confirm('¿Estás seguro de que deseas eliminar este producto?')) {
        allProducts.splice(index, 1);
        saveProducts();
        showNotification('Producto eliminado', 'success');
    }
}

function closeProductModal() {
    document.getElementById('productModal').classList.remove('active');
    document.getElementById('productForm').reset();
    document.getElementById('imagesContainer').innerHTML = '';
    editingProductId = null;
}

// ===== SETTINGS FUNCTIONS =====
function saveFirebaseConfig() {
    const apiKey = document.getElementById('firebaseApiKey').value;
    const projectId = document.getElementById('firebaseProjectId').value;

    if (!apiKey || !projectId) {
        showNotification('Completa todos los campos de Firebase', 'error');
        return;
    }

    localStorage.setItem('firebase_config', JSON.stringify({
        apiKey: apiKey,
        projectId: projectId
    }));

    showNotification('Configuración de Firebase guardada', 'success');
}

function saveCloudinaryConfig() {
    const cloudName = document.getElementById('cloudinaryCloudName').value;
    const uploadPreset = document.getElementById('cloudinaryUploadPreset').value;
    const apiKey = document.getElementById('cloudinaryApiKey').value;

    if (!cloudName || !uploadPreset) {
        showNotification('Completa Cloud Name y Upload Preset', 'error');
        return;
    }

    localStorage.setItem('cloudinary_config', JSON.stringify({
        cloudName: cloudName,
        uploadPreset: uploadPreset,
        apiKey: apiKey
    }));

    showNotification('Configuración de Cloudinary guardada', 'success');
}

// ===== UTILITY FUNCTIONS =====
function switchTab(tabName) {
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.getElementById(`tab-${tabName}`).classList.add('active');
}

function showNotification(message, type = 'info') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type}`;

    setTimeout(() => {
        notification.className = 'notification';
    }, 3000);
}

// ===== FIREBASE CONFIGURATION (Preparado para futuro) =====
// Cuando tengas credenciales de Firebase, reemplaza estos valores
const FIREBASE_CONFIG = {
    apiKey: "YOUR_FIREBASE_API_KEY",
    authDomain: "your-project.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "your-sender-id",
    appId: "your-app-id"
};

// ===== CLOUDINARY CONFIGURATION (Preparado para futuro) =====
// Cuando tengas credenciales de Cloudinary, reemplaza estos valores
const CLOUDINARY_CONFIG = {
    cloudName: "YOUR_CLOUD_NAME",
    uploadPreset: "YOUR_UPLOAD_PRESET",
    apiKey: "YOUR_CLOUDINARY_API_KEY",
    apiSecret: "YOUR_CLOUDINARY_API_SECRET"
};

// ===== LOCAL STORAGE KEYS =====
const STORAGE_KEYS = {
    products: 'pocho_products',
    admin_user: 'pocho_admin_user'
};

// ===== ADMIN CREDENTIALS (Local - Cambiar en producción) =====
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin1'
};

// ===== PRODUCT STRUCTURE =====
const PRODUCT_TEMPLATE = {
    id: null,
    title: '',
    description: '',
    price: 0,
    category: 'figuras',
    rating: 5,
    images: [], // Array de {url, order, name}
    featured: false,
    active: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
};

// ===== CATEGORY OPTIONS =====
const CATEGORIES = [
    { value: 'figuras', label: 'Figuras de Acción' },
    { value: 'manga', label: 'Manga' },
    { value: 'ropa', label: 'Ropa' },
    { value: 'accesorios', label: 'Accesorios' },
    { value: 'coleccionables', label: 'Coleccionables' }
];

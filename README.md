# BeLue Art Design — Catálogo Web

Tienda virtual para BeLue Art Design: resina, bisutería y papelería creativa.

---

## 📁 Estructura del proyecto

```
belue/
├── index.html              ← Tienda pública
├── vercel.json             ← Configuración de Vercel
├── css/
│   ├── style.css           ← Estilos compartidos + variables
│   ├── shop.css            ← Estilos de la tienda
│   └── admin.css           ← Estilos del panel admin
├── js/
│   ├── data.js             ← Base de datos (localStorage)
│   ├── cart.js             ← Carrito + WhatsApp checkout
│   ├── shop.js             ← Tienda pública
│   └── admin.js            ← Panel de administración
└── admin/
    ├── login.html          ← Login admin
    └── dashboard.html      ← Panel admin
```

---

## 🚀 Cómo subir a Vercel (gratis)

### Paso 1 — Crear cuenta en Vercel
1. Ve a [vercel.com](https://vercel.com)
2. Crea una cuenta gratuita (puedes usar tu correo o Google)

### Paso 2 — Subir el proyecto
**Opción A — Arrastrar y soltar (más fácil):**
1. Ve a [vercel.com/new](https://vercel.com/new)
2. Haz clic en "Browse" o arrastra la carpeta `belue/`
3. Haz clic en "Deploy"
4. ¡Listo! Tendrás una URL como `belue.vercel.app`

**Opción B — GitHub (recomendado para actualizaciones fáciles):**
1. Sube la carpeta a GitHub (gratis en [github.com](https://github.com))
2. Conecta el repositorio en Vercel
3. Cada vez que subas cambios, el sitio se actualiza automáticamente

### Paso 3 — Dominio propio (opcional)
Puedes comprar un dominio en [namecheap.com](https://namecheap.com) (~$10/año)
y conectarlo a Vercel desde el panel de configuración.

---

## 🔐 Acceso al panel admin

- **URL:** `tu-sitio.vercel.app/admin/login.html`
- **Usuario:** `admin`
- **Contraseña:** `belue2026`

⚠️ **Cambia la contraseña desde Admin → Ajustes antes de publicar.**

---

## 📱 WhatsApp

Cambia el número de WhatsApp desde **Admin → Ajustes**.
El número debe estar en formato internacional sin + ni espacios.
Ejemplo: `18091234567`

---

## 🎨 Personalizar

### Cambiar el flyer de temporada
Entra al admin → **Flyer** → selecciona temporada y edita el texto.

### Agregar productos
Admin → **Agregar** → completa el formulario y sube la foto.

### Agregar categorías
Admin → **Categorías** → escribe el nombre y haz clic en Agregar.

---

## 💡 Próximas funciones (cuando quieras)

- [ ] Pagos en línea (Stripe / PayPal)
- [ ] Formulario de contacto con correo
- [ ] Página de producto individual con URL propia
- [ ] Sistema de reseñas de clientes
- [ ] Galería de trabajos realizados

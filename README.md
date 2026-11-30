# CombatEvolution — Frontend Web

Aplicación web e-commerce de **CombatEvolution (Club de Artes Marciales)** construida con **Next.js (App Router)**, **TypeScript** y **Tailwind CSS**. Diseñada con estética táctica Dark Mode (`neutral-950` + acentos ámbar/dorado), tipografía `Chakra Petch` y flujo guiado para configurar equipamiento según disciplina.

---

## Stack Tecnológico

* **Framework:** Next.js 16 (App Router + Turbopack) + React 19
* **Lenguaje:** TypeScript
* **Estilos:** Tailwind CSS + `lucide-react`
* **Tipografía:** `Chakra Petch` (encabezados de impacto) + `Geist` (`next/font/google`)
* **Estado Global:** React Context (`CartContext`) persistente en `localStorage`
* **Seguridad y Pagos:** Widget **Cloudflare Turnstile** y redirección oficial a **Wompi Web Checkout**

---

## Estructura Principal (`frontend/`)

```text
frontend/
├── app/
│   ├── layout.tsx                  # Layout raíz, fuentes (Chakra Petch/Geist), Navbar y CartProvider
│   ├── icon.png                    # Favicon oficial de CombatEvolution
│   ├── page.tsx                    # Flujo guiado en 3 pasos (Disciplina → Categoría → Catálogo)
│   ├── login/page.tsx              # Inicio de sesión con Cloudflare Turnstile
│   ├── registro/page.tsx           # Registro de clientes con Cloudflare Turnstile
│   ├── checkout/
│   │   ├── page.tsx                # Formulario de envío, creación de pedido y salto a Wompi
│   │   └── resultado/page.tsx      # Verificación en vivo de transacción Wompi (?id=...)
│   ├── mi-cuenta/
│   │   ├── page.tsx                # Gestión de perfil y datos de envío del cliente
│   │   └── pedidos/page.tsx        # Historial de compras y botón "Pagar con Wompi" en pendientes
│   └── admin/
│       ├── layout.tsx              # Protección RBAC (ADMIN/VENDEDOR) y barra de navegación unificada
│       ├── inventario/page.tsx     # Listado, búsqueda y eliminación de productos
│       ├── nuevo-producto/page.tsx # Creación de productos con variantes e imagen
│       ├── editar-producto/[id]/   # Edición de productos existentes
│       └── pedidos/page.tsx        # Panel operativo: KPIs, filtros, detalle y cambio de estado
├── components/
│   ├── Navbar.tsx                  # Cabecera global con logo, acceso a cuenta y botón de carrito
│   ├── CartDrawer.tsx              # Carrito lateral con control de cantidades, stock y subtotal COP
│   └── TurnstileWidget.tsx         # Integración reutilizable de Cloudflare Turnstile
├── context/
│   └── CartContext.tsx             # Persistencia de carrito y cálculos globales
├── lib/
│   ├── api.ts                      # Centralización de API_URL
│   ├── format.ts                   # Formateo de moneda COP y fechas es-CO
│   └── wompi.ts                    # Helpers iniciarPagoWompi() y redirigirACheckoutWompi()
└── public/
    ├── brand/                      # Logos oficiales PNG transparentes (logo-navbar, logo-full-dark)
    ├── disciplinas/                # Emblemas metálicos PNG (boxeo, kickboxing, mma, bjj)
    └── categorias/                 # Emblemas metálicos PNG (guantes, canilleras, ropa, accesorios)
```

---

## Funcionalidades Implementadas

* **Configurador en 3 pasos:** Selección de disciplina (**Boxeo, Kickboxing, MMA, BJJ**) con filtrado dinámico de categorías válidas por deporte (por ejemplo, sin canilleras en Boxeo y enfoque No-Gi/Gi en BJJ) y grilla adaptable.
* **Catálogo y Reseñas:** Visualización de variantes, control de stock disponible y reseñas reales conectadas al backend.
* **Carrito Persistente:** Drawer lateral accesible desde toda la aplicación con validación de stock y vaciado automático al confirmar la orden.
* **Flujo de Pago Wompi:** Creación del pedido en `/checkout`, redirección firmada al Web Checkout de Wompi, página de verificación en `/checkout/resultado` y reintento de pago desde `/mi-cuenta/pedidos`.
* **Panel Administrativo Unificado:** Gestión completa de inventario (`/admin/inventario`) y operación de despachos (`/admin/pedidos`) con 4 KPIs en tiempo real, filtros por estado, buscador y transición de estados.

---

## Variables de Entorno (`.env.local`)

Crea el archivo `frontend/.env.local` con:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA
```

*(En producción, reemplaza ambas variables por el dominio de tu API y la Site Key productiva de Cloudflare Turnstile).*

---

## Ejecución en Local

```powershell
cd frontend

# 1. Instalar dependencias
npm install

# 2. Levantar servidor de desarrollo en el puerto 3001
npx next dev -p 3001

# 3. Verificación de tipos y build de producción
npx tsc --noEmit
npm run build
```

La aplicación corre en `http://localhost:3001` (puerto configurado en el CORS del Backend).
# CombatEvolution — Frontend

> Tienda de equipamiento premium para artes marciales y deportes de contacto.  
> Interfaz responsiva y animada construida bajo una temática **Dark Mode premium**.

---

## Stack Tecnológico

El proyecto está construido utilizando las siguientes tecnologías principales:

- **Next.js (App Router)**: Framework de React fullstack para la gestión de rutas, layouts jerárquicos y optimización de renderizado en servidor y cliente.
- **Tailwind CSS**: Framework CSS enfocado en utilidades para el diseño visual, micro-animaciones, gradientes y diseño responsivo adaptado a todo tipo de pantallas (incluyendo monitores ultra-wide).
- **TypeScript**: Superconjunto de JavaScript para garantizar el tipado estático, solidez y prevención de errores en el código.

---

## Logros de la Fase 1

Hemos completado exitosamente las bases del frontend con las siguientes características:

### 1. Diseño UI/UX Premium
- **Modo Oscuro Inmersivo**: Configuración global de estilos (`bg-neutral-950`, `text-white`) aplicada directamente en el [layout.tsx](file:///c:/Users/crist/OneDrive/Documents/Carpetas/Desarrollo/CombatEvolutionFront/frontend/app/layout.tsx) raíz.
- **Optimización Ultra-Wide**: Fondos degradados y glows de fondo decorativos (`blur-3xl`) desacoplados de contenedores restrictivos, anclándose al body para abarcar el 100% de la pantalla en cualquier resolución (24"+), manteniendo el contenido centrado a `max-w-7xl`.

### 2. Panel de Administración Integrado
- **Inventario Completo**: Visualización tabular y fluida en `/admin/inventario` con miniaturas de imágenes, detalles de disciplina, categoría y cálculo de stock total agregado desde variantes.
- **Subida de Archivos Reales**: Los formularios para crear y editar productos envían datos binarios reales (como imágenes) a través de `FormData` a la API del backend.
- **Actualización Optimista**: Al eliminar productos, la interfaz de usuario se actualiza inmediatamente (filtrando el estado local) al recibir respuesta exitosa del servidor.
- **Edición Dinámica**: Formulario para la edición de productos pre-cargando los datos actuales de la API y manejando selectores de variantes dinámicos.

### 3. Autenticación y Seguridad
- **Registro y Login**: Pantalla pública de registro de clientes en `/registro` con validaciones, y login seguro conectado con la API para la persistencia del token JWT y el rol del usuario.
- **Navbar Reactivo**: El Navbar responde al estado de sesión en tiempo real: muestra *Iniciar Sesión* para invitados y un menú desplegable premium de *Mi Cuenta* para usuarios autenticados.
- **Protección de Rutas (Client Guard)**: Implementación de [layout.tsx](file:///c:/Users/crist/OneDrive/Documents/Carpetas/Desarrollo/CombatEvolutionFront/frontend/app/admin/layout.tsx) en el directorio `/admin` que intercepta todas las rutas administrativas del lado del cliente, redirigiendo de inmediato a `/` a los usuarios con rol `CLIENTE` o no autenticados, protegiendo la información con una pantalla de carga animada (spinner premium) antes del chequeo.

---

## Backlog / Próximos Pasos (Fase 2)

Las siguientes funcionalidades serán implementadas a continuación para expandir la experiencia del usuario y completar el flujo de compra:

- [ ] **1. Carrito de Compras Global**
  - Implementación de un estado local compartido o contexto global (React Context / Zustand) para gestionar la adición, edición y eliminación de ítems en el carrito desde cualquier pantalla (Tienda, Detalles de Producto).
- [ ] **2. Portal de Usuario (`/mi-cuenta`)**
  - Creación del portal de clientes `/mi-cuenta` y `/mi-cuenta/pedidos` para ver el historial de compras y hacer seguimiento del estado de los envíos de forma interactiva.
- [ ] **3. Interfaz del Sistema de Calificaciones/Estrellas**
  - UI responsiva para calificar productos y ver el desglose detallado de las reseñas con estrellas doradas dinámicas en el portal de detalles.

---

## Estructura del Proyecto

```
app/
├── admin/
│   ├── layout.tsx                # Client Guard — Seguridad y carga de rutas administrativas
│   ├── inventario/page.tsx       # Tabla de productos e interactividad (editar/eliminar)
│   ├── nuevo-producto/page.tsx   # Formulario con FormData e inputs de variantes
│   └── editar-producto/[id]/...  # Edición de productos existentes
├── producto/[id]/page.tsx        # Detalle de producto y selector de tallas/variantes
├── registro/page.tsx             # Pantalla de registro de nuevos clientes
├── login/page.tsx                # Pantalla de Login con rol local y tokens
├── page.tsx                      # Home — Selector interactivo paso a paso
└── layout.tsx                    # Layout global y estilos de fondo Dark Mode
```

---

## Inicio Rápido

### Requisitos previos
- Node.js ≥ 18
- Backend FastAPI corriendo en `http://127.0.0.1:8000` (ver repositorio de la API)

### Instalación y arranque

```bash
# Instalar dependencias
npm install

# Servidor de desarrollo
npm run dev
```

El servidor local se levantará en [http://localhost:3000](http://localhost:3000) o el puerto asignado automáticamente.

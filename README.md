# 🛒 Ejercitación: Estado Global con Storage en React (Mercado UNTreF)

Bienvenidas y bienvenidos a la ejercitación práctica sobre **Manejo de Estado Global y Persistencia con Web Storage en React** de la cátedra de **Programación II** (UNTreF - Universidad Nacional de Tres de Febrero).

En esta actividad aplicaremos los patrones de arquitectura fundamentales para compartir información entre componentes desacoplados mediante **React Context API**, sincronizando el estado global en tiempo real con la **Storage API** del navegador (`localStorage`) a través de **Custom Hooks**.

Para este laboratorio analizaremos y extenderemos **Mercado UNTreF**, una aplicación de comercio electrónico que consulta un catálogo dinámico en tiempo real, gestiona un carrito de compras interactivo con persistencia local y ofrece un selector de tema (Modo Claro / Modo Oscuro) persistido entre sesiones.

---

## 🎯 Objetivos Pedagógicos y de Aprendizaje

Al completar esta ejercitación serás capaz de:

1. **Resolver la problemática del *Prop Drilling*:** Comprender cómo la Context API desacopla a los componentes emisores de los consumidores, eliminando el paso forzado de props a través de intermediarios que no las necesitan.
2. **Dominar la sincronización con Web Storage (`localStorage`):** Integrar la persistencia en el navegador dentro del ciclo de vida de React, garantizando que el estado sobreviva a recargas completas de página (`F5`), cierres de pestaña y reinicios del navegador.
3. **Construir Custom Hooks reutilizables:** Diseñar la abstracción `useStorage(key, initialValue)` como un sustituto transparente de `useState` dotado de sincronización automática bidireccional y manejo de excepciones JSON.
4. **Implementar Custom Hooks de consumo seguro con salvaguardas:** Crear `useCart` y `useTheme`, validando que el consumidor se encuentre dentro del subárbol de su correspondiente Provider (`if (context === undefined) throw new Error(...)`).
5. **Manipular colecciones complejas con inmutabilidad estricta:**
   - Alta de productos con verificación de existencia previa (`existingItem ? quantity + 1 : new`).
   - Modificación granular de atributos mediante `.map()` y el operador spread `{ ...item, ... }`.
   - Eliminación de ítems específicos mediante `.filter()`.
   - Vaciado total de la colección restableciendo el estado a `[]`.
6. **Componer múltiples proveedores en la raíz:** Anidar `<ThemeProvider>` y `<CartProvider>` en `main.jsx` estructurando un árbol de componentes escalable y desacoplado.
7. **Integrar consumo de APIs REST externas:** Gestionar el ciclo de vida de peticiones HTTP asíncronas con `useEffect` y `fetch` consumiendo el catálogo de [FakeStore API](https://fakestoreapi.com/).

---

## 🧠 Fundamentos Teóricos de la Clase

### 1. ¿Por qué combinar Context API con Storage?

En aplicaciones de React tradicionales, los estados almacenados con `useState` o `useReducer` residen estrictamente en la **memoria RAM** de la pestaña del navegador. En cuanto el usuario recarga la página, navega a otra URL externa o cierra la ventana, **todo el estado en memoria se destruye y vuelve a su valor inicial**.

```text
[ Ciclo Estándar en Memoria RAM ]
Estado en RAM ──(Usuario presiona F5)──> Destrucción del árbol de componentes ──> Carrito vacío 😞

[ Ciclo con Persistencia Reactiva ]
Estado en Contexto <──(Sincronización bidireccional)──> localStorage del Browser
                                                              │
Usuario presiona F5 ──> Recupera datos en JSON ───────────────┘ ──> ¡Carrito y Tema intactos! 🚀
```

La **Storage API** del navegador nos ofrece dos mecanismos de almacenamiento local:

| API | Ámbito de Persistencia | Caso de uso ideal |
| :--- | :--- | :--- |
| **`localStorage`** | Persiste indefinidamente en el cliente hasta que sea borrado explícitamente o por limpieza de caché. Sobrevive al cierre del navegador. | Carritos de compra, preferencias de tema (Dark/Light), tokens de sesión, favoritos. |
| **`sessionStorage`** | Persiste únicamente mientras la pestaña del navegador permanezca abierta. Se destruye al cerrar la pestaña. | Datos transaccionales de formularios multipaso, estados de navegación temporal. |

---

### 2. Anatomía de la Sincronización: El Hook `useStorage`

Dado que `localStorage` almacena exclusivamente cadenas de texto (*strings*), todo dato complejo (objetos o arrays) debe serializarse con `JSON.stringify()` al guardar y parsearse con `JSON.parse()` al recuperar. 

Para evitar repetir esta lógica en cada componente, creamos el Custom Hook modular `useStorage`:

```jsx
// src/hook/useStorage.jsx
import { useState, useEffect } from "react";

export default function useStorage(key, initialValue) {
  // 1. Inicialización diferida / lectura segura de Storage
  let item = localStorage.getItem(key);
  try {
    item = JSON.parse(item);
  } catch (error) {
    console.error(`Error al parsear la clave "${key}" desde localStorage:`, error);
  }

  // 2. Estado en React inicializado con el valor recuperado o el valor por defecto
  const [state, setState] = useState(item || initialValue);

  // 3. Efecto secundario: cada vez que 'state' o 'key' cambian, actualizamos el almacenamiento
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(state));
  }, [key, state]);

  // 4. Retornamos la misma tupla [valor, setter] que devuelve useState
  return [state, setState];
}
```

---

### 3. Buenas Prácticas de Ingeniería: Custom Hooks con Salvaguardas

Un error habitual al utilizar la Context API ocurre cuando un desarrollador intenta consumir un contexto en un componente que no está envuelto por su respectivo `<Provider>`. Si simplemente ejecutamos `useContext(MiContexto)`, React retornará `undefined` en silencio, provocando errores crípticos más adelante.

Para prevenir esto, implementamos una **salvaguarda de jerarquía** en nuestros hooks de consumo:

```jsx
// src/hook/useCart.jsx
import { useContext } from 'react';
import { CartContext } from '../context/CartContext';

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
```

---

## 🏗️ Arquitectura de Mercado UNTreF

```text
Estado-Global-con-Storage/
├── public/                  # Favicons y recursos estáticos
├── src/
│   ├── assets/              # Logos e imágenes estáticas
│   ├── components/
│   │   ├── Card.jsx         # Tarjeta individual de producto con botón "Añadir al carrito"
│   │   ├── Cart.jsx         # Vista interactiva del carrito (lista, contadores +/-, quitar, vaciar)
│   │   └── ProductList.jsx  # Grid responsivo que consume la API REST de FakeStore
│   ├── context/
│   │   ├── CartContext.jsx  # Objeto Contexto del Carrito (createContext)
│   │   ├── CartProvider.jsx # Proveedor que implementa la lógica de negocio del carrito
│   │   ├── ThemeContext.jsx # Objeto Contexto del Tema visual (createContext)
│   │   └── ThemeProvider.jsx# Proveedor que gestiona y persiste el modo oscuro/claro
│   ├── hook/
│   │   ├── useCart.jsx      # Hook de consumo seguro para el carrito con salvaguarda
│   │   ├── useStorage.jsx   # Custom Hook modular de sincronización reactiva con localStorage
│   │   └── useTheme.jsx     # Hook de consumo seguro para el tema visual con salvaguarda
│   ├── App.css              # Estilos visuales de Mercado UNTreF, Grid y Modo Oscuro
│   ├── App.jsx              # Contenedor principal con Header, selector de tema y vistas
│   ├── index.css            # Reseteo CSS global y variables de color
│   └── main.jsx             # Punto de entrada de React con composición anidada de Providers
├── eslint.config.js         # Configuración moderna de ESLint 9
├── index.html               # Plantilla HTML raíz de Vite
├── package.json             # Dependencias del proyecto (React 19, Vite 7)
└── vite.config.js           # Configuración de empaquetado con SWC
```

---

## 🚀 Puesta en Marcha

### 1. Clonar e Instalar Dependencias

Asegúrate de tener instalado **Node.js (versión 18 o superior)**. Desde la terminal dentro de esta carpeta, ejecuta:

```bash
# Si utilizas npm:
npm install

# O si utilizas pnpm:
pnpm install
```

### 2. Iniciar el Servidor de Desarrollo

```bash
npm run dev
```

Abre en tu navegador la URL indicada por Vite (habitualmente [http://localhost:5173](http://localhost:5173)).

### 3. Verificar Compilación y Linter

Para validar que el código respeta los estándares de la cátedra sin errores de sintaxis ni importaciones rotas:

```bash
# Validar reglas de estilo y buenas prácticas
npm run lint

# Validar empaquetado y build de producción
npm run build
```

---

## 🔍 Recorrido por el Código y Lógica de Negocio

### 1. Manejo Inmutable de Carrito (`CartProvider.jsx`)

En React, el estado **nunca debe mutarse directamente** (no uses `cart.push()` ni `item.quantity++`). Observa cómo cada operación genera una nueva referencia:

- **Agregar producto (`addToCart`)**:
  ```jsx
  const addToCart = (item) => {
    const existingItem = cart.find(i => i.id === item.id);
    if (existingItem) {
      // Creamos un nuevo objeto para el ítem existente e incrementamos su cantidad
      const updatedItem = { ...existingItem, quantity: existingItem.quantity + 1 };
      setCart(cart.map(i => i.id === item.id ? updatedItem : i));
    } else {
      // Si no existe, agregamos un nuevo ítem con cantidad inicial en 1
      setCart([...cart, { ...item, quantity: 1 }]);
    }
  };
  ```

- **Incrementar y decrementar con validación de límite**:
  ```jsx
  const agregarCantidad = (item) => {
    const updatedItem = { ...item, quantity: item.quantity + 1 };
    setCart(cart.map(i => i.id === item.id ? updatedItem : i));
  };

  const removerCantidad = (item) => {
    // Si la cantidad es 1, no permitimos que baje a 0 (para quitarlo se usa el botón Quitar)
    if (item.quantity <= 1) return;
    const updatedItem = { ...item, quantity: item.quantity - 1 };
    setCart(cart.map(i => i.id === item.id ? updatedItem : i));
  };
  ```

- **Eliminación y vaciado**:
  ```jsx
  const removeFromCart = (item) => {
    setCart(cart.filter(i => i.id !== item.id));
  };

  const clearCart = () => {
    setCart([]);
  };
  ```

---

## 🧪 Guía de Exploración en el Navegador (Paso a Paso)

Te recomendamos seguir esta secuencia para comprobar el funcionamiento integral de la arquitectura:

1. **Inspección de Almacenamiento:**
   - Abre las herramientas de desarrollo de tu navegador (`F12` o `Ctrl + Shift + I`).
   - Dirígete a la pestaña **Application** (Chrome/Edge) o **Almacenamiento** (Firefox).
   - En el menú lateral izquierdo, despliega **Local Storage** y selecciona `http://localhost:5173`.
2. **Prueba de Persistencia del Carrito:**
   - Haz clic en *"Añadir al carrito"* en dos o tres productos de la lista.
   - Observa en las DevTools cómo se crea y actualiza automáticamente la clave `"cart"` con un JSON serializado.
   - Presiona `F5` para recargar la página: ¡los productos continúan presentes en el carrito con sus respectivas cantidades!
3. **Prueba de Cantidades:**
   - Presiona los botones `+` y `-` en cualquier ítem del carrito. Comprueba que el número se actualiza inmediatamente en pantalla y en la entrada de `localStorage`.
4. **Prueba de Cambio de Tema:**
   - Haz clic en el botón superior `🌙 Modo Oscuro` / `☀️ Modo Claro`.
   - Comprueba que la clase `.dark-mode` se aplica dinámicamente sobre `.app-container`.
   - Verifica en el Storage que la clave `"theme"` cambia su valor entre `true` y `false`.
   - Cierra completamente la pestaña del navegador y vuelve a abrirla: el modo visual que hayas elegido se mantiene activo.

---

## 💡 Desafíos y Retos Pedagógicos (Para el Estudiante)

Para consolidar tu aprendizaje y llevar esta solución a un nivel profesional, te proponemos resolver los siguientes retos:

### 🏆 Reto 1: Cálculo de Métricas Derivadas (Total a Pagar y Total de Unidades)
En `Cart.jsx`, cuando el carrito tiene productos, actualmente no se muestra el monto total acumulado.
- Utiliza el método `.reduce()` para calcular en tiempo de renderizado:
  1. El **Monto Total a Pagar** (`totalPrecio = cart.reduce((acc, item) => acc + item.price * item.quantity, 0)`).
  2. La **Cantidad Total de Artículos** (`totalArticulos = cart.reduce((acc, item) => acc + item.quantity, 0)`).
- Muestra un resumen de compra al final del carrito con el total formateado en moneda argentina (`$ ...`).

### 🏆 Reto 2: Contador Flotante (Badge) en el Header
- En `App.jsx`, agrega junto al título `🛒 Mercado UNTreF` un badge circular visual que indique cuántos productos hay en el carrito consumiendo `useCart()`.
- Si el carrito está vacío, el badge debe ocultarse condicionalmente.

### 🌟 Reto 3 (Avanzado de Cátedra): Migración de `CartProvider` a `useReducer`
Tal como estudiamos en los [contenidos teóricos de la clase](file:///c:/Universidad/Programación%20II/React/Ejercitacion-Estado-Global-con-Storage/contenidos.md#usereducer), cuando un estado involucra múltiples acciones y transformaciones complejas, la mejor práctica en React es desacoplar las reglas de transición en una **función reductora pura**:

1. Define en un archivo `cartReducer.js` las acciones:
   - `'ADD_TO_CART'`
   - `'REMOVE_FROM_CART'`
   - `'INCREASE_QUANTITY'`
   - `'DECREASE_QUANTITY'`
   - `'CLEAR_CART'`
2. Refactoriza `CartProvider.jsx` para inicializar el estado utilizando `useReducer(cartReducer, [], initializerFunction)` sincronizado con `localStorage`.
3. Comprueba que los componentes consumidores (`Card.jsx`, `Cart.jsx`) siguen funcionando con total transparencia, demostrando el poder del desacoplamiento arquitectónico.

---

## 📚 Recursos y Lecturas Recomendadas

- [Documentación Oficial de React: Passing Data Deeply with Context](https://react.dev/learn/passing-data-deeply-with-context)
- [Documentación Oficial de React: Extracting State Logic into a Reducer](https://react.dev/learn/extracting-state-logic-into-a-reducer)
- [MDN Web Docs: Window.localStorage](https://developer.mozilla.org/es/docs/Web/API/Window/localStorage)
- [Contenidos Teóricos y Prácticos de la Clase (contenidos.md)](file:///c:/Universidad/Programación%20II/React/Ejercitacion-Estado-Global-con-Storage/contenidos.md)

---

> 🎓 **Cátedra de Programación II**  
> *Universidad Nacional de Tres de Febrero (UNTreF)*  
> "Compartir estado con elegancia, persistir con resiliencia y programar con arquitectura limpia."

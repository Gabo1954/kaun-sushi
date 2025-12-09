// ¡Es un Client Component porque maneja "estado" (useState) e interactividad!
'use client'; 

import { createContext, useContext, useState, ReactNode } from 'react';

// --- 1. Definimos los "Tipos" de datos ---

// El producto que pasaremos al agregar al carrito
export type ProductToAdd = {
  id: number;
  nombre: string;
  precio: number;
};

// El item *dentro* del carrito (incluye la cantidad)
export type CartItem = ProductToAdd & {
  quantity: number;
};

// La forma de nuestro "Contexto" (lo que vamos a compartir)
type CartContextType = {
  cartItems: CartItem[];
  addToCart: (product: ProductToAdd) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  totalPrice: number;
  totalItems: number;
};

// --- 2. Creamos el Contexto ---
const CartContext = createContext<CartContextType | undefined>(undefined);

// --- 3. Creamos el "Proveedor" (El componente que "envuelve" la app) ---

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Función para AÑADIR al carrito
  const addToCart = (product: ProductToAdd) => {
    setCartItems((prevItems) => {
      // 1. ¿Ya existe el item en el carrito?
      const existingItem = prevItems.find((item) => item.id === product.id);

      if (existingItem) {
        // 2. Si existe, solo aumentamos la cantidad
        return prevItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        // 3. Si no existe, lo agregamos al array con cantidad 1
        return [...prevItems, { ...product, quantity: 1 }];
      }
    });
  };

  // Función para QUITAR del carrito
  const removeFromCart = (productId: number) => {
    setCartItems((prevItems) => 
      prevItems.filter((item) => item.id !== productId)
    );
  };

  // Función para VACIAR el carrito
  const clearCart = () => {
    setCartItems([]);
  };

  // Calculamos el PRECIO TOTAL
  const totalPrice = cartItems.reduce(
    (total, item) => total + item.precio * item.quantity,
    0
  );

  // Calculamos la CANTIDAD TOTAL de items
  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // 4. Compartimos los valores con todos los "hijos"
  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    clearCart,
    totalPrice,
    totalItems,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// --- 4. Creamos un "Hook" personalizado (para usarlo fácil) ---
// Esto nos permite llamar `useCart()` en lugar de `useContext(CartContext)`
export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart debe ser usado dentro de un CartProvider');
  }
  return context;
}
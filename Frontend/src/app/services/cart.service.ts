import { Injectable, signal, computed, effect } from '@angular/core';

export interface Product {
  id: number;
  name: string;
  price: number;
  image?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  // Productos disponibles (Hardcoded como se pidió)
  readonly products: Product[] = [
    { id: 1, name: 'Pollo Asado', price: 25000 },
    { id: 2, name: 'Pollo Apanado', price: 28000 }
  ];

  // Estado del carrito (Signal)
  cartItems = signal<CartItem[]>(this.getCartFromStorage());

  // Computados para totales
  totalItems = computed(() => this.cartItems().reduce((acc, item) => acc + item.quantity, 0));
  totalPrice = computed(() => this.cartItems().reduce((acc, item) => acc + (item.product.price * item.quantity), 0));

  constructor() {
    // Efecto para guardar en localStorage cada vez que cambia el carrito
    effect(() => {
      localStorage.setItem('cart', JSON.stringify(this.cartItems()));
    });
  }

  private getCartFromStorage(): CartItem[] {
    const cart = localStorage.getItem('cart');
    return cart ? JSON.parse(cart) : [];
  }

  addToCart(product: Product) {
    this.cartItems.update(items => {
      const existingItem = items.find(item => item.product.id === product.id);
      if (existingItem) {
        return items.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...items, { product, quantity: 1 }];
    });
  }

  removeFromCart(productId: number) {
    this.cartItems.update(items => {
      const existingItem = items.find(item => item.product.id === productId);
      if (existingItem && existingItem.quantity > 1) {
        return items.map(item => 
          item.product.id === productId 
            ? { ...item, quantity: item.quantity - 1 } 
            : item
        );
      }
      // Si es 1, lo eliminamos
      return items.filter(item => item.product.id !== productId);
    });
  }

  clearCart() {
    this.cartItems.set([]);
  }
}

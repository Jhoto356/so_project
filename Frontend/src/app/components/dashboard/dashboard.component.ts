import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService, Product } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent {
  public cartService = inject(CartService);
  private authService = inject(AuthService);

  products = this.cartService.products;
  cartItems = this.cartService.cartItems;
  totalPrice = this.cartService.totalPrice;

  addToCart(product: Product) {
    this.cartService.addToCart(product);
  }

  removeFromCart(productId: number) {
    this.cartService.removeFromCart(productId);
  }

  logout() {
    this.authService.logout();
  }
}

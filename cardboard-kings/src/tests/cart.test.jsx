import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CartProvider, useCart } from '../context/CartContext';
import React from 'react';

// Small helper component to test context
const CartTester = () => {
  const { cart, addToCart, removeFromCart, clearCart } = useCart();
  return (
    <div>
      <div data-testid="cart-count">{cart.length}</div>
      <button onClick={() => addToCart({ id: 'card-1', player: 'Test Player', listing_price: 100 })}>
        Add Item
      </button>
      <button onClick={() => removeFromCart('card-1')}>
        Remove Item
      </button>
      <button onClick={clearCart}>
        Clear
      </button>
      {cart.map(item => (
        <div key={item.id} data-testid="cart-item">{item.player}</div>
      ))}
    </div>
  );
};

describe('Cart Context Logic', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should add items to the cart', () => {
    render(
      <CartProvider>
        <CartTester />
      </CartProvider>
    );

    const addButton = screen.getByText('Add Item');
    fireEvent.click(addButton);

    expect(screen.getByTestId('cart-count')).toHaveTextContent('1');
    expect(screen.getByTestId('cart-item')).toHaveTextContent('Test Player');
  });

  it('should prevent duplicate items in cart', () => {
    render(
      <CartProvider>
        <CartTester />
      </CartProvider>
    );

    const addButton = screen.getByText('Add Item');
    fireEvent.click(addButton);
    fireEvent.click(addButton);

    expect(screen.getByTestId('cart-count')).toHaveTextContent('1');
  });

  it('should remove items from the cart', () => {
    render(
      <CartProvider>
        <CartTester />
      </CartProvider>
    );

    fireEvent.click(screen.getByText('Add Item'));
    expect(screen.getByTestId('cart-count')).toHaveTextContent('1');

    fireEvent.click(screen.getByText('Remove Item'));
    expect(screen.getByTestId('cart-count')).toHaveTextContent('0');
  });
});
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import App from '../App';
import * as api from '../api';

// Mock the entire API module
vi.mock('../api', () => ({
  authFetch: vi.fn(),
  dataFetch: vi.fn(),
  publicDataFetch: vi.fn(),
}));

describe('Authorization & Session Testing', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('should redirect unauthenticated users to login for admin routes', async () => {
    // Mock failed session check
    api.authFetch.mockResolvedValue({ status: 'error', data: null });

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <App />
      </MemoryRouter>
    );

    // Wait for the loader to finish and check if we are redirected to login
    // Since App.jsx uses lazy loading, we'll see the PageLoader first
    expect(await screen.findByText(/Sign In/i)).toBeInTheDocument();
  });

  it('should allow admin users to access admin dashboard', async () => {
    // Mock successful session as admin
    api.authFetch.mockResolvedValue({
      status: 'success',
      data: { user: { id: 'admin-123', email: 'admin@cardboardkings.com' } }
    });
    
    // Mock admin role verification
    api.dataFetch.mockResolvedValue({
      status: 'success',
      data: [{ id: 1, user_id: 'admin-123' }]
    });

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <App />
      </MemoryRouter>
    );

    // Should find the Admin Dashboard title eventually
    expect(await screen.findByText(/Vault Master/i)).toBeInTheDocument();
  });

  it('should block ordinary customers from admin routes', async () => {
    // Mock successful session as customer
    api.authFetch.mockResolvedValue({
      status: 'success',
      data: { user: { id: 'user-456', email: 'customer@test.com' } }
    });
    
    // Mock admin role verification failing (no record in admin_users)
    api.dataFetch.mockResolvedValue({
      status: 'success',
      data: []
    });

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <App />
      </MemoryRouter>
    );

    // Should redirect back to home (indicated by the hero text)
    expect(await screen.findByText(/The Kingdom of Cards/i)).toBeInTheDocument();
  });
});
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext } from '../context/AuthContext.jsx';
import LoginPage from './LoginPage.jsx';

function renderLogin(login = vi.fn().mockResolvedValue({ id: 'u1', name: 'Ana Lee' })) {
  const value = {
    status: 'anonymous',
    user: null,
    login,
    register: vi.fn(),
    logout: vi.fn(),
    updateUser: vi.fn(),
  };

  render(
    <AuthContext.Provider value={value}>
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    </AuthContext.Provider>
  );

  return { login };
}

describe('LoginPage', () => {
  it('shows a message for each empty field and does not call the API', () => {
    const { login } = renderLogin();

    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(screen.getByText('Enter your email address.')).toBeTruthy();
    expect(screen.getByText('Enter your password.')).toBeTruthy();
    expect(login).not.toHaveBeenCalled();
  });

  it('sends the email without surrounding spaces, with the password as typed', async () => {
    const { login } = renderLogin();

    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: '  ana@example.com ' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'Sup3rSecret' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() =>
      expect(login).toHaveBeenCalledWith({ email: 'ana@example.com', password: 'Sup3rSecret' })
    );
  });

  it('shows the server message when the credentials are refused', async () => {
    const login = vi.fn().mockRejectedValue(new Error('Invalid email or password'));
    renderLogin(login);

    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'ana@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'WrongPass1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Invalid email or password')).toBeTruthy();
    expect(screen.getByRole('alert')).toBeTruthy();
  });
});

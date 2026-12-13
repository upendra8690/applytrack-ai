import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Vitest does not turn on React Testing Library's automatic cleanup, so it is switched on here.
afterEach(() => {
  cleanup();
});

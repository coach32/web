import { describe, it, expect, vi } from 'vitest';
import { authFetch, dataFetch } from '../api';

describe('NCB API Layer', () => {
  it('should construct correct proxy URLs with instance param', async () => {
    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ status: 'success', data: { test: true } })
    });

    await dataFetch('read/cards_v2');

    const calledUrl = fetchSpy.mock.calls[0][0];
    expect(calledUrl).toContain('Instance=48604_cardboard_kings_v1');
    expect(calledUrl).toContain('/data/read/cards_v2');
    
    fetchSpy.mockRestore();
  });

  it('should handle non-2xx errors gracefully', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: false,
      status: 403,
      json: async () => ({ message: 'Forbidden access' })
    });

    const res = await authFetch('get-session');
    
    expect(res.status).toBe('error');
    expect(res.httpStatus).toBe(403);
    expect(res.error).toBe('Forbidden access');
    
    vi.restoreAllMocks();
  });
});
/** Identity + full-body probes (AV1-AV9, AN1), carried over from the game the kit grew up in. */
import { describe, it, expect } from 'vitest';
import { runAvatarSelfTests } from './avatarSelfTest';

describe('avatar probes', async () => {
  const results = await runAvatarSelfTests();
  for (const r of results) {
    it(r.name, () => {
      expect(r.status, r.detail).toBe('pass');
    });
  }
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { useSurfaceStore } from '../../renderer/src/store/surface.js';

test('the desktop is single-surface and exposes no switch operation', () => {
  assert.equal(useSurfaceStore.getState().currentSurface, 'code');
  assert.equal('setSurface' in useSurfaceStore.getState(), false);
});

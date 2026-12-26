import assert from 'node:assert/strict';
import test from 'node:test';
import { resolvePackageBuildPlan } from '../package-build-plan.mjs';

test('Package build plan follows the selected package platform and architectures', () => {
  assert.deepEqual(resolvePackageBuildPlan(['--mac', '--x64', '--arm64'], 'darwin', 'arm64'), {
    platform: 'darwin',
    targets: ['darwin-x64', 'darwin-arm64'],
  });
  assert.deepEqual(resolvePackageBuildPlan(['--win'], 'darwin', 'arm64'), {
    platform: 'win32',
    targets: ['win32-x64'],
  });
  assert.deepEqual(resolvePackageBuildPlan([], 'darwin', 'arm64'), {
    platform: 'darwin',
    targets: ['darwin-arm64'],
  });
  // F150: Linux ships x64 and arm64, one architecture per runner.
  assert.deepEqual(resolvePackageBuildPlan(['--linux', '--arm64'], 'linux', 'arm64'), {
    platform: 'linux',
    targets: ['linux-arm64'],
  });
  assert.deepEqual(resolvePackageBuildPlan(['--linux'], 'linux', 'arm64'), {
    platform: 'linux',
    targets: ['linux-arm64'],
  });
});

test('Package build plan rejects mixed platforms and unsupported release architectures', () => {
  assert.throws(
    () => resolvePackageBuildPlan(['--mac', '--win'], 'darwin', 'arm64'),
    /one package platform/u,
  );
  assert.throws(
    () => resolvePackageBuildPlan(['--linux', '--ia32'], 'linux', 'x64'),
    /unsupported architecture/u,
  );
  assert.throws(
    () => resolvePackageBuildPlan(['--win', '--arm64'], 'win32', 'x64'),
    /unsupported win32 package architecture/u,
  );
});

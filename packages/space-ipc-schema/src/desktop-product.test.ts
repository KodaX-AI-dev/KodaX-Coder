import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  sessionCreateChannel,
  sessionListChannel,
  sessionSendChannel,
  sessionSetWorkModeChannel,
} from './channels/session.js';

test('the desktop accepts only its own session surface, including omitted defaults', () => {
  const request = { projectRoot: '/workspace', provider: 'anthropic' };
  const create = sessionCreateChannel.input;
  assert.equal(create.parse(request).surface, 'code');
  assert.equal(create.safeParse({ ...request, surface: 'code' }).success, true);
  assert.equal(create.safeParse({ ...request, surface: 'partner' }).success, false);
  assert.equal(sessionListChannel.input.safeParse({ surface: 'partner' }).success, false);
  const message = { sessionId: 'session', prompt: 'ping' };
  assert.ok(sessionSendChannel.input.safeParse(message).success);
  assert.ok(sessionSendChannel.input.safeParse({ ...message, expectedSurface: 'code' }).success);
  assert.equal(
    sessionSendChannel.input.safeParse({ ...message, expectedSurface: 'partner' }).success,
    false,
  );
});

test('session work mode mutations follow the product contract', () => {
  const input = sessionSetWorkModeChannel.input;
  const request = { sessionId: 'test', expectedRevision: 'revision' };
  assert.equal(input.safeParse({ ...request, workMode: 'agent' }).success, true);
  assert.equal(input.safeParse({ ...request, workMode: 'coding' }).success, true);
});

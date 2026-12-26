import { adminPolicyAuditStore } from '../kodax/admin-policy-audit-store.js';
import { registerChannel } from './register.js';

export function registerAdminPolicyAuditChannels(
  register = registerChannel,
  store = adminPolicyAuditStore,
): void {
  register('admin.policy.get', async () => store.getPolicy());

  register('admin.policy.set', async (input) => store.setPolicy(input));

  register('admin.policy.export', async () => store.exportPolicy());

  register('admin.audit.list', async (input) => ({
    events: await store.listAudit(input ?? undefined),
  }));

  register('admin.audit.export', async (input) => store.exportAuditJsonl(input ?? undefined));
}

import { createElement as h } from 'react';
import { PANEL, dictionary } from './locale.js';
import { WorkspaceDraft } from './workspace-draft.js';
import { Icon } from './ui.js';
import { Panel } from './composer.js';

export default {
  inject: ['slots', 'locale', 'layout', 'uiWorkspace', 'uiSession', 'sessions', 'remote', 'remote.session'],
  apply(ctx) {
    ctx.effect(() => ctx.locale.register(PANEL, { zh: dictionary(0), en: dictionary(1) }));
    const t = ctx.locale.bind(PANEL), stores = new Map();
    ctx.effect(() => () => { for (const store of stores.values()) store.dispose(); stores.clear(); });
    const navigation = {
      async canOpen() { try { const ack = await ctx.remote.session.canOpenWorkspacePath(); return ack.ok && ack.value; } catch { return false; } },
      async openFile(path) { const ack = await ctx.remote.session.openWorkspacePath({ path }); if (!ack.ok) throw new Error(ack.error.message); },
      openChild(job) {
        const address = ctx.sessions.subagentAddress(job.sessionId) || (job.parentSessionId && {
          parentSessionId: job.parentSessionId, childSessionId: job.sessionId, mode: 'continuable',
        });
        if (!address) throw new Error(t('childUnknown'));
        ctx.uiWorkspace.openSession(address);
      },
    };
    const bindings = {
      controller(id) {
        const owner = ctx.sessions.subagentAddress(id)?.parentSessionId ?? id;
        if (!stores.has(owner)) stores.set(owner, new WorkspaceDraft(owner, t, navigation));
        return stores.get(owner);
      }, close: () => ctx.layout.selectPanel(null),
    };
    ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: PANEL, locale: PANEL, inject: () => bindings }, Panel));
    ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({ name: 'sidebar.panellist', id: PANEL, order: 18, locale: PANEL,
      label: () => t('panel') }, ({ size }) => h(Icon, { name: 'panel', size })));
  },
};

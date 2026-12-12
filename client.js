window.__ModuleLoader__.load({
  id: 'dsh-subagent-model-info',
  factory(require) {
    const h = require('react').createElement
    const ns = 'localSubagentModelInfo'
    const labels = {
      en: {
        model: 'Model', effort: 'Reasoning effort', initial: 'Initial configuration', latest: 'Latest request',
        missing: 'Not recorded', loading: 'Loading…', defaulted: 'default',
        minimal: 'Minimal', low: 'Low', medium: 'Medium', high: 'High', xhigh: 'Extra high', max: 'Maximum', none: 'Off',
      },
      zh: {
        model: '模型', effort: '思考强度', initial: '创建配置', latest: '最近请求',
        missing: '未记录', loading: '加载中…', defaulted: '默认',
        minimal: '极低', low: '低', medium: '中', high: '高', xhigh: '极高', max: '最高', none: '关闭',
      },
    }
    const levels = new Set(['minimal', 'low', 'medium', 'high', 'xhigh', 'max', 'none'])
    const style = {
      display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'center',
      boxSizing: 'border-box', width: 'fit-content', maxWidth: 'calc(100% - 24px)',
      margin: '0 auto', padding: '4px 10px', gap: '2px 14px', fontSize: 12, lineHeight: '18px',
      background: 'var(--dsw-alias-bg-base)', border: '1px solid var(--dsw-alias-border-l1)',
      borderRadius: 10, color: 'var(--dsw-alias-label-secondary)', overflowWrap: 'anywhere',
    }
    function field(label, value) {
      return h('span', { style: { minWidth: 0 } }, label, ' ',
        h('bdi', { style: { color: 'var(--dsw-alias-label-primary)', fontWeight: 500 } }, value))
    }
    function ModelInfo({ useProjection, useSession, t }) {
      const info = useProjection(ns)
      const loading = useSession(s => s.openState === 'loading')
      const absent = !info && loading ? t('loading') : t('missing')
      const raw = info?.effort
      let effort = levels.has(raw) ? `${t(raw)} (${raw})` : raw ?? absent
      if (info?.defaulted) effort += ` · ${t('defaulted')}`
      return h('div', { style, 'data-subagent-model-info': '', title: info ? t(info.initial ? 'initial' : 'latest') : undefined },
        info?.initial ? h('span', null, t('initial')) : null,
        field(t('model'), info?.model ?? absent), field(t('effort'), effort))
    }
    function Dock(props) {
      const address = props.session.subagent?.address
      return address?.mode === 'continuable' && address.childSessionId === props.sessionId
        ? h(ModelInfo, props) : null
    }
    // Historical read-only children have a replacement composer. Put the
    // information after their final turn, never on each inherited turn.
    function ReadOnlyTail(props) {
      const mode = props.useSession(s => s.subagent?.address.mode)
      return mode === 'one-shot' || mode === 'unknown' ? h(LastTurn, props) : null
    }
    function LastTurn(props) {
      const last = props.useChat(s => s.timeline.turnOrder.at(-1))
      return last === props.turn.turn ? h(ModelInfo, props) : null
    }
    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(ns, labels))
        for (const [name, Component] of [['conversation.input.dock', Dock], ['conversation.chat.turnTail', ReadOnlyTail]]) {
          ctx.slots.inject(name, () => ctx.slots.register({ name, id: 'local-subagent-model-info', order: 30, locale: ns }, Component))
        }
      },
    }
  },
})

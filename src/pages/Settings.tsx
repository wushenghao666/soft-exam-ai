import { useState } from 'react';
import { Eye, EyeOff, PlugZap, Trash2, ExternalLink } from 'lucide-react';
import { useSession } from '../stores/Session';
import { providers, aiConfigSchema, type ProviderId } from '../services/ai/config';
import { PageHeading, Panel, Field, Notice, Button } from '../components/ui';

export function Settings() {
  const s = useSession();
  const [show, setShow] = useState(false);
  const errors = aiConfigSchema.safeParse(s.config);
  const provider = providers.find((p) => p.id === s.config.provider)!;
  const update = (patch: Partial<typeof s.config>) => s.setConfig({ ...s.config, ...patch });
  return (
    <>
      <PageHeading
        eyebrow="MODEL CONNECTION"
        title="连接你的 AI 模型"
        description="使用自己的 API Key，连接所选服务商与模型。"
      />
      <div className={`settings-grid ${s.demo ? 'demo-settings' : ''}`}>
        <Panel title="运行模式">
          <div className="mode-options">
            <label className={s.demo ? 'selected' : ''}>
              <input
                type="radio"
                name="mode"
                checked={s.demo}
                disabled={s.busy}
                onChange={() => s.setDemo(true)}
              />
              <strong>本地演示</strong>
              <p>加载本地原创素材，体验命题、作答与评价流程。</p>
            </label>
            <label className={!s.demo ? 'selected' : ''}>
              <input
                type="radio"
                name="mode"
                checked={!s.demo}
                disabled={s.busy}
                onChange={() => s.setDemo(false)}
              />
              <strong>真实模型</strong>
              <p>浏览器直接连接所配置的服务商，处理你的题目与作答。</p>
            </label>
          </div>
          {s.demo ? (
            <div className="action-row">
              <Button disabled={s.busy} onClick={() => void s.testConnection()}>
                <PlugZap size={16} />
                检查演示模式
              </Button>
              <span className="muted">{s.connection}</span>
            </div>
          ) : (
            <Notice tone="warn">请使用支持浏览器跨域访问的兼容接口，也可连接本地模型服务。</Notice>
          )}
        </Panel>
        {!s.demo && (
          <Panel title="会话配置">
            <ul className="help-list">
              <li>密钥、题目、答案和模板保存在当前页面内存。</li>
              <li>使用独立、具有合理额度的 API Key。</li>
              <li>学习结果与项目模板支持主动导出。</li>
            </ul>
            <Button
              kind="secondary"
              disabled={s.busy}
              onClick={() => {
                update({ apiKey: '', consent: false });
                setShow(false);
                s.notify('当前密钥已清除');
              }}
            >
              <Trash2 size={15} />
              清除当前密钥
            </Button>
          </Panel>
        )}
      </div>
      {!s.demo && (
        <Panel title="OpenAI Compatible · Chat Completions" aside={<span className="tag">会话内存</span>}>
          <fieldset disabled={s.busy} className="form-grid">
            <Field label="AI 服务商">
              <select
                value={s.config.provider}
                onChange={(e) => {
                  const p = providers.find((v) => v.id === e.target.value)!;
                  s.setConfig({
                    ...s.config,
                    provider: p.id as ProviderId,
                    baseUrl: p.baseUrl,
                    model: p.model,
                    apiKey: '',
                    consent: false,
                  });
                  setShow(false);
                }}
              >
                {providers.map((p) => (
                  <option value={p.id} key={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field
              label="Model ID"
              hint={
                provider.id === 'ollama' ? '填写本地已安装模型的名称。' : '按服务商账户权限填写，预设可修改。'
              }
            >
              <input
                value={s.config.model}
                onChange={(e) => update({ model: e.target.value })}
                placeholder="例如：已开通的模型 ID"
              />
            </Field>
            <Field
              label="API Base URL"
              hint="自动追加 /chat/completions；远程使用 HTTPS，本地支持 localhost / 127.0.0.1。"
            >
              <input
                value={s.config.baseUrl}
                onChange={(e) => update({ baseUrl: e.target.value })}
                placeholder="https://example.com/v1"
              />
            </Field>
            <Field label={provider.id === 'ollama' ? 'API Key（本地 Ollama 可留空）' : 'API Key'}>
              <div className="password-input">
                <input
                  type={show ? 'text' : 'password'}
                  value={s.config.apiKey}
                  autoComplete="off"
                  spellCheck={false}
                  onChange={(e) => update({ apiKey: e.target.value })}
                  placeholder="输入 API Key"
                />
                <button
                  type="button"
                  aria-label={show ? '隐藏密钥' : '显示密钥'}
                  onClick={() => setShow(!show)}
                >
                  {show ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </Field>
            <Field label="Temperature">
              <input
                type="number"
                min="0"
                max="2"
                step="0.1"
                value={s.config.temperature}
                onChange={(e) => update({ temperature: Number(e.target.value) })}
              />
            </Field>
            <Field label="请求参数类型" hint="按服务商文档选择对应的输出 Token 参数。">
              <select
                value={s.config.parameterStyle}
                onChange={(e) => update({ parameterStyle: e.target.value as 'standard' | 'reasoning' })}
              >
                <option value="standard">标准：max_tokens + temperature</option>
                <option value="reasoning">推理兼容：max_completion_tokens</option>
              </select>
            </Field>
            <Field label="最大输出 Token">
              <input
                type="number"
                min="256"
                max="32768"
                step="256"
                value={s.config.maxTokens}
                onChange={(e) => update({ maxTokens: Number(e.target.value) })}
              />
            </Field>
            <Field label="请求超时（秒）">
              <input
                type="number"
                min="10"
                max="300"
                value={s.config.timeoutSeconds}
                onChange={(e) => update({ timeoutSeconds: Number(e.target.value) })}
              />
            </Field>
            <div className="provider-doc">
              {provider.docs && (
                <a href={provider.docs} target="_blank" rel="noopener noreferrer">
                  查看服务商官方文档 <ExternalLink size={14} />
                </a>
              )}
            </div>
          </fieldset>
          {provider.id === 'qwen' && (
            <Notice>百炼接口因工作空间和地域而异，请从官方控制台复制实际 Base URL 与 Model ID。</Notice>
          )}
          <Notice tone="warn">
            请使用公开或已授权、脱敏的学习材料。真实模型模式将提交内容发送至所配置的 AI 服务商。
          </Notice>
          <label className="checkbox consent">
            <input
              type="checkbox"
              checked={s.config.consent}
              disabled={s.busy}
              onChange={(e) => update({ consent: e.target.checked })}
            />
            我同意将学习材料发送至所配置的 AI 服务商，并按该服务商规则使用接口。
          </label>
          {!s.demo && !errors.success && (
            <p className="validation" role="status">
              {errors.error.issues.map((v) => v.message).join('；')}
            </p>
          )}
          <div className="action-row">
            <Button disabled={s.busy || !errors.success} onClick={() => void s.testConnection()}>
              <PlugZap size={16} />
              测试真实连接
            </Button>
            <span className="muted">{s.connection || '准备就绪后测试连接'}</span>
          </div>
        </Panel>
      )}
    </>
  );
}

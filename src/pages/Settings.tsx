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
        description="BYOK：使用自己的 API Key。平台不保存密钥，也不提供公共代理。"
      />
      <div className="settings-grid">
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
              <p>加载固定原创素材，免费体验流程。不是在线模型生成或用户答案真实评分。</p>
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
              <p>浏览器直接向你配置的服务商发送请求，可能产生服务费用。</p>
            </label>
          </div>
          <Notice tone="warn">
            纯前端直连取决于服务商的浏览器 CORS
            策略。预设不保证跨域可用；失败时请使用允许浏览器访问的兼容接口或合规的本地服务，不绕过安全策略。
          </Notice>
        </Panel>
        <Panel title="数据与密钥安全">
          <ul className="help-list">
            <li>密钥、题目、答案和模板仅在当前页面内存；刷新或关闭即清除。</li>
            <li>不上传到项目开发者服务器，不加载统计脚本。</li>
            <li>密钥仍可能被本机开发者工具、恶意扩展或本机恶意程序读取。</li>
            <li>建议使用独立、低额度的 Key；勿使用生产内部密钥。</li>
          </ul>
          <Button
            kind="secondary"
            disabled={s.busy}
            onClick={() => {
              update({ apiKey: '', consent: false });
              setShow(false);
            }}
          >
            <Trash2 size={15} />
            清除当前密钥
          </Button>
        </Panel>
      </div>
      <Panel title="OpenAI Compatible · Chat Completions" aside={<span className="tag">仅页面内存</span>}>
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
              provider.id === 'ollama'
                ? '填写本地实际已安装模型的名称，不自动下载模型。'
                : '按服务商账户权限填写，预设可修改。'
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
            hint="自动追加 /chat/completions；远程须 HTTPS，本地 HTTP 仅 localhost / 127.0.0.1，URL 不带密钥。"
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
                placeholder="仅当前页面内存保存"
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
          <Field
            label="请求参数类型"
            hint="按服务商文档选择。推理兼容参数不发送 Temperature；不自动重试不同参数。"
          >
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
            <small>预设核对日期：2026-12-11。接口与模型可能调整。</small>
          </div>
        </fieldset>
        {provider.id === 'qwen' && (
          <Notice>
            百炼接口因工作空间和地域而异，请从官方控制台复制实际 Base URL 与 Model
            ID；平台不使用占位地址发请求。
          </Notice>
        )}
        <Notice tone="warn">
          禁止输入银行客户信息、真实账户数据、生产配置、未公开系统架构、内部源代码和未授权文档。真实模式下第三方
          AI 服务商会接收你提交的内容。AI 评分不等于官方评分。
        </Notice>
        <label className="checkbox consent">
          <input
            type="checkbox"
            checked={s.config.consent}
            disabled={s.busy}
            onChange={(e) => update({ consent: e.target.checked })}
          />
          我已了解风险，并同意真实模式将脱敏材料发送至所配置服务商；格式修复最多一次，可能额外计费。
        </label>
        {!s.demo && !errors.success && (
          <p className="validation" role="status">
            {errors.error.issues.map((v) => v.message).join('；')}
          </p>
        )}
        <div className="action-row">
          <Button disabled={s.busy || (!s.demo && !errors.success)} onClick={() => void s.testConnection()}>
            <PlugZap size={16} />
            {s.demo ? '检查演示模式' : '测试真实连接'}
          </Button>
          <span className="muted">{s.connection || '尚未测试真实连接'}</span>
        </div>
      </Panel>
    </>
  );
}

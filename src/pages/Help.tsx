import { Link } from 'react-router-dom';
import { PageHeading, Panel, Notice } from '../components/ui';

export function Help() {
  return (
    <>
      <PageHeading
        eyebrow="GETTING STARTED"
        title="使用帮助与边界说明"
        description="明确平台能做什么、数据发往哪里，以及哪些结果需要你自行核对。"
      />
      <div className="help-grid">
        <Panel title="三分钟上手">
          <ol className="help-steps">
            <li>
              <strong>先体验演示</strong>
              <p>默认是本地演示。案例填入示例 → 作答与批改 → 示例作答 → 演示批改。所有结果来自预置素材。</p>
            </li>
            <li>
              <strong>配置真实模型</strong>
              <p>进入模型配置，填写兼容接口、密钥、模型，确认数据风险，选择真实模型并测试连接。</p>
            </li>
            <li>
              <strong>开展你的练习</strong>
              <p>案例可生成或手动录入；论文需完整题目要求。真实模式下，题目和作答发往你的服务商。</p>
            </li>
            <li>
              <strong>整理项目模板</strong>
              <p>填写事实或提取自由文本。先检查材料，再生成提纲与参考论文，人工核对一致性。</p>
            </li>
            <li>
              <strong>主动导出</strong>
              <p>结果支持 Markdown，模板支持 JSON。页面刷新不保留任何会话数据。</p>
            </li>
          </ol>
        </Panel>
        <Panel title="常见问题">
          {[
            [
              '为什么连接失败 / CORS 报错？',
              '浏览器直连受服务商跨域策略限制，平台不能可靠区分 CORS 与网络断开。核对网络、路径、Model ID、权限与官方文档；可使用允许浏览器访问的合规兼容服务或本地 Ollama。不提供公共代理。',
            ],
            [
              '为什么评分与预期不同？',
              '评分是平台自定规则下的 AI 估算，受模型、上下文和开放性答案影响。不是官方评分，不应按分数推断能否通过考试。',
            ],
            [
              '演示模式会评价我输入的答案吗？',
              '不会。演示加载固定示例题、作答、评分与参考论文。配置真实模型后才处理你的自定义材料。',
            ],
            [
              '如何选择历年真题？',
              '案例和论文页面支持授权题库 JSON 本地导入、来源及年份声明、下拉选题与一键填入；下载格式示例后替换为你有权使用的完整题目。未取得完整真题转载授权，因此内置仅有原创模拟，不复制商业平台材料，不把回忆版冒充官方真题。导入题库仅保留当前页面内存。',
            ],
            [
              '项目事实约束能完全避免幻觉吗？',
              '不能。专业 Prompt、缺口提示、Schema 和 AI 一致性检查降低风险，但技术论述和项目事实仍须逐项人工核对。',
            ],
            [
              'API Key 是否绝对安全？',
              '不持久保存，不发送给开发者服务器；但浏览器直连意味着本机工具、扩展或恶意程序可能读取密钥。使用低权限、低额度独立 Key。',
            ],
            [
              '支持哪些文件？',
              '案例与论文支持 400 KB 以内 UTF-8 TXT / Markdown；模板支持 version:1 的 JSON。暂不解析 PDF/DOCX，以保持轻量。',
            ],
            [
              '出现 JSON 格式错误怎么办？',
              '平台先校验模型输出，最多自动修复一次，可能额外计费。失败时尝试更适合结构化输出的模型或增加输出 Token。生成截断需要调整长度。',
            ],
          ].map(([q, a]) => (
            <details key={q} className="faq">
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </Panel>
      </div>
      <Notice tone="warn">
        本项目是个人开源备考辅助工具，不属于中国农业银行官方产品，不使用该行官方 Logo 或标识。AI
        结果仅供学习参考，不保证考试通过，不代替真实项目经历。
      </Notice>
      <Panel title="公开发布与后续建设">
        <p>
          源代码、使用手册、创新申报材料、测试报告和演示视频已在开源仓库公开。在线体验不提供共享 API
          Key；每位使用者自行配置服务商，密钥仅保留在当前页面内存。
        </p>
        <p>
          第一版不包含登录、错题集、历史记录、数据库、收费或后台管理。后续可评估本地加密存储、多模板管理、多模型评分一致性与真题授权题库。
        </p>
        <div className="action-row">
          <a
            className="button secondary"
            href="https://github.com/wushenghao666/soft-exam-ai"
            target="_blank"
            rel="noopener noreferrer"
          >
            开源仓库与交付材料
          </a>
          <Link className="button secondary" to="/settings">
            配置模型
          </Link>
          <Link className="button secondary" to="/template">
            整理项目模板
          </Link>
        </div>
      </Panel>
    </>
  );
}

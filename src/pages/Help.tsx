import { PageHeading, Panel } from '../components/ui';

export function Help() {
  return (
    <>
      <PageHeading
        eyebrow="GETTING STARTED"
        title="使用帮助"
        description="从选题到作答，从项目模板到参考写作。"
      />
      <div className="help-grid">
        <Panel title="三分钟上手">
          <ol className="help-steps">
            <li>
              <strong>先体验演示</strong>
              <p>打开案例或论文训练，在选题弹窗选择 AI 出题，确认后体验原创示例。</p>
            </li>
            <li>
              <strong>配置真实模型</strong>
              <p>进入模型配置，填写兼容接口、密钥和模型，确认材料发送授权后测试连接。</p>
            </li>
            <li>
              <strong>开展你的练习</strong>
              <p>
                在弹窗选择 AI
                出题、自主输入题目或预置真题。自主输入支持结构化填写与整段题面。确认后单栏作答，案例支持左右切题与逐题批改。
              </p>
            </li>
            <li>
              <strong>使用模板写作</strong>
              <p>在论文训练的「模板写作」中填写或导入项目模板，检查材料后直接生成提纲与参考论文。</p>
            </li>
            <li>
              <strong>主动导出</strong>
              <p>结果支持 Markdown，模板支持 JSON。重要学习内容可导出到本地。</p>
            </li>
          </ol>
        </Panel>
        <Panel title="常见问题">
          {[
            [
              '为什么连接失败 / CORS 报错？',
              '请核对网络、路径、Model ID 与账户权限，使用支持浏览器访问的兼容接口或本地 Ollama。',
            ],
            [
              '如何理解评分结果？',
              '评分采用 AI 模拟评价，展示得分点、技术解释和修改建议；可填写已有评分标准。',
            ],
            [
              '如何使用演示与真实模型？',
              '演示模式体验原创题目、示例作答与参考内容。真实模型处理你的题目、作答和项目模板。',
            ],
            [
              '如何选择历年真题？',
              '在选题弹窗选择“预置真题”，选好题目后点击“确认题目”。案例内置空气质量监测题，论文内置数据湖、AI 运维、大模型幻觉和 RAG 四道题，也支持导入 JSON 题库。',
            ],
            [
              '如何根据项目模板写论文？',
              '打开论文训练的「模板写作」，填写项目名称、建设背景、本人角色和整体架构等材料，在同一页面生成提纲、论文或指定章节。模板待完善时，弹窗将引导你补充。',
            ],
            [
              '如何配置 API Key？',
              '在模型配置中填写独立的 API Key，密钥保存在当前页面内存。接口请求直接发往所配置服务商。',
            ],
            [
              '支持哪些文件？',
              '案例与论文支持 400 KB 以内 UTF-8 TXT / Markdown；模板支持 version:1 的 JSON。',
            ],
            [
              '出现 JSON 格式错误怎么办？',
              '平台自动校验并修复模型输出。可选择适合结构化输出的模型，并调整最大输出 Token。',
            ],
          ].map(([q, a]) => (
            <details key={q} className="faq">
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </Panel>
      </div>
      <a
        className="inline-link"
        href="https://github.com/wushenghao666/soft-exam-ai"
        target="_blank"
        rel="noopener noreferrer"
      >
        开源仓库
      </a>
    </>
  );
}

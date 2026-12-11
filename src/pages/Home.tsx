import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  FilePenLine,
  Layers3,
  ShieldCheck,
  KeyRound,
  Zap,
  ChevronRight,
} from 'lucide-react';
import { useSession } from '../stores/Session';
import { Button } from '../components/ui';

export function Home() {
  const s = useSession();
  return (
    <>
      <div className="home-greeting">
        <span className="eyebrow">YOUR LEARNING WORKSPACE</span>
        <span className="muted">专注练习 · 即时反馈 · 经验复用</span>
      </div>
      <section className="hero">
        <div className="hero-copy">
          <div className="hero-badge">
            <span className="dot" />
            面向系统架构设计师的 AI 备考辅助平台
          </div>
          <h1>
            让每一次练习，
            <br />
            都有<span>清晰的方向。</span>
          </h1>
          <p>
            从案例分析到论文写作，将知识理解、作答反馈与项目经验连接起来。用自己的模型，构建自己的学习节奏。
          </p>
          <div className="hero-actions">
            <Link className="button primary" to="/case">
              开始案例练习 <ArrowRight size={17} />
            </Link>
            <Link className="button primary" to="/essay">
              进入论文训练 <ArrowRight size={17} />
            </Link>
          </div>
          <div className="hero-trust">
            <span>
              <ShieldCheck size={14} />
              纯前端，无需登录
            </span>
            <span>
              <KeyRound size={14} />
              自主配置 API
            </span>
          </div>
        </div>
        <div className="hero-visual" aria-label="学习流程示意">
          <div className="visual-caption">
            <span className="dot" />
            LEARNING FLOW <span>学习闭环</span>
          </div>
          <div className="flow-card">
            <div className="flow-icon">
              <BookOpen size={23} />
            </div>
            <div>
              <small>01 / EXPLORE</small>
              <strong>围绕知识点，开启训练</strong>
              <p>案例与论文 · 原创模拟命题</p>
            </div>
            <span className="flow-check">✓</span>
          </div>
          <div className="flow-connector" />
          <div className="flow-card">
            <div className="flow-icon alt">
              <FilePenLine size={23} />
            </div>
            <div>
              <small>02 / REFLECT</small>
              <strong>看见得分点与改进空间</strong>
              <p>结构化评价 · 技术解析</p>
            </div>
            <span className="flow-check">✓</span>
          </div>
          <div className="flow-connector" />
          <div className="flow-card final">
            <div className="flow-icon">
              <Layers3 size={23} />
            </div>
            <div>
              <small>03 / BUILD</small>
              <strong>让项目经验持续复用</strong>
              <p>事实约束 · 模板驱动论文</p>
            </div>
            <ArrowRight size={17} />
          </div>
        </div>
      </section>
      <div className="section-title">
        <div>
          <h2>选择你的训练方向</h2>
          <p>围绕考试题型，完成一次有针对性的练习。</p>
        </div>
        <Link to="/help">
          查看使用指南 <ChevronRight size={15} />
        </Link>
      </div>
      <div className="module-grid">
        <Link to="/case" className="module-card">
          <span className="module-icon">
            <BookOpen />
          </span>
          <div className="module-number">01 / CASE STUDY</div>
          <h2>案例分析</h2>
          <p>知识点模拟命题，自主作答与逐题批改，理解答案背后的技术原理。</p>
          <div className="module-tags">
            <span>模拟命题</span>
            <span>智能批改</span>
            <span>参考答案</span>
          </div>
          <div className="module-link">
            开始案例训练 <ArrowRight size={17} />
          </div>
        </Link>
        <Link to="/essay" className="module-card">
          <span className="module-icon blue">
            <FilePenLine />
          </span>
          <div className="module-number">02 / ESSAY WRITING</div>
          <h2>论文训练</h2>
          <p>从命题要求出发，检查切题性与技术论述，整理项目模板并生成参考论文。</p>
          <div className="module-tags">
            <span>项目模板</span>
            <span>多维评价</span>
            <span>参考论文</span>
          </div>
          <div className="module-link">
            进入论文训练 <ArrowRight size={17} />
          </div>
        </Link>
      </div>
      <section className="start-strip">
        <div className="start-icon">
          <Zap size={22} />
        </div>
        <div>
          <h3>还没有配置模型？先体验完整流程。</h3>
          <p>演示模式加载原创预置数据，无需 API Key，不调用在线模型。</p>
        </div>
        <Button kind="secondary" disabled={s.busy} onClick={() => s.setDemo(true)}>
          {s.demo ? '演示模式已开启' : '开启本地演示'}
        </Button>
        <Link to="/settings">
          配置真实模型 <ArrowRight size={15} />
        </Link>
      </section>
    </>
  );
}

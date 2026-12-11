import { NavLink, Outlet, Link } from 'react-router-dom';
import {
  BookOpen,
  LayoutDashboard,
  FilePenLine,
  Layers3,
  Settings2,
  CircleHelp,
  Moon,
  Sun,
  ArrowUpRight,
  FlaskConical,
} from 'lucide-react';
import { useSession } from '../stores/Session';
import { Button, ResultProgress } from '../components/ui';

const navigation = [
  { to: '/', label: '学习工作台', icon: LayoutDashboard, end: true },
  { to: '/case', label: '案例分析', icon: BookOpen },
  { to: '/essay', label: '论文训练', icon: FilePenLine },
  { to: '/template', label: '项目模板', icon: Layers3 },
  { to: '/settings', label: '模型配置', icon: Settings2 },
  { to: '/help', label: '使用帮助', icon: CircleHelp },
];
export function AppLayout() {
  const s = useSession();
  return (
    <div className={`app ${s.dark ? 'dark' : ''}`}>
      <a
        className="skip-link"
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById('main')?.focus();
        }}
      >
        跳转到主要内容
      </a>
      <aside className="sidebar">
        <Link to="/" className="brand">
          <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" />
          <div>
            <strong>智考领航</strong>
            <span>SOFTEXAM AI</span>
          </div>
        </Link>
        <div className="sidebar-label">系统架构设计师 · 学习空间</div>
        <nav aria-label="主要导航">
          {navigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end}>
              <Icon size={19} />
              <span>{label}</span>
              {to === '/template' && <span className="nav-tag">特色</span>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <ShieldIcon />
            <strong>轻量，自主，安心</strong>
            <p>
              无需登录 · 无持久存储
              <br />
              密钥与内容仅在页面内存
            </p>
          </div>
          <div className="version">
            开源备考辅助工具 <span>v1.0.0</span>
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="breadcrumb">
            学习空间 <span>/</span> 系统架构设计师
          </div>
          <div className="topbar-actions">
            <span className={`mode-pill ${s.demo ? '' : 'live'}`}>
              <span className="dot" />
              {s.demo ? '本地演示模式' : '真实模型模式'}
            </span>
            <Button
              kind="ghost"
              aria-label={s.dark ? '切换浅色主题' : '切换深色主题'}
              onClick={() => s.setDark(!s.dark)}
            >
              {s.dark ? <Sun size={18} /> : <Moon size={18} />}
            </Button>
            <Link className="model-link" to="/settings">
              <Settings2 size={16} />
              配置模型
            </Link>
          </div>
        </header>
        <main id="main" tabIndex={-1}>
          <Outlet />
          <ResultProgress />
        </main>
        <footer>
          <span>智考领航 · AI 赋能学习，助力专业成长</span>
          <Link to="/help">
            AI 结果仅供学习参考 <ArrowUpRight size={13} />
          </Link>
        </footer>
      </div>
    </div>
  );
}
function ShieldIcon() {
  return <FlaskConical size={22} />;
}

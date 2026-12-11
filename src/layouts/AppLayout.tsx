import { useState } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import {
  BookOpen,
  PanelLeftClose,
  PanelLeftOpen,
  FilePenLine,
  Settings2,
  CircleHelp,
  Moon,
  Sun,
  ArrowUpRight,
} from 'lucide-react';
import { useSession } from '../stores/Session';
import { Button, ResultProgress } from '../components/ui';
import { MessageBar } from '../components/MessageBar';

const navigation = [
  { to: '/case', label: '案例分析', icon: BookOpen },
  { to: '/essay', label: '论文训练', icon: FilePenLine },
  { to: '/settings', label: '模型配置', icon: Settings2 },
  { to: '/help', label: '使用帮助', icon: CircleHelp },
];
export function AppLayout() {
  const s = useSession();
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className={`app ${s.dark ? 'dark' : ''} ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <MessageBar />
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
      <aside className="sidebar" id="app-sidebar" hidden={collapsed}>
        <Link to="/" className="brand">
          <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" />
          <div>
            <strong>智考领航</strong>
            <span>SOFTEXAM AI</span>
          </div>
        </Link>
        <nav aria-label="主要导航">
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to}>
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="version">
            开源备考辅助工具 <span>v1.0.0</span>
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="topbar-leading">
            <Button
              kind="ghost"
              aria-label={collapsed ? '展开导航栏' : '收起导航栏'}
              aria-expanded={!collapsed}
              aria-controls="app-sidebar"
              onClick={() => setCollapsed(!collapsed)}
            >
              {collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
            </Button>
            {collapsed && (
              <Link to="/" className="compact-brand">
                智考领航
              </Link>
            )}
            <div className="breadcrumb">系统架构设计师</div>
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
          </div>
        </header>
        <main id="main" tabIndex={-1}>
          <Outlet />
          <ResultProgress />
        </main>
        <footer>
          <span>智考领航 · AI 赋能学习，助力专业成长</span>
          <a href="https://github.com/wushenghao666/soft-exam-ai" target="_blank" rel="noopener noreferrer">
            开源仓库 <ArrowUpRight size={13} />
          </a>
        </footer>
      </div>
    </div>
  );
}

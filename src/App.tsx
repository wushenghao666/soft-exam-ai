import { Component, Suspense, lazy, type ReactNode } from 'react';
import { HashRouter, Routes, Route, Link } from 'react-router-dom';
import { SessionProvider } from './stores/Session';
import { AppLayout } from './layouts/AppLayout';
import { Home } from './pages/Home';
const Settings = lazy(() => import('./pages/Settings').then((m) => ({ default: m.Settings })));
const CasePage = lazy(() => import('./pages/Case').then((m) => ({ default: m.CasePage })));
const EssayPage = lazy(() => import('./pages/Essay').then((m) => ({ default: m.EssayPage })));
const TemplatePage = lazy(() => import('./pages/Template').then((m) => ({ default: m.TemplatePage })));
const Help = lazy(() => import('./pages/Help').then((m) => ({ default: m.Help })));

class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="fatal">
        <h1>页面暂时无法显示</h1>
        <p>请先保存可以复制的内容。重新加载会清除内存中的密钥、答案和模板。</p>
        <button onClick={() => location.reload()}>重新加载</button>
      </div>
    ) : (
      this.props.children
    );
  }
}
export default function App() {
  return (
    <ErrorBoundary>
      <SessionProvider>
        <HashRouter>
          <Suspense
            fallback={
              <div className="empty" role="status">
                正在加载学习模块…
              </div>
            }
          >
            <Routes>
              <Route element={<AppLayout />}>
                <Route index element={<Home />} />
                <Route path="case" element={<CasePage />} />
                <Route path="essay" element={<EssayPage />} />
                <Route path="template" element={<TemplatePage />} />
                <Route path="settings" element={<Settings />} />
                <Route path="help" element={<Help />} />
                <Route
                  path="*"
                  element={
                    <div className="empty">
                      <h1>页面不存在</h1>
                      <Link to="/">返回学习工作台</Link>
                    </div>
                  }
                />
              </Route>
            </Routes>
          </Suspense>
        </HashRouter>
      </SessionProvider>
    </ErrorBoundary>
  );
}

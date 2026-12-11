import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../src/App';
import { Markdown } from '../src/components/ui';

describe('React 流程集成', () => {
  it('首页显示实际入口，不包含虚构统计', () => {
    window.location.hash = '#/';
    render(<App />);
    expect(screen.getByRole('heading', { name: /让每一次练习/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '开始案例练习' })).toHaveAttribute('href', '#/case');
    expect(screen.getByRole('link', { name: '进入论文训练' }).className).toBe(
      screen.getByRole('link', { name: '开始案例练习' }).className,
    );
    expect(screen.queryByText(/流程示意|学习工作台|学习空间/)).not.toBeInTheDocument();
    expect(screen.queryByText(/通过率/)).not.toBeInTheDocument();
  });
  it('案例演示生成可进入作答，参考答案默认折叠', async () => {
    window.location.hash = '#/case';
    vi.stubGlobal('fetch', vi.fn());
    render(<App />);
    fireEvent.click(await screen.findByRole('button', { name: '加载演示案例' }));
    await waitFor(() => expect(screen.getByText('社区便民服务平台的架构演进')).toBeInTheDocument());
    expect(screen.getAllByText('查看参考答案（建议作答后展开）')[0].parentElement).not.toHaveAttribute(
      'open',
    );
    fireEvent.click(screen.getByRole('button', { name: /开始自主作答/ }));
    expect(screen.getByLabelText(/问题 1 作答/)).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });
  it('模板基础检查不调用 AI', async () => {
    window.location.hash = '#/template';
    vi.stubGlobal('fetch', vi.fn());
    render(<App />);
    fireEvent.click(await screen.findByRole('button', { name: '本地完整性检查' }));
    expect(screen.getByText(/本地字段完整性检查/)).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });
  it('Markdown 禁止 HTML、危险链接与外部图片请求', async () => {
    const { container } = render(
      <Markdown
        text={'<script>alert(1)</script>\n\n[危险](javascript:alert(1))\n\n![外部](https://a.example/x.png)'}
      />,
    );
    await screen.findByText('[外部图片已禁用]');
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('[href^="javascript"]')).toBeNull();
  });
  it('真题表格渲染为表格而非原始 Markdown', async () => {
    const { container } = render(<Markdown text={'| 属性 | 描述 |\n| --- | --- |\n| 性能 | g |'} />);
    await waitFor(() => expect(container.querySelector('table')).not.toBeNull());
    expect(screen.getByRole('cell', { name: '性能' })).toBeInTheDocument();
  });
});

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../src/App';
import { Markdown } from '../src/components/ui';

describe('React 流程集成', () => {
  it('首页显示实际入口，不包含虚构统计', () => {
    window.location.hash = '#/';
    render(<App />);
    expect(screen.getByRole('heading', { name: /让每一次练习/ })).toBeInTheDocument();
    expect(screen.getByText('面向所有软考考生的 AI 备考辅助平台')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '开始案例练习' })).toHaveAttribute('href', '#/case');
    expect(screen.getByRole('link', { name: '进入论文训练' }).className).toBe(
      screen.getByRole('link', { name: '开始案例练习' }).className,
    );
    expect(screen.queryByText(/流程示意|学习工作台|学习空间/)).not.toBeInTheDocument();
    expect(screen.queryByText(/通过率/)).not.toBeInTheDocument();
  }, 15000);
  it('案例弹窗确认后单题作答、左右切题并保留答案', async () => {
    window.location.hash = '#/case';
    vi.stubGlobal('fetch', vi.fn());
    render(<App />);
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('考试科目'), {
      target: { value: '软件设计师' },
    });
    expect(screen.getByLabelText('考试科目')).toHaveValue('软件设计师');
    expect(screen.getAllByRole('radio')).toHaveLength(3);
    fireEvent.click(screen.getByRole('button', { name: '确认题目' }));
    await waitFor(() => expect(screen.getByText('社区便民服务平台的架构演进')).toBeInTheDocument());
    expect(screen.getByLabelText(/问题 1 作答/)).toBeInTheDocument();
    expect(screen.queryByLabelText(/问题 2 作答/)).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('问题 1 作答'), { target: { value: '我的第一题答案' } });
    fireEvent.click(screen.getByRole('button', { name: '下一小题' }));
    expect(screen.getByLabelText('问题 2 作答')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '上一小题' }));
    expect(screen.getByLabelText('问题 1 作答')).toHaveValue('我的第一题答案');
    expect(fetch).not.toHaveBeenCalled();
  });
  it('首页导航精简且侧栏可隐藏', () => {
    window.location.hash = '#/';
    render(<App />);
    expect(screen.queryByRole('link', { name: /^首页$/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '收起导航栏' }));
    expect(screen.queryByRole('navigation', { name: '主要导航' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '展开导航栏' }));
    expect(screen.getByRole('navigation', { name: '主要导航' })).toBeInTheDocument();
  });
  it('论文命题支持自由填写软考科目与主题', async () => {
    window.location.hash = '#/essay';
    render(<App />);
    expect(await screen.findByRole('dialog', {}, { timeout: 10000 })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('考试科目'), {
      target: { value: '信息系统项目管理师' },
    });
    fireEvent.change(screen.getByLabelText('论文主题'), {
      target: { value: '论项目沟通管理' },
    });
    expect(screen.getByLabelText('考试科目')).toHaveValue('信息系统项目管理师');
    expect(screen.getByLabelText('论文主题')).toHaveValue('论项目沟通管理');
  }, 15000);
  it('模板基础检查不调用 AI', async () => {
    window.location.hash = '#/template';
    vi.stubGlobal('fetch', vi.fn());
    render(<App />);
    fireEvent.click(await screen.findByRole('button', { name: '填写项目模板' }, { timeout: 10000 }));
    fireEvent.click(screen.getByRole('button', { name: '本地完整性检查' }));
    expect(screen.getByText(/本地字段完整性检查/)).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('本地完整性检查完成');
    expect(fetch).not.toHaveBeenCalled();
  }, 15000);
  it('演示模式隐藏配置并展示完成消息，真实模式显示表单', async () => {
    window.location.hash = '#/settings';
    vi.stubGlobal('fetch', vi.fn());
    render(<App />);
    fireEvent.click(await screen.findByRole('button', { name: '检查演示模式' }, { timeout: 10000 }));
    expect(await screen.findByRole('status')).toHaveTextContent('本地演示检查完成');
    expect(screen.queryByLabelText('Model ID')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '关闭消息' }));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: /真实模型/ }));
    expect(screen.getByLabelText('Model ID')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: /本地演示/ }));
    expect(screen.queryByLabelText('Model ID')).not.toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });
  it('整段题面确认后按小题练习', async () => {
    window.location.hash = '#/case';
    render(<App />);
    fireEvent.click(await screen.findByRole('radio', { name: /自主输入题目/ }));
    fireEvent.click(screen.getByRole('radio', { name: '整段文本' }));
    fireEvent.change(screen.getByLabelText('完整题面'), {
      target: { value: '系统采用分层架构。\n（1）分析性能。\n（2）比较方案。' },
    });
    fireEvent.click(screen.getByRole('button', { name: '确认题目' }));
    expect(screen.getByLabelText('问题 1 作答')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '下一小题' }));
    expect(await screen.findByText('（2）比较方案。')).toBeInTheDocument();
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

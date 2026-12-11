# 服务商、题目和规则来源

## 接口资料

| 服务            | 文档                                                                           | 配置方式                       |
| --------------- | ------------------------------------------------------------------------------ | ------------------------------ |
| DeepSeek        | https://api-docs.deepseek.com/                                                 | 按账户模型权限填写             |
| OpenAI          | https://platform.openai.com/docs/api-reference/chat                            | 填写 Base URL 与 Model ID      |
| 百炼 / 通义千问 | https://help.aliyun.com/zh/model-studio/compatibility-of-openai-with-dashscope | 按地域与工作空间复制控制台配置 |
| Ollama          | https://docs.ollama.com/api/openai-compatibility                               | 本机接口与已安装模型           |
| 自定义兼容接口  | 所选服务商的接口文档                                                           | 按兼容协议配置                 |

## 题目材料

`src/fixtures/pastQuestions.ts` 内置用户提供的空气质量监测案例，以及数据湖、AI 运维、大模型幻觉、检索增强生成四道论文题。

案例解析由项目整理，每小题练习分值为 12 分。原创演示的题目、作答、模拟评价、虚构模板和参考论文位于 `src/fixtures/demo.ts`。

题库支持 JSON 导入及来源字段。导入材料由使用者按授权范围管理。考试信息可查阅中国计算机技术职业资格网：https://www.ruankao.org.cn/ 。

## 评价规则

案例按题目分值约束估算评分。论文模拟评价满分 75 分，维度在 `src/constants/scoring.ts` 独立维护。字数采用本地汉字逐字和英文、数字词组计数。

## 代码许可

项目代码采用 [MIT License](../LICENSE)。题目和导入材料按各自来源及授权范围使用。

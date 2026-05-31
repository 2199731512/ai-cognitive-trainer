# AI认知训练系统 - 项目规范

## 项目简介
帮助用户内化书中知识的认知训练系统。用户粘贴阅读内容 → AI生成追问 → 用户先答 → AI反馈 → 次日提醒。

## 技术栈
- Next.js 16 (App Router) + TypeScript + Tailwind CSS 4
- AI: 小米MiMo模型（OpenAI兼容格式），API调用仅限服务端
- 存储: localStorage（客户端）

## 开发命令
- `npm run dev` — 本地开发
- `npm run build` — 构建检查
- `npm run lint` — ESLint

## 关键约束
- API Key 只在 API Routes 中使用，绝不出现在前端代码
- .env.local 不提交到 git
- 所有 prompt 禁止出现负面评判词
- FeedbackCard 在用户提交前不可见
- 一次只问一题

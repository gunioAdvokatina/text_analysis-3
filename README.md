# Текстов Анализатор

AI платформа за анализ на текст — тема, ключови думи, резюме и емоции.

## Стартиране

```bash
npm install
```

Създай `.env.local`:
```
ANTHROPIC_API_KEY=sk-ant-...
```

```bash
npm run dev
```

## Деплой във Vercel

1. Качи в GitHub: `git init && git add . && git commit -m "init" && git push`
2. Отиди на vercel.com → New Project → избери repo → Deploy
3. В Settings → Environment Variables добави `ANTHROPIC_API_KEY`
4. Redeploy

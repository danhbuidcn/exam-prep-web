# Exam prep web

Personal IELTS/TOEIC study app. Next.js 15 + local Supabase (Docker).

## Start

```
# at repo root:
npm install
npm run db:start   # local Supabase (API http://127.0.0.1:54421, DB :54422; Studio off)
cp .env.example .env.local   # then fill in values
npm run dev        # http://localhost:3000
```

## Scripts

- `npm test` - vitest
- `npm run db:reset`, `npm run db:types` - run at repo root (migrations in `supabase/`)

## Env vars

- `NEXT_PUBLIC_SUPABASE_URL` - Supabase API URL
- `SUPABASE_SERVICE_ROLE_KEY` - service_role key (`npx supabase status`)
- `GEMINI_API_KEY` - Gemini API key
- `GEMINI_MODEL_GRADE` - model for grading
- `GEMINI_MODEL_LIGHT` - model for light tasks
- `AI_DAILY_LIMIT` - max AI calls per day
- `WHISPER_URL` - local Whisper server (default `http://127.0.0.1:8178`)
- `BACKUP_DIR` - backup output directory

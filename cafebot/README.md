# CafeBot

CafeBot is the planned chat assistant for Century Restaurant (Doha, Qatar). It will answer customer questions about the menu, opening hours and ordering.

**Status:** folder structure only. No application code has been written yet.

## Folder layout

```
cafebot/
├── README.md          This file
├── CLAUDE.md          Rules for Claude when working on CafeBot
├── .env.example       Template for environment variables (copy to .env)
├── prompts/           Instructions that tell the bot how to behave
├── data/              Verified restaurant facts the bot is allowed to use
├── frontend/          The chat window customers will see
└── backend/           The server that talks to the AI model
```

Each folder has its own short README explaining what goes in it.

## Getting started (later)

1. Copy `.env.example` to `.env`.
2. Fill in your own values. Never commit `.env`; it is already in `.gitignore`.
3. Add verified restaurant information to `data/`.
4. Write the system prompt in `prompts/`.
5. Build the backend, then the frontend.

## Keeping costs low

- Use a small, inexpensive AI model for everyday questions.
- Keep prompts and data files short, because every word sent to the model costs money.
- Set a monthly spending limit in your AI provider's dashboard.
- Answer common questions (hours, location) from `data/` before calling the model.

## Rules

- Only use verified restaurant information. Do not invent menu items, prices, hours or policies.
- Never put real API keys in any file that is committed to Git.

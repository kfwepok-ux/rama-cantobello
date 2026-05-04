# CantoBello — Landing Page Lista de Espera

Projeto pronto para publicar na Vercel com:

- `index.html` — landing page
- `api/lead.js` — API serverless para salvar no Supabase e enviar e-mail via Resend
- `supabase.sql` — criação da tabela `lista_espera`
- `.env.example` — variáveis de ambiente necessárias

## Variáveis na Vercel

Crie estas variáveis em Project > Settings > Environment Variables:

```env
SUPABASE_URL=https://SEU-PROJETO.supabase.co
SUPABASE_SERVICE_ROLE_KEY=COLE_A_SERVICE_ROLE_KEY_AQUI
RESEND_API_KEY=re_COLE_SUA_CHAVE_AQUI
RESEND_FROM_EMAIL=CantoBello <lista@seudominio.com>
NOTIFY_EMAIL=contatocantobello@gmail.com
```

## Supabase

1. Abra Supabase > SQL Editor.
2. Cole e execute o conteúdo de `supabase.sql`.
3. Em Project Settings > API, copie `Project URL` e `service_role key`.

## Resend

1. Crie/acesse a conta na Resend.
2. Gere uma API Key.
3. Verifique seu domínio para usar um remetente próprio, como `CantoBello <lista@cantobello.com.br>`.

## Vercel

Suba estes arquivos para um repositório GitHub e importe na Vercel. A landing vai chamar `/api/lead` automaticamente.

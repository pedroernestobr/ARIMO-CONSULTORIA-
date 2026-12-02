# Site ARIMO: como ligar tudo

- `index.html`: página de consultoria (formulário em `#contato`)
- `links/`: página de links da bio
- `crm/`: CRM dos leads (login por e-mail)
- `supabase/`: banco e função que recebe o formulário (já aplicados no projeto Supabase **arimo**)

## 1. Liberar seu acesso ao CRM

No Supabase (projeto arimo), abra **SQL Editor** e rode, trocando pelo seu e-mail:

```sql
insert into public.crm_admins (email) values ('seu@email.com');
```

Depois, em **Authentication > URL Configuration**, coloque o endereço do site em *Site URL*
(ex.: `https://pedroernesto.tech`) e adicione `https://pedroernesto.tech/crm/` em *Redirect URLs*.
Acesse `/crm/`, informe o e-mail e clique no link que chegar.

## 2. Avisar o grupo do WhatsApp

Em **Edge Functions > Secrets**, crie:

| Nome | Valor |
| --- | --- |
| `WHATSAPP_WEBHOOK_URL` | URL do webhook do n8n/Make **ou** o endpoint `send-text` da Z-API |
| `WHATSAPP_GROUP_ID` | ID do grupo (ex.: `120363000000000000-group`), se usar Z-API |
| `WHATSAPP_CLIENT_TOKEN` | Client-Token da Z-API (opcional) |

A função envia `{ phone, message, lead }`. Na Z-API isso já é a chamada de mandar texto no grupo;
no n8n, use o campo `message` no nó do WhatsApp.

Sem essas variáveis, o lead é salvo no banco e aparece no CRM, mas nenhum aviso é enviado.

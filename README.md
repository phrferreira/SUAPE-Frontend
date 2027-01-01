# SUAPE: frontend

Site do SUAPE, em React com Vite e TypeScript. O aluno se cadastra, escolhe os avisos e sai: o resto chega por e-mail.
O SUAPE não é um sistema oficial do IFRN. É um projeto de estudante.

## Rodar

```
npm install
npm run dev
```

O site abre em http://localhost:5173 e repassa os pedidos para a API em http://localhost:8000. Use sempre `localhost`,
e não `127.0.0.1`, senão o cookie da sessão não funciona.

Sem o backend, rode em outro terminal `npm run api-simulada`. Ela imita a API na mesma porta e guarda tudo na memória.
Os endereços para ver cada situação (acesso vencido, termo novo, falhas) estão no começo de `ferramentas/api-simulada.mjs`.

| Comando | O que faz |
| --- | --- |
| `npm test` | Roda os testes |
| `npm run verificar-tipos` | Confere os tipos |
| `npm run build` | Gera o site em `dist/` |

## Publicar

O cookie da sessão só funciona se o site e a API tiverem o mesmo endereço. Por isso o navegador fala só com o site, na
Vercel, e o `vercel.json` repassa à API, no Render, as rotas que são dela.

No backend, as duas variáveis usam o endereço do site:

```
FRONT_URL=https://suape-frontend.vercel.app
SUAP_REDIRECT_URI=https://suape-frontend.vercel.app/auth/callback
```

O mesmo `SUAP_REDIRECT_URI` precisa estar cadastrado no aplicativo do SUAP. Se a API mudar de endereço, troque-o no
`vercel.json`. Uma rota nova da API precisa entrar no `vercel.json` e no `vite.config.ts`.

## Onde fica cada coisa

```
src/
  api/          cliente HTTP e uma função por rota
  avisos/       códigos, grupos e nomes dos 16 avisos
  componentes/  peças que se repetem
  estilos/      cores, letras e espaços como variáveis CSS
  fluxos/       uma pasta por fluxo do aluno
  sessao/       cadastro na memória e proteção das telas
  testes/
```

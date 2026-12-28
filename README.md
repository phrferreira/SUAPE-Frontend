# SUAPE: frontend

Site do SUAPE, em React com Vite e TypeScript. O aluno se cadastra, escolhe os avisos e sai: o resto chega por e-mail.
O SUAPE não é um sistema oficial do IFRN. É um projeto de estudante.

## Rodar

```
npm install
npm run dev
```

O site abre em http://localhost:5173 e espera a API em http://localhost:8000. Use sempre `localhost`, e não `127.0.0.1`,
senão o cookie da sessão não funciona.

Sem o backend, rode em outro terminal `npm run api-simulada`. Ela imita a API na mesma porta e guarda tudo na memória.
Os endereços para ver cada situação (acesso vencido, termo novo, falhas) estão no começo de `ferramentas/api-simulada.mjs`.

| Comando | O que faz |
| --- | --- |
| `npm test` | Roda os testes |
| `npm run verificar-tipos` | Confere os tipos |
| `npm run build` | Gera o site em `dist/`. Precisa de `VITE_API_URL` |

## Publicar

- Defina `VITE_API_URL` com o endereço da API. Ela fica pública no site, então não é lugar de segredo.
- O site e a API precisam ficar no mesmo domínio principal, como `suape.x` e `api.suape.x`, por causa do cookie.
- A hospedagem precisa entregar o `index.html` para qualquer endereço. Sem isso, atualizar `/preferencias` dá erro 404.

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

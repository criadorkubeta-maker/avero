# AVERO

Criação inteligente, com intenção.

O AVERO é uma plataforma de criação e edição de apresentações e documentos profissionais. A experiência deve ser simples, elegante e editorial: a IA ajuda a estruturar o trabalho, mas o utilizador mantém controlo total sobre o resultado.

## Princípios do produto

- Interface em português de Portugal e valores em Kwanza (Kz).
- Identidade própria, discreta e profissional; inspiração na fluidez de ferramentas editoriais modernas sem copiar marcas ou interfaces.
- Prioridade de produto: apresentações e documentos com qualidade editorial premium.
- Conteúdo sempre editável, com exportação consistente.
- Nunca inventar dados numéricos em gráficos: usar apenas dados fornecidos pelo utilizador ou fontes explicitamente identificadas.
- Preservar acessibilidade, responsividade e estados claros de carregamento, erro e sucesso.

## Stack de fundação

- React + TypeScript
- TanStack Start / Router
- Tailwind CSS
- Supabase (autenticação, base de dados e políticas por utilizador, a integrar)
- Integrações de IA exclusivamente no servidor; nunca expor chaves no browser.

## Desenvolvimento

```bash
npm install
npm run dev
```

Configura as variáveis de ambiente a partir de `.env.example`. Não coloques segredos no Git.

## Estado

Esta branch contém a primeira fundação visual e de navegação. A geração real, persistência, autenticação, editor de apresentações/documentos e exportação são fases seguintes e não devem ser considerados implementados até serem integrados e testados.

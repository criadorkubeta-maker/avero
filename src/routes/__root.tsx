import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router'
import './styles.css'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'AVERO — Criação inteligente, com intenção' },
      { name: 'description', content: 'Crie apresentações e documentos profissionais com liberdade para editar cada detalhe.' },
      { name: 'theme-color', content: '#101827' },
    ],
  }),
  component: RootDocument,
})

function RootDocument() {
  return (
    <html lang="pt-PT">
      <head><HeadContent /></head>
      <body>
        <Outlet />
        <Scripts />
      </body>
    </html>
  )
}
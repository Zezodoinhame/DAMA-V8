import './globals.css'
export const metadata = {
  title: 'DAMA Portfolio Generator',
  description: 'Gerador de Relatórios de Carteira'
}
export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}

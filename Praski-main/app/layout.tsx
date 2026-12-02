import "./globals.css";
import Menu from "@/components/Menu";

export const metadata = { title: "Praski", description: "Sementes e fertilizantes" };

// Layout comum a todas as páginas: menu no topo, conteúdo da página no meio e rodapé
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="flex min-h-screen flex-col bg-green-50 text-gray-800">
        <Menu />
        <main className="mx-auto w-full max-w-6xl flex-1 p-4">{children}</main>
        <footer className="bg-green-900 p-4 text-center text-sm text-green-100">Praski - plantas, sementes e adubos</footer>
      </body>
    </html>
  );
}

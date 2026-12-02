import { NextResponse, type NextRequest } from "next/server";
import { lerToken } from "@/lib/auth";

// Autenticação por rotas: o Next roda esta função ANTES de abrir as páginas do "matcher".
// Sem login → vai para /login. Entrou em /admin sem ser admin → volta para o início.
// (A API se protege sozinha em cada rota, com exigirLogin() e exigirAdmin().)
export async function proxy(req: NextRequest) {
  const usuario = await lerToken(req.cookies.get("token")?.value);
  if (!usuario) return NextResponse.redirect(new URL("/login", req.url));
  if (req.nextUrl.pathname.startsWith("/admin") && usuario.tipo !== "admin") {
    return NextResponse.redirect(new URL("/", req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/perfil", "/pedidos", "/admin"] };

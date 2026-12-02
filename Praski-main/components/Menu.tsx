"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useCarrinho } from "@/lib/carrinho";
import { api } from "@/lib/front";
import type { Usuario } from "@/types/Usuario";

// Menu do topo. Mostra links diferentes para visitante, cliente e admin.
export default function Menu() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const { totalItens } = useCarrinho();
  const pagina = usePathname();
  const router = useRouter();

  // A cada troca de página, pergunta para a API quem está logado
  useEffect(() => {
    api("/sessao").then(setUsuario).catch(() => setUsuario(null));
  }, [pagina]);

  async function sair() {
    await api("/logout", "POST");
    setUsuario(null);
    router.push("/");
  }

  return (
    <header className="bg-white shadow">
      <nav className="mx-auto flex max-w-6xl items-center justify-between p-3">
        <Link href="/">
          <Image src="/img/logo_menu_praski.png" alt="Praski" width={64} height={64} loading="eager" />
        </Link>

        <div className="flex items-center gap-6 font-medium text-green-900 *:hover:text-green-600">
          <Link href="/produtos">Produtos</Link>
          <Link href="/carrinho">Carrinho {totalItens > 0 && `(${totalItens})`}</Link>
          <Link href="/contato">Contato</Link>
          {usuario ? (
            <>
              <Link href="/pedidos">Meus pedidos</Link>
              {usuario.tipo === "admin" && <Link href="/admin">Admin</Link>}
              <Link href="/perfil">Olá, {usuario.nome.split(" ")[0]}</Link>
              <button onClick={sair}>Sair</button>
            </>
          ) : (
            <Link href="/login">Entrar</Link>
          )}
        </div>
      </nav>
    </header>
  );
}

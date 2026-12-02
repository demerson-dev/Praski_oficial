"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api, useFormulario } from "@/lib/front";

// Login: POST /api/login. Se der certo, a API devolve o token num cookie e vamos para o início.
export default function PaginaLogin() {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const { form, mudar } = useFormulario({ email: "", senha: "" });

  function entrar(evento: React.FormEvent) {
    evento.preventDefault();
    api("/login", "POST", form)
      .then(() => router.push("/"))
      .catch((e) => setErro(e.message));
  }

  return (
    <form onSubmit={entrar} className="caixa mx-auto max-w-md space-y-3">
      <h1 className="titulo">Entrar</h1>
      <input className="campo" name="email" type="email" placeholder="E-mail" required value={form.email} onChange={mudar} />
      <input className="campo" name="senha" type="password" placeholder="Senha" required value={form.senha} onChange={mudar} />
      {erro && <p className="erro">{erro}</p>}
      <button className="botao w-full">Entrar</button>
      <p className="text-sm">
        Ainda não tem conta? <Link href="/cadastro" className="link">Cadastre-se</Link>
      </p>
    </form>
  );
}

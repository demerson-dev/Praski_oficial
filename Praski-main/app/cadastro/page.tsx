"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api, useFormulario } from "@/lib/front";

// Cadastro: POST /api/usuarios. Depois de criar a conta, vai para o login.
// Validação no front: required, type="email", minLength e a confirmação de senha.
export default function PaginaCadastro() {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const { form, mudar } = useFormulario({ nome: "", email: "", senha: "", confirmar: "" });

  function cadastrar(evento: React.FormEvent) {
    evento.preventDefault();
    if (form.senha !== form.confirmar) return setErro("As senhas não são iguais.");
    api("/usuarios", "POST", form)
      .then(() => router.push("/login"))
      .catch((e) => setErro(e.message));
  }

  return (
    <form onSubmit={cadastrar} className="caixa mx-auto max-w-md space-y-3">
      <h1 className="titulo">Criar conta</h1>
      <input className="campo" name="nome" placeholder="Nome" minLength={2} required value={form.nome} onChange={mudar} />
      <input className="campo" name="email" type="email" placeholder="E-mail" required value={form.email} onChange={mudar} />
      <input className="campo" name="senha" type="password" placeholder="Senha (mínimo 6 caracteres)" minLength={6} required value={form.senha} onChange={mudar} />
      <input className="campo" name="confirmar" type="password" placeholder="Confirmar senha" required value={form.confirmar} onChange={mudar} />
      {erro && <p className="erro">{erro}</p>}
      <button className="botao w-full">Cadastrar</button>
      <p className="text-sm">
        Já tem conta? <Link href="/login" className="link">Entrar</Link>
      </p>
    </form>
  );
}

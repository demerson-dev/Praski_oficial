import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { ErroApi } from "@/lib/http";

// Dados do usuário que ficam guardados dentro do token
export type Sessao = { id: number; nome: string; tipo: string };

const chave = new TextEncoder().encode(process.env.JWT_SECRET);

// Login: cria o token JWT e guarda no cookie "token" (httpOnly, válido por 7 dias)
export async function iniciarSessao(usuario: Sessao) {
  const token = await new SignJWT(usuario).setProtectedHeader({ alg: "HS256" }).setExpirationTime("7d").sign(chave);
  (await cookies()).set("token", token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
    secure: process.env.NODE_ENV === "production",
  });
}

// Logout: apaga o cookie
export async function encerrarSessao() {
  (await cookies()).delete("token");
}

// Confere a assinatura do token. Devolve o usuário, ou null se o token não existir, for falso ou estiver vencido
export async function lerToken(token = "") {
  try {
    const { payload } = await jwtVerify<Sessao>(token, chave);
    return payload;
  } catch {
    return null;
  }
}

// Usuário que fez a requisição atual (lido do cookie)
export async function usuarioLogado() {
  return lerToken((await cookies()).get("token")?.value);
}

// Para rotas que exigem login: devolve o usuário ou responde 401
export async function exigirLogin() {
  const usuario = await usuarioLogado();
  if (!usuario) throw new ErroApi(401, "Faça login para continuar.");
  return usuario;
}

// Para rotas de administrador: 401 se não estiver logado, 403 se não for admin
export async function exigirAdmin() {
  const usuario = await exigirLogin();
  if (usuario.tipo !== "admin") throw new ErroApi(403, "Você não tem permissão para esta ação.");
  return usuario;
}

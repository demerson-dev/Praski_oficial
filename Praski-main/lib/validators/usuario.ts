import { z } from "zod";

const nome = z.string("Informe o nome.").trim().min(2, "O nome precisa ter pelo menos 2 letras.");
const email = z.email("Informe um e-mail válido.");

// POST /api/usuarios
export const esquemaCadastro = z.object({
  nome,
  email,
  senha: z.string("Informe a senha.").min(6, "A senha precisa ter pelo menos 6 caracteres."),
});

// POST /api/login
export const esquemaLogin = z.object({
  email,
  senha: z.string("Informe a senha.").min(1, "Informe a senha."),
});

// PUT /api/perfil (a senha só é trocada se nova_senha for enviada)
export const esquemaPerfil = z
  .object({
    nome,
    email,
    senha_atual: z.string().optional(),
    nova_senha: z.string().min(6, "A nova senha precisa ter pelo menos 6 caracteres.").optional(),
  })
  .refine((dados) => !dados.nova_senha || dados.senha_atual, {
    error: "Informe a senha atual para trocar a senha.",
    path: ["senha_atual"],
  });

import mysql, { type PoolConnection, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";

// Conexão com o MySQL. Os dados de acesso vêm do arquivo .env.local
export const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

// SELECT: devolve a lista de linhas encontradas
export async function selecionar(sql: string, valores: unknown[] = []) {
  const [linhas] = await db.query<RowDataPacket[]>(sql, valores);
  return linhas;
}

// SELECT de um registro só: devolve a primeira linha (ou undefined se não achar)
export async function selecionarUm(sql: string, valores: unknown[] = []) {
  const linhas = await selecionar(sql, valores);
  return linhas[0];
}

// INSERT, UPDATE e DELETE: devolve o resultado (insertId, affectedRows)
export async function executar(sql: string, valores: unknown[] = []) {
  const [resultado] = await db.query<ResultSetHeader>(sql, valores);
  return resultado;
}

// Transação: executa vários comandos como se fossem um só.
// Se qualquer passo der erro, o rollback desfaz tudo o que já tinha sido feito.
export async function transacao<T>(passos: (con: PoolConnection) => Promise<T>) {
  const con = await db.getConnection();
  try {
    await con.beginTransaction();
    const resultado = await passos(con);
    await con.commit();
    return resultado;
  } catch (erro) {
    await con.rollback();
    throw erro;
  } finally {
    con.release();
  }
}

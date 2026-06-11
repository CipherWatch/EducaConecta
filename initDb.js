// initDb.js — cria as tabelas do banco e insere dados de exemplo
// Execute com: npm run init-db
const db = require("./db");

async function main() {
  await db.init();

  // ---------- 1. Criação das tabelas (conforme diagrama do Sprint 2) ----------
  db.run(`CREATE TABLE IF NOT EXISTS instituicoes (
    id_instituicao INTEGER PRIMARY KEY AUTOINCREMENT,
    nome   TEXT NOT NULL,
    cidade TEXT,
    tipo   TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario     INTEGER PRIMARY KEY AUTOINCREMENT,
    nome           TEXT NOT NULL,
    email          TEXT NOT NULL UNIQUE,
    senha          TEXT NOT NULL,
    tipo           TEXT NOT NULL CHECK (tipo IN ('aluno','voluntario')),
    id_instituicao INTEGER,
    FOREIGN KEY (id_instituicao) REFERENCES instituicoes(id_instituicao)
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS materias (
    id_materia INTEGER PRIMARY KEY AUTOINCREMENT,
    nome  TEXT NOT NULL,
    nivel TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS aulas (
    id_aula       INTEGER PRIMARY KEY AUTOINCREMENT,
    id_voluntario INTEGER NOT NULL,
    id_materia    INTEGER NOT NULL,
    dia_semana    TEXT,
    horario       TEXT,
    modalidade    TEXT,
    FOREIGN KEY (id_voluntario) REFERENCES usuarios(id_usuario),
    FOREIGN KEY (id_materia)    REFERENCES materias(id_materia)
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS agendamentos (
    id_agendamento INTEGER PRIMARY KEY AUTOINCREMENT,
    id_aluno INTEGER NOT NULL,
    id_aula  INTEGER NOT NULL,
    data     TEXT,
    status   TEXT DEFAULT 'confirmado',
    FOREIGN KEY (id_aluno) REFERENCES usuarios(id_usuario),
    FOREIGN KEY (id_aula)  REFERENCES aulas(id_aula)
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS materiais (
    id_material INTEGER PRIMARY KEY AUTOINCREMENT,
    id_materia  INTEGER NOT NULL,
    titulo      TEXT NOT NULL,
    arquivo_url TEXT,
    FOREIGN KEY (id_materia) REFERENCES materias(id_materia)
  )`);

  // ---------- 2. Limpa dados antigos (para re-seed limpo) ----------
  ["agendamentos","aulas","materiais","usuarios","materias","instituicoes"].forEach(t =>
    db.run(`DELETE FROM ${t}`));

  // ---------- 3. Dados de exemplo ----------
  // Instituições
  db.run(`INSERT INTO instituicoes (nome, cidade, tipo) VALUES (?,?,?)`,
    ["EE Prof. Monteiro Lobato", "São Paulo", "Escola pública"]);
  const inst1 = db.lastId();
  db.run(`INSERT INTO instituicoes (nome, cidade, tipo) VALUES (?,?,?)`,
    ["ONG Educação para Todos", "Guarulhos", "Terceiro setor"]);
  const inst2 = db.lastId();

  // Matérias
  const materias = [
    ["Matemática", "Fundamental e Médio"],
    ["Português", "Fundamental e Médio"],
    ["Física", "Médio"],
    ["Redação (ENEM)", "Médio"],
    ["História", "Fundamental e Médio"],
  ];
  const matId = {};
  materias.forEach(([nome, nivel]) => {
    db.run(`INSERT INTO materias (nome, nivel) VALUES (?,?)`, [nome, nivel]);
    matId[nome] = db.lastId();
  });

  // Usuários voluntários
  const voluntarios = [
    ["Ana Souza", "ana@educaconecta.org", "1234", inst1],
    ["Bruno Lima", "bruno@educaconecta.org", "1234", inst1],
    ["Carla Dias", "carla@educaconecta.org", "1234", inst2],
    ["Diego Alves", "diego@educaconecta.org", "1234", inst2],
  ];
  const volId = {};
  voluntarios.forEach(([nome, email, senha, inst]) => {
    db.run(`INSERT INTO usuarios (nome, email, senha, tipo, id_instituicao) VALUES (?,?,?,?,?)`,
      [nome, email, senha, "voluntario", inst]);
    volId[nome] = db.lastId();
  });

  // Usuário aluno de demonstração
  db.run(`INSERT INTO usuarios (nome, email, senha, tipo, id_instituicao) VALUES (?,?,?,?,?)`,
    ["João Estudante", "joao@aluno.com", "1234", "aluno", inst1]);

  // Aulas
  const aulas = [
    [volId["Ana Souza"],  matId["Matemática"],     "Segunda e Quarta", "14h às 16h", "Online"],
    [volId["Bruno Lima"], matId["Física"],         "Terça e Quinta",   "15h às 17h", "Online"],
    [volId["Carla Dias"], matId["Redação (ENEM)"], "Sexta",            "14h às 16h", "Online"],
    [volId["Diego Alves"],matId["Português"],       "Quarta",           "16h às 18h", "Presencial"],
    [volId["Ana Souza"],  matId["História"],        "Quinta",           "10h às 12h", "Online"],
  ];
  aulas.forEach(a =>
    db.run(`INSERT INTO aulas (id_voluntario, id_materia, dia_semana, horario, modalidade) VALUES (?,?,?,?,?)`, a));

  // Materiais de estudo
  const materiais = [
    [matId["Matemática"], "Apostila de Funções e Equações", "#"],
    [matId["Redação (ENEM)"], "Guia de Redação Nota 1000", "#"],
    [matId["Física"], "Resumo de Cinemática", "#"],
    [matId["Português"], "Lista de Interpretação de Texto", "#"],
  ];
  materiais.forEach(m =>
    db.run(`INSERT INTO materiais (id_materia, titulo, arquivo_url) VALUES (?,?,?)`, m));

  db.save();
  console.log("✅ Banco de dados criado e populado com sucesso em db/educaconecta.sqlite");
  console.log("   Logins de teste:");
  console.log("   • Aluno     → joao@aluno.com / 1234");
  console.log("   • Voluntário→ ana@educaconecta.org / 1234");
}

main().catch(err => { console.error("Erro ao inicializar o banco:", err); process.exit(1); });

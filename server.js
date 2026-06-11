// server.js — servidor Express do EducaConecta
const express = require("express");
const session = require("express-session");
const path = require("path");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: "educaconecta-secret-key",
  resave: false,
  saveUninitialized: false,
}));

// Arquivos estáticos (HTML, CSS, JS, imagens)
app.use(express.static(path.join(__dirname, "public")));

// ---------------- ROTAS DE PÁGINAS ----------------
const pages = ["index", "cadastro", "login", "aulas", "agendar", "painel", "sobre"];
pages.forEach(p => {
  app.get(p === "index" ? "/" : `/${p}`, (req, res) =>
    res.sendFile(path.join(__dirname, "public", `${p}.html`)));
});

// ---------------- API ----------------

// Cadastro de usuário
app.post("/api/cadastro", (req, res) => {
  const { nome, email, senha, tipo } = req.body;
  if (!nome || !email || !senha || !tipo)
    return res.status(400).json({ erro: "Preencha todos os campos." });
  const existe = db.get("SELECT id_usuario FROM usuarios WHERE email = ?", [email]);
  if (existe) return res.status(409).json({ erro: "Este e-mail já está cadastrado." });
  db.run("INSERT INTO usuarios (nome, email, senha, tipo) VALUES (?,?,?,?)",
    [nome, email, senha, tipo]);
  const id = db.lastId();
  req.session.user = { id, nome, tipo };
  res.json({ ok: true, usuario: { id, nome, tipo } });
});

// Login
app.post("/api/login", (req, res) => {
  const { email, senha } = req.body;
  const u = db.get("SELECT * FROM usuarios WHERE email = ? AND senha = ?", [email, senha]);
  if (!u) return res.status(401).json({ erro: "E-mail ou senha incorretos." });
  req.session.user = { id: u.id_usuario, nome: u.nome, tipo: u.tipo };
  res.json({ ok: true, usuario: req.session.user });
});

// Logout
app.post("/api/logout", (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

// Usuário logado
app.get("/api/me", (req, res) => {
  res.json({ usuario: req.session.user || null });
});

// Lista de aulas (com nome do voluntário e matéria) — suporta filtro por matéria
app.get("/api/aulas", (req, res) => {
  const { materia } = req.query;
  let sql = `
    SELECT a.id_aula, u.nome AS voluntario, m.nome AS materia, m.nivel,
           a.dia_semana, a.horario, a.modalidade
    FROM aulas a
    JOIN usuarios u ON u.id_usuario = a.id_voluntario
    JOIN materias m ON m.id_materia = a.id_materia`;
  const params = [];
  if (materia) { sql += " WHERE m.nome LIKE ?"; params.push(`%${materia}%`); }
  sql += " ORDER BY m.nome";
  res.json(db.all(sql, params));
});

// Matérias (para filtros)
app.get("/api/materias", (req, res) => {
  res.json(db.all("SELECT * FROM materias ORDER BY nome"));
});

// Materiais de estudo
app.get("/api/materiais", (req, res) => {
  res.json(db.all(`
    SELECT mt.id_material, mt.titulo, mt.arquivo_url, m.nome AS materia
    FROM materiais mt JOIN materias m ON m.id_materia = mt.id_materia
    ORDER BY m.nome`));
});

// Criar agendamento (precisa estar logado como aluno)
app.post("/api/agendar", (req, res) => {
  const user = req.session.user;
  if (!user) return res.status(401).json({ erro: "Faça login para agendar." });
  if (user.tipo !== "aluno") return res.status(403).json({ erro: "Apenas alunos podem agendar." });
  const { id_aula, data } = req.body;
  if (!id_aula) return res.status(400).json({ erro: "Aula inválida." });
  db.run("INSERT INTO agendamentos (id_aluno, id_aula, data, status) VALUES (?,?,?,?)",
    [user.id, id_aula, data || "A combinar", "confirmado"]);
  res.json({ ok: true });
});

// Agendamentos do usuário logado
app.get("/api/meus-agendamentos", (req, res) => {
  const user = req.session.user;
  if (!user) return res.status(401).json({ erro: "Não autenticado." });
  const rows = db.all(`
    SELECT ag.id_agendamento, ag.data, ag.status,
           m.nome AS materia, u.nome AS voluntario, a.dia_semana, a.horario, a.modalidade
    FROM agendamentos ag
    JOIN aulas a    ON a.id_aula = ag.id_aula
    JOIN materias m ON m.id_materia = a.id_materia
    JOIN usuarios u ON u.id_usuario = a.id_voluntario
    WHERE ag.id_aluno = ?
    ORDER BY ag.id_agendamento DESC`, [user.id]);
  res.json(rows);
});

// Estatísticas simples para o painel
app.get("/api/estatisticas", (req, res) => {
  const user = req.session.user;
  if (!user) return res.status(401).json({ erro: "Não autenticado." });
  const ag = db.get("SELECT COUNT(*) AS n FROM agendamentos WHERE id_aluno = ?", [user.id]);
  const mat = db.get("SELECT COUNT(*) AS n FROM materiais");
  const aulas = db.get("SELECT COUNT(*) AS n FROM aulas");
  res.json({ agendamentos: ag.n, materiais: mat.n, aulas: aulas.n });
});

// ---------------- INICIAR ----------------
db.init().then(() => {
  app.listen(PORT, () =>
    console.log(`\n🚀 EducaConecta rodando em http://localhost:${PORT}\n`));
}).catch(err => {
  console.error("Erro ao iniciar o banco:", err);
  console.error("Você executou 'npm run init-db' antes? ");
});

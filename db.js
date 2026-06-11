// db.js — camada de acesso ao banco de dados SQLite (via sql.js, JS puro)
const fs = require("fs");
const path = require("path");
const initSqlJs = require("sql.js");

const DB_PATH = path.join(__dirname, "db", "educaconecta.sqlite");
let SQL = null;
let db = null;

// Inicializa o banco (carrega do arquivo se existir)
async function init() {
  if (db) return db;
  SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }
  return db;
}

// Salva o estado atual do banco no arquivo .sqlite
function save() {
  if (!db) return;
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

// Executa um comando (INSERT/UPDATE/DELETE/CREATE) com parâmetros.
// Para INSERT, retorna o id gerado (last_insert_rowid).
let _lastId = null;
function run(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  stmt.step();
  stmt.free();
  // captura o último id ANTES de exportar/salvar (evita reset de contexto)
  const res = db.exec("SELECT last_insert_rowid() AS id");
  _lastId = res.length && res[0].values.length ? res[0].values[0][0] : null;
  save();
  return _lastId;
}

// Retorna todas as linhas de uma consulta como array de objetos
function all(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

// Retorna a primeira linha de uma consulta (ou null)
function get(sql, params = []) {
  const rows = all(sql, params);
  return rows.length ? rows[0] : null;
}

// Último id inserido (capturado pelo run)
function lastId() {
  return _lastId;
}

module.exports = { init, save, run, all, get, lastId, DB_PATH };

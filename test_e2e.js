// test_e2e.js — sobe o servidor, testa todos os endpoints e encerra
const { spawn } = require("child_process");

function http(method, path, body, cookie) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const opts = {
      method, host: "localhost", port: 3000, path,
      headers: { "Content-Type": "application/json" },
    };
    if (cookie) opts.headers["Cookie"] = cookie;
    const req = require("http").request(opts, res => {
      let chunks = "";
      res.on("data", c => chunks += c);
      res.on("end", () => resolve({ status: res.statusCode, body: chunks, setCookie: res.headers["set-cookie"] }));
    });
    req.on("error", reject);
    if (data) req.write(data);
    req.end();
  });
}

(async () => {
  const srv = spawn("node", ["server.js"], { cwd: __dirname });
  let ready = false;
  srv.stdout.on("data", d => { if (String(d).includes("rodando")) ready = true; });
  srv.stderr.on("data", d => console.error("SRV ERR:", String(d)));

  // espera o servidor subir
  for (let i = 0; i < 30 && !ready; i++) await new Promise(r => setTimeout(r, 200));
  if (!ready) { console.log("❌ servidor não subiu"); srv.kill(); process.exit(1); }

  let pass = 0, fail = 0;
  const check = (name, cond) => { console.log(`${cond ? "✅" : "❌"} ${name}`); cond ? pass++ : fail++; };

  // 1. listar aulas
  let r = await http("GET", "/api/aulas");
  const aulas = JSON.parse(r.body);
  check("GET /api/aulas retorna 5 aulas com voluntário e matéria", aulas.length === 5 && aulas[0].voluntario && aulas[0].materia);

  // 2. materias
  r = await http("GET", "/api/materias");
  check("GET /api/materias retorna 5 matérias", JSON.parse(r.body).length === 5);

  // 3. login inválido
  r = await http("POST", "/api/login", { email: "x@x.com", senha: "errada" });
  check("Login inválido retorna 401", r.status === 401);

  // 4. login válido (aluno)
  r = await http("POST", "/api/login", { email: "joao@aluno.com", senha: "1234" });
  const cookie = r.setCookie ? r.setCookie[0].split(";")[0] : null;
  check("Login válido retorna ok + cookie", JSON.parse(r.body).ok && cookie);

  // 5. agendar sem login deve falhar
  r = await http("POST", "/api/agendar", { id_aula: aulas[0].id_aula, data: "Quarta" });
  check("Agendar sem login retorna 401", r.status === 401);

  // 6. agendar com login
  r = await http("POST", "/api/agendar", { id_aula: aulas[0].id_aula, data: "Quarta" }, cookie);
  check("Agendar com login retorna ok", JSON.parse(r.body).ok);

  // 7. meus agendamentos
  r = await http("GET", "/api/meus-agendamentos", null, cookie);
  const ags = JSON.parse(r.body);
  check("Meus agendamentos retorna 1 registro", ags.length === 1 && ags[0].materia);

  // 8. estatísticas
  r = await http("GET", "/api/estatisticas", null, cookie);
  const st = JSON.parse(r.body);
  check("Estatísticas refletem 1 agendamento", st.agendamentos === 1 && st.aulas === 5);

  // 9. cadastro novo
  r = await http("POST", "/api/cadastro", { nome: "Maria Teste", email: `maria${Date.now()}@t.com`, senha: "1234", tipo: "aluno" });
  check("Cadastro de novo usuário retorna ok", JSON.parse(r.body).ok);

  // 10. páginas HTML carregam
  r = await http("GET", "/");
  check("Página inicial (/) carrega HTML", r.status === 200 && r.body.includes("EducaConecta"));

  console.log(`\nResultado: ${pass} passaram, ${fail} falharam`);
  srv.kill();
  process.exit(fail ? 1 : 0);
})();

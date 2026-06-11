// app.js — funções compartilhadas entre as páginas
async function carregarUsuario() {
  try {
    const r = await fetch("/api/me");
    const { usuario } = await r.json();
    const box = document.getElementById("navUser");
    const links = document.getElementById("navAuth");
    if (usuario) {
      if (box) box.textContent = `Olá, ${usuario.nome.split(" ")[0]}`;
      if (links) links.innerHTML =
        `<a href="/painel">Painel</a><a href="#" onclick="sair(event)">Sair</a>`;
    } else {
      if (links) links.innerHTML =
        `<a href="/login">Entrar</a><a href="/cadastro" class="cta">Cadastrar</a>`;
    }
    return usuario;
  } catch { return null; }
}

async function sair(e) {
  if (e) e.preventDefault();
  await fetch("/api/logout", { method: "POST" });
  location.href = "/";
}

function iniciais(nome) {
  return nome.split(" ").map(p => p[0]).slice(0, 2).join("").toUpperCase();
}

document.addEventListener("DOMContentLoaded", carregarUsuario);

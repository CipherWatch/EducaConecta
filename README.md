# 🎓 EducaConecta

**Plataforma de reforço escolar voluntário para a rede pública.**
Projeto de Extensão · Disciplina de **Web Standards**

O EducaConecta conecta estudantes da rede pública a professores e universitários voluntários, organizando aulas de reforço gratuitas, agendamentos e materiais de estudo em um só lugar.

---

## 👤 Integrante

| Nome | RA | Curso |
|------|----|-------|
| Renan Augusto Simão | 259682025 | Sistemas da Informação |

---

## 🎯 Objetivos (ODS da ONU)

- **Educação de Qualidade** — ampliar o acesso ao reforço escolar gratuito.
- **Parcerias e Meios de Implementação** — conectar universidade, voluntários e comunidade.
- **Indústria, Inovação e Infraestrutura** — usar tecnologia web para resolver um problema social.

## 👥 Público-alvo

Estudantes da rede pública (fundamental e médio), professores e universitários voluntários, ONGs e escolas parceiras.

---

## 🧩 Funcionalidades

- Cadastro e login de **estudantes** e **voluntários**
- Busca de aulas por matéria, com **filtro**
- **Agendamento** de aulas (salvo no banco de dados)
- **Painel** do usuário com estatísticas, aulas agendadas e materiais
- Páginas institucionais (Home e Sobre)

---

## 🖥️ Páginas do site

| Página | Rota | Descrição |
|--------|------|-----------|
| Início | `/` | Apresentação do projeto e chamada para cadastro |
| Cadastro | `/cadastro` | Criação de conta (estudante ou voluntário) |
| Login | `/login` | Autenticação |
| Buscar aulas | `/aulas` | Lista de tutores com busca e filtro |
| Agendar | `/agendar` | Confirmação de agendamento de uma aula |
| Painel | `/painel` | Estatísticas, agendamentos e materiais do usuário |
| Sobre | `/sobre` | Problema, solução, ODS e integrantes |

---

## 🛠️ Tecnologias

- **Front-end:** HTML5, CSS3 (responsivo) e JavaScript (sem frameworks)
- **Back-end:** Node.js + Express
- **Banco de dados:** SQLite (via `sql.js`, sem necessidade de compilação)
- **Sessões:** express-session

---

## 🗄️ Estrutura do banco de dados

Seis tabelas relacionais (ver `database/schema.sql`):

- `instituicoes` — escolas, ONGs e parceiros
- `usuarios` — estudantes e voluntários
- `materias` — disciplinas oferecidas
- `aulas` — aulas oferecidas pelos voluntários
- `agendamentos` — aulas marcadas pelos alunos
- `materiais` — conteúdos de estudo

**Relacionamentos:** uma instituição tem vários usuários; um voluntário oferece várias aulas; uma matéria está em várias aulas e materiais; um aluno tem vários agendamentos; uma aula tem vários agendamentos.

---

## ▶️ Como executar o projeto

### Pré-requisitos
- [Node.js](https://nodejs.org) versão 18 ou superior instalado.

### Passo a passo

```bash
# 1. Instalar as dependências
npm install

# 2. Criar e popular o banco de dados (só na primeira vez)
npm run init-db

# 3. Iniciar o servidor
npm start
```

Depois, abra no navegador:

```
http://localhost:3000
```

### 🔑 Logins de teste

| Perfil | E-mail | Senha |
|--------|--------|-------|
| Estudante | `joao@aluno.com` | `1234` |
| Voluntário | `ana@educaconecta.org` | `1234` |

---

## 📁 Estrutura de pastas

```
educaconecta/
├── server.js            # Servidor Express e rotas da API
├── db.js                # Camada de acesso ao banco (SQLite/sql.js)
├── initDb.js            # Criação das tabelas e dados de exemplo
├── package.json         # Dependências e scripts
├── database/
│   └── schema.sql       # Script SQL das tabelas (documentação)
├── db/
│   └── educaconecta.sqlite   # Banco de dados (gerado pelo init-db)
└── public/              # Front-end
    ├── index.html       # Página inicial
    ├── cadastro.html
    ├── login.html
    ├── aulas.html
    ├── agendar.html
    ├── painel.html
    ├── sobre.html
    ├── css/style.css    # Estilos
    └── js/app.js        # Funções compartilhadas
```

---

## 🧪 Testes

O arquivo `test_e2e.js` executa testes ponta a ponta dos endpoints (login, agendamento, listagem, etc.):

```bash
node test_e2e.js
```

---

## 📄 Licença

Projeto acadêmico desenvolvido para a disciplina de Web Standards. Uso livre para fins educacionais (MIT).

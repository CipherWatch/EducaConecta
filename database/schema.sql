-- ============================================================
-- EducaConecta — Estrutura do Banco de Dados (SQLite)
-- Projeto de Extensão · Web Standards
-- ============================================================
-- Este arquivo documenta o esquema do banco. A criação real é
-- feita pelo script initDb.js (npm run init-db).
-- ============================================================

-- Instituições parceiras (escolas, ONGs, etc.)
CREATE TABLE instituicoes (
    id_instituicao INTEGER PRIMARY KEY AUTOINCREMENT,
    nome   TEXT NOT NULL,
    cidade TEXT,
    tipo   TEXT
);

-- Usuários: estudantes e voluntários
CREATE TABLE usuarios (
    id_usuario     INTEGER PRIMARY KEY AUTOINCREMENT,
    nome           TEXT NOT NULL,
    email          TEXT NOT NULL UNIQUE,
    senha          TEXT NOT NULL,
    tipo           TEXT NOT NULL CHECK (tipo IN ('aluno','voluntario')),
    id_instituicao INTEGER,
    FOREIGN KEY (id_instituicao) REFERENCES instituicoes(id_instituicao)
);

-- Matérias / disciplinas oferecidas
CREATE TABLE materias (
    id_materia INTEGER PRIMARY KEY AUTOINCREMENT,
    nome  TEXT NOT NULL,
    nivel TEXT
);

-- Aulas oferecidas por voluntários
CREATE TABLE aulas (
    id_aula       INTEGER PRIMARY KEY AUTOINCREMENT,
    id_voluntario INTEGER NOT NULL,
    id_materia    INTEGER NOT NULL,
    dia_semana    TEXT,
    horario       TEXT,
    modalidade    TEXT,
    FOREIGN KEY (id_voluntario) REFERENCES usuarios(id_usuario),
    FOREIGN KEY (id_materia)    REFERENCES materias(id_materia)
);

-- Agendamentos feitos pelos alunos
CREATE TABLE agendamentos (
    id_agendamento INTEGER PRIMARY KEY AUTOINCREMENT,
    id_aluno INTEGER NOT NULL,
    id_aula  INTEGER NOT NULL,
    data     TEXT,
    status   TEXT DEFAULT 'confirmado',
    FOREIGN KEY (id_aluno) REFERENCES usuarios(id_usuario),
    FOREIGN KEY (id_aula)  REFERENCES aulas(id_aula)
);

-- Materiais de estudo por matéria
CREATE TABLE materiais (
    id_material INTEGER PRIMARY KEY AUTOINCREMENT,
    id_materia  INTEGER NOT NULL,
    titulo      TEXT NOT NULL,
    arquivo_url TEXT,
    FOREIGN KEY (id_materia) REFERENCES materias(id_materia)
);

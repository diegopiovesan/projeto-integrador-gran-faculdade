const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'estoque.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Erro ao conectar ao banco SQLite:', err.message);
  } else {
    console.log('Conectado ao banco de dados SQLite com sucesso.');
  }
});

// Inicialização das tabelas
db.serialize(() => {
  db.run('PRAGMA foreign_keys = ON');

  // Tabela de Fornecedores
  db.run(`
    CREATE TABLE IF NOT EXISTS fornecedores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome VARCHAR(255) NOT NULL,
      cnpj VARCHAR(30) NOT NULL UNIQUE,
      endereco TEXT NOT NULL,
      telefone VARCHAR(50) NOT NULL,
      email VARCHAR(255) NOT NULL,
      contato_principal VARCHAR(255) NOT NULL,
      criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabela de Produtos
  db.run(`
    CREATE TABLE IF NOT EXISTS produtos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome VARCHAR(255) NOT NULL,
      codigo_barras VARCHAR(100) UNIQUE,
      descricao TEXT NOT NULL,
      quantidade INTEGER NOT NULL DEFAULT 0,
      categoria VARCHAR(100) NOT NULL,
      data_validade VARCHAR(50),
      imagem_url TEXT,
      preco REAL DEFAULT 0.0,
      criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabela de Associação Produto - Fornecedor (Muitos para Muitos)
  db.run(`
    CREATE TABLE IF NOT EXISTS produto_fornecedor (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      produto_id INTEGER NOT NULL,
      fornecedor_id INTEGER NOT NULL,
      criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (produto_id) REFERENCES produtos (id) ON DELETE CASCADE,
      FOREIGN KEY (fornecedor_id) REFERENCES fornecedores (id) ON DELETE CASCADE,
      UNIQUE(produto_id, fornecedor_id)
    )
  `);

  // Tabela de Movimentações de Estoque (Nova Feature Extensionista - Proagro)
  db.run(`
    CREATE TABLE IF NOT EXISTS movimentacoes_estoque (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      produto_id INTEGER NOT NULL,
      tipo VARCHAR(20) NOT NULL,
      quantidade INTEGER NOT NULL,
      motivo TEXT,
      criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (produto_id) REFERENCES produtos (id) ON DELETE CASCADE
    )
  `);
});

module.exports = db;

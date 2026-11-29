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

  // Seed automático inicial para garantir dados persistentes em novos deploys
  db.get('SELECT COUNT(*) as total FROM fornecedores', (err, row) => {
    if (!err && row && row.total === 0) {
      db.run(`
        INSERT OR IGNORE INTO fornecedores (id, nome, cnpj, endereco, telefone, email, contato_principal)
        VALUES (1, 'Fertilizantes Agro Brasil Ltda', '14.285.714/0001-05', 'Av. Brasil, 4500 - Distrito Industrial - MG', '(34) 3321-4500', 'vendas@fertilizantesagrobrasil.com.br', 'Roberto Mendes')
      `);

      db.run(`
        INSERT OR IGNORE INTO produtos (id, nome, codigo_barras, descricao, quantidade, categoria, data_validade, preco)
        VALUES (1, 'Adubo Fertilizante NPK 10-10-10 (Saco 50kg)', '7898901234567', 'Fertilizante mineral misto para lavoura e plantio - Proagro', 5, 'Insumos Agrícolas', '2027-12-31', 149.00)
      `);

      db.run(`
        INSERT OR IGNORE INTO produto_fornecedor (produto_id, fornecedor_id)
        VALUES (1, 1)
      `);

      db.run(`
        INSERT OR IGNORE INTO movimentacoes_estoque (produto_id, tipo, quantidade, motivo)
        VALUES (1, 'ENTRADA', 5, 'Estoque inicial de implantação - Proagro')
      `);
      console.log('Seed inicial executado com sucesso.');
    }
  });
});

module.exports = db;

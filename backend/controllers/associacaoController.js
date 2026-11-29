const db = require('../database/db');

// Listar fornecedores associados a um determinado produto
exports.listarFornecedoresDoProduto = (req, res) => {
  const { id } = req.params;

  const sql = `
    SELECT f.*, pf.id AS associacao_id, pf.criado_em AS data_associacao
    FROM fornecedores f
    INNER JOIN produto_fornecedor pf ON pf.fornecedor_id = f.id
    WHERE pf.produto_id = ?
    ORDER BY f.nome ASC
  `;

  db.all(sql, [id], (err, rows) => {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao listar fornecedores do produto', detalhes: err.message });
    }
    res.json(rows);
  });
};

// Listar produtos de um determinado fornecedor
exports.listarProdutosDoFornecedor = (req, res) => {
  const { id } = req.params;

  const sql = `
    SELECT p.*, pf.id AS associacao_id, pf.criado_em AS data_associacao
    FROM produtos p
    INNER JOIN produto_fornecedor pf ON pf.produto_id = p.id
    WHERE pf.fornecedor_id = ?
    ORDER BY p.nome ASC
  `;

  db.all(sql, [id], (err, rows) => {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao listar produtos do fornecedor', detalhes: err.message });
    }
    res.json(rows);
  });
};

// Associar um fornecedor a um produto
exports.associarFornecedorAoProduto = (req, res) => {
  const { id } = req.params; // produto_id
  const { fornecedor_id } = req.body;

  if (!fornecedor_id) {
    return res.status(400).json({ mensagem: 'Por favor, selecione um fornecedor para associar.' });
  }

  // 1. Verificar se o produto existe
  db.get('SELECT id FROM produtos WHERE id = ?', [id], (err, prod) => {
    if (err || !prod) {
      return res.status(404).json({ erro: 'Produto não encontrado.' });
    }

    // 2. Verificar se o fornecedor existe
    db.get('SELECT id FROM fornecedores WHERE id = ?', [fornecedor_id], (err, forn) => {
      if (err || !forn) {
        return res.status(404).json({ erro: 'Fornecedor selecionado não encontrado.' });
      }

      // 3. Verificar se já existe a associação (Cenário 2 BDD)
      db.get(
        'SELECT id FROM produto_fornecedor WHERE produto_id = ? AND fornecedor_id = ?',
        [id, fornecedor_id],
        (err, row) => {
          if (err) {
            return res.status(500).json({ erro: 'Erro ao verificar associação.' });
          }
          if (row) {
            // Cenário 2 BDD: Mensagem de erro requerida
            return res.status(400).json({
              mensagem: 'Fornecedor já está associado a este produto!'
            });
          }

          // Inserir associação (Cenário 1 BDD)
          const insertSql = 'INSERT INTO produto_fornecedor (produto_id, fornecedor_id) VALUES (?, ?)';
          db.run(insertSql, [id, fornecedor_id], function (err) {
            if (err) {
              return res.status(500).json({ erro: 'Erro ao associar fornecedor ao produto', detalhes: err.message });
            }

            // Cenário 1 BDD: Mensagem de sucesso requerida
            res.status(201).json({
              id: this.lastID,
              mensagem: 'Fornecedor associado com sucesso ao produto!'
            });
          });
        }
      );
    });
  });
};

// Desassociar um fornecedor de um produto (Cenário 3 BDD)
exports.desassociarFornecedorDoProduto = (req, res) => {
  const { id, fornecedorId } = req.params;

  const sql = 'DELETE FROM produto_fornecedor WHERE produto_id = ? AND fornecedor_id = ?';
  db.run(sql, [id, fornecedorId], function (err) {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao desassociar fornecedor', detalhes: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ erro: 'Associação não encontrada.' });
    }

    // Cenário 3 BDD: Mensagem de sucesso requerida
    res.json({
      mensagem: 'Fornecedor desassociado com sucesso!'
    });
  });
};

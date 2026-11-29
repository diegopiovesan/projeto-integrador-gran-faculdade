const db = require('../database/db');

// Listar todos os produtos
exports.listarProdutos = (req, res) => {
  db.all('SELECT * FROM produtos ORDER BY id DESC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao consultar produtos', detalhes: err.message });
    }
    res.json(rows);
  });
};

// Obter detalhes de um produto por ID
exports.obterProdutoPorId = (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM produtos WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao buscar produto', detalhes: err.message });
    }
    if (!row) {
      return res.status(404).json({ erro: 'Produto não encontrado' });
    }
    res.json(row);
  });
};

// Cadastrar novo produto
exports.cadastrarProduto = (req, res) => {
  const {
    nome,
    codigo_barras,
    descricao,
    quantidade,
    categoria,
    data_validade,
    imagem_url,
    preco
  } = req.body;

  // Validação de campos obrigatórios (Cenário 3 BDD)
  const erros = {};
  if (!nome || !nome.trim()) erros.nome = 'Nome do produto é obrigatório';
  if (!descricao || !descricao.trim()) erros.descricao = 'Descrição é obrigatória';
  if (!categoria || !categoria.trim()) erros.categoria = 'Categoria é obrigatória';

  if (Object.keys(erros).length > 0) {
    return res.status(400).json({
      mensagem: 'Por favor, preencha todos os campos obrigatórios.',
      erros
    });
  }

  const codBarrasFormatado = codigo_barras && codigo_barras.trim() !== '' ? codigo_barras.trim() : null;

  const salvarProduto = () => {
    const sql = `
      INSERT INTO produtos (nome, codigo_barras, descricao, quantidade, categoria, data_validade, imagem_url, preco)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const params = [
      nome.trim(),
      codBarrasFormatado,
      descricao.trim(),
      Number(quantidade) || 0,
      categoria.trim(),
      data_validade || null,
      imagem_url || null,
      Number(preco) || 0.0
    ];

    db.run(sql, params, function (err) {
      if (err) {
        return res.status(500).json({ erro: 'Erro ao cadastrar produto', detalhes: err.message });
      }

      // Cenário 1 BDD: Sucesso
      res.status(201).json({
        id: this.lastID,
        mensagem: 'Produto cadastrado com sucesso!'
      });
    });
  };

  // Se código de barras foi fornecido, verificar duplicidade (Cenário 2 BDD)
  if (codBarrasFormatado) {
    db.get('SELECT id FROM produtos WHERE codigo_barras = ?', [codBarrasFormatado], (err, existing) => {
      if (err) {
        return res.status(500).json({ erro: 'Erro ao verificar código de barras' });
      }
      if (existing) {
        return res.status(400).json({
          mensagem: 'Produto com este código de barras já está cadastrado!'
        });
      }
      salvarProduto();
    });
  } else {
    salvarProduto();
  }
};

// Atualizar produto
exports.atualizarProduto = (req, res) => {
  const { id } = req.params;
  const {
    nome,
    codigo_barras,
    descricao,
    quantidade,
    categoria,
    data_validade,
    imagem_url,
    preco
  } = req.body;

  const sql = `
    UPDATE produtos
    SET nome = ?, codigo_barras = ?, descricao = ?, quantidade = ?, categoria = ?, data_validade = ?, imagem_url = ?, preco = ?
    WHERE id = ?
  `;
  const params = [
    nome,
    codigo_barras || null,
    descricao,
    Number(quantidade) || 0,
    categoria,
    data_validade || null,
    imagem_url || null,
    Number(preco) || 0.0,
    id
  ];

  db.run(sql, params, function (err) {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao atualizar produto', detalhes: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ erro: 'Produto não encontrado' });
    }
    res.json({ mensagem: 'Produto atualizado com sucesso!' });
  });
};

// Deletar produto
exports.deletarProduto = (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM produtos WHERE id = ?', [id], function (err) {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao deletar produto', detalhes: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ erro: 'Produto não encontrado' });
    }
    res.json({ mensagem: 'Produto removido com sucesso!' });
  });
};

import React, { useState, useEffect } from 'react';

const API_BASE = 'http://localhost:3000/api/produtos';

export default function Produtos() {
  const [produtos, setProdutos] = useState([]);
  const [formData, setFormData] = useState({
    nome: '',
    codigo_barras: '',
    descricao: '',
    quantidade: '',
    categoria: 'Eletrônicos',
    data_validade: '',
    imagem_url: '',
    preco: '',
  });
  const [outraCategoria, setOutraCategoria] = useState('');
  const [erros, setErros] = useState({});
  const [mensagemSucesso, setMensagemSucesso] = useState('');
  const [mensagemErro, setMensagemErro] = useState('');

  const carregarProdutos = async () => {
    try {
      const res = await fetch(API_BASE);
      if (res.ok) {
        const dados = await res.json();
        setProdutos(dados);
      }
    } catch (e) {
      console.error('Erro ao conectar ao backend:', e);
    }
  };

  useEffect(() => {
    carregarProdutos();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (erros[e.target.name]) {
      setErros({ ...erros, [e.target.name]: null });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensagemSucesso('');
    setMensagemErro('');
    setErros({});

    // 3º Cenário BDD: Validação de campos obrigatórios
    const novosErros = {};
    if (!formData.nome.trim()) novosErros.nome = 'Campo obrigatório';
    if (!formData.descricao.trim()) novosErros.descricao = 'Campo obrigatório';
    if (formData.categoria === 'Outro' && !outraCategoria.trim()) {
      novosErros.categoria = 'Especifique a categoria';
    }

    if (Object.keys(novosErros).length > 0) {
      setErros(novosErros);
      return;
    }

    const payload = {
      ...formData,
      categoria: formData.categoria === 'Outro' ? outraCategoria : formData.categoria,
    };

    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        // 2º Cenário BDD: Tentando cadastrar com código de barras duplicado
        setMensagemErro(data.mensagem || 'Erro ao realizar cadastro');
        return;
      }

      // 1º Cenário BDD: Sucesso
      setMensagemSucesso(data.mensagem || 'Produto cadastrado com sucesso!');
      setFormData({
        nome: '',
        codigo_barras: '',
        descricao: '',
        quantidade: '',
        categoria: 'Eletrônicos',
        data_validade: '',
        imagem_url: '',
        preco: '',
      });
      setOutraCategoria('');
      carregarProdutos();
    } catch (err) {
      setMensagemErro('Erro ao se comunicar com o servidor backend.');
    }
  };

  const handleExcluir = async (id) => {
    if (confirm('Deseja realmente excluir este produto?')) {
      await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
      carregarProdutos();
    }
  };

  return (
    <div className="container">
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Cadastro de Produto</h2>
        </div>

        {mensagemSucesso && <div className="alert alert-success">{mensagemSucesso}</div>}
        {mensagemErro && <div className="alert alert-error">{mensagemErro}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Nome do Produto <span className="req">*</span></label>
              <input
                type="text"
                name="nome"
                value={formData.nome}
                onChange={handleChange}
                placeholder="Insira o nome do produto"
              />
              {erros.nome && <span className="field-error">{erros.nome}</span>}
            </div>

            <div className="form-group">
              <label>Código de Barras</label>
              <input
                type="text"
                name="codigo_barras"
                value={formData.codigo_barras}
                onChange={handleChange}
                placeholder="Insira o código de barras"
              />
            </div>

            <div className="form-group">
              <label>Quantidade em Estoque</label>
              <input
                type="number"
                name="quantidade"
                value={formData.quantidade}
                onChange={handleChange}
                placeholder="Quantidade disponível"
              />
            </div>

            <div className="form-group">
              <label>Preço (R$)</label>
              <input
                type="number"
                step="0.01"
                name="preco"
                value={formData.preco}
                onChange={handleChange}
                placeholder="Ex: 99.90"
              />
            </div>

            <div className="form-group">
              <label>Categoria <span className="req">*</span></label>
              <select name="categoria" value={formData.categoria} onChange={handleChange}>
                <option value="Eletrônicos">Eletrônicos</option>
                <option value="Alimentos">Alimentos</option>
                <option value="Vestuário">Vestuário</option>
                <option value="Outro">Outro</option>
              </select>
            </div>

            {formData.categoria === 'Outro' && (
              <div className="form-group">
                <label>Especifique a Categoria <span className="req">*</span></label>
                <input
                  type="text"
                  value={outraCategoria}
                  onChange={(e) => setOutraCategoria(e.target.value)}
                  placeholder="Nome da categoria"
                />
                {erros.categoria && <span className="field-error">{erros.categoria}</span>}
              </div>
            )}

            <div className="form-group">
              <label>Data de Validade (se aplicável)</label>
              <input
                type="date"
                name="data_validade"
                value={formData.data_validade}
                onChange={handleChange}
                placeholder="Selecione a data de validade"
              />
            </div>

            <div className="form-group">
              <label>URL da Imagem do Produto (se aplicável)</label>
              <input
                type="url"
                name="imagem_url"
                value={formData.imagem_url}
                onChange={handleChange}
                placeholder="https://exemplo.com/imagem.jpg"
              />
            </div>

            <div className="form-group full-width">
              <label>Descrição <span className="req">*</span></label>
              <textarea
                rows="3"
                name="descricao"
                value={formData.descricao}
                onChange={handleChange}
                placeholder="Descreva brevemente o produto"
              />
              {erros.descricao && <span className="field-error">{erros.descricao}</span>}
            </div>
          </div>

          <div style={{ marginTop: '20px' }}>
            <button type="submit" className="btn-primary">Cadastrar</button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Produtos Cadastrados ({produtos.length})</h3>
        </div>
        {produtos.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>Nenhum produto cadastrado ainda.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Produto</th>
                <th>Código de Barras</th>
                <th>Categoria</th>
                <th>Estoque</th>
                <th>Preço</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {produtos.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      {p.imagem_url ? (
                        <img src={p.imagem_url} alt="" style={{ width: '36px', height: '36px', objectFit: 'cover', borderRadius: '4px' }} />
                      ) : (
                        <div style={{ width: '36px', height: '36px', background: '#e2e8f0', borderRadius: '4px' }} />
                      )}
                      <div>
                        <strong>{p.nome}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.descricao}</div>
                      </div>
                    </div>
                  </td>
                  <td>{p.codigo_barras || '-'}</td>
                  <td><span className="badge">{p.categoria}</span></td>
                  <td>{p.quantidade} un.</td>
                  <td>R$ {Number(p.preco || 0).toFixed(2)}</td>
                  <td>
                    <button onClick={() => handleExcluir(p.id)} className="btn-danger">Excluir</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

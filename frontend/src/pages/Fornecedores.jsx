import React, { useState, useEffect } from 'react';

const API_BASE = 'http://localhost:3000/api/fornecedores';

export default function Fornecedores() {
  const [fornecedores, setFornecedores] = useState([]);
  const [formData, setFormData] = useState({
    nome: '',
    cnpj: '',
    endereco: '',
    telefone: '',
    email: '',
    contato_principal: '',
  });
  const [erros, setErros] = useState({});
  const [mensagemSucesso, setMensagemSucesso] = useState('');
  const [mensagemErro, setMensagemErro] = useState('');

  const carregarFornecedores = async () => {
    try {
      const res = await fetch(API_BASE);
      if (res.ok) {
        const dados = await res.json();
        setFornecedores(dados);
      }
    } catch (e) {
      console.error('Erro ao conectar ao backend:', e);
    }
  };

  useEffect(() => {
    carregarFornecedores();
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
    if (!formData.cnpj.trim()) novosErros.cnpj = 'Campo obrigatório';
    if (!formData.endereco.trim()) novosErros.endereco = 'Campo obrigatório';
    if (!formData.telefone.trim()) novosErros.telefone = 'Campo obrigatório';
    if (!formData.email.trim()) novosErros.email = 'Campo obrigatório';
    if (!formData.contato_principal.trim()) novosErros.contato_principal = 'Campo obrigatório';

    if (Object.keys(novosErros).length > 0) {
      setErros(novosErros);
      return;
    }

    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        // 2º Cenário BDD: Tentando cadastrar com CNPJ já existente
        setMensagemErro(data.mensagem || 'Erro ao realizar cadastro');
        return;
      }

      // 1º Cenário BDD: Sucesso
      setMensagemSucesso(data.mensagem || 'Fornecedor cadastrado com sucesso!');
      setFormData({
        nome: '',
        cnpj: '',
        endereco: '',
        telefone: '',
        email: '',
        contato_principal: '',
      });
      carregarFornecedores();
    } catch (err) {
      setMensagemErro('Erro ao se comunicar com o servidor backend.');
    }
  };

  const handleExcluir = async (id) => {
    if (confirm('Deseja realmente excluir este fornecedor?')) {
      await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
      carregarFornecedores();
    }
  };

  return (
    <div className="container">
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Cadastro de Fornecedor</h2>
        </div>

        {mensagemSucesso && <div className="alert alert-success">{mensagemSucesso}</div>}
        {mensagemErro && <div className="alert alert-error">{mensagemErro}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Nome da Empresa <span className="req">*</span></label>
              <input
                type="text"
                name="nome"
                value={formData.nome}
                onChange={handleChange}
                placeholder="Insira o nome da empresa"
              />
              {erros.nome && <span className="field-error">{erros.nome}</span>}
            </div>

            <div className="form-group">
              <label>CNPJ <span className="req">*</span></label>
              <input
                type="text"
                name="cnpj"
                value={formData.cnpj}
                onChange={handleChange}
                placeholder="00.000.000/0000-00"
              />
              {erros.cnpj && <span className="field-error">{erros.cnpj}</span>}
            </div>

            <div className="form-group">
              <label>Telefone <span className="req">*</span></label>
              <input
                type="text"
                name="telefone"
                value={formData.telefone}
                onChange={handleChange}
                placeholder="(00) 0000-0000"
              />
              {erros.telefone && <span className="field-error">{erros.telefone}</span>}
            </div>

            <div className="form-group">
              <label>E-mail <span className="req">*</span></label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="exemplo@fornecedor.com"
              />
              {erros.email && <span className="field-error">{erros.email}</span>}
            </div>

            <div className="form-group">
              <label>Contato Principal <span className="req">*</span></label>
              <input
                type="text"
                name="contato_principal"
                value={formData.contato_principal}
                onChange={handleChange}
                placeholder="Nome do contato principal"
              />
              {erros.contato_principal && <span className="field-error">{erros.contato_principal}</span>}
            </div>

            <div className="form-group full-width">
              <label>Endereço <span className="req">*</span></label>
              <textarea
                rows="2"
                name="endereco"
                value={formData.endereco}
                onChange={handleChange}
                placeholder="Insira o endereço completo da empresa"
              />
              {erros.endereco && <span className="field-error">{erros.endereco}</span>}
            </div>
          </div>

          <div style={{ marginTop: '20px' }}>
            <button type="submit" className="btn-primary">Cadastrar</button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Fornecedores Cadastrados ({fornecedores.length})</h3>
        </div>
        {fornecedores.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>Nenhum fornecedor cadastrado ainda.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>CNPJ</th>
                <th>Telefone</th>
                <th>E-mail</th>
                <th>Contato</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {fornecedores.map((f) => (
                <tr key={f.id}>
                  <td><strong>{f.nome}</strong></td>
                  <td>{f.cnpj}</td>
                  <td>{f.telefone}</td>
                  <td>{f.email}</td>
                  <td>{f.contato_principal}</td>
                  <td>
                    <button onClick={() => handleExcluir(f.id)} className="btn-danger">Excluir</button>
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

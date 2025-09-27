// Referência aos elementos do formulário
const form = document.getElementById('userForm');
const inputs = form.querySelectorAll('input');

// Chave que usaremos no localStorage
const STORAGE_KEY = 'cadastroUsuario';

// Ao carregar a página, restaura dados salvos
document.addEventListener('DOMContentLoaded', () => {
  const savedData = localStorage.getItem(STORAGE_KEY);
  if (savedData) {
    const usuario = JSON.parse(savedData);
    Object.keys(usuario).forEach(field => {
      const input = document.querySelector(`[name=${field}]`);
      if (input) input.value = usuario[field];
    });
  }
});

// Ao modificar qualquer input, salva no storage
inputs.forEach(input => {
  input.addEventListener('input', salvarDados);
});

// Busca dados do ViaCEP quando o CEP perde o foco
document.getElementById('cep').addEventListener('blur', buscarCep);

// Ao submeter o formulário, previne reload e mostra mensagem
form.addEventListener('submit', event => {
  event.preventDefault();
  alert('Cadastro salvo com sucesso!');
  // Os dados já estão no localStorage via salvarDados()
});

// Função para salvar todos os campos no localStorage
function salvarDados() {
  const usuario = {};
  inputs.forEach(input => {
    usuario[input.name] = input.value;
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(usuario));
}

// Função que consulta a API do ViaCEP e preenche o endereço
function buscarCep() {
  const cep = this.value.replace(/\D/g, '');
  if (cep.length !== 8) return;

  fetch(`https://viacep.com.br/ws/${cep}/json/`)
    .then(resp => {
      if (!resp.ok) throw new Error('Problema na requisição');
      return resp.json();
    })
    .then(data => {
      if (data.erro) throw new Error('CEP não encontrado');

      document.getElementById('logradouro').value = data.logradouro;
      document.getElementById('bairro').value    = data.bairro;
      document.getElementById('cidade').value    = data.localidade;
      document.getElementById('estado').value    = data.uf;

      salvarDados(); // Atualiza o storage com os novos valores
    })
    .catch(err => {
      console.error(err);
      alert('Não foi possível buscar o endereço. Verifique o CEP.');
    });
}
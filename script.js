let usuarios = [
    { user: 'admin', pass: '123', nome: 'Érico Buga' },
    
];

let produtos = [
    { id: 1, nome: 'Martelo', estoque: 10, min: 5 },
    { id: 2, nome: 'Chave de Fenda', estoque: 20, min: 10 },
    { id: 3, nome: 'Alicate', estoque: 15, min: 5 }
];

let historico = [];
let usuarioLogado = null;
let editandoId = null;

const btnLogin = document.getElementById('btnLogin');
const btnLogout = document.getElementById('btnLogout');
const btnIrProdutos = document.getElementById('btnIrProdutos');
const btnIrEstoque = document.getElementById('btnIrEstoque');
const btnVoltarPrincipal1 = document.getElementById('btnVoltarPrincipal1');
const btnVoltarPrincipal2 = document.getElementById('btnVoltarPrincipal2');
const btnSalvarProduto = document.getElementById('btnSalvarProduto');
const btnBuscarProduto = document.getElementById('btnBuscarProduto');
const btnLimparForm = document.getElementById('btnLimparForm');
const btnSalvarMov = document.getElementById('btnSalvarMov');

function mostrarTela(idTela) {
    const telas = document.querySelectorAll('.tela');
    telas.forEach(tela => {
        tela.style.display = 'none';
    });
    document.getElementById(idTela).style.display = 'block';
}

btnLogin.onclick = function() {
    const user = document.getElementById('loginUser').value;
    const pass = document.getElementById('loginPass').value;
    
    const usuarioEncontrado = usuarios.find(u => u.user === user && u.pass === pass);

    if (usuarioEncontrado) {
        usuarioLogado = usuarioEncontrado;
        document.getElementById('nomeUsuarioLogado').innerText = 'Usuário: ' + usuarioLogado.nome;
        mostrarTela('telaPrincipal');
    } else {
        alert('Usuário ou senha inválidos!');
    }
};

btnLogout.onclick = function() {
    usuarioLogado = null;
    mostrarTela('telaLogin');
};

btnIrProdutos.onclick = function() {
    mostrarTela('telaProdutos');
    listarProdutos();
};

btnIrEstoque.onclick = function() {
    mostrarTela('telaEstoque');
    prepararTelaEstoque();
};

btnVoltarPrincipal1.onclick = () => mostrarTela('telaPrincipal');
btnVoltarPrincipal2.onclick = () => mostrarTela('telaPrincipal');

function listarProdutos(filtro = "") {
    const tbody = document.getElementById('tabelaProdutos').querySelector('tbody');
    tbody.innerHTML = '';

    const produtosFiltrados = produtos.filter(p => 
        p.nome.toLowerCase().includes(filtro.toLowerCase())
    );

    produtosFiltrados.forEach(p => {
        tbody.innerHTML += `
            <tr>
                <td>${p.id}</td>
                <td>${p.nome}</td>
                <td>${p.estoque}</td>
                <td>${p.min}</td>
                <td>
                    <button onclick="iniciarEdicao(${p.id})">Editar</button>
                    <button onclick="excluirProduto(${p.id})">Excluir</button>
                </td>
            </tr>
        `;
    });
}

btnBuscarProduto.onclick = function() {
    const termo = document.getElementById('buscaProduto').value;
    listarProdutos(termo);
};

btnSalvarProduto.onclick = function() {
    const nome = document.getElementById('produtoNome').value;
    const estoque = parseInt(document.getElementById('produtoEstoque').value);
    const min = parseInt(document.getElementById('produtoMinimo').value);

    if (!nome) {
        alert('Preencha o nome!');
        return;
    }

    if (editandoId) {
        const produto = produtos.find(p => p.id === editandoId);
        produto.nome = nome;
        produto.estoque = estoque;
        produto.min = min;
    } else {
        const novoId = produtos.length > 0 ? Math.max(...produtos.map(p => p.id)) + 1 : 1;
        produtos.push({
            id: novoId,
            nome: nome,
            estoque: estoque,
            min: min
        });
    }
    
    limparFormProduto();
    listarProdutos();
};

btnLimparForm.onclick = limparFormProduto;

function limparFormProduto() {
    document.getElementById('produtoNome').value = '';
    document.getElementById('produtoEstoque').value = 0;
    document.getElementById('produtoMinimo').value = 0;
    editandoId = null;
}

window.iniciarEdicao = function(id) {
    const produto = produtos.find(p => p.id === id);
    if (produto) {
        document.getElementById('produtoNome').value = produto.nome;
        document.getElementById('produtoEstoque').value = produto.estoque;
        document.getElementById('produtoMinimo').value = produto.min;
        editandoId = id;
    }
}

window.excluirProduto = function(id) {
    if (confirm('Tem certeza?')) {
        produtos = produtos.filter(p => p.id !== id);
        listarProdutos();
    }
}

function prepararTelaEstoque() {
    const select = document.getElementById('selectProdutoEstoque');
    const lista = document.getElementById('listaProdutosEstoque');
    select.innerHTML = '<option value="">Selecione...</option>';
    lista.innerHTML = '';

    const produtosOrdenados = [...produtos].sort((a, b) => {
        return a.nome.localeCompare(b.nome);
    });

    produtosOrdenados.forEach(p => {
        select.innerHTML += `<option value="${p.id}">${p.nome}</option>`;
        lista.innerHTML += `<li>${p.nome} (Atual: ${p.estoque} | Min: ${p.min})</li>`;
    });
}

btnSalvarMov.onclick = function() {
    const idProduto = document.getElementById('selectProdutoEstoque').value;
    const tipo = document.querySelector('input[name="tipoMov"]:checked').value;
    const qtd = parseInt(document.getElementById('movQtd').value);
    const data = document.getElementById('movData').value;

    if (!idProduto || !qtd || !data) {
        alert('Preencha todos os campos!');
        return;
    }

    const produto = produtos.find(p => p.id == idProduto);

    if (tipo === 'entrada') {
        produto.estoque += qtd;
    } else {
        if (produto.estoque - qtd < 0) {
            alert('Estoque ficaria negativo!');
            return;
        }
        produto.estoque -= qtd;
        
        if (produto.estoque < produto.min) {
            alert(`ALERTA: Produto "${produto.nome}" está abaixo do mínimo!`);
        }
    }
    
    historico.push({
        data: data,
        produto: produto.nome,
        tipo: tipo,
        qtd: qtd,
        responsavel: usuarioLogado.nome
    });
    
    prepararTelaEstoque();
};
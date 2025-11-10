function showTab(tabName) {
    const tabs = document.querySelectorAll('.tab');
    const contents = document.querySelectorAll('.tab-content');
    
    tabs.forEach(tab => tab.classList.remove('active'));
    contents.forEach(content => content.classList.remove('active'));
    
    document.querySelector(`.tab[onclick="showTab('${tabName}')"]`).classList.add('active');
    document.getElementById(tabName).classList.add('active');
    
    if (tabName === 'clientes') {
        carregarClientes();
    } else if (tabName === 'produtos') {
        carregarProdutos();
    } else if (tabName === 'compras') {
        carregarCompras();
    } else if (tabName === 'novaCompra') {
        carregarClientesSelect();
        carregarProdutosSelect();
    }
}

function mostrarAlerta(elementId, mensagem, tipo) {
    const alert = document.getElementById(elementId);
    alert.textContent = mensagem;
    alert.className = `alert alert-${tipo}`;
    alert.style.display = 'block';
    
    setTimeout(() => {
        alert.style.display = 'none';
    }, 5000);
}

async function logout() {
    if (confirm('Deseja realmente sair do sistema?')) {
        try {
            await fetch('/logout', { method: 'POST' });
            window.location.href = '/';
        } catch (error) {
            console.error('Erro ao fazer logout:', error);
            alert('Erro ao fazer logout. Tente novamente.');
        }
    }
}

async function carregarClientes() {
    try {
        const response = await fetch('/api/clientes');
        
        if (!response.ok) {
            throw new Error('Erro ao carregar clientes');
        }
        
        const clientes = await response.json();
        const tbody = document.querySelector('#tabelaClientes tbody');
        
        tbody.innerHTML = '';
        
        if (clientes.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="empty-table">Nenhum cliente cadastrado</td></tr>';
            return;
        }
        
        clientes.forEach(cliente => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${cliente.id}</td>
                <td><strong>${cliente.nome}</strong></td>
                <td>${cliente.cpf}</td>
                <td>${cliente.telefone || '-'}</td>
                <td>${cliente.email || '-'}</td>
            `;
            tbody.appendChild(tr);
        });
        
    } catch (error) {
        console.error('Erro ao carregar clientes:', error);
        const tbody = document.querySelector('#tabelaClientes tbody');
        tbody.innerHTML = '<tr><td colspan="5" class="empty-table">❌ Erro ao carregar dados</td></tr>';
    }
}

document.getElementById('formCliente').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    try {
        const response = await fetch('/api/clientes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            mostrarAlerta('alertCliente', '✅ Cliente cadastrado com sucesso!', 'success');
            e.target.reset();
            carregarClientes();
        } else {
            mostrarAlerta('alertCliente', '❌ ' + (result.erro || 'Erro ao cadastrar cliente'), 'error');
        }
    } catch (error) {
        console.error('Erro:', error);
        mostrarAlerta('alertCliente', '❌ Erro de conexão com o servidor', 'error');
    }
});

async function carregarProdutos() {
    try {
        const response = await fetch('/api/produtos');
        
        if (!response.ok) {
            throw new Error('Erro ao carregar produtos');
        }
        
        const produtos = await response.json();
        const tbody = document.querySelector('#tabelaProdutos tbody');
        
        tbody.innerHTML = '';
        
        if (produtos.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="empty-table">Nenhum produto cadastrado</td></tr>';
            return;
        }
        
        produtos.forEach(produto => {
            const tr = document.createElement('tr');
            
            if (produto.estoque < 10) {
                tr.style.background = '#fff3cd';
            }
            
            tr.innerHTML = `
                <td>${produto.id}</td>
                <td><strong>${produto.nome}</strong></td>
                <td>${produto.descricao || '-'}</td>
                <td><strong>R$ ${parseFloat(produto.preco).toFixed(2)}</strong></td>
                <td>${produto.estoque} ${produto.estoque < 10 ? '⚠️' : ''}</td>
            `;
            tbody.appendChild(tr);
        });
        
    } catch (error) {
        console.error('Erro ao carregar produtos:', error);
        const tbody = document.querySelector('#tabelaProdutos tbody');
        tbody.innerHTML = '<tr><td colspan="5" class="empty-table">❌ Erro ao carregar dados</td></tr>';
    }
}

document.getElementById('formProduto').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    try {
        const response = await fetch('/api/produtos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            mostrarAlerta('alertProduto', '✅ Produto cadastrado com sucesso!', 'success');
            e.target.reset();
            carregarProdutos();
        } else {
            mostrarAlerta('alertProduto', '❌ ' + (result.erro || 'Erro ao cadastrar produto'), 'error');
        }
    } catch (error) {
        console.error('Erro:', error);
        mostrarAlerta('alertProduto', '❌ Erro de conexão com o servidor', 'error');
    }
});

async function carregarCompras() {
    try {
        const response = await fetch('/api/compras');
        
        if (!response.ok) {
            throw new Error('Erro ao carregar compras');
        }
        
        const compras = await response.json();
        const tbody = document.querySelector('#tabelaCompras tbody');
        
        tbody.innerHTML = '';
        
        if (compras.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="empty-table">Nenhuma venda registrada</td></tr>';
            return;
        }
        
        compras.forEach(compra => {
            const tr = document.createElement('tr');
            const data = new Date(compra.data_compra).toLocaleString('pt-BR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
            
            const formaPagamento = {
                'dinheiro': '💵 Dinheiro',
                'cartao_credito': '💳 Crédito',
                'cartao_debito': '💳 Débito',
                'pix': '📱 PIX'
            }[compra.forma_pagamento] || compra.forma_pagamento;
            
            tr.innerHTML = `
                <td>${compra.id}</td>
                <td>${compra.nome_cliente}</td>
                <td>${compra.nome_produto}</td>
                <td><strong>${compra.quantidade}</strong></td>
                <td><strong>R$ ${parseFloat(compra.valor_total).toFixed(2)}</strong></td>
                <td>${formaPagamento}</td>
                <td>${data}</td>
            `;
            tbody.appendChild(tr);
        });
        
    } catch (error) {
        console.error('Erro ao carregar compras:', error);
        const tbody = document.querySelector('#tabelaCompras tbody');
        tbody.innerHTML = '<tr><td colspan="7" class="empty-table">❌ Erro ao carregar dados</td></tr>';
    }
}

async function carregarClientesSelect() {
    try {
        const response = await fetch('/api/clientes');
        const clientes = await response.json();
        
        const select = document.getElementById('selectCliente');
        select.innerHTML = '<option value="">Selecione um cliente</option>';
        
        clientes.forEach(cliente => {
            const option = document.createElement('option');
            option.value = cliente.id;
            option.textContent = `${cliente.nome} - CPF: ${cliente.cpf}`;
            select.appendChild(option);
        });
        
    } catch (error) {
        console.error('Erro ao carregar clientes:', error);
    }
}

async function carregarProdutosSelect() {
    try {
        const response = await fetch('/api/produtos/estoque');
        const produtos = await response.json();
        
        const select = document.getElementById('selectProduto');
        select.innerHTML = '<option value="">Selecione um produto</option>';
        
        produtos.forEach(produto => {
            const option = document.createElement('option');
            option.value = produto.id;
            option.textContent = `${produto.nome} - R$ ${parseFloat(produto.preco).toFixed(2)} (Estoque: ${produto.estoque})`;
            select.appendChild(option);
        });
        
    } catch (error) {
        console.error('Erro ao carregar produtos:', error);
    }
}

document.getElementById('formCompra').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    if (!data.cliente_id || !data.produto_id || !data.quantidade || !data.forma_pagamento) {
        mostrarAlerta('alertCompra', '⚠️ Preencha todos os campos!', 'error');
        return;
    }
    
    if (parseInt(data.quantidade) <= 0) {
        mostrarAlerta('alertCompra', '⚠️ Quantidade deve ser maior que zero!', 'error');
        return;
    }
    
    try {
        const response = await fetch('/api/compras', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            const mensagem = `✅ Venda registrada com sucesso!\nValor total: R$ ${result.valor_total}`;
            mostrarAlerta('alertCompra', mensagem, 'success');
            e.target.reset();
            
            carregarProdutosSelect();
        } else {
            mostrarAlerta('alertCompra', '❌ ' + (result.erro || 'Erro ao registrar venda'), 'error');
        }
    } catch (error) {
        console.error('Erro:', error);
        mostrarAlerta('alertCompra', '❌ Erro de conexão com o servidor', 'error');
    }
});

document.querySelectorAll('input[name="cpf"]').forEach(input => {
    input.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        value = value.replace(/(\d{3})(\d)/, '$1.$2');
        value = value.replace(/(\d{3})(\d)/, '$1.$2');
        value = value.replace(/(\d{3})(\d{2})$/, '$1-$2');
        e.target.value = value;
    });
});

document.querySelectorAll('input[name="telefone"]').forEach(input => {
    input.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length <= 10) {
            value = value.replace(/(\d{2})(\d)/, '($1) $2');
            value = value.replace(/(\d{4})(\d)/, '$1-$2');
        } else {
            value = value.replace(/(\d{2})(\d)/, '($1) $2');
            value = value.replace(/(\d{5})(\d)/, '$1-$2');
        }
        e.target.value = value;
    });
});

document.addEventListener('DOMContentLoaded', () => {
    carregarClientes();
    console.log('✅ Sistema de Vendas carregado com sucesso!');
});
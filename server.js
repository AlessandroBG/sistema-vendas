const express = require("express");
const mysql = require("mysql2");
const path = require("path");
const session = require("express-session");
const bcrypt = require("bcrypt");

const app = express();
const PORT = 3000;

const conexao = mysql.createConnection({
  host: "localhost", 
  user: "root", 
  password: "fasipe", 
  database: "sistema_vendas",
});

conexao.connect((err) => {
  if (err) {
    console.error("❌ Erro ao conectar ao MySQL:", err.message);
    console.error("Verifique se:");
    console.error("1. O MySQL está rodando");
    console.error("2. As credenciais estão corretas");
    console.error('3. O banco "sistema_vendas" foi criado');
    return;
  }
  console.log("✅ Conectado ao MySQL com sucesso!");
});

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use(express.static("public"));

app.use(
  session({
    secret: "chave_secreta_sistema_vendas_2024",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false, 
      maxAge: 24 * 60 * 60 * 1000, 
    },
  })
);

function verificarAutenticacao(req, res, next) {
  if (!req.session.usuario) {
    return res.status(401).json({
      erro: "Você precisa estar logado para acessar este recurso",
    });
  }
  next();
}

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.post("/login", (req, res) => {
  const { login, senha } = req.body;

  if (!login || !senha) {
    return res.status(400).json({ erro: "Login e senha são obrigatórios" });
  }

  const query = "SELECT * FROM usuario WHERE login = ?";
  conexao.query(query, [login], async (err, results) => {
    if (err) {
      console.error("Erro ao buscar usuário:", err);
      return res.status(500).json({ erro: "Erro no servidor" });
    }

    if (results.length === 0) {
      return res.status(401).json({ erro: "Usuário ou senha inválidos" });
    }

    const usuario = results[0];

    const senhaCorreta = await bcrypt.compare(senha, usuario.senha);

    if (!senhaCorreta) {
      return res.status(401).json({ erro: "Usuário ou senha inválidos" });
    }

    req.session.usuario = {
      id: usuario.id,
      login: usuario.login,
      nome: usuario.nome,
    };

    console.log(`✅ Login realizado: ${usuario.nome}`);
    res.json({ sucesso: true, usuario: usuario.nome });
  });
});

app.post("/logout", (req, res) => {
  const nomeUsuario = req.session.usuario?.nome || "Usuário";
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ erro: "Erro ao fazer logout" });
    }
    console.log(`👋 Logout realizado: ${nomeUsuario}`);
    res.json({ sucesso: true });
  });
});

app.get("/sistema", verificarAutenticacao, (req, res) => {
  res.sendFile(path.join(__dirname, "public", "sistema.html"));
});

app.get("/api/clientes", verificarAutenticacao, (req, res) => {
  const query = "SELECT * FROM cliente ORDER BY nome";

  conexao.query(query, (err, results) => {
    if (err) {
      console.error("Erro ao buscar clientes:", err);
      return res.status(500).json({ erro: "Erro ao buscar clientes" });
    }
    res.json(results);
  });
});

app.post("/api/clientes", verificarAutenticacao, (req, res) => {
  const { nome, cpf, telefone, email } = req.body;

  if (!nome || !cpf) {
    return res.status(400).json({ erro: "Nome e CPF são obrigatórios" });
  }

  const query =
    "INSERT INTO cliente (nome, cpf, telefone, email) VALUES (?, ?, ?, ?)";

  conexao.query(query, [nome, cpf, telefone, email], (err, result) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(400).json({ erro: "CPF já cadastrado" });
      }
      console.error("Erro ao cadastrar cliente:", err);
      return res.status(500).json({ erro: "Erro ao cadastrar cliente" });
    }

    console.log(`✅ Cliente cadastrado: ${nome} (ID: ${result.insertId})`);
    res.json({ sucesso: true, id: result.insertId });
  });
});

app.get("/api/produtos", verificarAutenticacao, (req, res) => {
  const query = "SELECT * FROM produto ORDER BY nome";

  conexao.query(query, (err, results) => {
    if (err) {
      console.error("Erro ao buscar produtos:", err);
      return res.status(500).json({ erro: "Erro ao buscar produtos" });
    }
    res.json(results);
  });
});

app.get("/api/produtos/estoque", verificarAutenticacao, (req, res) => {
  const query = "SELECT * FROM produto WHERE estoque > 0 ORDER BY nome";

  conexao.query(query, (err, results) => {
    if (err) {
      console.error("Erro ao buscar produtos em estoque:", err);
      return res.status(500).json({ erro: "Erro ao buscar produtos" });
    }
    res.json(results);
  });
});

app.post("/api/produtos", verificarAutenticacao, (req, res) => {
  const { nome, descricao, preco, estoque } = req.body;

  if (!nome || !preco || estoque === undefined) {
    return res
      .status(400)
      .json({ erro: "Nome, preço e estoque são obrigatórios" });
  }

  const query =
    "INSERT INTO produto (nome, descricao, preco, estoque) VALUES (?, ?, ?, ?)";

  conexao.query(query, [nome, descricao, preco, estoque], (err, result) => {
    if (err) {
      console.error("Erro ao cadastrar produto:", err);
      return res.status(500).json({ erro: "Erro ao cadastrar produto" });
    }

    console.log(`✅ Produto cadastrado: ${nome} (ID: ${result.insertId})`);
    res.json({ sucesso: true, id: result.insertId });
  });
});

app.get("/api/compras", verificarAutenticacao, (req, res) => {
  const query = `
    SELECT 
      c.id,
      c.cliente_id,
      c.produto_id,
      c.quantidade,
      c.valor_total,
      c.forma_pagamento,
      c.data_compra,
      cl.nome as nome_cliente,
      p.nome as nome_produto
    FROM compra c
    JOIN cliente cl ON c.cliente_id = cl.id
    JOIN produto p ON c.produto_id = p.id
    ORDER BY c.data_compra DESC
  `;

  conexao.query(query, (err, results) => {
    if (err) {
      console.error("Erro ao buscar compras:", err);
      return res.status(500).json({ erro: "Erro ao buscar compras" });
    }
    res.json(results);
  });
});

app.post("/api/compras", verificarAutenticacao, (req, res) => {
  const { cliente_id, produto_id, quantidade, forma_pagamento } = req.body;

  if (!cliente_id || !produto_id || !quantidade || !forma_pagamento) {
    return res.status(400).json({ erro: "Todos os campos são obrigatórios" });
  }

  if (quantidade <= 0) {
    return res.status(400).json({ erro: "Quantidade deve ser maior que zero" });
  }

  conexao.query(
    "SELECT estoque, preco, nome FROM produto WHERE id = ?",
    [produto_id],
    (err, results) => {
      if (err || results.length === 0) {
        return res.status(404).json({ erro: "Produto não encontrado" });
      }

      const produto = results[0];

      if (produto.estoque < quantidade) {
        return res.status(400).json({
          erro: `Estoque insuficiente! Disponível: ${produto.estoque} unidades`,
        });
      }

      const valor_total = produto.preco * quantidade;

      conexao.beginTransaction((err) => {
        if (err) {
          console.error("Erro ao iniciar transação:", err);
          return res.status(500).json({ erro: "Erro ao processar compra" });
        }

        const queryCompra = `
        INSERT INTO compra (cliente_id, produto_id, quantidade, valor_total, forma_pagamento)
        VALUES (?, ?, ?, ?, ?)
      `;

        conexao.query(
          queryCompra,
          [cliente_id, produto_id, quantidade, valor_total, forma_pagamento],
          (err, result) => {
            if (err) {
              return conexao.rollback(() => {
                console.error("Erro ao registrar compra:", err);
                res.status(500).json({ erro: "Erro ao registrar compra" });
              });
            }

            const compraId = result.insertId;

            const queryEstoque =
              "UPDATE produto SET estoque = estoque - ? WHERE id = ?";

            conexao.query(queryEstoque, [quantidade, produto_id], (err) => {
              if (err) {
                return conexao.rollback(() => {
                  console.error("Erro ao atualizar estoque:", err);
                  res.status(500).json({ erro: "Erro ao atualizar estoque" });
                });
              }

              conexao.commit((err) => {
                if (err) {
                  return conexao.rollback(() => {
                    console.error("Erro ao finalizar transação:", err);
                    res.status(500).json({ erro: "Erro ao finalizar compra" });
                  });
                }

                console.log(
                  `✅ Compra registrada: ${
                    produto.nome
                  } x${quantidade} = R$ ${valor_total.toFixed(2)}`
                );
                res.json({
                  sucesso: true,
                  id: compraId,
                  valor_total: valor_total.toFixed(2),
                });
              });
            });
          }
        );
      });
    }
  );
});

app.listen(PORT, () => {
  console.log("=".repeat(50));
  console.log("🚀 SISTEMA DE VENDAS INICIADO");
  console.log("=".repeat(50));
  console.log(`📡 Servidor rodando na porta ${PORT}`);
  console.log(`🌐 Acesse: http://localhost:${PORT}`);
  console.log(`👤 Login padrão: admin / admin123`);
  console.log("=".repeat(50));
});

process.on("uncaughtException", (err) => {
  console.error("❌ Erro não capturado:", err);
});

process.on("unhandledRejection", (err) => {
  console.error("❌ Promise rejeitada:", err);
});

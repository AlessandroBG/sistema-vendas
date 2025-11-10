CREATE DATABASE IF NOT EXISTS sistema_vendas;
USE sistema_vendas;

CREATE TABLE IF NOT EXISTS usuario (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  login VARCHAR(50) UNIQUE NOT NULL,
  senha VARCHAR(255) NOT NULL,
  data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cliente (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  cpf VARCHAR(14) UNIQUE NOT NULL,
  telefone VARCHAR(20),
  email VARCHAR(100),
  data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS produto (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  descricao TEXT,
  preco DECIMAL(10, 2) NOT NULL,
  estoque INT DEFAULT 0,
  data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS compra (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cliente_id INT NOT NULL,
  produto_id INT NOT NULL,
  quantidade INT NOT NULL,
  valor_total DECIMAL(10, 2) NOT NULL,
  forma_pagamento ENUM('dinheiro', 'cartao_credito', 'cartao_debito', 'pix') NOT NULL,
  data_compra TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (cliente_id) REFERENCES cliente(id),
  FOREIGN KEY (produto_id) REFERENCES produto(id)
);

INSERT INTO usuario (nome, login, senha) VALUES 
('Administrador', 'admin', '$2b$10$rIc5QqZ7kJvLLxLnYqxVp.XK0dHYJLwJfP/nYq5xEqU8yKvGqVwGK');

INSERT INTO cliente (nome, cpf, telefone, email) VALUES
('João Silva', '123.456.789-00', '(65) 98765-4321', 'joao@email.com'),
('Maria Santos', '987.654.321-00', '(65) 91234-5678', 'maria@email.com'),
('Pedro Oliveira', '456.789.123-00', '(65) 99876-5432', 'pedro@email.com'),
('Ana Costa', '321.654.987-00', '(65) 97654-3210', 'ana@email.com'),
('Carlos Souza', '789.123.456-00', '(65) 96543-2109', 'carlos@email.com');

INSERT INTO produto (nome, descricao, preco, estoque) VALUES
('Notebook Dell Inspiron', 'Intel Core i5, 8GB RAM, 256GB SSD', 2999.90, 10),
('Mouse Logitech M170', 'Mouse sem fio, alcance 10m', 49.90, 50),
('Teclado Mecânico Redragon', 'RGB, Switch Outemu Blue', 299.90, 25),
('Monitor LG 24"', 'Full HD, IPS, 75Hz', 799.90, 15),
('Headset Gamer HyperX', 'Cloud Stinger, som surround', 199.90, 30),
('WebCam Logitech C920', 'Full HD 1080p, microfone embutido', 449.90, 20),
('SSD Kingston 480GB', 'Leitura 500MB/s, Gravação 450MB/s', 349.90, 40),
('Cadeira Gamer DT3 Sports', 'Reclinável, apoio lombar', 899.90, 8),
('Mousepad Gamer Grande', '70x30cm, base antiderrapante', 39.90, 60),
('HD Externo 1TB Seagate', 'USB 3.0, portátil', 299.90, 35);

INSERT INTO compra (cliente_id, produto_id, quantidade, valor_total, forma_pagamento) VALUES
(1, 1, 1, 2999.90, 'cartao_credito'),
(2, 2, 2, 99.80, 'pix'),
(3, 3, 1, 299.90, 'cartao_debito'),
(1, 4, 1, 799.90, 'cartao_credito'),
(2, 5, 1, 199.90, 'dinheiro'),
(4, 6, 1, 449.90, 'pix'),
(5, 7, 2, 699.80, 'cartao_credito'),
(3, 8, 1, 899.90, 'cartao_credito'),
(4, 9, 3, 119.70, 'dinheiro'),
(5, 10, 1, 299.90, 'pix');

CREATE OR REPLACE VIEW v_produtos_estoque_baixo AS
SELECT 
  id, 
  nome, 
  estoque, 
  preco,
  (estoque * preco) as valor_estoque
FROM produto
WHERE estoque < 10
ORDER BY estoque ASC;

CREATE OR REPLACE VIEW v_total_vendas_cliente AS
SELECT 
  c.id,
  c.nome,
  c.cpf,
  COUNT(co.id) as total_compras,
  SUM(co.valor_total) as valor_total_gasto,
  MAX(co.data_compra) as ultima_compra
FROM cliente c
LEFT JOIN compra co ON c.id = co.cliente_id
GROUP BY c.id, c.nome, c.cpf
ORDER BY valor_total_gasto DESC;

CREATE OR REPLACE VIEW v_produtos_mais_vendidos AS
SELECT 
  p.id,
  p.nome,
  p.preco,
  p.estoque,
  COUNT(co.id) as total_vendas,
  SUM(co.quantidade) as quantidade_total_vendida,
  SUM(co.valor_total) as receita_total
FROM produto p
LEFT JOIN compra co ON p.id = co.produto_id
GROUP BY p.id, p.nome, p.preco, p.estoque
ORDER BY quantidade_total_vendida DESC;

CREATE OR REPLACE VIEW v_vendas_por_pagamento AS
SELECT 
  forma_pagamento,
  COUNT(*) as total_vendas,
  SUM(valor_total) as valor_total,
  AVG(valor_total) as ticket_medio
FROM compra
GROUP BY forma_pagamento
ORDER BY valor_total DESC;

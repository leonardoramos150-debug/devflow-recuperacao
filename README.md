# DevFlow - Gestão de Projetos e Produtividade

**Aluno:** Leonardo Ramos  
**Turma:** TDESI  
**Unidade Curricular:** Programação de Aplicativos — SENAI (Santa Catarina)  
**Docente:** Alceu Matteucci Junior

---

## Descrição do Projeto

O **DevFlow** é uma aplicação web Full-Stack para gerenciamento completo (CRUD) de projetos e produtividade. O sistema permite cadastrar, listar, editar e excluir projetos armazenados em um banco de dados MySQL por meio de uma API REST em Node.js com Express.

Além das operações de banco de dados, o front-end conta com:
- Contador regressivo de caracteres na descrição (limite de 140 caracteres) com bloqueio dinâmico do botão de envio.
- Revelador de chave de acesso e medidor visual de força (fraca, média e forte).
- Controle numérico de orçamento global (`R$ 5.000,00`) com cálculo de total alocado, saldo disponível e tarja de alerta ao atingir ou ultrapassar 80% (`R$ 4.000,00`).
- Proteção anti-spam de 3 segundos após envio bem-sucedido.
- Alternância entre Modo Claro e Modo Escuro.
- Cronômetro Pomodoro integrado com contagem de ciclos concluídos na sessão.

---

## Tecnologias Utilizadas

- **Front-end:** HTML5, CSS3 e JavaScript (Fetch API com `async/await` e manipulação de DOM)
- **Back-end:** Node.js, Express, CORS e `mysql2`
- **Banco de Dados:** MySQL (`devflow_db`)
- **Versionamento:** Git e GitHub

---

## Passo a Passo para Execução

### 1. Importar o Banco de Dados (`database.sql`)

Certifique-se de que o serviço do MySQL esteja ativo e execute o script `database.sql` localizado na raiz do projeto:

- Pelo terminal do MySQL:
  ```bash
  mysql -u root -p < database.sql
  ```
- Ou pelo **MySQL Workbench / phpMyAdmin**: abra o arquivo `database.sql` e execute todo o script para criar o banco `devflow_db` e a tabela `projetos`.

Caso seu MySQL utilize senha no usuário `root`, ajuste o campo `password` em `backend/db.js`.

### 2. Instalar as Dependências e Iniciar o Servidor (Back-end)

Abra o terminal, acesse a pasta `backend/` e execute os comandos:

```bash
cd backend
npm install
node server.js
```

O servidor será iniciado em `http://localhost:3000`.

### 3. Abrir o Front-end

Com o servidor rodando, abra o arquivo `frontend/index.html` diretamente no navegador (ou utilizando a extensão Live Server).

---

## Capturas de Tela (Prints)

### Modo Claro
![DevFlow em Modo Claro](prints/modo-claro.png)

### Modo Escuro
![DevFlow em Modo Escuro](prints/modo-escuro.png)

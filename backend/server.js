const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/projetos', (req, res) => {
    const sql = 'SELECT * FROM projetos';
    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ erro: 'Erro ao buscar projetos' });
        }
        res.status(200).json(results);
    });
});

app.post('/projetos', (req, res) => {
    const { codigo, titulo, descricao, orcamento, chave_acesso } = req.body;
    const sql = 'INSERT INTO projetos (codigo, titulo, descricao, orcamento, chave_acesso) VALUES (?, ?, ?, ?, ?)';
    db.query(sql, [codigo, titulo, descricao, orcamento, chave_acesso], (err, result) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ erro: 'Código de projeto já cadastrado' });
            }
            return res.status(500).json({ erro: 'Erro ao cadastrar projeto' });
        }
        res.status(201).json({ id: result.insertId, codigo, titulo, descricao, orcamento, chave_acesso });
    });
});

app.put('/projetos/:id', (req, res) => {
    const { id } = req.params;
    const { codigo, titulo, descricao, orcamento, chave_acesso } = req.body;
    const sql = 'UPDATE projetos SET codigo = ?, titulo = ?, descricao = ?, orcamento = ?, chave_acesso = ? WHERE id = ?';
    db.query(sql, [codigo, titulo, descricao, orcamento, chave_acesso, id], (err, result) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ erro: 'Código de projeto já cadastrado' });
            }
            return res.status(500).json({ erro: 'Erro ao atualizar projeto' });
        }
        res.status(200).json({ mensagem: 'Projeto atualizado com sucesso' });
    });
});

app.delete('/projetos/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'DELETE FROM projetos WHERE id = ?';
    db.query(sql, [id], (err, result) => {
        if (err) {
            return res.status(500).json({ erro: 'Erro ao excluir projeto' });
        }
        res.status(200).json({ mensagem: 'Projeto excluído com sucesso' });
    });
});

app.listen(3000, () => {
    console.log('Servidor rodando na porta 3000');
});

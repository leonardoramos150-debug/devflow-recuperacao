const API_URL = 'http://localhost:3000/projetos';
const LIMITE_ORCAMENTO = 5000;

const btnTema = document.getElementById('btnTema');
const totalAlocadoEl = document.getElementById('totalAlocado');
const saldoDisponivelEl = document.getElementById('saldoDisponivel');
const tarjaAlerta = document.getElementById('tarjaAlerta');

const visorPomodoro = document.getElementById('visorPomodoro');
const mensagemPomodoro = document.getElementById('mensagemPomodoro');
const btnTempoFoco = document.getElementById('btnTempoFoco');
const btnTempoTeste = document.getElementById('btnTempoTeste');
const btnIniciar = document.getElementById('btnIniciar');
const btnPausar = document.getElementById('btnPausar');
const btnReiniciar = document.getElementById('btnReiniciar');
const contadorCiclosEl = document.getElementById('contadorCiclos');

const formProjeto = document.getElementById('formProjeto');
const projetoIdInput = document.getElementById('projetoId');
const codigoInput = document.getElementById('codigo');
const tituloInput = document.getElementById('titulo');
const descricaoInput = document.getElementById('descricao');
const contadorCaracteres = document.getElementById('contadorCaracteres');
const orcamentoInput = document.getElementById('orcamento');
const chaveInput = document.getElementById('chave_acesso');
const btnOlho = document.getElementById('btnOlho');
const barraForca = document.getElementById('barraForca');
const textoForca = document.getElementById('textoForca');
const mensagemFeedback = document.getElementById('mensagemFeedback');
const btnSalvar = document.getElementById('btnSalvar');
const listaProjetos = document.getElementById('listaProjetos');

let projetosCadastrados = [];
let saldoDisponivelAtual = LIMITE_ORCAMENTO;
let modoEscuroAtivo = false;
let emCooldown = false;

let tempoInicial = 25 * 60;
let tempoRestante = tempoInicial;
let intervaloPomodoro = null;
let ciclosConcluidos = 0;

function atualizarBotaoSalvar() {
    if (emCooldown) {
        btnSalvar.disabled = true;
        return;
    }
    const tamanho = descricaoInput.value.length;
    if (tamanho === 0 || tamanho > 140) {
        btnSalvar.disabled = true;
    } else {
        btnSalvar.disabled = false;
    }
}

function atualizarContadorDescricao() {
    const tamanho = descricaoInput.value.length;
    const restantes = 140 - tamanho;
    contadorCaracteres.textContent = restantes + ' caracteres restantes';
    atualizarBotaoSalvar();
}

function atualizarForcaSenha() {
    const tamanho = chaveInput.value.length;
    barraForca.classList.remove('fraca', 'media', 'forte');

    if (tamanho >= 12) {
        barraForca.classList.add('forte');
        textoForca.textContent = 'Força: Forte';
    } else if (tamanho >= 8) {
        barraForca.classList.add('media');
        textoForca.textContent = 'Força: Média';
    } else if (tamanho >= 4) {
        barraForca.classList.add('fraca');
        textoForca.textContent = 'Força: Fraca';
    } else {
        textoForca.textContent = '';
    }
}

function atualizarPainelOrcamento(projetos) {
    let totalAlocado = 0;

    for (let i = 0; i < projetos.length; i++) {
        totalAlocado += Number(projetos[i].orcamento);
    }

    saldoDisponivelAtual = LIMITE_ORCAMENTO - totalAlocado;

    totalAlocadoEl.textContent = totalAlocado.toFixed(2);
    saldoDisponivelEl.textContent = saldoDisponivelAtual.toFixed(2);

    if (totalAlocado >= LIMITE_ORCAMENTO * 0.8) {
        tarjaAlerta.classList.add('visivel');
    } else {
        tarjaAlerta.classList.remove('visivel');
    }
}

function renderizarTabela(projetos) {
    listaProjetos.innerHTML = '';

    for (let i = 0; i < projetos.length; i++) {
        const projeto = projetos[i];
        const tr = document.createElement('tr');

        const tdCodigo = document.createElement('td');
        tdCodigo.textContent = projeto.codigo;

        const tdTitulo = document.createElement('td');
        tdTitulo.textContent = projeto.titulo;

        const tdDescricao = document.createElement('td');
        tdDescricao.textContent = projeto.descricao;

        const tdOrcamento = document.createElement('td');
        tdOrcamento.textContent = 'R$ ' + Number(projeto.orcamento).toFixed(2);

        const tdAcoes = document.createElement('td');

        const btnEditar = document.createElement('button');
        btnEditar.type = 'button';
        btnEditar.className = 'btn-editar';
        btnEditar.textContent = 'Editar';
        btnEditar.setAttribute('data-id', projeto.id);

        const btnExcluir = document.createElement('button');
        btnExcluir.type = 'button';
        btnExcluir.className = 'btn-excluir';
        btnExcluir.textContent = 'Excluir';
        btnExcluir.setAttribute('data-id', projeto.id);

        tdAcoes.appendChild(btnEditar);
        tdAcoes.appendChild(btnExcluir);

        tr.appendChild(tdCodigo);
        tr.appendChild(tdTitulo);
        tr.appendChild(tdDescricao);
        tr.appendChild(tdOrcamento);
        tr.appendChild(tdAcoes);

        listaProjetos.appendChild(tr);
    }

    const botoesEditar = document.querySelectorAll('.btn-editar');
    botoesEditar.forEach((botao) => {
        botao.addEventListener('click', () => {
            const id = Number(botao.getAttribute('data-id'));
            prepararEdicao(id);
        });
    });

    const botoesExcluir = document.querySelectorAll('.btn-excluir');
    botoesExcluir.forEach((botao) => {
        botao.addEventListener('click', () => {
            const id = Number(botao.getAttribute('data-id'));
            excluirProjeto(id);
        });
    });
}

async function carregarProjetos() {
    try {
        const resposta = await fetch(API_URL);
        const dados = await resposta.json();
        projetosCadastrados = dados;
        renderizarTabela(projetosCadastrados);
        atualizarPainelOrcamento(projetosCadastrados);
    } catch (erro) {
        mensagemFeedback.textContent = 'Erro ao carregar projetos da API.';
    }
}

function prepararEdicao(id) {
    let projetoEncontrado = null;
    for (let i = 0; i < projetosCadastrados.length; i++) {
        if (projetosCadastrados[i].id === id) {
            projetoEncontrado = projetosCadastrados[i];
            break;
        }
    }

    if (!projetoEncontrado) {
        return;
    }

    projetoIdInput.value = projetoEncontrado.id;
    codigoInput.value = projetoEncontrado.codigo;
    tituloInput.value = projetoEncontrado.titulo;
    descricaoInput.value = projetoEncontrado.descricao;
    orcamentoInput.value = projetoEncontrado.orcamento;
    chaveInput.value = projetoEncontrado.chave_acesso;
    mensagemFeedback.textContent = '';

    atualizarContadorDescricao();
    atualizarForcaSenha();
}

async function excluirProjeto(id) {
    const confirmou = confirm('Tem certeza que deseja excluir este projeto?');
    if (!confirmou) {
        return;
    }

    try {
        const resposta = await fetch(API_URL + '/' + id, {
            method: 'DELETE'
        });

        if (resposta.ok) {
            if (Number(projetoIdInput.value) === id) {
                formProjeto.reset();
                projetoIdInput.value = '';
                atualizarContadorDescricao();
                atualizarForcaSenha();
            }
            await carregarProjetos();
        } else {
            mensagemFeedback.textContent = 'Erro ao excluir o projeto.';
        }
    } catch (erro) {
        mensagemFeedback.textContent = 'Erro de conexão ao excluir projeto.';
    }
}

async function salvarProjeto(evento) {
    evento.preventDefault();
    mensagemFeedback.textContent = '';

    const id = projetoIdInput.value;
    const orcamentoValor = parseFloat(orcamentoInput.value);

    let saldoPermitido = saldoDisponivelAtual;
    if (id !== '') {
        for (let i = 0; i < projetosCadastrados.length; i++) {
            if (projetosCadastrados[i].id === Number(id)) {
                saldoPermitido += Number(projetosCadastrados[i].orcamento);
                break;
            }
        }
    }

    if (isNaN(orcamentoValor) || orcamentoValor <= 0) {
        mensagemFeedback.textContent = 'O orçamento deve ser maior que zero.';
        return;
    }

    if (orcamentoValor > saldoPermitido) {
        mensagemFeedback.textContent = 'O orçamento informado ultrapassa o saldo disponível.';
        return;
    }

    const dadosProjeto = {
        codigo: codigoInput.value.trim(),
        titulo: tituloInput.value.trim(),
        descricao: descricaoInput.value.trim(),
        orcamento: orcamentoValor,
        chave_acesso: chaveInput.value
    };

    const metodo = id === '' ? 'POST' : 'PUT';
    const url = id === '' ? API_URL : API_URL + '/' + id;

    try {
        const resposta = await fetch(url, {
            method: metodo,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(dadosProjeto)
        });

        if (!resposta.ok) {
            const erroDados = await resposta.json();
            mensagemFeedback.textContent = erroDados.erro || 'Erro ao salvar projeto.';
            return;
        }

        formProjeto.reset();
        projetoIdInput.value = '';
        atualizarContadorDescricao();
        atualizarForcaSenha();

        emCooldown = true;
        btnSalvar.disabled = true;
        btnSalvar.textContent = 'Aguarde 3s...';

        setTimeout(() => {
            emCooldown = false;
            btnSalvar.textContent = 'Salvar Projeto';
            atualizarBotaoSalvar();
        }, 3000);

        await carregarProjetos();
    } catch (erro) {
        mensagemFeedback.textContent = 'Erro de conexão com o servidor.';
    }
}

function atualizarVisorPomodoro() {
    const minutos = Math.floor(tempoRestante / 60);
    const segundos = tempoRestante % 60;
    const minTexto = minutos < 10 ? '0' + minutos : String(minutos);
    const segTexto = segundos < 10 ? '0' + segundos : String(segundos);
    visorPomodoro.textContent = minTexto + ':' + segTexto;
}

function iniciarPomodoro() {
    if (intervaloPomodoro !== null) {
        return;
    }

    if (tempoRestante <= 0) {
        tempoRestante = tempoInicial;
    }

    mensagemPomodoro.textContent = '';

    intervaloPomodoro = setInterval(() => {
        tempoRestante--;
        atualizarVisorPomodoro();

        if (tempoRestante <= 0) {
            clearInterval(intervaloPomodoro);
            intervaloPomodoro = null;
            ciclosConcluidos++;
            contadorCiclosEl.textContent = ciclosConcluidos;
            mensagemPomodoro.textContent = 'Ciclo concluído!';
        }
    }, 1000);
}

function pausarPomodoro() {
    clearInterval(intervaloPomodoro);
    intervaloPomodoro = null;
}

function reiniciarPomodoro() {
    clearInterval(intervaloPomodoro);
    intervaloPomodoro = null;
    tempoRestante = tempoInicial;
    mensagemPomodoro.textContent = '';
    atualizarVisorPomodoro();
}

btnTema.addEventListener('click', () => {
    document.body.classList.toggle('modo-escuro');
    modoEscuroAtivo = !modoEscuroAtivo;
    if (modoEscuroAtivo) {
        btnTema.textContent = 'Voltar ao Claro';
    } else {
        btnTema.textContent = 'Ativar Escuro';
    }
});

descricaoInput.addEventListener('input', atualizarContadorDescricao);

chaveInput.addEventListener('input', atualizarForcaSenha);

btnOlho.addEventListener('mousedown', () => {
    chaveInput.type = 'text';
});

btnOlho.addEventListener('mouseup', () => {
    chaveInput.type = 'password';
});

btnOlho.addEventListener('mouseleave', () => {
    chaveInput.type = 'password';
});

formProjeto.addEventListener('submit', salvarProjeto);

btnTempoFoco.addEventListener('click', () => {
    tempoInicial = 25 * 60;
    reiniciarPomodoro();
});

btnTempoTeste.addEventListener('click', () => {
    tempoInicial = 1 * 60;
    reiniciarPomodoro();
});

btnIniciar.addEventListener('click', iniciarPomodoro);
btnPausar.addEventListener('click', pausarPomodoro);
btnReiniciar.addEventListener('click', reiniciarPomodoro);

document.addEventListener('DOMContentLoaded', () => {
    carregarProjetos();
    atualizarContadorDescricao();
    atualizarVisorPomodoro();
});

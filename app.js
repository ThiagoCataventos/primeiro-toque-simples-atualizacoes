// Telas do Primeiro Toque. As contas e regras ficam em dados.js.
import * as D from './dados.js';
import * as I from './imagens.js';

const GAVETA = 'primeiro-toque', CORES = ['#2e5924', '#e2512a', '#1d6a96', '#b98900', '#7a4e9e', '#00857a'];
const $ = (s, em = document) => em.querySelector(s);

// Texto que vira página: tudo que a pessoa digitou passa por "seguro". -----------
class Pagina { constructor(t) { this.t = t; } }
const seguro = (v) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const junta = (v) => (v instanceof Pagina ? v.t : Array.isArray(v) ? v.map(junta).join('') : v === false || v === null || v === undefined ? '' : seguro(v));
const h = (partes, ...v) => new Pagina(partes.reduce((a, p, i) => a + p + (i < v.length ? junta(v[i]) : ''), ''));

const DESENHOS = {
  calendario: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 2.5V7M16 2.5V7M8 14.5h.01M12 14.5h.01M16 14.5h.01M8 17.8h.01M12 17.8h.01"/>',
  pagamentos: '<rect x="2" y="6" width="20" height="13" rx="2.5"/><circle cx="12" cy="12.5" r="3"/><path d="M5.8 12.5h.01M18.2 12.5h.01"/>',
  cadastro: '<rect x="4" y="4" width="16" height="18" rx="2.5"/><path d="M9 2.5h6V6H9zM8.5 18c.4-2 1.8-3 3.5-3s3.100 1 3.500 3"/><circle cx="12" cy="11.500" r="1.900"/>',
  alunos: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c.5-4 3-6 6.500-6s6 2 6.500 6M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.500c2 .8 3.200 2.600 3.500 5.500"/>',
  servicos: '<circle cx="12" cy="12" r="9.500"/><path d="m12 7.500 4.300 3.100-1.600 5H9.300l-1.600-5zM12 7.500v-5M16.300 10.600l4.800-1.600M14.700 15.600l2.900 4M9.300 15.600l-2.900 4M7.700 10.600 2.900 9"/>',
  mais: '<path d="M12 5v14M5 12h14"/>', voltar: '<path d="m15 5-7 7 7 7"/>', avancar: '<path d="m9 5 7 7-7 7"/>', certo: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
  compartilhar: '<path d="M12 15V3M8 7l4-4 4 4M7 10H5v11h14V10h-2"/>',
  lixeira: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5.500M14 11v5.500"/>', copia: '<path d="M12 3v11M7.500 10 12 14.500 16.500 10M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  atualizar: '<path d="M20 11a8 8 0 1 0-2.300 6.300M20 4.500V11h-6.500"/>', fechar: '<path d="m6 6 12 12M18 6 6 18"/>',
  lupa: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>', bandeira: '<path d="M5 21V4M5 4h13l-3 4.500 3 4.500H5"/>',
  caixa: '<path d="M3.500 7.500 12 3l8.500 4.500v9L12 21l-8.500-4.500zM3.500 7.500 12 12l8.500-4.500M12 12v9M7.700 5.300l8.500 4.500"/>', foto: '<rect x="3" y="4" width="18" height="16" rx="2.500"/><circle cx="8.500" cy="9.500" r="1.600"/><path d="m4 18 5-5 3.500 3.500L16 13l4.500 4.500"/>',
  bolo: '<path d="M3 21h18M5 21v-6.500A2.500 2.500 0 0 1 7.500 12h9a2.500 2.500 0 0 1 2.500 2.500V21M5 16.500c1.200 1.100 2.300 1.100 3.500 0s2.300-1.100 3.500 0 2.300 1.100 3.500 0 2.300-1.100 3.500 0M12 12V8.500M12 6c-1.200-1.100-1.200-2.200 0-3.500C13.200 3.800 13.200 4.900 12 6z"/>',
  whatsapp: '<path d="m3 21 1.300-4.700A9 9 0 1 1 7.800 19.800z"/><path d="M8.900 8.200c-.5 3.900 3 7.400 6.900 6.900l.7-1.900-2.200-1.100-1 1c-1.100-.5-1.900-1.300-2.400-2.400l1-1-1.100-2.200z"/>',
};
const ico = (n) => new Pagina(`<svg viewBox="0 0 24 24" aria-hidden="true">${DESENHOS[n]}</svg>`);

// Guardar e ler ----------------------------------------------------------------
// No app instalado, os dados vão para um arquivo do próprio aparelho (android/.../MainActivity.java). No navegador, para o localStorage.
const celular = window.Aparelho;
// No iPhone o app vem do Safari e vira ícone pela "Tela de Início". O que é só dele no estilo fica na classe "iphone".
const iphone = !celular && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
const peloIcone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const gaveta = celular ? { ler: () => celular.ler(), gravar: (t) => { if (!celular.gravar(t)) throw new Error('o aparelho não gravou'); } } : { ler: () => localStorage.getItem(GAVETA), gravar: (t) => localStorage.setItem(GAVETA, t) };
let estado = D.vazio(), hoje = D.hojeTexto(), avisoInicial = null, trancado = false;
function ler() {
  let texto = null; try { texto = gaveta.ler(); } catch (e) { console.error(e); trancado = true; avisoInicial = 'Não consegui ler os dados guardados neste aparelho. Feche o app e abra de novo.'; }
  if (!texto) return D.vazio();
  try { return D.validarEstado(JSON.parse(texto)); } catch {
    // Não joga fora: guarda o que havia, para dar para recuperar.
    try { if (!Object.keys(localStorage).some((k) => k.startsWith(`${GAVETA}-com-defeito`) && localStorage[k] === texto)) localStorage.setItem(`${GAVETA}-com-defeito-${Date.now()}`, texto); } catch { /* sem espaço */ }
    avisoInicial = 'Os dados guardados estavam com defeito. Restaure sua última cópia de segurança.'; return D.vazio();
  }
}
// Só vale se conseguir gravar: se der erro, a mudança é desfeita e a pessoa é avisada.
function mudar(fazer) {
  // Se não deu para ler o que havia, gravar agora apagaria tudo.
  if (trancado) { recado('Feche o app e abra de novo antes de mudar algo.'); return false; }
  const antes = structuredClone(estado);
  try { fazer(estado); D.atualizarCobrancas(estado, hoje); gaveta.gravar(JSON.stringify(estado)); return true; } catch (e) { estado = antes; console.error(e); recado('Não consegui salvar. Confira o espaço livre do aparelho.'); return false; }
}

// Endereços: #/calendario, #/pagamentos, #/cadastro/alunos, #/aluno/novo... --------
const ui = { mes: D.mesDe(hoje), dia: hoje, mesPag: D.mesDe(hoje), filtro: 'todas', busca: '', form: null, erros: {}, sujo: false, folha: null, passos: 0, tela: '' };
const rota = () => { const [tela = '', id = ''] = location.hash.replace(/^#\/?/, '').split('/'); return { tela: tela || 'calendario', id, hash: location.hash || '#/calendario' }; };
const ir = (hash) => { location.hash = hash; };
const sair = (reserva) => (ui.passos > 0 ? history.back() : location.replace(reserva));

const TELAS = { calendario: telaCalendario, pagamentos: telaPagamentos, cadastro: telaCadastro, aluno: telaAluno, servico: telaServico, categoria: telaCategoria, evento: telaEvento, folder: telaFolder, despesa: telaDespesa, copia: telaCopia };
function desenhar({ foco } = {}) {
  const r = rota(), fazer = TELAS[r.tela] ?? telaCalendario, manter = document.activeElement?.id, altura = scrollY, mudou = ui.tela !== r.hash;
  const { titulo, corpo, voltar, abas, acao } = fazer(r);
  $('#topo').innerHTML = junta(h`<div class="faixa">${voltar ? h`<button class="redondo" data-acao="voltar" data-para="${voltar}" aria-label="Voltar">${ico('voltar')}</button>` : h`<img src="icones/escudo.png" alt="">`}<h1>${titulo}</h1>${acao}</div>${abas}`);
  $('#tela').innerHTML = junta(corpo);
  document.body.classList.toggle('formulario', ['aluno', 'servico', 'categoria', 'evento', 'folder', 'despesa'].includes(r.tela));
  const aba = voltar ? voltar.split('/')[1] : (TELAS[r.tela] ? r.tela : 'calendario');
  $('#menu').innerHTML = junta([['calendario', 'Calendário', '#/calendario'], ['pagamentos', 'Financeiro', '#/pagamentos'], ['cadastro', 'Cadastro', '#/cadastro/alunos']].map(([n, t, para]) => h`<a href="${para}" ${aba === n ? new Pagina('aria-current="page"') : ''}><span>${ico(n)}</span>${t}</a>`));
  document.title = `${titulo} · Primeiro Toque`; ui.tela = r.hash;
  if (foco) { const el = document.getElementById(foco); el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'center' }); } else if (!mudou && manter) document.getElementById(manter)?.focus({ preventScroll: true });
  if (mudou) scrollTo(0, 0); else if (!foco) scrollTo(0, altura);
}

// Peças ------------------------------------------------------------------------
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const iniciais = (nome) => { const p = nome.trim().split(/\s+/); return ((p[0]?.[0] ?? '') + (p.length > 1 ? p.at(-1)[0] : '')).toUpperCase(); };
const vazio = (icone, titulo, texto, botao) => h`<section class="cartao vazio">${ico(icone)}<h2>${titulo}</h2><p>${texto}</p>${botao && h`<a class="botao" href="${botao[1]}">${ico('mais')}${botao[0]}</a>`}</section>`;
const trocaMes = (mes, acao) => h`<div class="meses"><button class="redondo" id="${acao}-menos" data-acao="${acao}" data-n="-1" aria-label="Mês anterior">${ico('voltar')}</button><h2 aria-live="polite">${D.nomeMes(mes)}</h2><button class="redondo" id="${acao}-mais" data-acao="${acao}" data-n="1" aria-label="Próximo mês">${ico('avancar')}</button></div>`;
const erro = (c) => ui.erros[c] && h`<p class="erro" id="e-${c}">${ui.erros[c]}</p>`;
const invalido = (c) => (ui.erros[c] ? new Pagina(`aria-invalid="true" aria-describedby="e-${seguro(c)}"`) : '');
const pegar = (obj, c) => c.split('.').reduce((o, k) => o?.[k], obj);
const por = (obj, c, v) => { const p = c.split('.'), ultimo = p.pop(); p.reduce((o, k) => o[k], obj)[ultimo] = v; };
function campo(c, rotulo, { tipo = 'texto', extra = '', valor = pegar(ui.form.dados, c) } = {}) {
  const id = `c-${c}`, comum = h`id="${id}" data-campo="${c}" data-tipo="${tipo}" ${invalido(c)} ${new Pagina(extra)}`;
  const caixa = tipo === 'dinheiro' ? h`<div class="reais"><input class="entrada num" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${D.valorCampo(valor)}" ${comum}></div>`
    : tipo === 'longo' ? h`<textarea class="entrada" rows="3" ${comum}>${valor}</textarea>`
      : tipo === 'quantidade' ? h`<input class="entrada num" inputmode="numeric" autocomplete="off" placeholder="0" maxlength="7" value="${valor}" ${comum}>`
      : tipo === 'digitada' ? h`<input class="entrada num" inputmode="numeric" autocomplete="off" placeholder="dia/mês/ano" maxlength="10" value="${D.ehData(valor) ? D.dataBr(valor) : valor}" ${comum}>`
      : h`<input class="entrada" type="${{ data: 'date', hora: 'time', telefone: 'tel' }[tipo] ?? 'text'}" autocomplete="off" value="${valor}" ${comum}>`;
  return h`<div class="campo"><label for="${id}">${rotulo}</label>${caixa}${erro(c)}</div>`;
}
const lista = (c, rotulo, opcoes, escolhido, redesenha = false) => h`<div class="campo"><label for="c-${c}">${rotulo}</label><select class="entrada" id="c-${c}" data-campo="${c}" data-tipo="${typeof escolhido === 'number' ? 'numero' : 'texto'}" ${redesenha && new Pagina('data-redesenha')} ${invalido(c)}>${opcoes.map(([v, t]) => h`<option value="${v}" ${String(v) === String(escolhido) && new Pagina('selected')}>${t}</option>`)}</select>${erro(c)}</div>`;

// Versão e atualização ------------------------------------------------------------
// O Android procura, baixa e abre a instalação (Atualizacao.java) e conta aqui em que ponto está.
// No navegador e no iPhone, quem troca os arquivos é o sw.js, e a página abre de novo sozinha.
const VERSAO = celular?.versao() ?? '1.17.0', versao = { ponto: 'parado', nova: '', parte: 0, vista: 0 };
// Selo pequeno ao lado do "+". Fica coral quando há versão nova, e um toque baixa e instala.
const miolo = () => h`<span class="num">${versao.ponto === 'baixando' ? `${versao.parte}%` : `V ${VERSAO}`}</span>${ico('atualizar')}`;
const falaVersao = () => (versao.ponto === 'baixando' ? 'Baixando a atualização' : versao.nova ? `Atualizar para a versão ${versao.nova}` : `Versão ${VERSAO}. Procurar atualização`);
const classeVersao = () => `versao ${versao.nova && 'nova'} ${versao.ponto === 'procurando' && 'girando'}`.replace(/false/g, '');
const seloVersao = () => h`<button class="${classeVersao()}" id="atualizar" data-acao="atualizar" aria-label="${falaVersao()}"><span>${miolo()}</span></button>`;
// Troca só o selo: redesenhar a tela a cada 1% atrapalharia quem está usando.
function mudarVersao(novo) { Object.assign(versao, novo); const b = $('#atualizar'); if (b) { b.className = classeVersao(); b.setAttribute('aria-label', falaVersao()); b.firstElementChild.innerHTML = junta(miolo()); } }
function procurarSozinho() { if (Date.now() - versao.vista > 30 * 60_000) { versao.vista = Date.now(); if (celular) celular.procurarAtualizacao(false); else navigator.serviceWorker?.getRegistration().then((r) => r?.update()).catch(() => {}); } }
async function procurarNaInternet() {
  const fim = (t) => { mudarVersao({ ponto: 'parado' }); recado(t); }, falhou = 'Não consegui procurar. Confira a internet e tente de novo.';
  try {
    const r = await navigator.serviceWorker.getRegistration(); await r.update(); const nova = r.installing ?? r.waiting;
    if (!nova) return fim('Você já está na versão mais nova.');
    recado('Baixando a versão nova. O app abre de novo sozinho.'); nova.addEventListener('statechange', () => { if (nova.state === 'redundant') fim(falhou); else if (nova.state === 'activated') location.reload(); });
  } catch { fim(falhou); }
}
window.atualizacao = (ponto, valor, pedido) => {
  if (ponto === 'nova' && !pedido && versao.nova !== valor && rota().tela === 'calendario') recado(`Saiu a versão ${valor}. Toque em V ${VERSAO}, no alto, para atualizar.`);
  if (ponto === 'nova' || ponto === 'emDia') mudarVersao({ nova: valor });
  if (!pedido || ponto === 'nova') return;
  mudarVersao(ponto === 'baixando' ? { ponto, parte: valor } : { ponto: 'parado' });
  if (ponto === 'emDia') recado('Você já está na versão mais nova.');
  if (ponto === 'erro') recado({ procurar: 'Não consegui procurar. Confira a internet e tente de novo.', baixar: 'A atualização não baixou inteira. Tente de novo.' }[valor] ?? 'O Android não abriu a instalação. Tente de novo.');
};

// Calendário -------------------------------------------------------------------
// Tocar no evento abre para mudar. O botão de baixo marca como concluído, e o mesmo botão desfaz.
const nomesClicaveis = (l) => l.length > 0 && h`<div class="nomes">${l.map((a) => h`<a href="#/aluno/${a.id}">${a.nome}</a>`)}</div>`;
// Presença: o quadro inteiro abre a lista, e cada nome já mostra quem foi e quem não foi.
const nomesMarcados = (l, presenca = {}) => l.length > 0 && h`<div class="nomes">${l.map((a) => { const foi = presenca[a.id]; return foi === undefined ? h`<span>${a.nome}</span>` : h`<span class="${foi ? 'foi' : 'faltou'}">${ico(foi ? 'certo' : 'fechar')}${a.nome}<span class="so-voz">: ${foi ? 'foi' : 'não foi'}</span></span>`; })}</div>`;
function textoPresenca(l, presenca) {
  const n = D.contarPresenca(l, presenca);
  return [n.foram && plural(n.foram, 'foi', 'foram'), n.faltaram && plural(n.faltaram, 'não foi', 'não foram'), n.semMarca && `${n.semMarca} sem marcar`].filter(Boolean).join(', ');
}
function botaoPresenca(id, l, presenca, data, nome, dados) {
  const n = D.contarPresenca(l, presenca), texto = n.semMarca < l.length ? textoPresenca(l, presenca) : data > hoje ? 'Ver a lista de alunos' : 'Marcar quem foi';
  return h`<button type="button" class="ver-lista" id="${id}" data-acao="abrirPresenca" ${dados} aria-label="${texto}. Abrir a lista de ${nome}">${ico('alunos')}<span>${texto}</span>${ico('avancar')}</button>`;
}
const alunosNoEvento = (e) => estado.alunos.filter((a) => e.alunos?.includes(a.id)).sort(D.porNome);
function linhaEvento(e) {
  const feito = !!e.concluidoEm, l = alunosNoEvento(e), c = D.cobrancasDoEvento(estado, e.id).filter((x) => !x.dispensada);
  const conta = [e.valor > 0 ? `${D.dinheiro(e.valor)} por aluno` : l.length > 0 && plural(l.length, 'aluno', 'alunos'), e.valor > 0 && (c.length ? `Pagos: ${c.filter((x) => x.pagoEm).length} de ${c.length}` : !l.length && 'Falta escolher os alunos')].filter(Boolean);
  const topo = h`<span class="selo">${ico(feito ? 'certo' : 'bandeira')}</span><span class="meio"><strong>${e.titulo}</strong>${e.obs && h`<span class="menor">${e.obs}</span>`}${conta.map((x) => h`<span class="menor">${x}</span>`)}${feito && h`<span class="menor">Concluído em ${D.dataBr(e.concluidoEm)}</span>`}</span>${e.hora && h`<strong class="num">${e.hora}</strong>`}`;
  return h`<li class="evento ${feito && 'feito'}">${l.length ? h`<div class="abre"><div class="linha">${topo}</div>${nomesMarcados(l, e.presenca)}${botaoPresenca(`li-${e.id}`, l, e.presenca, e.data, e.titulo, h`data-evento="${e.id}"`)}</div>` : h`<a class="linha" href="#/evento/${e.id}">${topo}</a>`}
    <div class="botoes"><button class="botao ${feito ? 'texto' : 'suave'}" id="ev-${e.id}" data-acao="concluirEvento" data-id="${e.id}" aria-label="${feito ? 'Desfazer a conclusão de' : 'Concluir'} ${e.titulo}">${!feito && ico('certo')}${feito ? 'Desfazer' : 'Concluir'}</button>${!feito && e.data >= hoje && h`<a class="botao suave" id="fo-${e.id}" href="#/folder/${e.id}" aria-label="Divulgar ${e.titulo} no WhatsApp">${ico('whatsapp')}Divulgar</a>`}</div></li>`;
}
function quadroTreino(t) {
  const feito = !!t.feita, nome = `${t.servico.nome} ${t.sub.nome}${t.hora && ` das ${t.hora}`}`;
  return h`<section class="cartao treino ${feito && 'feito'}" style="--cor:${CORES[t.cor % CORES.length]}"><div><div class="abre"><div class="lado" style="justify-content:space-between;align-items:baseline"><h3>${t.sub.nome}</h3>${t.hora && h`<strong class="num">${t.hora}</strong>`}</div><p class="menor">${t.servico.nome} · ${t.alunos.length ? plural(t.alunos.length, 'aluno', 'alunos') : 'nenhum aluno ainda'}</p>${feito && h`<p class="menor pronta">${ico('certo')}Concluída em ${D.dataBr(t.feita.concluidoEm)}</p>`}${nomesMarcados(t.alunos, t.presenca)}${t.alunos.length > 0 && botaoPresenca(`la-${t.sub.id}-${t.hora}`, t.alunos, t.presenca, ui.dia, nome, h`data-sub="${t.sub.id}" data-hora="${t.hora}"`)}</div>
    <button class="botao ${feito ? 'texto' : 'suave'}" id="tr-${t.sub.id}-${t.hora}" data-acao="concluirAula" data-sub="${t.sub.id}" data-hora="${t.hora}" aria-label="${feito ? 'Desfazer a conclusão de' : 'Concluir'} ${nome}">${!feito && ico('certo')}${feito ? 'Desfazer' : 'Concluir'}</button></div></section>`;
}
// Só no Safari do iPhone, antes de virar ícone. O iPhone guarda os dados do Safari e os do ícone em lugares separados.
const comoInstalar = () => h`<section class="cartao pilha instalar"><h2>Coloque o app na tela do iPhone</h2><ol><li>Toque em <strong>Compartilhar</strong> ${ico('compartilhar')}, na barra do Safari. Se não aparecer, toque antes nos três pontos.</li><li>Role a lista e escolha <strong>Adicionar à Tela de Início</strong>.</li><li>Abra pelo escudo que vai aparecer entre os seus apps.</li></ol><p><strong>Cadastre só depois de abrir pelo escudo.</strong> O que for cadastrado aqui no Safari não aparece lá.</p></section>`;
function telaCalendario() {
  const dias = D.diasNoMes(ui.mes), antes = D.diaSemana(`${ui.mes}-01`), treinos = D.treinosDoDia(estado, ui.dia), eventos = D.eventosDoDia(estado, ui.dia);
  const festas = D.aniversariantes(estado, ui.dia);
  // Bolinha verde: dia com evento ou com aluno marcado. Bolinha amarela: aniversário de aluno. Treino sem ninguém não ganha bolinha. Tudo concluído: círculo verde com o sinal de ok.
  const quadro = Array.from({ length: dias }, (_, i) => {
    const data = `${ui.mes}-${String(i + 1).padStart(2, '0')}`, t = D.treinosDoDia(estado, data), ev = D.eventosDoDia(estado, data), pronto = D.diaPronto(t, ev), festa = D.aniversariantes(estado, data), verde = !pronto && (ev.length > 0 || t.some((x) => x.alunos.length));
    const fala = [D.dataLonga(data), data === hoje && 'hoje', t.length && plural(t.length, 'treino', 'treinos'), ev.length && plural(ev.length, 'evento', 'eventos'), pronto && 'tudo concluído', festa.length && `aniversário de ${festa.map((x) => x.aluno.nome).join(' e ')}`].filter(Boolean).join(', ');
    return h`<button class="dia ${data === hoje && 'hoje'} ${pronto && 'pronto'}" id="d-${data}" data-acao="dia" data-dia="${data}" aria-pressed="${String(data === ui.dia)}" aria-label="${fala}" style="${i === 0 && `grid-column:${antes + 1}`}">${pronto ? h`<span>${i + 1}</span>${ico('certo')}` : i + 1}${(verde || festa.length > 0) && h`<i>${verde && h`<b></b>`}${festa.length > 0 && h`<b class="festa"></b>`}</i>`}</button>`;
  });
  return { titulo: 'Calendário', acao: h`${seloVersao()}<a class="redondo" href="#/evento/novo" aria-label="Novo evento">${ico('mais')}</a>`, corpo: h`${iphone && !peloIcone && comoInstalar()}
    <section class="cartao gramado">${trocaMes(ui.mes, 'mesCal')}<div class="semana">${D.DIAS_CURTOS.map((d) => h`<span aria-hidden="true">${d}</span>`)}${quadro}</div></section>
    <h2 class="fita">${D.dataLonga(ui.dia)}</h2>
    ${eventos.length > 0 && h`<ul class="lista">${eventos.map(linhaEvento)}</ul>`}
    ${treinos.map(quadroTreino)}
    ${!soServicos().length ? vazio('servicos', 'Comece pelos serviços', 'Cadastre o serviço com os sub nomes, os dias e os valores. Os treinos aparecem aqui sozinhos.', ['Cadastrar serviço', '#/servico/novo'])
    : !treinos.length && !eventos.length && !festas.length && h`<p class="menor" style="text-align:center">Nenhum treino neste dia.</p>`}
    ${festas.length > 0 && h`<ul class="lista festas" aria-label="Aniversários">${festas.map(({ aluno, anos }) => h`<li><button class="linha" id="fe-${aluno.id}" data-acao="parabens" data-id="${aluno.id}"><span class="selo">${ico('bolo')}</span><span class="meio"><strong>${aluno.nome}</strong><span class="menor">Aniversário: ${plural(anos, 'ano', 'anos')}</span></span><span class="zap">${ico('whatsapp')}<span class="so-voz">Preparar a mensagem</span></span></button></li>`)}</ul>`}
    <a class="botao claro" href="#/evento/novo">${ico('mais')}Adicionar evento neste dia</a>` };
}

// Financeiro: abas Pagamentos e Resumo --------------------------------------------
const SITUACAO = { paga: 'Pago', atrasada: 'Atrasado', aberta: 'A vencer', dispensada: 'Não cobrar' };
const FILTROS = { todas: ['Todos', () => true], abertas: ['Em aberto', (s) => s === 'aberta' || s === 'atrasada'], pagas: ['Pagos', (s) => s === 'paga'] };
const alunoDe = (c) => estado.alunos.find((a) => a.id === c.alunoId);
// Na lista, o ano só aparece quando não é o do mês aberto.
const nomeCobranca = (c, ano = '') => { const mes = D.nomeMes(c.mes).toLowerCase(); return D.avulsa(c) ? c.itens[0] : `Mensalidade de ${c.mes.slice(0, 4) === ano ? mes.split(' ')[0] : mes}`; };
function linhaCobranca(c) {
  const s = D.situacao(c, hoje), detalhe = s === 'paga' ? `${c.forma} em ${D.dataBr(c.pagoEm)}` : s === 'dispensada' ? 'Não será cobrado' : `${s === 'atrasada' ? 'Venceu' : 'Vence'} em ${D.dataBr(c.vencimento)}`;
  return h`<li><button class="linha" id="p-${c.id}" data-acao="abrirCobranca" data-id="${c.id}"><span class="meio"><strong>${nomeCobranca(c, ui.mesPag.slice(0, 4))}</strong>${c.partes?.length > 1 && c.partes.map((p) => h`<span class="menor">${p.nome}: ${D.dinheiro(p.valor).replace(' ', '\u00a0')}</span>`)}<span class="menor">${detalhe}</span></span><span class="fim"><strong class="num">${D.dinheiro(s === 'paga' ? c.valorPago : c.valor)}</strong><span class="etiqueta ${s}">${SITUACAO[s]}</span></span></button></li>`;
}
// O total no alto do quadro é tudo o que o aluno deve, mesmo com o filtro mostrando só uma parte.
const quadroAluno = (c) => h`<ul class="lista conta" aria-label="${c.aluno.nome}"><li class="linha topo"><h2 class="meio">${c.aluno.nome}</h2>${c.deve > 0 ? h`<p class="fim"><span class="menor">Deve</span><strong class="num">${D.dinheiro(c.deve)}</strong></p>` : h`<p class="menor">Não deve nada</p>`}${c.deve > 0 && h`<button class="redondo zap" id="z-${c.aluno.id}" data-acao="cobrar" data-id="${c.aluno.id}" aria-label="Preparar a cobrança de ${c.aluno.nome} para o WhatsApp">${ico('whatsapp')}</button>`}</li>${c.mostra.map(linhaCobranca)}${c.depois > 0 && h`<li class="menor depois">Mais ${D.dinheiro(c.depois)} de produto ou evento nos próximos meses.</li>`}</ul>`;
function telaPagamentos({ id }) {
  const aba = (para, texto, aqui) => h`<a href="${para}" data-acao="aba" ${aqui && new Pagina('aria-current="page"')}>${texto}</a>`, resumo = id === 'resumo';
  return { titulo: 'Financeiro', abas: h`<nav class="abas" aria-label="Financeiro">${aba('#/pagamentos', 'Pagamentos', !resumo)}${aba('#/pagamentos/resumo', 'Resumo', resumo)}</nav>`, corpo: h`${trocaMes(ui.mesPag, 'mesPag')}${resumo ? abaResumo() : abaPagamentos()}` };
}
function abaPagamentos() {
  const contas = D.contasDoMes(estado, ui.mesPag, hoje), r = D.resumo(contas.flatMap((c) => c.cobrancas), hoje), total = r.recebido + r.aberto + r.atrasado, antes = D.atrasadasAntes(estado, ui.mesPag, hoje).reduce((t, c) => t + c.valor, 0);
  const quais = (f) => contas.map((c) => ({ ...c, mostra: c.cobrancas.filter((x) => FILTROS[f][1](D.situacao(x, hoje))) })).filter((c) => c.mostra.length), mostra = quais(ui.filtro);
  return h`${contas.length > 0 ? h`<section class="placar"><div><p>Recebido</p><p class="grande num">${D.dinheiro(r.recebido)}</p></div><div class="barra"><i style="width:${total ? Math.round((r.recebido / total) * 100) : 0}%"></i></div><dl><div><dt>A vencer</dt><dd class="num">${D.dinheiro(r.aberto)}</dd></div><div><dt>Atrasado</dt><dd class="num">${D.dinheiro(r.atrasado)}</dd></div></dl>${antes > 0 && h`<p>O atrasado inclui ${D.dinheiro(antes)} de meses anteriores.</p>`}</section>
    <div class="filtros" role="group" aria-label="Mostrar alunos">${Object.entries(FILTROS).map(([k, [t]]) => h`<button id="f-${k}" data-acao="filtro" data-filtro="${k}" aria-pressed="${String(ui.filtro === k)}">${t} (${quais(k).length})</button>`)}</div>
    ${mostra.length ? mostra.map(quadroAluno) : h`<p class="menor" style="text-align:center">${ui.filtro === 'pagas' ? 'Ninguém pagou ainda neste mês.' : 'Ninguém está devendo neste mês.'}</p>`}`
    : estado.alunos.some((a) => a.planos.length) ? h`<p class="menor" style="text-align:center;padding:24px 0">Nenhuma mensalidade neste mês.</p>` : vazio('pagamentos', 'Nenhuma mensalidade', 'Quando você cadastrar um aluno e escolher o serviço dele, a mensalidade aparece aqui sozinha todo mês.', estado.servicos.length ? ['Cadastrar aluno', '#/aluno/novo'] : ['Cadastrar serviço', '#/servico/novo'])}`;
}
// O mês separado por serviço: o que entrou, o que falta entrar e as despesas. O saldo é só o que já entrou menos as despesas.
const saldo = (v) => h`<strong class="num ${v < 0 && 'negativo'}">${D.dinheiro(v)}</strong>`;
const quadroServico = (g) => h`<ul class="lista conta" aria-label="${g.nome}"><li class="linha topo"><h2 class="meio">${g.nome}${g.produto && h`<span class="menor">Produto</span>`}</h2><p class="fim"><span class="menor">Saldo</span>${saldo(g.saldo)}</p></li>
    ${[['Recebido', g.recebido], g.aReceber > 0 && ['A receber', g.aReceber], ['Despesas', g.gasto]].filter(Boolean).map(([nome, v]) => h`<li class="soma"><span>${nome}</span><strong class="num">${D.dinheiro(v)}</strong></li>`)}
    ${g.despesas.map((d) => h`<li class="gasto"><a class="linha" href="#/despesa/${d.id}"><span class="meio">${d.descricao}<span class="menor">${D.dataBr(d.data)}</span></span><span class="num">${D.dinheiro(d.valor)}</span>${ico('avancar')}</a></li>`)}</ul>`;
function abaResumo() {
  const r = D.resumoPorServico(estado, ui.mesPag, hoje), nova = h`<a class="botao" href="#/despesa/novo">${ico('mais')}Adicionar despesa</a>`;
  if (!r.grupos.length) return h`<section class="cartao vazio">${ico('pagamentos')}<h2>Nada neste mês ainda</h2><p>O que você receber aparece aqui sozinho, separado por serviço. As despesas são anotadas por você.</p></section>${nova}`;
  return h`<section class="placar"><div><p>Saldo do mês</p><p class="grande num">${D.dinheiro(r.saldo)}</p></div><dl class="contas"><div><dt>Recebido</dt><dd class="num">${D.dinheiro(r.recebido)}</dd></div><div><dt>Despesas</dt><dd class="num">${D.dinheiro(r.gasto)}</dd></div><div><dt>A receber</dt><dd class="num">${D.dinheiro(r.aReceber)}</dd></div></dl><p>O saldo é o recebido menos as despesas.</p></section>
    ${nova}${r.grupos.map(quadroServico)}`;
}
// Formulário da despesa: cada uma é de um serviço, de um produto, dos eventos ou da escolinha toda.
function telaDespesa({ id }) {
  if (!abrirForm('despesa', id, () => ({ id: D.novoId(), descricao: '', valor: null, data: ui.mesPag === D.mesDe(hoje) ? hoje : `${ui.mesPag}-01`, onde: '' }))) return { titulo: 'Financeiro', voltar: '#/pagamentos/resumo', corpo: h`<p>Esta despesa não existe mais.</p>` };
  const d = ui.form.dados, opcoes = D.ondeGastar(estado); if (d.onde && !opcoes.some(([v]) => v === d.onde)) opcoes.push([d.onde, `${d.nome} (excluído)`]);
  return { titulo: ui.form.novo ? 'Nova despesa' : 'Editar despesa', voltar: '#/pagamentos/resumo', corpo: h`<form class="pilha" id="form" data-enviar="salvarDespesa" novalidate>
    <section class="cartao pilha">${campo('descricao', 'O que é', { extra: 'placeholder="Aluguel da quadra, bolas, professor" maxlength="80"' })}<div class="dois">${campo('valor', 'Valor', { tipo: 'dinheiro' })}${campo('data', 'Dia', { tipo: 'data' })}</div>
      ${lista('onde', 'De qual serviço', [...(d.onde ? [] : [['', 'Escolha na lista']]), ...opcoes], d.onde)}<p class="menor">Use <strong>Geral da escolinha</strong> para o que serve a todos os serviços.</p></section>
    ${!ui.form.novo && h`<button type="button" class="botao texto risco" data-acao="apagarDespesa">Excluir despesa</button>`}
    <div class="salvar"><button class="botao">${ico('certo')}Salvar despesa</button></div></form>` };
}

// Cadastro: abas Alunos, Serviços, Estoque, Categorias e Configurações ----------------------------------------------
function telaCadastro({ id }) {
  const qual = ['servicos', 'estoque', 'categorias', 'configuracoes'].includes(id) ? id : 'alunos', aba = (para, texto) => h`<a href="#/cadastro/${para}" data-acao="aba" ${qual === para && new Pagina('aria-current="page"')}>${texto}</a>`;
  return { titulo: 'Cadastro', acao: h`<a class="redondo" href="#/copia" aria-label="Cópia de segurança">${ico('copia')}</a>`, abas: h`<nav class="abas cinco" aria-label="Tipo de cadastro">${aba('alunos', 'Alunos')}${aba('servicos', 'Serviços')}${aba('estoque', 'Estoque')}${aba('categorias', 'Categorias')}${aba('configuracoes', 'Configurações')}</nav>`, corpo: { alunos: abaAlunos, servicos: abaServicos, estoque: abaEstoque, categorias: abaCategorias, configuracoes: abaConfiguracoes }[qual]() };
}
function abaAlunos() {
  if (!estado.alunos.length) return vazio('alunos', 'Nenhum aluno ainda', estado.servicos.length ? 'Cadastre o aluno e escolha o serviço, o sub nome e os dias dele.' : 'Dica: cadastre primeiro os serviços. Assim você já escolhe os dias e o valor de cada aluno.', ['Cadastrar aluno', '#/aluno/novo']);
  return h`<a class="botao" href="#/aluno/novo">${ico('mais')}Cadastrar aluno</a>
    <div class="campo"><label for="busca">Buscar aluno</label><input class="entrada" id="busca" type="search" autocomplete="off" value="${ui.busca}" placeholder="Nome ou responsável"></div><div id="achados" class="pilha">${achados()}</div>`;
}
function achados() {
  const b = D.semAcento(ui.busca), l = estado.alunos.filter((a) => !b || D.semAcento(`${a.nome} ${a.responsavel}`).includes(b)).sort(D.porNome), grupo = (ativo) => l.filter((a) => a.ativo === ativo);
  const linhas = (g) => h`<ul class="lista">${g.map((a) => h`<li><a class="linha" href="#/aluno/${a.id}"><span class="selo" aria-hidden="true">${iniciais(a.nome)}</span><span class="meio"><strong>${a.nome}</strong>${estado.categorias.length > 0 && h`<span class="menor">Categoria: ${D.categoriaDe(estado, a)?.nome ?? 'nenhuma'}</span>`}<span class="menor">${D.planosDoAluno(estado, a).map((p) => [D.textoPlano(p), a.ativo && D.faltaEscolher(p.dias, p.hora)].filter(Boolean).join(', ')).join(' + ') || 'Sem serviço'}</span></span>${a.planos.length > 0 && h`<strong class="num">${D.dinheiro(D.valorDoAluno(estado, a))}</strong>`}</a></li>`)}</ul>`;
  return !l.length ? h`<p class="menor" style="text-align:center">Nenhum aluno com este nome.</p>` : h`${grupo(true).length > 0 && h`<p class="menor">${plural(grupo(true).length, 'aluno ativo', 'alunos ativos')}</p>${linhas(grupo(true))}`}${grupo(false).length > 0 && h`<p class="menor">${plural(grupo(false).length, 'inativo', 'inativos')}</p>${linhas(grupo(false))}`}`;
}
const soServicos = () => estado.servicos.filter((s) => !D.ehProduto(s));
function abaServicos() {
  const servicos = soServicos(), topo = (s) => h`<div class="lado" style="justify-content:space-between;align-items:baseline"><h2>${s.nome}</h2><span class="menor" style="color:var(--verde);font-weight:700">Editar</span></div>`;
  const linha = (a, b) => h`<div style="display:flex;justify-content:space-between;gap:12px"><span>${a}</span><span class="num" style="font-weight:700">${b}</span></div>`;
  if (!servicos.length) return vazio('servicos', 'Nenhum serviço ainda', 'Exemplo: Futebol, com os sub nomes Sub-7 e Sub-9. Cada sub nome tem a sua lista de dias e valores.', ['Cadastrar serviço', '#/servico/novo']);
  return h`<a class="botao" href="#/servico/novo">${ico('mais')}Cadastrar serviço</a>${servicos.map((s) => h`<a class="cartao treino" style="--cor:${CORES[estado.servicos.indexOf(s) % CORES.length]};color:inherit;text-decoration:none" href="#/servico/${s.id}"><div class="pilha" style="gap:12px">${topo(s)}${s.subs.map((x) => { const n = D.alunosDe(estado, { subId: x.id }).filter((a) => a.ativo).length; return h`<div><h3>${x.nome}${n > 0 && h` <span class="menor">(${plural(n, 'aluno', 'alunos')})</span>`}</h3>${x.opcoes.map((o) => linha(D.textoOpcao(o), D.dinheiro(o.valor)))}</div>`; })}</div></a>`)}
    ${estado.servicos.length > servicos.length && h`<p class="menor" style="text-align:center">Os produtos ficam na aba Estoque.</p>`}`;
}
// Produtos, com tamanho, valor e quantidade. Cada venda para um aluno tira uma unidade (dados.js).
const corEstoque = (n) => (n === undefined ? '' : n > 0 ? 'paga' : 'atrasada');
function abaEstoque() {
  const produtos = estado.servicos.filter(D.ehProduto);
  if (!produtos.length) return vazio('caixa', 'Nenhum produto ainda', 'Exemplo: Uniforme, com os tamanhos P, M e G. Quando você adiciona o produto em um aluno, sai uma unidade daqui sozinha.', ['Cadastrar produto', '#/servico/produto']);
  return h`<a class="botao" href="#/servico/produto">${ico('mais')}Cadastrar produto</a>
    ${produtos.map((s) => h`<ul class="lista conta" aria-label="${s.nome}"><li><a class="linha topo" href="#/servico/${s.id}"><h2 class="meio">${s.nome}</h2><span class="menor editar">Editar</span></a></li>${s.subs.map((x) => { const o = x.opcoes[0], abertas = estado.cobrancas.filter((c) => c.produto?.opcaoId === o.id && !D.resolvida(c)).length; return h`<li><button class="linha" id="es-${o.id}" data-acao="abrirEstoque" data-id="${o.id}"><span class="meio"><strong>${x.nome || 'Tamanho único'}</strong><span class="menor"><span class="num">${D.dinheiro(o.valor)}</span>${abertas > 0 && `, ${abertas} a receber`}</span></span><span class="etiqueta ${corEstoque(o.estoque)}">${D.textoEstoque(o.estoque)}</span>${ico('avancar')}</button></li>`; })}</ul>`)}
    <p class="menor" style="text-align:center">Toque no tamanho para mudar a quantidade. Ao adicionar o produto em um aluno, sai uma unidade sozinha.</p>`;
}
function folhaEstoque(id) {
  const x = todasOpcoes().find((y) => y.opcao.id === id); if (!x) return; const n = x.opcao.estoque;
  if (ui.folha?.id !== id) ui.folha = { id, dados: { chegaram: null, total: n ?? null }, erros: {} };
  abrirFolha(comFolha(() => h`<form data-enviar="salvarEstoque" novalidate><div><h2 id="folha-titulo">${D.nomeProduto(x.servico, x.sub)}</h2><p class="menor">${D.dinheiro(x.opcao.valor)}. ${D.textoEstoque(n)}.</p></div>
    ${n === undefined ? campo('total', 'Quantos você tem hoje', { tipo: 'quantidade' }) : h`<div class="dois">${campo('chegaram', 'Chegaram mais', { tipo: 'quantidade' })}${campo('total', 'Fica no estoque', { tipo: 'quantidade' })}</div>`}
    <div class="acoes"><button class="botao">${ico('certo')}Salvar estoque</button><button type="button" class="botao texto" data-acao="fechar">Cancelar</button></div></form>`), ui.folha);
}

// Configurações: a imagem e os textos das mensagens do WhatsApp.
const marcas = (onde, l) => h`<div class="marcas"><span class="menor">Colocar no texto:</span>${l.map(([m, t]) => h`<button type="button" class="marca" data-acao="porMarca" data-onde="${onde}" data-marca="${m}">${t}</button>`)}</div>`;
function abaConfiguracoes() {
  if (ui.form?.hash !== location.hash) { ui.form = { hash: location.hash, tipo: 'config', dados: D.mensagens(estado) }; ui.erros = {}; ui.sujo = false; }
  const { imagem } = ui.form.dados.aniversario, ver = (qual) => h`<button type="button" class="botao claro" id="ver-${qual}" data-acao="verCartao" data-qual="${qual}">Ver como fica</button>`;
  return h`<form class="pilha config" data-enviar="salvarConfig" novalidate>
    <section class="cartao pilha"><div><h2>Mensagem de aniversário</h2><p class="menor">No dia, o aluno aparece no Calendário. Toque nele para enviar.</p></div>
      <div class="campo"><span class="rotulo">Imagem</span>${imagem ? h`<img class="foto" src="${imagem}" alt="Imagem escolhida para o aniversário">` : h`<p class="menor">Sem imagem, o cartão sai com o escudo.</p>`}<button type="button" class="botao suave" id="escolher-foto" data-acao="escolherFoto">${ico('foto')}${imagem ? 'Trocar imagem' : 'Colocar imagem'}</button>${imagem && h`<button type="button" class="botao texto risco" data-acao="tirarFoto">Tirar imagem</button>`}<input type="file" id="foto" accept="image/*" hidden></div>
      <div class="campo">${campo('aniversario.texto', 'Mensagem', { tipo: 'longo', extra: 'maxlength="500"' })}${marcas('aniversario.texto', [['[nome]', 'Nome do aluno'], ['[idade]', 'Idade']])}</div>${ver('aniversario')}</section>
    <section class="cartao pilha"><div><h2>Mensagem de cobrança</h2><p class="menor">Vai junto com os valores do aluno. É um bom lugar para a sua chave Pix.</p></div>
      <div class="campo">${campo('cobranca.texto', 'Texto padrão', { tipo: 'longo', extra: 'maxlength="700"' })}${marcas('cobranca.texto', [['[nome]', 'Nome do aluno'], ['[valor]', 'Valor'], ['[mês]', 'Mês']])}</div>${ver('cobranca')}</section>
    <button class="botao">${ico('certo')}Salvar configurações</button></form>`;
}

function abaCategorias() {
  if (!estado.categorias.length) return vazio('alunos', 'Nenhuma categoria ainda', 'Exemplo: Sub-7, Sub-9 ou Feminino. Cada aluno fica em uma, e no evento você coloca a categoria inteira de uma vez.', ['Cadastrar categoria', '#/categoria/novo']);
  const sem = estado.alunos.filter((a) => a.ativo && !D.categoriaDe(estado, a)).sort(D.porNome);
  return h`<a class="botao" href="#/categoria/novo">${ico('mais')}Cadastrar categoria</a>
    <ul class="lista">${D.categorias(estado).map((c) => { const n = D.alunosDaCategoria(estado, c.id).filter((a) => a.ativo).length; return h`<li><a class="linha" href="#/categoria/${c.id}"><span class="selo">${ico('alunos')}</span><span class="meio"><strong>${c.nome}</strong><span class="menor">${n ? plural(n, 'aluno', 'alunos') : 'Nenhum aluno ainda'}</span></span><span class="menor editar">Editar</span></a></li>`; })}</ul>
    ${sem.length > 0 && h`<section class="cartao pilha"><div><h2>Sem categoria (${sem.length})</h2><p class="menor">Toque no nome para escolher a categoria.</p></div>${nomesClicaveis(sem)}</section>`}`;
}
// Formulário da categoria: o nome e os alunos dela.
function telaCategoria({ id }) {
  if (!abrirForm('categoria', id, () => ({ id: D.novoId(), nome: '' }))) return { ...sumiu, voltar: '#/cadastro/categorias' };
  const c = ui.form.dados; ui.form.novos ??= []; ui.form.alunos ??= D.alunosDaCategoria(estado, c.id).map((a) => a.id); const l = nomesDe(ui.form.alunos);
  return { titulo: ui.form.novo ? 'Nova categoria' : 'Editar categoria', voltar: '#/cadastro/categorias', corpo: h`<form class="pilha" id="form" data-enviar="salvarCategoria" novalidate>
    <section class="cartao pilha">${campo('nome', 'Nome da categoria', { extra: 'placeholder="Sub-7" maxlength="60"' })}
      <div class="campo"><span class="rotulo">Alunos${l.length > 0 && ` (${l.length})`}</span>${l.length > 0 && h`<div class="fichas">${l.map((a) => h`<span class="ficha">${a.nome}${!a.ativo && ' (inativo)'}<button type="button" data-acao="tirarDaCategoria" data-id="${a.id}" aria-label="Tirar ${a.nome} desta categoria">${ico('fechar')}</button></span>`)}</div>`}<button type="button" class="botao suave" id="alunos-categoria" data-acao="alunosCategoria">${ico('alunos')}Adicionar alunos</button></div></section>
    ${!ui.form.novo && h`<button type="button" class="botao texto risco" data-acao="apagarCategoria">Excluir categoria</button>`}
    <div class="salvar"><button class="botao">${ico('certo')}Salvar categoria</button></div></form>` };
}

// Formulário do serviço ----------------------------------------------------------
const novaOpcao = () => ({ id: D.novoId(), dias: [], valor: null }), novoSub = () => ({ id: D.novoId(), nome: '', opcoes: [novaOpcao()] });
function abrirForm(tipo, id, novo) {
  if (ui.form?.hash === location.hash) return true;
  const achado = estado[`${tipo}s`].find((x) => x.id === id); if (id !== 'novo' && !achado) return false;
  ui.form = { hash: location.hash, tipo, novo: !achado, dados: achado ? structuredClone(achado) : novo() }; ui.erros = {}; ui.sujo = false; return true;
}
const sumiu = { titulo: 'Cadastro', voltar: '#/cadastro/alunos', corpo: h`<p>Este cadastro não existe mais.</p>` };
const escolherDias = (c, dias) => h`<div class="dias">${D.DIAS_CURTOS.map((d, n) => h`<label><input type="checkbox" id="c-${c}-${n}" data-campo="${c}" data-tipo="dia" value="${n}" aria-label="${D.DIAS[n]}" ${dias.includes(n) && new Pagina('checked')} ${invalido(c)}>${d}</label>`)}</div>${erro(c)}`;
// Serviço e produto usam o mesmo formulário. O produto não tem dias e cada sub nome tem um valor só.
function telaServico({ id }) {
  if (!abrirForm('servico', id === 'produto' ? 'novo' : id, () => ({ id: D.novoId(), ...(id === 'produto' && { tipo: 'produto' }), nome: '', subs: [novoSub()] }))) return sumiu;
  const s = ui.form.dados, produto = D.ehProduto(s), coisa = produto ? 'produto' : 'serviço'; ui.form.turmas ??= D.turmasDoServico(estado, s.id); ui.form.novos ??= [];
  const diasEValor = (sub, i) => h`${sub.opcoes.map((o, j) => { const c = `subs.${i}.opcoes.${j}`; return h`<div class="pilha opcao" style="gap:12px"><fieldset class="campo"><legend>Dias</legend>${!o.livre && h`${escolherDias(`${c}.dias`, o.dias)}`}<label class="escolha" style="margin-top:8px"><input type="checkbox" id="c-${c}.livre" data-campo="${c}.livre" data-tipo="marcado" data-redesenha ${o.livre && new Pagina('checked')} ${invalido(`${c}.livre`)}><span>Sem dia definido<small class="menor">Os dias são escolhidos no cadastro de cada aluno.</small></span></label>${erro(`${c}.livre`)}</fieldset>
        ${campo(`${c}.hora`, 'Horário (opcional)', { tipo: 'hora' })}
        <div class="lado">${campo(`${c}.valor`, 'Valor por mês', { tipo: 'dinheiro' })}${sub.opcoes.length > 1 && h`<button type="button" class="lixeira" data-acao="tirarOpcao" data-i="${i}" data-j="${j}" aria-label="Remover estes dias e valor">${ico('lixeira')}</button>`}</div>${alunosDaOpcao(o, i, j)}</div>`; })}
        <button type="button" class="botao claro" data-acao="maisOpcao" data-i="${i}">${ico('mais')}Outros dias e valor</button>`;
  const soValor = (sub, i) => h`<div class="dois">${campo(`subs.${i}.opcoes.0.valor`, 'Valor', { tipo: 'dinheiro' })}${campo(`subs.${i}.opcoes.0.estoque`, 'Em estoque', { tipo: 'quantidade' })}</div>${alunosDaOpcao(sub.opcoes[0], i, 0)}`;
  return { titulo: `${ui.form.novo ? 'Novo' : 'Editar'} ${coisa}`, voltar: `#/cadastro/${produto ? 'estoque' : 'servicos'}`, corpo: h`<form class="pilha" id="form" data-enviar="salvarServico" novalidate>
    <section class="cartao">${campo('nome', `Nome do ${coisa}`, { extra: `placeholder="${produto ? 'Uniforme' : 'Futebol'}" maxlength="60"` })}${produto && h`<p class="menor" style="margin-top:8px">Pode repetir o nome de um produto que já existe. O que diferencia é o tamanho.</p>`}</section>
    ${produto && h`<p class="menor">Cada aluno recebe uma cobrança só, que vence junto da próxima mensalidade. Quem já pagou sai da lista de alunos.</p><p class="menor">Escreva a quantidade que você tem hoje. Cada aluno adicionado tira uma unidade.</p>`}
    <h2>${produto ? 'Tamanhos' : 'Sub nomes'}</h2>
    ${s.subs.map((sub, i) => h`<section class="cartao sub"><header>${campo(`subs.${i}.nome`, !produto ? 'Sub nome' : s.subs.length === 1 ? 'Tamanho (se tiver)' : 'Tamanho', { extra: `placeholder="${produto ? 'M' : 'Sub-7'}" maxlength="60"` })}${s.subs.length > 1 && h`<button type="button" class="lixeira" data-acao="tirarSub" data-i="${i}" aria-label="Remover ${produto ? 'tamanho' : 'sub nome'} ${sub.nome || i + 1}">${ico('lixeira')}</button>`}</header>
      <div class="pilha">${(produto ? soValor : diasEValor)(sub, i)}</div></section>`)}
    <button type="button" class="botao claro" data-acao="maisSub">${ico('mais')}${produto ? 'Outro tamanho' : 'Outro sub nome'}</button>
    ${!ui.form.novo && h`<button type="button" class="botao texto risco" data-acao="apagarServico">Excluir ${coisa}</button>`}
    <div class="salvar"><button class="botao">${ico('certo')}Salvar ${coisa}</button></div></form>` };
}

// Os alunos de cada linha de dias e valor. Só vale depois de "Salvar serviço".
const todosAlunos = () => [...estado.alunos, ...(ui.form?.novos ?? []), ...(ui.folha?.novos ?? [])];
const nomesDe = (ids) => todosAlunos().filter((a) => ids.includes(a.id)).sort(D.porNome);
function alunosDaOpcao(o, i, j) {
  const l = nomesDe(ui.form.turmas[o.id] ?? []), sub = ui.form.dados.subs[i];
  // A ficha mostra o que é só daquele aluno: os dias, quando o serviço não define, e o horário diferente do serviço.
  const seus = (a) => {
    const p = a.planos.find((x) => x.subId === sub.id), antes = p && D.acharPlano(estado, p), dias = o.livre ? antes?.dias ?? [] : o.dias, hora = o.hora ? p?.opcaoId === o.id && p.hora : antes?.hora;
    const l = [o.livre && dias.length > 0 && D.textoDias(dias), hora && hora !== o.hora && hora, D.faltaEscolher(o.livre ? dias : [0], hora || o.hora)].filter(Boolean); return l.length > 0 && `: ${l.join(', ')}`;
  };
  return h`<div class="campo" id="alunos-${i}-${j}"><span class="rotulo">Alunos${l.length > 0 && ` (${l.length})`}</span>${l.length > 0 && h`<div class="fichas">${l.map((a) => h`<span class="ficha">${a.nome}${!a.ativo && ' (inativo)'}${!D.ehProduto(ui.form.dados) && seus(a)}<button type="button" data-acao="tirarDaTurma" data-opcao="${o.id}" data-id="${a.id}" aria-label="Tirar ${a.nome} ${D.ehProduto(ui.form.dados) ? 'deste produto' : 'destes dias'}">${ico('fechar')}</button></span>`)}</div>`}<button type="button" class="botao suave" id="turma-${i}-${j}" data-acao="abrirTurma" data-i="${i}" data-j="${j}">${ico('alunos')}Adicionar alunos</button></div>`;
}
// Remover dias ou sub nome tira os alunos de lá, então pergunta antes.
async function podeRemover(titulo, opcoes) {
  const l = nomesDe(opcoes.flatMap((o) => ui.form.turmas[o.id] ?? []));
  return !l.length || perguntar(titulo, `${l.map((a) => a.nome).join(', ')} ${l.length === 1 ? 'sai daqui. O cadastro continua' : 'saem daqui. O cadastro deles continua'}${D.ehProduto(ui.form.dados) ? ', mas a cobrança em aberto é apagada' : ''}.`, 'Remover');
}

// Formulário do evento -----------------------------------------------------------
// Com valor e alunos, cada um recebe uma cobrança em Pagamentos. Sem valor, o evento só fica no calendário.
// Escolher a categoria já põe no evento todos os alunos ativos dela.
function categoriaNoEvento(e) {
  const texto = (c) => { const l = D.ativosDaCategoria(estado, c.id), faltam = D.faltamNoEvento(estado, e, c.id).length; return [faltam, !l.length ? 'sem alunos' : !faltam ? 'já está no evento' : faltam < l.length ? `faltam ${faltam} de ${l.length}` : plural(l.length, 'aluno', 'alunos')]; };
  return h`<div class="campo"><label for="mais-categoria">Adicionar categoria</label><select class="entrada" id="mais-categoria"><option value="">${estado.categorias.length ? 'Escolha na lista' : 'Nenhuma cadastrada'}</option>${D.categorias(estado).map((c) => { const [faltam, t] = texto(c); return h`<option value="${c.id}" ${!faltam && new Pagina('disabled')}>${c.nome} (${t})</option>`; })}</select>${!estado.categorias.length && h`<p class="menor">Para criar, use a aba Categorias do Cadastro.</p>`}</div>`;
}
function telaEvento({ id }) {
  if (!abrirForm('evento', id, () => ({ id: D.novoId(), data: ui.dia, titulo: '', hora: '', obs: '' }))) return { titulo: 'Calendário', voltar: '#/calendario', corpo: h`<p>Este evento não existe mais.</p>` };
  const e = ui.form.dados; if (!ui.form.novos) { ui.form.novos = []; e.valor ??= null; e.alunos = D.alunosDoEvento(estado, e); }
  const l = nomesDe(e.alunos), pagou = new Set(D.cobrancasDoEvento(estado, e.id).filter((c) => c.pagoEm).map((c) => c.alunoId));
  return { titulo: ui.form.novo ? 'Novo evento' : 'Editar evento', voltar: '#/calendario', corpo: h`<form class="pilha" id="form" data-enviar="salvarEvento" novalidate>
    <section class="cartao pilha">${campo('titulo', 'O que é', { extra: 'placeholder="Jogo, reunião, feriado" maxlength="80"' })}<div class="dois">${campo('data', 'Dia', { tipo: 'data' })}${campo('hora', 'Horário', { tipo: 'hora' })}</div>${campo('obs', 'Observação', { extra: 'maxlength="200"' })}</section>
    <h2>Alunos e valor (opcional)</h2>
    <section class="cartao pilha">${campo('valor', 'Valor por aluno', { tipo: 'dinheiro' })}
      <div class="campo"><span class="rotulo">Alunos${l.length > 0 && ` (${l.length})`}</span>${l.length > 0 && h`<div class="fichas">${l.map((a) => h`<span class="ficha">${a.nome}${pagou.has(a.id) ? ': já pagou' : !a.ativo && ' (inativo)'}<button type="button" data-acao="tirarDoEvento" data-id="${a.id}" aria-label="Tirar ${a.nome} deste evento">${ico('fechar')}</button></span>`)}</div>`}<button type="button" class="botao suave" id="alunos-evento" data-acao="alunosEvento">${ico('alunos')}Adicionar alunos</button></div>
      ${categoriaNoEvento(e)}
      <p class="menor">Cada aluno recebe uma cobrança em Pagamentos, que vence no dia do evento. Sem valor, ninguém é cobrado.${pagou.size > 0 && ' O que já foi pago não muda.'}</p></section>
    ${!ui.form.novo && h`<a class="botao claro" href="#/folder/${e.id}">${ico('whatsapp')}Folder para divulgar</a><button type="button" class="botao texto risco" data-acao="apagarEvento">Excluir evento</button>`}
    <div class="salvar"><button class="botao">${ico('certo')}Salvar evento</button></div></form>` };
}

// Formulário do aluno ------------------------------------------------------------
// Todos os dias e valores de todos os serviços, na ordem do cadastro.
const todasOpcoes = () => estado.servicos.flatMap((s) => s.subs.flatMap((x) => x.opcoes.map((o) => ({ servico: s, sub: x, opcao: o, plano: { servicoId: s.id, subId: x.id, opcaoId: o.id, ...(o.livre && { dias: [] }) } }))));
const opcaoUnica = () => { const l = todasOpcoes().filter((x) => !D.ehProduto(x.servico)); return l.length === 1 ? [l[0].plano] : []; };
function servicosDoAluno(a) {
  // O serviço entra uma vez. O produto pode ser vendido de novo, então continua na lista.
  const livres = todasOpcoes().filter((x) => D.ehProduto(x.servico) || !a.planos.some((p) => p.opcaoId === x.opcao.id)), temProduto = livres.some((x) => D.ehProduto(x.servico)), valor = (x) => D.dinheiro(x.opcao.valor).replace(' ', '\u00a0');
  const resta = (x) => x.opcao.estoque - ui.form.novas.filter((p) => p.opcaoId === x.opcao.id).length + D.comprasDe(estado, a.id).filter((c) => c.produto.opcaoId === x.opcao.id && ui.form.tirar.includes(c.id)).length;
  const texto = (x) => (D.ehProduto(x.servico) ? `${x.sub.nome || x.servico.nome}: ${valor(x)}, uma vez${x.opcao.estoque === undefined ? '' : resta(x) > 0 ? ` (${resta(x)} em estoque)` : ' (sem estoque)'}` : `${x.sub.nome}, ${D.textoOpcao(x.opcao).replace('Sem', 'sem')}: ${valor(x)}`);
  const linha = (nome, detalhe, quanto, botao) => h`<li class="linha"><span class="meio"><strong>${nome}</strong>${detalhe && h`<span class="menor">${detalhe}</span>`}</span>${quanto !== undefined && h`<strong class="num">${D.dinheiro(quanto)}</strong>`}${botao}</li>`;
  const tirar = (acao, dado, nome) => h`<button type="button" class="lixeira" data-acao="${acao}" data-i="${dado}" aria-label="Remover ${nome} do aluno">${ico('lixeira')}</button>`;
  const planos = a.planos.map((p, i) => { const x = D.acharPlano(estado, p); const l = linha(x?.servico.nome ?? 'Serviço que não existe mais', x && (x.opcao.livre ? x.sub.nome : `${x.sub.nome}, ${D.textoOpcao(x.opcao)}`), x?.opcao.valor, tirar('tirarPlano', i, x?.servico.nome ?? 'serviço')); return x ? h`${l}<li class="dias-aluno">${x.opcao.livre && h`<fieldset class="campo"><legend>Dias de treino</legend>${escolherDias(`planos.${i}.dias`, x.dias)}</fieldset>`}${campo(`planos.${i}.hora`, x.opcao.hora ? 'Outro horário (opcional)' : 'Horário', { tipo: 'hora' })}${x.opcao.hora && h`<p class="menor">O serviço é às ${x.opcao.hora}. Preencha só se este aluno treina em outro horário.</p>`}</li>` : l; });
  const novas = ui.form.novas.map((p, i) => { const x = D.acharPlano(estado, p), nome = D.nomeProduto(x.servico, x.sub); return linha(nome, `Uma vez, vence em ${D.dataBr(D.vencimentoDaVenda(a, hoje))}`, x.opcao.valor, tirar('tirarNova', i, nome)); });
  const compras = D.comprasDe(estado, a.id).filter((c) => !ui.form.tirar.includes(c.id)).map((c) => { const s = D.situacao(c, hoje), aberta = s === 'aberta' || s === 'atrasada'; return linha(c.itens[0], s === 'paga' ? `Pago em ${D.dataBr(c.pagoEm)}` : aberta ? `Uma vez, ${s === 'aberta' ? 'vence' : 'venceu'} em ${D.dataBr(c.vencimento)}` : 'Não será cobrado', s === 'paga' ? c.valorPago : c.valor, aberta ? tirar('tirarCompra', c.id, c.itens[0]) : h`<span class="lixeira" style="color:var(--verde)">${s === 'paga' && ico('certo')}</span>`); });
  return h`${livres.length > 0 && h`<section class="cartao"><div class="campo"><label for="mais-servico">Adicionar serviço${temProduto && ' ou produto'}</label><select class="entrada" id="mais-servico"><option value="">${a.planos.length + novas.length ? 'Escolha mais um' : 'Escolha na lista'}</option>${[...soServicos(), ...estado.servicos.filter(D.ehProduto)].map((s) => { const l = livres.filter((x) => x.servico === s); return l.length > 0 && h`<optgroup label="${s.nome}${D.ehProduto(s) && ' (produto)'}">${l.map((x) => h`<option value="${x.opcao.id}">${texto(x)}</option>`)}</optgroup>`; })}</select></div></section>`}
    ${planos.length + novas.length + compras.length > 0 && h`<ul class="lista">${planos}${novas}${compras}</ul>`}`;
}
function telaAluno({ id }) {
  if (!abrirForm('aluno', id, () => ({ ...D.novoAluno(hoje), planos: opcaoUnica() }))) return sumiu;
  ui.form.novas ??= []; ui.form.tirar ??= []; for (const p of ui.form.dados.planos) if (D.acharPlano(estado, p)?.opcao.livre) p.dias ??= [];
  const a = ui.form.dados, atual = D.mesDe(hoje), inicio = D.inicioDaCobranca(a), meses = [...new Set([inicio, ...Array.from({ length: 19 }, (_, i) => D.somarMes(atual, i - 12))])].sort();
  ui.form.cobrava ??= !ui.form.novo && D.cobra(estado, a);
  return { titulo: ui.form.novo ? 'Novo aluno' : 'Editar aluno', voltar: '#/cadastro/alunos', corpo: h`<form class="pilha" id="form" data-enviar="salvarAluno" novalidate>
    <section class="cartao pilha">${campo('nome', 'Nome do aluno', { extra: 'maxlength="80" autocapitalize="words"' })}${lista('categoria', 'Categoria', [['', estado.categorias.length ? 'Escolha na lista' : 'Nenhuma cadastrada'], ...D.categorias(estado).map((c) => [c.id, c.nome])], D.categoriaDe(estado, a)?.id ?? '')}${!estado.categorias.length && h`<p class="menor" style="margin-top:-10px">Para criar, use a aba Categorias do Cadastro.</p>`}${campo('nascimento', D.ehData(a.nascimento) && a.nascimento <= hoje ? `Nascimento (${plural(D.idade(a.nascimento, hoje), 'ano', 'anos')})` : 'Nascimento', { tipo: 'digitada' })}${campo('responsavel', 'Responsável', { extra: 'maxlength="80" autocapitalize="words"' })}${campo('whatsapp', 'WhatsApp do responsável', { tipo: 'telefone', extra: 'placeholder="(11) 98765-4321"' })}</section>
    <h2>Serviços${estado.servicos.some(D.ehProduto) && ' e produtos'} do aluno</h2>${estado.servicos.length ? servicosDoAluno(a) : h`<section class="cartao"><p>Você ainda não cadastrou nenhum serviço. Pode salvar o aluno assim e escolher o serviço depois.</p></section>`}
    <h2>Mensalidade</h2><section class="cartao pilha"><div class="dois">${lista('vencimento', 'Dia do vencimento', Array.from({ length: 31 }, (_, i) => [i + 1, `Dia ${i + 1}`]), a.vencimento, true)}${lista('cobrarDesde', 'Primeiro mês', meses.map((m) => [m, `${D.MESES[Number(m.slice(5)) - 1].slice(0, 3)}/${m.slice(0, 4)}`]), inicio)}</div>${a.planos.length > 0 && h`<p class="total"><span>Total por mês</span><span class="num">${D.dinheiro(D.valorDoAluno(estado, a))}</span></p>`}</section>
    <section class="cartao pilha">${campo('obs', 'Observações', { tipo: 'longo', extra: 'maxlength="1000"' })}${!ui.form.novo && h`<fieldset class="campo"><legend>Situação</legend><div class="formas">${[['sim', 'Ativo', a.ativo], ['nao', 'Inativo', !a.ativo]].map(([v, t, m]) => h`<label><input type="radio" name="ativo" id="c-ativo-${v}" data-campo="ativo" data-tipo="simnao" data-redesenha value="${v}" ${m && new Pagina('checked')}>${t}</label>`)}</div><p class="menor">Inativo sai do calendário e não gera mensalidade nova.</p></fieldset>`}</section>
    ${!ui.form.novo && h`<button type="button" class="botao texto risco" data-acao="apagarAluno">Excluir aluno</button>`}
    <div class="salvar"><button class="botao">${ico('certo')}Salvar aluno</button></div></form>` };
}

// Cópia de segurança --------------------------------------------------------------
function telaCopia() {
  return { titulo: 'Cópia de segurança', voltar: '#/cadastro/alunos', corpo: h`<section class="cartao pilha"><p>Os cadastros e pagamentos ficam guardados só neste aparelho. Se ele quebrar ou for trocado, a cópia traz tudo de volta.</p><p class="menor">${estado.copiaEm ? `Última cópia em ${D.dataBr(estado.copiaEm)}` : 'Você ainda não fez nenhuma cópia.'}</p><button class="botao" data-acao="fazerCopia">${ico('copia')}Salvar cópia agora</button></section>
    <section class="cartao pilha"><h2>Trazer uma cópia de volta</h2><p>Os dados que estão neste aparelho são trocados pelos da cópia.</p><button class="botao claro" data-acao="escolherCopia">Escolher arquivo</button><input type="file" id="arquivo" accept=".json,application/json" hidden></section><p class="menor" style="text-align:center">Primeiro Toque ${VERSAO}</p>` };
}

// Folhas (janelas que sobem) e recados ----------------------------------------------
const folha = $('#folha');
function abrirFolha(corpo, form = null) { ui.folha = form; folha.innerHTML = junta(corpo); if (!folha.open) folha.showModal();
  // Sem isto o celular abriria o teclado sozinho por cima da folha.
  const alvo = folha.querySelector('[aria-invalid]') ?? (form?.novo ? null : folha); alvo?.focus(); }
let responder = null;
// Fecha e responde na hora. O aviso "close" do navegador chega depois, quando outra folha já pode estar aberta.
function fecharFolha(resposta = false) { if (folha.open) folha.close(); const r = responder; responder = null; ui.folha = null; r?.(resposta); }
folha.addEventListener('close', () => { if (!folha.open) fecharFolha(); });
folha.addEventListener('click', (e) => { if (e.target === folha) fecharFolha(); });
function perguntar(titulo, texto, botao, perigo = true) {
  fecharFolha();
  return new Promise((r) => { responder = r; abrirFolha(h`<div><h2 id="folha-titulo">${titulo}</h2><p>${texto}</p><div class="acoes"><button class="botao ${perigo && 'perigo'}" data-acao="sim">${botao}</button><button class="botao texto" data-acao="fechar">Cancelar</button></div></div>`); });
}
const informar = (titulo, texto) => abrirFolha(h`<div><h2 id="folha-titulo">${titulo}</h2><p>${texto}</p><button class="botao" data-acao="fechar">Entendi</button></div>`);
let tempo; function recado(t) { const r = $('#recado'); r.textContent = t; r.classList.add('aparece'); clearTimeout(tempo); tempo = setTimeout(() => r.classList.remove('aparece'), 3200); }

// WhatsApp ---------------------------------------------------------------------
// A imagem é desenhada em imagens.js e mostrada antes. No Android, abre direto na conversa do responsável; no iPhone, pela folha de compartilhar.
let imagemAberta = '';
async function mostrarImagem({ titulo, aluno, texto, nome, exemplo, fazer }) {
  const onde = location.hash; let arquivo; try { arquivo = new File([await fazer()], `${nome}.jpg`, { type: 'image/jpeg' }); } catch (e) { console.error(e); return recado('Não consegui preparar a imagem. Tente de novo.'); }
  if (onde !== location.hash) return; URL.revokeObjectURL(imagemAberta); imagemAberta = URL.createObjectURL(arquivo);
  const numero = D.numeroWhatsapp(aluno.whatsapp), quem = numero && h`${aluno.responsavel && `${aluno.responsavel}, `}<span style="white-space:nowrap">${D.telefone(aluno.whatsapp)}</span>`;
  abrirFolha(h`<div class="envio"><div><h2 id="folha-titulo">${titulo}</h2><p class="menor">${exemplo ? 'Exemplo. Com cada aluno, os dados são trocados.' : !numero ? 'Este aluno não tem WhatsApp no cadastro. Escolha o contato ao enviar.' : celular ? h`Para ${quem}` : h`Escolha o WhatsApp e depois o contato: ${quem}`}</p></div><img src="${imagemAberta}" alt="${titulo}">
    <div class="acoes">${!exemplo && h`<button class="botao" data-acao="enviarImagem">${ico('whatsapp')}Enviar pelo WhatsApp</button>${celular && numero && h`<button class="botao texto" data-acao="enviarImagem" data-outro="sim">Escolher outro contato</button>`}${!celular && texto && h`<button class="botao texto" id="copiar" data-acao="copiarTexto">Copiar a mensagem</button>`}`}<button class="botao ${exemplo ? '' : 'texto'}" data-acao="fechar">Fechar</button></div></div>`, { arquivo, texto, numero });
}
const nomeArquivo = (t, a) => `${t}-${D.semAcento(a.nome).replace(/[^a-z0-9]+/g, '-')}`;
// No aniversário a mensagem já está na imagem. Na cobrança ela vai também escrita, para dar para copiar o Pix.
const cartaoParabens = (aluno, anos, m, exemplo) => mostrarImagem({ titulo: `Aniversário de ${aluno.nome}`, aluno, texto: '', nome: nomeArquivo('aniversario', aluno), exemplo, fazer: () => I.cartaoAniversario({ imagem: m.imagem, texto: D.montarTexto(m.texto, { nome: aluno.nome, idade: plural(anos, 'ano', 'anos') }) }) });
function cartaoCobrar({ aluno, deve, itens }, mes, m, exemplo) {
  const total = D.dinheiro(deve), nomeDoMes = D.nomeMes(mes), texto = D.montarTexto(m.texto, { nome: aluno.nome, valor: total, mes: nomeDoMes.split(' ')[0] });
  return mostrarImagem({ titulo: `Cobrança de ${aluno.nome}`, aluno, texto, nome: nomeArquivo('cobranca', aluno), exemplo, fazer: () => I.cartaoCobranca({ mes: nomeDoMes[0].toUpperCase() + nomeDoMes.slice(1), aluno: aluno.nome, itens, total, texto }) });
}
function itemDaCobranca(c) { const venceu = D.situacao(c, hoje) === 'atrasada'; return { nome: nomeCobranca(c, ui.mesPag.slice(0, 4)), detalhe: [...(D.avulsa(c) ? [] : [(c.partes ?? []).map((p) => p.nome).join(' + ')]), `${venceu ? 'Venceu' : 'Vence'} em ${D.dataBr(c.vencimento)}`].filter(Boolean).join('\n'), valor: D.dinheiro(c.valor) }; }
const enviarImagem = ({ outro }) => mandarImagem({ ...ui.folha, ...(outro && { numero: '' }) });
async function mandarImagem({ arquivo, texto, numero }) {
  if (celular) { const leitor = new FileReader(); leitor.onload = () => celular.enviarImagem(leitor.result.split(',')[1], texto, numero); leitor.readAsDataURL(arquivo); return; }
  const envio = { files: [arquivo], ...(texto && { text: texto }) };
  if (navigator.canShare?.(envio)) return navigator.share(envio).catch((e) => { if (e.name !== 'AbortError') informar('Não consegui abrir o envio', 'Feche esta janela e tente de novo.'); });
  baixar(arquivo); fecharFolha(); recado('Imagem salva. Abra o WhatsApp e anexe a imagem.');
}
window.envioFalhou = () => informar('Não consegui enviar', 'Confira se o WhatsApp está instalado neste celular e tente de novo.');

// O campo da folha usa o mesmo "campo()" dos formulários.
function comFolha(fazer) { const antes = [ui.form, ui.erros]; ui.form = ui.folha; ui.erros = ui.folha.erros; const r = fazer(); [ui.form, ui.erros] = antes; return r; }
function folhaCobranca(id) {
  const c = D.acharCobranca(estado, id, hoje); if (!c) return;
  const s = D.situacao(c, hoje), a = alunoDe(c), dados = ui.folha?.id === id ? ui.folha.dados : { valorPago: c.valor, pagoEm: hoje, forma: 'Pix' }, erros = ui.folha?.id === id ? ui.folha.erros : {};
  ui.folha = { id, dados, erros };
  const coisa = c.produto ? 'produto' : c.evento && 'evento';
  const cabeca = h`<div><h2 id="folha-titulo">${a.nome}</h2><p class="menor">${coisa ? `${coisa === 'produto' ? 'Produto' : 'Evento'}, cobrado uma vez` : nomeCobranca(c)}</p>${c.itens.map((i) => h`<p>${i}</p>`)}</div>`;
  const resolvida = s === 'paga' || s === 'dispensada';
  abrirFolha(resolvida ? h`<div>${cabeca}<p>${s === 'paga' ? h`<strong>${D.dinheiro(c.valorPago)}</strong> recebidos em ${D.dataBr(c.pagoEm)}, ${c.forma}.${c.valorPago !== c.valor && ` O combinado era ${D.dinheiro(c.valor)}.`}` : coisa ? `Este ${coisa} não será cobrado.` : 'Esta mensalidade não será cobrada.'}</p><div class="acoes"><button class="botao" data-acao="fechar">Fechar</button><button class="botao texto risco" data-acao="desfazer" data-id="${id}">${s === 'paga' ? 'Desfazer recebimento' : 'Voltar a cobrar'}</button></div></div>`
    : comFolha(() => h`<form data-enviar="receber" novalidate>${cabeca}<div class="dois">${campo('valorPago', 'Valor recebido', { tipo: 'dinheiro' })}${campo('pagoEm', 'Recebido em', { tipo: 'data', extra: `max="${hoje}"` })}</div>
      <fieldset class="campo"><legend>Como pagou</legend><div class="formas">${D.FORMAS.map((f) => h`<label><input type="radio" name="forma" data-campo="forma" data-tipo="texto" value="${f}" ${f === dados.forma && new Pagina('checked')}>${f}</label>`)}</div></fieldset>
      <div class="acoes"><button class="botao">${ico('certo')}Confirmar recebimento</button><button type="button" class="botao texto" data-acao="dispensar" data-id="${id}">Não cobrar este ${coisa || 'mês'}</button></div></form>`), ui.folha);
}
// Folha para marcar alunos, no serviço, no produto e no evento. Também cadastra aluno novo, só com o nome.
// "onde" conta a situação do aluno na lista, e "usar" recebe os escolhidos. "grupos" mostra as categorias, para marcar todos de uma vez.
const gruposDeAlunos = () => D.categorias(estado).map((c) => ({ ...c, ids: D.ativosDaCategoria(estado, c.id).map((a) => a.id) })).filter((g) => g.ids.length);
const botoesGrupo = () => gruposDeAlunos().map((g) => { const todos = g.ids.every((id) => ui.folha.ids.has(id)); return h`<button type="button" class="grupo" id="g-${g.id}" data-acao="marcarCategoria" data-id="${g.id}" aria-pressed="${String(todos)}">${ico(todos ? 'certo' : 'mais')}${g.nome} (${g.ids.length})</button>`; });
function folhaAlunos({ marcados, texto, aviso, onde, usar, soNome = false, grupos = false }) {
  ui.folha = { ids: new Set(marcados), novos: [], busca: '', onde, usar, soNome };
  abrirFolha(h`<form data-enviar="nomeDigitado" novalidate><div><h2 id="folha-titulo">Adicionar alunos</h2><p class="menor">${texto}</p>${aviso && h`<p class="menor">${aviso}</p>`}</div>
    ${grupos && gruposDeAlunos().length > 0 && h`<div class="campo"><span class="rotulo" id="r-grupos">Marcar a categoria inteira</span><div class="grupos" id="grupos" role="group" aria-labelledby="r-grupos">${botoesGrupo()}</div></div>`}
    <div class="campo"><label for="busca-aluno">Buscar ou cadastrar aluno</label><input class="entrada" id="busca-aluno" autocomplete="off" autocapitalize="words" enterkeyhint="done" maxlength="80" placeholder="Nome do aluno"></div>
    <div id="marcar" class="marcar">${listaMarcar()}</div><button type="button" class="botao" id="usar-turma" data-acao="usarTurma">${textoTurma()}</button></form>`, ui.folha);
}
function folhaTurma(i, j) {
  const s = ui.form.dados, sub = s.subs[i], o = sub.opcoes[j], produto = D.ehProduto(s);
  folhaAlunos({
    marcados: ui.form.turmas[o.id], texto: produto ? D.nomeProduto(s, sub) : [sub.nome.trim(), (o.livre || o.dias.length > 0) && D.textoOpcao(o).replace('Sem', 'sem')].filter(Boolean).join(', '),
    aviso: !produto && (o.livre || !o.hora) && `Depois de salvar o serviço, escolha ${[o.livre && 'os dias', !o.hora && 'o horário'].filter(Boolean).join(' e ')} no cadastro de cada aluno.`,
    onde: (a) => { const pagou = D.comprasDe(estado, a.id).find((c) => c.pagoEm && c.produto.opcaoId === o.id); if (pagou) return `Já comprou. Pago em ${D.dataBr(pagou.pagoEm)}.`; const outra = sub.opcoes.find((x) => x.id !== o.id && ui.form.turmas[x.id]?.includes(a.id)); return outra && `Está em ${outra.livre ? 'outra opção, sem dia definido' : D.textoOpcao(outra)}. Se marcar, troca.`; },
    usar: (ids) => D.porNaTurma(ui.form.turmas, sub, o.id, ids),
  });
}
function folhaAlunosEvento() {
  const e = ui.form.dados, pagos = new Map(D.cobrancasDoEvento(estado, e.id).filter((c) => c.pagoEm).map((c) => [c.alunoId, c.pagoEm]));
  folhaAlunos({ soNome: true, grupos: true, marcados: e.alunos, texto: [e.titulo.trim() || 'Evento', e.valor > 0 && `${D.dinheiro(e.valor)} por aluno`].filter(Boolean).join(', '), onde: (a) => pagos.has(a.id) && `Já pagou em ${D.dataBr(pagos.get(a.id))}.`, usar: (ids) => { e.alunos = ids; } });
}
function folhaAlunosCategoria() {
  const c = ui.form.dados;
  folhaAlunos({ soNome: true, marcados: ui.form.alunos, texto: c.nome.trim() || 'Categoria', onde: (a) => { const outra = D.categoriaDe(estado, a); return outra && outra.id !== c.id && `Está em ${outra.nome}. Se marcar, troca.`; }, usar: (ids) => { ui.form.alunos = ids; } });
}
const textoTurma = () => `Pronto (${plural(ui.folha.ids.size, 'aluno', 'alunos')})`;
const achadosTurma = () => { const f = ui.folha, b = D.semAcento(f.busca); return todosAlunos().filter((a) => (b ? D.semAcento(a.nome).includes(b) : a.ativo || f.ids.has(a.id))).sort(D.porNome); };
const daParaCadastrar = () => { const b = D.semAcento(ui.folha.busca); return b.length > 1 && !achadosTurma().some((a) => D.semAcento(a.nome) === b); };
function listaMarcar() {
  const f = ui.folha, l = achadosTurma();
  const onde = (a) => (f.novos.includes(a) || ui.form.novos.includes(a) ? `Aluno novo${f.soNome ? '' : `, vence dia ${a.vencimento}`}. Complete depois em Alunos.` : !a.ativo ? 'Inativo. Para usar, reative no cadastro dele.' : f.onde(a) || D.planosDoAluno(estado, a).map(D.textoPlano).join(' + ') || 'Sem serviço');
  return h`${daParaCadastrar() && h`<button type="button" class="escolha" data-acao="cadastrarNome">${ico('mais')}<span>Cadastrar “${f.busca.trim()}”</span></button>`}${l.map((a) => h`<label class="escolha"><input type="checkbox" data-marcar="${a.id}" ${f.ids.has(a.id) && new Pagina('checked')} ${!a.ativo && !f.ids.has(a.id) && new Pagina('disabled')}><span>${a.nome}<small class="menor">${onde(a)}</small></span></label>`)}${!l.length && !f.busca && h`<p class="menor">Nenhum aluno cadastrado ainda. Escreva o nome acima para cadastrar.</p>`}`;
}
function mudouTurma() { $('#marcar').innerHTML = junta(listaMarcar()); mudouMarcados(); }
function mudouMarcados() { const g = $('#grupos'), manter = document.activeElement?.id; $('#usar-turma').textContent = textoTurma(); if (g) { g.innerHTML = junta(botoesGrupo()); if (manter?.startsWith('g-')) document.getElementById(manter)?.focus({ preventScroll: true }); } }
function cadastrarNome() { const f = ui.folha, a = { ...D.novoAluno(hoje), nome: f.busca.trim() }; f.novos.push(a); f.ids.add(a.id); limparBusca(); }
// Folder do evento: a imagem de cima muda enquanto a pessoa escreve, e cada mudança já fica guardada no evento.
function telaFolder({ id }) {
  const e = estado.eventos.find((x) => x.id === id); if (!e) return { titulo: 'Calendário', voltar: '#/calendario', corpo: h`<p>Este evento não existe mais.</p>` };
  if (ui.form?.hash !== location.hash) { ui.form = { hash: location.hash, tipo: 'folder', id, dados: { ...D.folderDoEvento(e), comValor: !e.folder?.semValor }, previa: '', velho: false }; ui.erros = {}; ui.sujo = false; pintarFolder(); }
  const { dados, previa } = ui.form;
  return { titulo: 'Folder do evento', voltar: '#/calendario', corpo: h`<form class="pilha config" id="form" data-enviar="enviarFolder" novalidate>
    <div class="previa"><img id="previa" ${previa && new Pagina(`src="${previa}"`)} alt="Folder de ${e.titulo}"></div>
    <section class="cartao pilha">
      <div class="campo"><span class="rotulo">Imagem (opcional)</span><button type="button" class="botao suave" id="escolher-foto" data-acao="escolherFoto">${ico('foto')}${dados.imagem ? 'Trocar imagem' : 'Colocar imagem'}</button>${dados.imagem && h`<button type="button" class="botao texto risco" data-acao="tirarFoto">Tirar imagem</button>`}<input type="file" id="foto" accept="image/*" hidden></div>
      ${campo('local', 'Local', { extra: 'placeholder="Onde vai ser" maxlength="90"' })}
      <div class="campo">${campo('texto', 'Texto', { tipo: 'longo', extra: 'maxlength="300"' })}${e.obs && marcas('texto', [[e.obs, 'Observação do evento']])}</div>
      ${e.valor > 0 && h`<label class="escolha"><input type="checkbox" id="c-comValor" data-campo="comValor" data-tipo="marcado" ${dados.comValor && new Pagina('checked')}><span>Mostrar o valor<small class="menor">${D.dinheiro(e.valor)} por aluno</small></span></label>`}
      <p class="menor">O nome, o dia, o horário e o valor vêm do evento. <a href="#/evento/${e.id}">Editar evento</a></p></section>
    <p class="menor" style="text-align:center">O que você muda aqui já fica guardado. A imagem fica até o dia do evento.</p>
    <div class="salvar"><button class="botao">${ico('whatsapp')}Enviar pelo WhatsApp</button></div></form>` };
}
let vezFolder = 0, esperaFolder = 0;
async function pintarFolder() {
  const f = ui.form, vez = ++vezFolder, e = estado.eventos.find((x) => x.id === f?.id); if (f?.tipo !== 'folder' || !e) return;
  const { imagem, local, texto, comValor } = f.dados;
  try {
    const pronta = await I.folderEvento({ imagem, titulo: e.titulo, dia: D.dataLonga(e.data), hora: e.hora, local: local.trim(), valor: e.valor > 0 && comValor ? `${D.dinheiro(e.valor)} por aluno` : '', texto: texto.trim() });
    if (vez !== vezFolder || ui.form !== f) return; URL.revokeObjectURL(f.previa); f.arquivo = new File([pronta], `${nomeArquivo('evento', { nome: e.titulo })}.jpg`, { type: 'image/jpeg' }); f.previa = URL.createObjectURL(f.arquivo); const i = $('#previa'); if (i) i.src = f.previa;
  } catch (x) { console.error(x); recado('Não consegui montar o folder. Tente de novo.'); }
}
function guardarFolder() { const f = ui.form; clearTimeout(esperaFolder); if (f?.tipo !== 'folder' || !f.velho) return; f.velho = false; mudar((x) => D.guardarFolder(x, f.id, { ...f.dados, semValor: !f.dados.comValor })); }
function mudouFolder(espera = 300) { ui.form.velho = true; clearTimeout(esperaFolder); esperaFolder = setTimeout(() => { guardarFolder(); pintarFolder(); }, espera); }
function limparBusca() { ui.folha.busca = ''; $('#busca-aluno').value = ''; mudouTurma(); $('#marcar').scrollTop = 0; }

// Lista de presença do evento ou da aula. Cada toque já grava, como em Concluir.
function acharPresenca(f) {
  if (f.evento) { const e = estado.eventos.find((x) => x.id === f.evento); return e && { nome: e.titulo, data: e.data, hora: e.hora, alunos: alunosNoEvento(e), presenca: e.presenca ?? {} }; }
  const t = D.treinosDoDia(estado, f.data).find((x) => x.sub.id === f.subId && x.hora === f.hora); return t && { nome: `${t.servico.nome} · ${t.sub.nome}`, data: f.data, hora: t.hora, alunos: t.alunos, presenca: t.presenca };
}
function topoPresenca({ alunos, presenca }) {
  const n = D.contarPresenca(alunos, presenca), atalho = n.semMarca === alunos.length ? 'Todos foram' : n.semMarca ? 'Os outros foram' : !n.faltaram && 'Desmarcar todos';
  return h`<p role="status">${n.semMarca === alunos.length ? 'Marque quem foi e quem não foi.' : textoPresenca(alunos, presenca)}</p>${atalho && h`<button type="button" class="botao suave" id="todos-foram" data-acao="todosForam">${n.semMarca > 0 && ico('certo')}${atalho}</button>`}`;
}
const linhasPresenca = ({ alunos, presenca }) => h`${alunos.map((a) => h`<li><a href="#/aluno/${a.id}">${a.nome}</a><span class="par" role="group" aria-label="${a.nome}">${[['foi', 'sim', 'Foi', true], ['nao', 'nao', 'Não foi', false]].map(([id, v, texto, foi]) => h`<button type="button" class="${id}" id="${id}-${a.id}" data-acao="presenca" data-id="${a.id}" data-foi="${v}" aria-pressed="${String(presenca[a.id] === foi)}">${texto}</button>`)}</span></li>`)}`;
function folhaPresenca(f) {
  const x = acharPresenca(f); if (!x) return;
  abrirFolha(h`<div><div><h2 id="folha-titulo">${x.nome}</h2><p class="menor">${D.dataLonga(x.data)}${x.hora && `, ${x.hora}`}</p></div><div class="topo-presenca" id="topo-presenca">${topoPresenca(x)}</div>
    <ul class="chamada" id="chamada">${linhasPresenca(x)}</ul><div class="acoes"><button type="button" class="botao" data-acao="fechar">Pronto</button>${f.evento && h`<a class="botao texto" href="#/evento/${f.evento}">Editar evento</a>`}</div></div>`, f);
}
function marcarPresenca(ids, foi) {
  const f = ui.folha, manter = document.activeElement?.id; if (!mudar((e) => D.marcarPresenca(e, f, ids, foi))) return;
  desenhar(); const x = acharPresenca(f); if (!x?.alunos.length) return fecharFolha();
  $('#topo-presenca').innerHTML = junta(topoPresenca(x)); $('#chamada').innerHTML = junta(linhasPresenca(x)); (document.getElementById(manter) ?? folha).focus({ preventScroll: true });
}

// A mesma escolha de imagem serve para o aniversário e para o folder do evento.
function trocarFoto(imagem) { if (ui.form.tipo === 'folder') { ui.form.dados.imagem = imagem; mudouFolder(0); } else { ui.form.dados.aniversario.imagem = imagem; mexeu(); } desenhar(); }

// Ações dos botões -------------------------------------------------------------------
const mexeu = () => { ui.sujo = true; };
function mostrarErros(e) { ui.erros = e; const primeiro = Object.keys(e)[0]; desenhar(); const el = document.querySelector(`[data-campo="${CSS.escape(primeiro)}"]`); el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'center' }); recado('Falta preencher um campo.'); }
function acertarMes() { const f = ui.form, a = f.dados; if (f.escolheuMes) return; if (f.novo) a.cobrarDesde = D.primeiroMes(hoje, a.vencimento); else if (!f.cobrava && D.cobra(estado, a)) D.retomar(a, hoje); }
function terminou(texto, para) { ui.sujo = false; ui.form = null; recado(texto); sair(para); }
const ACOES = {
  voltar: (b) => sair(b.para), fechar: () => fecharFolha(), sim: () => fecharFolha(true), aba: null,
  mesCal: (b) => { ui.mes = D.somarMes(ui.mes, Number(b.n)); ui.dia = ui.mes === D.mesDe(hoje) ? hoje : `${ui.mes}-01`; desenhar(); },
  mesPag: (b) => { ui.mesPag = D.somarMes(ui.mesPag, Number(b.n)); desenhar(); },
  dia: (b) => { ui.dia = b.dia; desenhar(); }, filtro: (b) => { ui.filtro = b.filtro; desenhar(); },
  alunosEvento: () => folhaAlunosEvento(), tirarDoEvento: (b) => { const e = ui.form.dados; e.alunos = e.alunos.filter((id) => id !== b.id); mexeu(); desenhar(); },
  alunosCategoria: () => folhaAlunosCategoria(), tirarDaCategoria: (b) => { ui.form.alunos = ui.form.alunos.filter((id) => id !== b.id); mexeu(); desenhar(); },
  // Marca todos da categoria. Se todos já estavam marcados, desmarca.
  marcarCategoria: (b) => { const { ids } = ui.folha, l = gruposDeAlunos().find((g) => g.id === b.id).ids, tirar = l.every((id) => ids.has(id)); for (const id of l) ids[tirar ? 'delete' : 'add'](id); mudouTurma(); },
  apagarCategoria: async () => {
    const c = ui.form.dados, n = D.alunosDaCategoria(estado, c.id).length;
    if (await perguntar('Excluir a categoria?', `${c.nome} sai da lista.${n ? ` ${plural(n, 'aluno fica', 'alunos ficam')} sem categoria, mas o cadastro ${n === 1 ? 'dele' : 'deles'} continua.` : ''}`, 'Excluir') && mudar((e) => D.apagarCategoria(e, c.id))) terminou('Categoria excluída.', '#/cadastro/categorias');
  },
  abrirPresenca: (b) => folhaPresenca(b.evento ? { evento: b.evento } : { data: ui.dia, subId: b.sub, hora: b.hora }),
  // Tocar de novo na mesma resposta tira a marca.
  presenca: (b) => { const foi = b.foi === 'sim'; marcarPresenca([b.id], acharPresenca(ui.folha).presenca[b.id] === foi ? null : foi); },
  todosForam: () => { const { alunos, presenca } = acharPresenca(ui.folha), sem = alunos.filter((a) => presenca[a.id] === undefined); marcarPresenca((sem.length ? sem : alunos).map((a) => a.id), sem.length ? true : null); },
  concluirAula: (b) => { let feita; if (mudar((e) => { feita = D.concluirAula(e, ui.dia, b.sub, b.hora, hoje); })) { recado(feita ? 'Aula concluída.' : 'Aula em aberto de novo.'); desenhar(); } },
  concluirEvento: (b) => { if (mudar((e) => D.concluirEvento(e, b.id, hoje))) { recado(estado.eventos.find((x) => x.id === b.id).concluidoEm ? 'Evento concluído.' : 'Evento em aberto de novo.'); desenhar(); } },
  apagarEvento: async () => {
    const e = ui.form.dados, c = D.cobrancasDoEvento(estado, e.id), abertas = c.filter((x) => !x.pagoEm && !x.dispensada).length;
    if (await perguntar('Excluir o evento?', `Ele sai do calendário${abertas ? `, e ${abertas === 1 ? 'a cobrança em aberto é apagada' : `as ${abertas} cobranças em aberto são apagadas`}` : ''}.${c.some((x) => x.pagoEm) ? ' Os pagamentos já recebidos continuam.' : ''}`, 'Excluir') && mudar((x) => D.apagarEvento(x, e.id))) terminou('Evento excluído.', '#/calendario');
  },
  apagarDespesa: async () => { const d = ui.form.dados; if (await perguntar('Excluir a despesa?', `${estado.despesas.find((x) => x.id === d.id).descricao} sai do resumo do mês.`, 'Excluir') && mudar((e) => D.apagarDespesa(e, d.id))) terminou('Despesa excluída.', '#/pagamentos/resumo'); },
  abrirEstoque: (b) => { ui.folha = null; folhaEstoque(b.id); },
  escolherFoto: () => $('#foto').click(), tirarFoto: () => trocarFoto(''),
  // Põe [nome], [valor]... onde está o cursor, como se a pessoa tivesse digitado.
  porMarca: (b) => { const el = document.getElementById(`c-${b.onde}`); el.setRangeText(b.marca, el.selectionStart, el.selectionEnd, 'end'); el.focus(); el.dispatchEvent(new Event('input', { bubbles: true })); },
  verCartao: (b) => { const m = ui.form.dados, a = estado.alunos.filter((x) => x.ativo).sort(D.porNome)[0] ?? { nome: 'Ana Lima' }; if (b.qual === 'aniversario') cartaoParabens(a, 9, m.aniversario, true); else cartaoCobrar({ aluno: a, deve: 12000, itens: [{ nome: `Mensalidade de ${D.MESES[Number(hoje.slice(5, 7)) - 1]}`, detalhe: `Vence em ${D.dataBr(`${hoje.slice(0, 7)}-10`)}`, valor: D.dinheiro(12000) }] }, D.mesDe(hoje), m.cobranca, true); },
  parabens: (b) => { const x = D.aniversariantes(estado, ui.dia).find((y) => y.aluno.id === b.id); if (x) cartaoParabens(x.aluno, x.anos, D.mensagens(estado).aniversario); },
  cobrar: (b) => { const c = D.contasDoMes(estado, ui.mesPag, hoje).find((x) => x.aluno.id === b.id); if (c?.deve) cartaoCobrar({ ...c, itens: c.cobrancas.filter((x) => FILTROS.abertas[1](D.situacao(x, hoje))).map(itemDaCobranca) }, ui.mesPag, D.mensagens(estado).cobranca); },
  enviarImagem, copiarTexto: () => navigator.clipboard.writeText(ui.folha.texto).then(() => { $('#copiar').textContent = 'Mensagem copiada'; }, () => { $('#copiar').textContent = 'Não consegui copiar'; }),
  abrirCobranca: (b) => { ui.folha = null; folhaCobranca(b.id); },
  dispensar: (b) => { if (mudar((e) => D.mudarCobranca(e, b.id, { dispensada: true }, hoje))) { fecharFolha(); recado('Não será cobrado.'); desenhar(); } },
  desfazer: (b) => { if (mudar((e) => { const c = D.mudarCobranca(e, b.id, { pagoEm: null, valorPago: null, forma: null, dispensada: false }, hoje); if (c.mes > D.mesDe(hoje) && !D.avulsa(c)) e.cobrancas = e.cobrancas.filter((x) => x !== c); })) { fecharFolha(); recado('Voltou a ficar em aberto.'); desenhar(); } },
  maisSub: () => { ui.form.dados.subs.push(novoSub()); mexeu(); desenhar({ foco: `c-subs.${ui.form.dados.subs.length - 1}.nome` }); },
  maisOpcao: (b) => { const o = ui.form.dados.subs[b.i].opcoes; o.push(novaOpcao()); mexeu(); desenhar({ foco: `c-subs.${b.i}.opcoes.${o.length - 1}.dias-0` }); },
  tirarSub: async (b) => { const l = ui.form.dados.subs; if (await podeRemover(D.ehProduto(ui.form.dados) ? 'Remover este tamanho?' : 'Remover este sub nome?', l[b.i].opcoes)) { l.splice(Number(b.i), 1); ui.erros = {}; mexeu(); desenhar(); } },
  tirarOpcao: async (b) => { const l = ui.form.dados.subs[b.i].opcoes; if (await podeRemover('Remover esta opção?', [l[b.j]])) { l.splice(Number(b.j), 1); ui.erros = {}; mexeu(); desenhar(); } },
  abrirTurma: (b) => folhaTurma(Number(b.i), Number(b.j)), cadastrarNome,
  tirarDaTurma: (b) => { const t = ui.form.turmas; t[b.opcao] = t[b.opcao].filter((id) => id !== b.id); mexeu(); desenhar(); },
  usarTurma: () => {
    // Nome escrito que não achou ninguém: a pessoa quis cadastrar.
    if (daParaCadastrar() && !achadosTurma().length) cadastrarNome();
    const f = ui.folha; f.usar([...f.ids]); ui.form.novos.push(...f.novos); mexeu(); fecharFolha(); desenhar();
  },
  tirarNova: (b) => { ui.form.novas.splice(Number(b.i), 1); mexeu(); desenhar(); }, tirarCompra: (b) => { ui.form.tirar.push(b.i); mexeu(); desenhar(); },
  tirarPlano: (b) => { ui.form.dados.planos.splice(Number(b.i), 1); ui.erros = {}; mexeu(); desenhar(); },
  apagarServico: async () => {
    const s = ui.form.dados, usam = D.alunosDe(estado, { servicoId: s.id }).sort(D.porNome), produto = D.ehProduto(s), devem = nomesDe(produto ? Object.values(D.turmasDoServico(estado, s.id)).flat() : []);
    if (devem.length) return informar('Há cobranças em aberto', `Receba antes, ou tire da lista e salve: ${devem.map((a) => a.nome).join(', ')}.`);
    if (usam.length) return informar('Este serviço tem alunos', `Troque antes o serviço de: ${usam.map((a) => a.nome).join(', ')}.`);
    if (await perguntar(`Excluir o ${produto ? 'produto' : 'serviço'}?`, `${s.nome} sai da lista, com os sub nomes e valores.${produto ? ' Os pagamentos já recebidos continuam.' : ''}${estado.despesas.some((d) => d.onde === s.id) ? ' As despesas já anotadas continuam no resumo.' : ''}`, 'Excluir') && mudar((e) => { e.servicos = e.servicos.filter((x) => x.id !== s.id); })) terminou(produto ? 'Produto excluído.' : 'Serviço excluído.', `#/cadastro/${produto ? 'estoque' : 'servicos'}`);
  },
  apagarAluno: async () => {
    const a = ui.form.dados, pagos = estado.cobrancas.filter((c) => c.alunoId === a.id && c.pagoEm).length;
    if (await perguntar('Excluir o aluno?', `${a.nome} e ${pagos ? `${plural(pagos, 'pagamento recebido', 'pagamentos recebidos')} serão apagados` : 'as cobranças serão apagados'}, sem volta. Para só parar de cobrar, marque como inativo.`, 'Excluir') && mudar((e) => D.apagarAluno(e, a.id))) terminou('Aluno excluído.', '#/cadastro/alunos');
  },
  fazerCopia: () => {
    const nome = `primeiro-toque-${hoje}.json`, texto = D.gerarCopia({ ...estado, copiaEm: hoje });
    if (celular) return celular.salvarCopia(nome, texto); // o Android pergunta onde guardar e responde em copiaPronta
    const arquivo = new File([texto], nome, { type: 'application/json' });
    // No iPhone, a folha de compartilhar deixa salvar em Arquivos ou mandar para alguém. Fechar sem escolher não conta como cópia feita.
    if (iphone && navigator.canShare?.({ files: [arquivo] })) return navigator.share({ files: [arquivo] }).then(() => copiaPronta(true), (e) => { if (e.name !== 'AbortError') copiaPronta(false); });
    baixar(arquivo); copiaPronta(true);
  },
  escolherCopia: () => $('#arquivo').click(),
  atualizar: () => { if (versao.ponto !== 'parado') return; mudarVersao({ ponto: 'procurando' }); if (celular) celular.procurarAtualizacao(true); else procurarNaInternet(); },
};
function copiaPronta(certo) { if (!certo) return recado('Não consegui salvar a cópia. Tente em outro lugar.'); if (mudar((e) => { e.copiaEm = hoje; })) { recado('Cópia salva. Guarde o arquivo fora deste aparelho.'); desenhar(); } }
function baixar(arquivo) { const url = URL.createObjectURL(arquivo), a = Object.assign(document.createElement('a'), { href: url, download: arquivo.name }); a.click(); setTimeout(() => URL.revokeObjectURL(url), 10_000); }

const ENVIOS = {
  salvarServico: () => {
    const s = ui.form.dados, igual = D.produtoIgual(s, estado.servicos), erros = D.conferirServico(s, estado.servicos); if (Object.keys(erros).length) return mostrarErros(erros);
    s.nome = s.nome.trim(); for (const x of s.subs) { x.nome = x.nome.trim(); for (const o of x.opcoes) { if (o.livre) o.dias = []; else delete o.livre; if (!o.hora) delete o.hora; o.estoque ?? delete o.estoque; o.dias.sort((a, b) => a - b); } }
    const { turmas, novos } = ui.form; if (mudar((e) => D.guardarServico(e, s, turmas, novos, hoje))) terminou(igual ? `Produto salvo em ${igual.nome}, com os outros tamanhos.` : D.ehProduto(s) ? 'Produto salvo.' : 'Serviço salvo.', `#/cadastro/${D.ehProduto(s) ? 'estoque' : 'servicos'}`);
  },
  salvarCategoria: () => {
    const { dados, alunos, novos } = ui.form, erros = D.conferirCategoria(dados, estado.categorias); if (Object.keys(erros).length) return mostrarErros(erros);
    if (mudar((e) => D.guardarCategoria(e, { ...dados, nome: dados.nome.trim() }, alunos, novos))) terminou('Categoria salva.', '#/cadastro/categorias');
  },
  salvarAluno: async () => {
    const a = ui.form.dados, erros = D.conferirAluno(a, hoje, estado); if (Object.keys(erros).length) return mostrarErros(erros);
    for (const k of ['nome', 'responsavel', 'obs']) a[k] = a[k].trim();
    for (const p of a.planos) { if (!p.hora || p.hora === D.acharPlano(estado, p)?.opcao.hora) delete p.hora; p.dias?.sort((x, y) => x - y); }
    const { tirar, novas } = ui.form; if (a.ativo && !a.planos.length && !novas.length && soServicos().length && !await perguntar('Salvar sem serviço?', `${a.nome} não aparece no calendário nem em Pagamentos até ter um serviço.`, 'Salvar assim', false)) return;
    if (mudar((e) => D.guardarAluno(e, a, tirar, novas, hoje))) {
      // Conta quanto sobrou do que acabou de sair do estoque.
      const baixa = [...new Set(novas.map((p) => p.opcaoId))].map((o) => D.acharPlano(estado, novas.find((p) => p.opcaoId === o))).filter((p) => p?.opcao.estoque !== undefined).map((p) => ` ${D.nomeProduto(p.servico, p.sub)}: ${D.textoEstoque(p.opcao.estoque)}.`);
      terminou(`Aluno salvo.${baixa.join('')}`, '#/cadastro/alunos');
    }
  },
  // Enter do teclado na folha de alunos: cadastra o nome novo ou marca o único achado.
  nomeDigitado: () => { const l = achadosTurma().filter((a) => a.ativo); if (daParaCadastrar() && !l.length) cadastrarNome(); else if (ui.folha.busca && l.length === 1) { ui.folha.ids.add(l[0].id); limparBusca(); } else document.activeElement.blur(); },
  salvarEvento: () => {
    const { dados, novos } = ui.form, e = { ...dados, titulo: dados.titulo.trim(), obs: dados.obs.trim() }, erros = {}; if (!e.titulo) erros.titulo = 'Escreva o que é.'; if (!e.data) erros.data = 'Escolha o dia.';
    if (Object.keys(erros).length) return mostrarErros(erros);
    const falta = e.valor > 0 && !e.alunos.length; if (!e.valor) delete e.valor; if (!e.alunos.length) delete e.alunos;
    if (mudar((x) => D.guardarEvento(x, e, novos))) { ui.dia = e.data; ui.mes = D.mesDe(e.data); terminou(falta ? 'Evento salvo. Falta escolher os alunos.' : 'Evento salvo.', '#/calendario'); }
  },
  // Sem número: a pessoa escolhe os grupos e os contatos dentro do WhatsApp.
  enviarFolder: async () => { const f = ui.form; if (f.velho || !f.arquivo) { guardarFolder(); await pintarFolder(); } if (ui.form === f && f.arquivo) mandarImagem({ arquivo: f.arquivo, texto: '', numero: '' }); },
  salvarEstoque: () => {
    const f = ui.folha, n = f.dados.total; f.erros = {}; if (n === null) { f.erros.total = 'Informe a quantidade.'; return folhaEstoque(f.id); }
    if (mudar((e) => D.guardarEstoque(e, f.id, n))) { fecharFolha(); recado('Estoque salvo.'); desenhar(); }
  },
  salvarConfig: () => { const { dados } = ui.form; if (mudar((e) => D.guardarMensagens(e, dados))) { ui.sujo = false; ui.form = null; recado('Configurações salvas.'); desenhar(); } },
  salvarDespesa: () => {
    const d = ui.form.dados, erros = D.conferirDespesa(d); if (Object.keys(erros).length) return mostrarErros(erros);
    if (mudar((e) => D.guardarDespesa(e, d))) { ui.mesPag = D.mesDe(d.data); terminou('Despesa salva.', '#/pagamentos/resumo'); }
  },
  receber: () => {
    const f = ui.folha, d = f.dados; f.erros = {}; if (!d.valorPago) f.erros.valorPago = 'Informe o valor.'; if (!d.pagoEm) f.erros.pagoEm = 'Escolha o dia.'; else if (d.pagoEm > hoje) f.erros.pagoEm = 'Este dia ainda não chegou.';
    if (Object.keys(f.erros).length) return folhaCobranca(f.id);
    if (mudar((e) => D.mudarCobranca(e, f.id, { ...d }, hoje))) { fecharFolha(); recado('Pagamento registrado.'); desenhar(); }
  },
};

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-acao]'); if (!b) return;
  // Trocar de aba não empilha páginas no botão de voltar do celular.
  if (b.dataset.acao === 'aba') { e.preventDefault(); location.replace(b.getAttribute('href')); return; }
  ACOES[b.dataset.acao]?.(b.dataset);
});
document.addEventListener('submit', (e) => { e.preventDefault(); ENVIOS[e.target.dataset.enviar]?.(); });
document.addEventListener('input', (e) => {
  const el = e.target; if (el.id === 'busca-aluno') { ui.folha.busca = el.value; mudouTurma(); return; }
  if (el.dataset.marcar) { ui.folha.ids[el.checked ? 'add' : 'delete'](el.dataset.marcar); mudouMarcados(); return; }
  if (el.id === 'busca') { ui.busca = el.value; $('#achados').innerHTML = junta(achados()); return; }
  const c = el.dataset.campo; if (!c) return;
  const naFolha = folha.contains(el), f = naFolha ? ui.folha : ui.form, dados = f.dados, tipo = el.dataset.tipo;
  if ((tipo === 'telefone' || tipo === 'digitada') && el.selectionStart === el.value.length && e.inputType !== 'deleteContentBackward') el.value = (tipo === 'telefone' ? D.telefone : D.mascaraData)(el.value);
  if (tipo === 'dia') { const dias = pegar(dados, c), n = Number(el.value); por(dados, c, el.checked ? [...dias, n] : dias.filter((d) => d !== n)); }
  else if (c === 'cobrarDesde') { f.escolheuMes = true; D.escolherMes(dados, el.value); }
  else por(dados, c, tipo === 'dinheiro' ? D.lerValor(el.value) : tipo === 'digitada' ? D.lerData(el.value) : tipo === 'quantidade' ? D.lerQuantidade(el.value) : tipo === 'numero' ? Number(el.value) : tipo === 'marcado' ? el.checked : tipo === 'simnao' ? el.value === 'sim' : el.value);
  delete (naFolha ? ui.folha.erros : ui.erros)[c]; (naFolha ? folha : document).querySelector(`#${CSS.escape(`e-${c}`)}`)?.remove(); el.removeAttribute('aria-invalid');
  if (naFolha && c === 'chegaram') { const x = todasOpcoes().find((y) => y.opcao.id === f.id); dados.total = x.opcao.estoque + (dados.chegaram ?? 0); $('#c-total').value = dados.total; }
  if (naFolha) return;
  if (c === 'vencimento' || c === 'ativo') acertarMes();
  // O horário do serviço muda o que falta em cada aluno. Troca só as fichas, para não tirar a pessoa do campo.
  const linha = /^subs\.(\d+)\.opcoes\.(\d+)\.hora$/.exec(c); if (linha) { const [, i, j] = linha; document.getElementById(`alunos-${i}-${j}`).outerHTML = junta(alunosDaOpcao(dados.subs[i].opcoes[j], i, j)); }
  if (f.tipo === 'folder') return mudouFolder();
  mexeu(); if ('redesenha' in el.dataset) desenhar();
});
document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.id === 'mais-servico') {
    const x = todasOpcoes().find((y) => y.opcao.id === el.value); if (!x) return;
    if (D.ehProduto(x.servico)) ui.form.novas.push(x.plano); else { const antes = ui.form.dados.planos.find((p) => p.subId === x.sub.id); const era = antes && D.acharPlano(estado, antes); if (x.opcao.livre && era) x.plano.dias = [...era.dias]; if (!x.opcao.hora && era?.hora) x.plano.hora = era.hora; if (D.porPlano(ui.form.dados, x.plano)) recado(`Os dias e o horário de ${x.sub.nome} foram trocados.`); } ui.erros = {}; acertarMes(); mexeu(); desenhar();
  } else if (el.id === 'mais-categoria') {
    const e = ui.form.dados, c = estado.categorias.find((x) => x.id === el.value), ids = c ? D.faltamNoEvento(estado, e, c.id) : []; if (!ids.length) return;
    e.alunos = [...e.alunos, ...ids]; recado(`${c.nome}: ${plural(ids.length, 'aluno adicionado', 'alunos adicionados')}.`); mexeu(); desenhar();
  } else if (el.id === 'foto' && el.files[0]) { const arquivo = el.files[0]; el.value = ''; const f = ui.form; I.reduzirFoto(arquivo, f?.tipo === 'folder' ? 350_000 : undefined).then((imagem) => { if (f && ui.form === f) trocarFoto(imagem); }, () => informar('Não deu para usar esta imagem', 'Escolha uma foto ou um print guardado no aparelho.'));
  } else if (el.id === 'arquivo' && el.files[0]) { const arquivo = el.files[0]; el.value = ''; restaurar(arquivo); }
  else if (el.dataset.tipo === 'dinheiro') el.value = D.valorCampo(D.lerValor(el.value)); else if (el.dataset.tipo === 'digitada') el.value = D.mascaraData(el.value); else if (el.dataset.tipo === 'telefone') { el.value = D.telefone(el.value); ui.form.dados.whatsapp = el.value; }
});
async function restaurar(arquivo) {
  let novo; try { novo = D.lerCopia(await arquivo.text()); } catch (e) { return informar('Não deu para usar este arquivo', e.message); }
  const conta = (e) => `${plural(e.alunos.length, 'aluno', 'alunos')} e ${plural(e.servicos.length, 'serviço', 'serviços')}`;
  if (await perguntar('Trocar os dados deste aparelho?', `A cópia tem ${conta(novo)}. Neste aparelho há ${conta(estado)}, que serão substituídos.`, 'Trocar pelos da cópia') && mudar((e) => { for (const k of Object.keys(e)) delete e[k]; Object.assign(e, novo); })) { recado('Cópia restaurada.'); ir('#/cadastro/alunos'); }
}

// Sair de um formulário mexido sem salvar pede confirmação, também no voltar do celular.
let ultimo = location.hash;
addEventListener('hashchange', async () => {
  const destino = location.hash;
  if (ui.sujo && ui.form && destino !== ui.form.hash) {
    history.pushState(null, '', ui.form.hash);
    if (await perguntar('Sair sem salvar?', 'O que você preencheu aqui será perdido.', 'Sair sem salvar')) { ui.sujo = false; ui.form = null; ui.passos = Math.max(0, ui.passos - 1); location.replace(destino || '#/calendario'); }
    return;
  }
  guardarFolder(); if (responder === null) fecharFolha();
  if (destino !== ui.form?.hash) ui.form = null;
  if (destino !== ultimo) ui.passos += 1; ultimo = destino;
  desenhar();
});
addEventListener('beforeunload', (e) => { if (ui.sujo) e.preventDefault(); });
// O botão de voltar do Android pergunta aqui. "false" quer dizer que não há para onde voltar, e o app sai da frente.
window.copiaPronta = copiaPronta;
window.voltarCelular = () => {
  const r = rota();
  if (folha.open) fecharFolha(); else if (['evento', 'folder'].includes(r.tela)) sair('#/calendario'); else if (r.tela === 'categoria') sair('#/cadastro/categorias'); else if (r.tela === 'despesa') sair('#/pagamentos/resumo'); else if (['aluno', 'servico', 'copia'].includes(r.tela)) sair('#/cadastro/alunos'); else if (r.tela !== 'calendario') location.replace('#/calendario'); else return false;
  return true;
};
// Outra janela do app gravou, ou o dia virou com o app aberto: mostra o atual.
addEventListener('storage', (e) => { if (e.key === GAVETA) { estado = ler(); if (!ui.sujo) { ui.form = null; desenhar(); } } });
document.addEventListener('visibilitychange', () => { const agora = D.hojeTexto(); if (document.hidden || agora === hoje) return; if (ui.dia === hoje) { ui.dia = agora; ui.mes = D.mesDe(agora); } if (ui.mesPag === D.mesDe(hoje)) ui.mesPag = D.mesDe(agora); hoje = agora; mudar(() => {}); if (!ui.sujo) desenhar(); });

// Com a letra do celular grande, a data não cabe em meia largura, e os pares de campos vão um para baixo do outro.
const regua = Object.assign(document.createElement('span'), { id: 'regua', className: 'entrada', textContent: '00/00/0000', ariaHidden: 'true' }); document.body.append(regua);
const medir = () => document.documentElement.classList.toggle('apertado', 2 * (regua.offsetWidth + 40) + 12 > innerWidth - 64);
addEventListener('resize', medir); document.fonts.ready.then(medir); medir();
if (iphone) {
  document.documentElement.classList.add('iphone');
  // Sem isto o Safari não pinta o botão enquanto o dedo está nele.
  document.addEventListener('touchstart', () => {}, { passive: true });
  // O teclado do iPhone cobre a página em vez de encolher: a folha sobe a altura dele.
  const teclado = () => document.documentElement.style.setProperty('--teclado', `${Math.max(0, Math.round(innerHeight - visualViewport.height - visualViewport.offsetTop))}px`);
  for (const e of ['resize', 'scroll']) visualViewport?.addEventListener(e, teclado);
}

estado = ler(); if (!avisoInicial) mudar(() => {}); desenhar(); if (avisoInicial) informar('Atenção', avisoInicial);
navigator.storage?.persist?.().catch(() => {});
// Ao abrir e ao voltar para o app, procura versão nova sem incomodar: só o botão muda.
procurarSozinho(); document.addEventListener('visibilitychange', () => { if (!document.hidden) procurarSozinho(); });
// Chegou versão nova: abre de novo já nela, a não ser que a pessoa esteja preenchendo algo.
if (!celular && navigator.serviceWorker?.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { if (!ui.sujo && !folha.open) location.reload(); });
if (!celular) navigator.serviceWorker?.register('sw.js').catch(() => {});

// Regras do app: dias, valores, mensalidades e cópia de segurança.
// Nada aqui mexe na tela, por isso dá para testar com "npm test".

export const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
export const DIAS_CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
export const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const FORMAS = ['Pix', 'Dinheiro', 'Cartão', 'Outro'];

export const vazio = () => ({ versao: 3, servicos: [], categorias: [], alunos: [], cobrancas: [], eventos: [], aulas: [], presencas: [], despesas: [], config: {}, copiaEm: null });
export const novoId = () => (globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2));

// Datas: sempre texto AAAA-MM-DD e meses AAAA-MM, no horário do aparelho.
const dois = (n) => String(n).padStart(2, '0');
export const dataTexto = (d) => `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
export const hojeTexto = () => dataTexto(new Date());
export const mesDe = (data) => data.slice(0, 7);
export const diaSemana = (data) => { const [a, m, d] = data.split('-').map(Number); return new Date(a, m - 1, d).getDay(); };
export const diasNoMes = (mes) => { const [a, m] = mes.split('-').map(Number); return new Date(a, m, 0).getDate(); };
export const somarMes = (mes, n) => { const [a, m] = mes.split('-').map(Number), d = new Date(a, m - 1 + n, 1); return `${d.getFullYear()}-${dois(d.getMonth() + 1)}`; };
export const vencimentoNoMes = (mes, dia) => `${mes}-${dois(Math.min(dia, diasNoMes(mes)))}`;
export const nomeMes = (mes) => `${MESES[Number(mes.slice(5)) - 1]} de ${mes.slice(0, 4)}`;
export const dataBr = (data) => data.split('-').reverse().join('/');
// Data digitada: "10052019" vira "10/05/2019" na tela e "2019-05-10" guardada. Se não for um dia que existe, devolve o que foi digitado.
export const ehData = (t) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t ?? ''); return !!m && Number(m[2]) >= 1 && Number(m[2]) <= 12 && Number(m[3]) >= 1 && Number(m[3]) <= diasNoMes(`${m[1]}-${m[2]}`); };
export const mascaraData = (t) => { const n = String(t ?? '').replace(/\D/g, '').slice(0, 8); return [n.slice(0, 2), n.slice(2, 4), n.slice(4)].filter(Boolean).join('/'); };
export function lerData(texto) { const t = mascaraData(texto), iso = t.split('/').reverse().join('-'); return ehData(iso) ? iso : t; }
export const dataLonga = (data) => `${DIAS[diaSemana(data)]}, ${Number(data.slice(8))} de ${MESES[Number(data.slice(5, 7)) - 1]}`;
export function idade(nascimento, hoje) { const a = Number(hoje.slice(0, 4)) - Number(nascimento.slice(0, 4)); return hoje.slice(5) < nascimento.slice(5) ? a - 1 : a; }

// Dinheiro: sempre em centavos, para a soma nunca errar por arredondamento.
export const dinheiro = (c) => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/\s/g, ' ');
export const valorCampo = (c) => (c === null || c === undefined ? '' : (c / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 }));
// Aceita "120", "120,5", "1.200", "1.200,50" e "120.50". Devolve null se não for um valor.
export function lerValor(texto) {
  let t = String(texto ?? '').replace(/[^\d.,]/g, '');
  if (!/\d/.test(t)) return null;
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (!/^\d+\.\d{1,2}$/.test(t)) t = t.replace(/\./g, '');
  const n = Number(t);
  return Number.isFinite(n) && n < 1e7 ? Math.round(n * 100) : null;
}

export const semAcento = (t) => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export const porNome = (a, b) => a.nome.localeCompare(b.nome, 'pt-BR');
export function telefone(texto) {
  let n = String(texto ?? '').replace(/\D/g, ''); if (n.length > 11 && n.startsWith('55')) n = n.slice(2); n = n.slice(0, 11);
  if (n.length < 3) return n;
  const corpo = n.slice(2), corte = n.length > 10 ? 5 : 4;
  return `(${n.slice(0, 2)}) ${corpo.length > corte ? `${corpo.slice(0, corte)}-${corpo.slice(corte)}` : corpo}`;
}

// "Seg e Qua", "Seg, Qua e Sex", "Todos os dias"
export function textoDias(dias) {
  if (dias.length === 7) return 'Todos os dias';
  const l = [...dias].sort((a, b) => a - b).map((d) => DIAS_CURTOS[d]);
  return l.length < 2 ? (l[0] ?? 'Sem dia') : `${l.slice(0, -1).join(', ')} e ${l.at(-1)}`;
}

// Serviço > sub nome > opção (dias + valor). O plano do aluno guarda os três códigos.
// Opção "livre" não tem dia definido: os dias ficam no plano de cada aluno.
// Horário: o da opção vale para todos. O do plano é só daquele aluno, e é obrigatório quando a opção não tem.
export function acharPlano(estado, plano) {
  const servico = estado.servicos.find((s) => s.id === plano.servicoId), sub = servico?.subs.find((s) => s.id === plano.subId), opcao = sub?.opcoes.find((o) => o.id === plano.opcaoId);
  return opcao ? { servico, sub, opcao, dias: opcao.livre ? plano.dias ?? [] : opcao.dias, hora: plano.hora || opcao.hora || '' } : null;
}
export const planosDoAluno = (estado, aluno) => aluno.planos.map((p) => acharPlano(estado, p)).filter(Boolean);
export const valorDoAluno = (estado, aluno) => planosDoAluno(estado, aluno).reduce((t, p) => t + p.opcao.valor, 0);
const comHora = (texto, hora) => (hora ? `${texto} às ${hora}` : texto);
export const textoOpcao = (o) => comHora(o.livre ? `Sem dia definido${o.hora ? ',' : ''}` : textoDias(o.dias), o.hora);
export const textoPlano = (p) => `${p.servico.nome} · ${[p.sub.nome, p.dias.length > 0 && textoDias(p.dias)].filter(Boolean).join(', ')}${p.hora && ` às ${p.hora}`}`;
// O que ainda precisa ser escolhido no cadastro do aluno.
export const faltaEscolher = (dias, hora) => { const l = [!dias.length && 'os dias', !hora && 'o horário'].filter(Boolean); return l.length ? `falta escolher ${l.join(' e ')}` : ''; };
// Produto fica junto dos serviços, com tipo "produto": não tem dias, e cada venda é uma cobrança única, marcada com o campo "produto".
export const ehProduto = (s) => s.tipo === 'produto';
export const nomeProduto = (s, sub) => [s.nome, sub.nome].filter(Boolean).join(' · ');
export const cobra = (estado, aluno) => aluno.ativo && valorDoAluno(estado, aluno) > 0;
export const alunosDe = (estado, filtro) => estado.alunos.filter((a) => a.planos.some((p) => Object.entries(filtro).every(([k, v]) => p[k] === v)));

// Calendário: as turmas que treinam no dia, com os alunos. O aluno aparece a partir do dia em que foi cadastrado.
export function treinosDoDia(estado, data) {
  const dia = diaSemana(data), doDia = (x) => x.data === data, feitas = estado.aulas.filter(doDia), listas = estado.presencas.filter(doDia);
  // Sem dia definido, a turma só aparece no dia em que algum aluno treina.
  // Cada horário do mesmo sub nome é um treino. Os sem horário ficam no fim.
  return estado.servicos.flatMap((servico, cor) => servico.subs.flatMap((sub) => {
    const horas = new Map(), com = new Set(), por = (hora) => horas.get(hora) ?? horas.set(hora, []).get(hora);
    for (const a of estado.alunos) if (a.ativo && a.criadoEm <= data) for (const plano of a.planos) {
      const p = plano.subId === sub.id && acharPlano(estado, plano); if (p && p.dias.includes(dia)) { por(p.hora).push(a); com.add(p.opcao.id); }
    }
    for (const o of sub.opcoes) if (!o.livre && o.dias.includes(dia) && !com.has(o.id)) por(o.hora || '');
    // Quem já tem presença marcada continua na aula daquele dia, mesmo que depois tenha saído da turma.
    const minhas = listas.filter((x) => x.subId === sub.id), presenca = Object.assign({}, ...minhas.map((x) => x.alunos)), nela = new Set([...horas.values()].flat());
    for (const x of minhas) for (const a of estado.alunos) if (x.alunos[a.id] !== undefined && !nela.has(a)) { nela.add(a); por(horas.has(x.hora) || !horas.size ? x.hora : [...horas.keys()][0]).push(a); }
    return comFeitas([...horas].map(([hora, alunos]) => ({ servico, sub, cor, hora, presenca, alunos: alunos.sort(porNome) })), feitas.filter((x) => x.subId === sub.id));
  })).sort((a, b) => (a.hora || '99').localeCompare(b.hora || '99'));
}
// Junta a cada treino a marca de concluído. Se o horário do sub nome mudou depois, a marca acompanha o único treino que sobrou.
function comFeitas(treinos, feitas) {
  const l = treinos.map((x) => ({ ...x, feita: feitas.find((f) => f.hora === x.hora) })), sobrou = feitas.filter((f) => !l.some((x) => x.feita === f)), abertos = l.filter((x) => !x.feita);
  if (sobrou.length === 1 && abertos.length === 1) abertos[0].feita = sobrou[0];
  return l;
}
// Marca a aula daquele dia como concluída, ou desfaz se já estava. Só vale para aquela data. Devolve como ficou.
export function concluirAula(estado, data, subId, hora, hoje) {
  const x = treinosDoDia(estado, data).find((t) => t.sub.id === subId && t.hora === hora); if (!x) return false;
  if (x.feita) estado.aulas = estado.aulas.filter((f) => f !== x.feita); else estado.aulas.push({ data, subId, hora, concluidoEm: hoje });
  return !x.feita;
}
// Marca o evento como concluído hoje, ou desfaz se já estava.
export function concluirEvento(estado, id, hoje) { const e = estado.eventos.find((x) => x.id === id); if (!e) return; if (e.concluidoEm) delete e.concluidoEm; else e.concluidoEm = hoje; }
// Presença: quem foi (true) e quem não foi (false). Sem marca, ninguém disse ainda.
// A do evento fica nele. A da aula fica por dia e sub nome: o aluno só tem um horário em cada sub nome.
export function marcarPresenca(estado, onde, ids, foi) {
  if (onde.evento) {
    const e = estado.eventos.find((x) => x.id === onde.evento); if (!e) return; e.presenca ??= {};
    for (const id of ids) if (foi === null) delete e.presenca[id]; else e.presenca[id] = foi;
    if (!Object.keys(e.presenca).length) delete e.presenca; return;
  }
  const minhas = estado.presencas.filter((x) => x.data === onde.data && x.subId === onde.subId);
  for (const id of ids) {
    let x = minhas.find((y) => y.alunos[id] !== undefined); if (foi === null) { if (x) delete x.alunos[id]; continue; }
    x ??= minhas.find((y) => y.hora === onde.hora); if (!x) { x = { data: onde.data, subId: onde.subId, hora: onde.hora, alunos: {} }; minhas.push(x); estado.presencas.push(x); }
    x.alunos[id] = foi;
  }
  estado.presencas = estado.presencas.filter((x) => Object.keys(x.alunos).length);
}
export function contarPresenca(alunos, presenca = {}) { const n = (v) => alunos.filter((a) => presenca[a.id] === v).length; return { foram: n(true), faltaram: n(false), semMarca: n(undefined) }; }
export const eventosDoDia = (estado, data) => estado.eventos.filter((e) => e.data === data).sort((a, b) => (a.hora || '99').localeCompare(b.hora || '99'));

// Dia pronto: havia aula com aluno ou evento, e tudo foi concluído. Aula sem nenhum aluno não segura o dia.
export function diaPronto(treinos, eventos) { const l = [...treinos.filter((t) => t.alunos.length || t.feita).map((t) => t.feita), ...eventos.map((e) => e.concluidoEm)]; return l.length > 0 && l.every(Boolean); }

// Mensalidades ----------------------------------------------------------------
const montar = (estado, aluno, mes) => ({ alunoId: aluno.id, mes, valor: valorDoAluno(estado, aluno), vencimento: vencimentoNoMes(mes, aluno.vencimento), itens: planosDoAluno(estado, aluno).map(textoPlano), partes: planosDoAluno(estado, aluno).map((p) => ({ servicoId: p.servico.id, nome: `${p.servico.nome} · ${p.sub.nome}`, valor: p.opcao.valor })) });
export const resolvida = (c) => !!c.pagoEm || !!c.dispensada;
// Cobrança única, fora da mensalidade: a de um produto ou a de um evento.
export const avulsa = (c) => !!(c.produto || c.evento);

// Cria o que falta até o mês atual e acerta as que ainda não foram pagas.
// O que já foi pago nunca muda, e a dívida de um mês passado guarda o valor da época.
export function atualizarCobrancas(estado, hoje) {
  const atual = mesDe(hoje), alunos = new Map(estado.alunos.map((a) => [a.id, a]));
  estado.cobrancas = estado.cobrancas.filter((c) => {
    const a = alunos.get(c.alunoId); if (!a) return false; if (resolvida(c) || avulsa(c)) return true;
    if (c.mes < a.cobrarDesde) return false;
    if (c.mes < atual) return true;
    if (!a.ativo) return c.vencimento < hoje;
    return c.mes === atual && valorDoAluno(estado, a) > 0;
  });
  for (const e of estado.eventos) if (e.alunos) e.alunos = e.alunos.filter((id) => alunos.has(id));
  // A imagem do folder só serve até o evento. Depois sai, para os dados não crescerem sem parar.
  for (const e of estado.eventos) if (e.folder?.imagem && e.data < hoje) delete e.folder.imagem;
  // O preço corrigido no cadastro vale para o produto ainda em aberto, menos o de meses passados.
  for (const c of estado.cobrancas) if (c.produto && !resolvida(c) && c.mes >= atual) { const p = acharPlano(estado, c.produto); if (p) Object.assign(c, { valor: p.opcao.valor, itens: [nomeProduto(p.servico, p.sub)] }); }
  for (const c of estado.cobrancas) if (!avulsa(c) && !resolvida(c) && c.mes === atual && alunos.get(c.alunoId).ativo) Object.assign(c, montar(estado, alunos.get(c.alunoId), c.mes));
  // O resumo separa por serviço: liga ao serviço as cobranças de versões antigas, que só tinham o nome, e mantém em dia o nome guardado na despesa.
  for (const c of estado.cobrancas) for (const p of c.partes ?? []) if (!p.servicoId) { const s = servicoPeloNome(estado, p.nome); if (s) p.servicoId = s.id; }
  for (const d of estado.despesas) { const s = estado.servicos.find((x) => x.id === d.onde); if (s) d.nome = s.nome; }
  const tem = new Set(estado.cobrancas.filter((c) => !avulsa(c)).map((c) => `${c.alunoId}|${c.mes}`));
  for (const a of estado.alunos) if (cobra(estado, a)) for (let m = inicioDaCobranca(a); m <= atual; m = somarMes(m, 1)) if (!tem.has(`${a.id}|${m}`)) estado.cobrancas.push({ id: novoId(), ...montar(estado, a, m), pagoEm: null });
  return estado;
}

export const situacao = (c, hoje) => (c.dispensada ? 'dispensada' : c.pagoEm ? 'paga' : c.vencimento < hoje ? 'atrasada' : 'aberta');

// Meses futuros aparecem como previsão e só são gravados se alguém pagar adiantado.
export function cobrancasDoMes(estado, mes, hoje) {
  const l = estado.cobrancas.filter((c) => c.mes === mes);
  if (mes > mesDe(hoje)) for (const a of estado.alunos) if (cobra(estado, a) && inicioDaCobranca(a) <= mes && !l.some((c) => !avulsa(c) && c.alunoId === a.id)) l.push({ id: `previsao|${a.id}|${mes}`, ...montar(estado, a, mes), pagoEm: null, previsao: true });
  const nome = new Map(estado.alunos.map((a) => [a.id, a.nome])), ordem = { atrasada: 0, aberta: 1, paga: 2, dispensada: 3 };
  return l.sort((a, b) => ordem[situacao(a, hoje)] - ordem[situacao(b, hoje)] || (nome.get(a.alunoId) ?? '').localeCompare(nome.get(b.alunoId) ?? '', 'pt-BR'));
}
export const atrasadasAntes = (estado, mes, hoje) => estado.cobrancas.filter((c) => c.mes < mes && situacao(c, hoje) === 'atrasada').sort((a, b) => a.mes.localeCompare(b.mes));
// Tela Pagamentos: um quadro por aluno, com as cobranças do mês e as atrasadas de antes. Quem está atrasado vem primeiro.
export function contasDoMes(estado, mes, hoje) {
  const contas = new Map(), deve = (c) => ['aberta', 'atrasada'].includes(situacao(c, hoje));
  for (const c of [...atrasadasAntes(estado, mes, hoje), ...cobrancasDoMes(estado, mes, hoje)]) {
    const aluno = estado.alunos.find((a) => a.id === c.alunoId); if (!aluno) continue;
    if (!contas.has(aluno.id)) contas.set(aluno.id, { aluno, cobrancas: [], deve: 0, atrasado: false, depois: estado.cobrancas.filter((x) => x.alunoId === aluno.id && x.mes > mes && avulsa(x) && deve(x)).reduce((t, x) => t + x.valor, 0) });
    const conta = contas.get(aluno.id); conta.cobrancas.push(c); if (deve(c)) conta.deve += c.valor; if (situacao(c, hoje) === 'atrasada') conta.atrasado = true;
  }
  for (const c of contas.values()) c.cobrancas.sort((a, b) => a.vencimento.localeCompare(b.vencimento) || Number(avulsa(a)) - Number(avulsa(b)));
  const ordem = (c) => (c.atrasado ? 0 : c.deve ? 1 : 2); return [...contas.values()].sort((a, b) => ordem(a) - ordem(b) || porNome(a.aluno, b.aluno));
}
export function resumo(lista, hoje) {
  const r = { recebido: 0, aberto: 0, atrasado: 0 };
  for (const c of lista) { const s = situacao(c, hoje); if (s === 'paga') r.recebido += c.valorPago; else if (s === 'aberta') r.aberto += c.valor; else if (s === 'atrasada') r.atrasado += c.valor; }
  return r;
}
export function acharCobranca(estado, id, hoje) {
  if (!id.startsWith('previsao|')) return estado.cobrancas.find((c) => c.id === id);
  return cobrancasDoMes(estado, id.split('|')[2], hoje).find((c) => c.id === id);
}
export function mudarCobranca(estado, id, mudanca, hoje) {
  const c = acharCobranca(estado, id, hoje); if (!c) return null;
  if (c.previsao) { delete c.previsao; c.id = novoId(); estado.cobrancas.push(c); }
  return Object.assign(c, mudanca);
}
// Resumo do mês por serviço ----------------------------------------------------
// Entra o que é daquele mês (o mesmo "Recebido" da tela Pagamentos) e sai cada despesa pelo dia dela.
// A despesa é de um serviço, de um produto, dos eventos ou da escolinha toda (campo "onde").
export const EVENTOS = 'eventos', GERAL = 'geral';
const servicoPeloNome = (estado, nome) => { const l = estado.servicos.filter((s) => !ehProduto(s)); return l.find((s) => s.subs.some((x) => nome === `${s.nome} · ${x.nome}`)) ?? l.find((s) => nome.startsWith(`${s.nome} · `)); };
export function ondeGastar(estado) {
  const nome = (s) => [s.id, ehProduto(s) ? `${s.nome} (produto)` : s.nome], l = estado.servicos;
  return [...l.filter((s) => !ehProduto(s)).map(nome), ...l.filter(ehProduto).map(nome), [EVENTOS, 'Eventos'], [GERAL, 'Geral da escolinha']];
}
// Divide o valor na proporção dos pesos, sem perder nem criar centavos.
export function repartir(total, pesos) { const soma = pesos.reduce((a, b) => a + b, 0); let ate = 0, dado = 0; return pesos.map((p, i) => { ate += p; const v = (i === pesos.length - 1 ? total : soma ? Math.round((total * ate) / soma) : 0) - dado; dado += v; return v; }); }
export function resumoPorServico(estado, mes, hoje) {
  const grupos = new Map(), ordem = (g) => (g.id === GERAL ? 1e6 : g.id === EVENTOS ? 1e4 : g.lugar < 0 ? 1e5 : g.lugar + (g.produto ? 1e3 : 0));
  // Serviço excluído continua no resumo, com o nome que tinha.
  const grupo = (id, nome) => {
    const s = estado.servicos.find((x) => x.id === id) ?? estado.servicos.find((x) => semAcento(x.nome) === semAcento(nome)), chave = s?.id ?? ([EVENTOS, GERAL].includes(id) ? id : `nome ${semAcento(nome)}`);
    if (!grupos.has(chave)) grupos.set(chave, { id: chave, nome: s?.nome ?? nome, produto: !!s && ehProduto(s), lugar: estado.servicos.indexOf(s), recebido: 0, aReceber: 0, gasto: 0, despesas: [] });
    return grupos.get(chave);
  };
  for (const c of cobrancasDoMes(estado, mes, hoje)) {
    const s = situacao(c, hoje); if (s === 'dispensada') continue;
    const partes = c.evento ? [{ servicoId: EVENTOS, nome: 'Eventos', valor: 1 }] : c.produto ? [{ servicoId: c.produto.servicoId, nome: c.itens[0], valor: 1 }] : c.partes?.length ? c.partes : [{ servicoId: servicoPeloNome(estado, c.itens[0] ?? '')?.id, nome: c.itens[0] ?? 'Outros', valor: 1 }];
    repartir(s === 'paga' ? c.valorPago : c.valor, partes.map((p) => p.valor)).forEach((v, i) => { grupo(partes[i].servicoId, partes[i].nome.split(' · ')[0])[s === 'paga' ? 'recebido' : 'aReceber'] += v; });
  }
  for (const d of estado.despesas) if (mesDe(d.data) === mes) { const g = grupo(d.onde, d.nome); g.gasto += d.valor; g.despesas.push(d); }
  const l = [...grupos.values()].sort((a, b) => ordem(a) - ordem(b)), soma = (k) => l.reduce((t, g) => t + g[k], 0);
  for (const g of l) { g.saldo = g.recebido - g.gasto; g.despesas.sort((a, b) => a.data.localeCompare(b.data)); }
  return { grupos: l, recebido: soma('recebido'), aReceber: soma('aReceber'), gasto: soma('gasto'), saldo: soma('saldo') };
}
export function guardarDespesa(estado, d) { const nova = { ...d, descricao: d.descricao.trim(), nome: { [EVENTOS]: 'Eventos', [GERAL]: 'Geral da escolinha' }[d.onde] ?? estado.servicos.find((s) => s.id === d.onde)?.nome ?? d.nome }, i = estado.despesas.findIndex((x) => x.id === d.id); if (i < 0) estado.despesas.push(nova); else estado.despesas[i] = nova; }
export const apagarDespesa = (estado, id) => { estado.despesas = estado.despesas.filter((d) => d.id !== id); };
export function conferirDespesa(d) { return { ...(!d.descricao.trim() && { descricao: 'Escreva o que é.' }), ...(!d.valor && { valor: 'Informe o valor.' }), ...(!ehData(d.data) && { data: 'Escolha o dia.' }), ...(!d.onde && { onde: 'Escolha de onde é a despesa.' }) }; }

// Se o vencimento deste mês já passou, a primeira mensalidade fica para o próximo.
export const primeiroMes = (hoje, dia) => (vencimentoNoMes(mesDe(hoje), dia) < hoje ? somarMes(mesDe(hoje), 1) : mesDe(hoje));

// Venda de produto: vence junto da próxima mensalidade do aluno.
export const vencimentoDaVenda = (aluno, hoje) => vencimentoNoMes(primeiroMes(hoje, aluno.vencimento), aluno.vencimento);
// Estoque: quantas unidades há daquele tamanho (campo "estoque" da opção do produto). Sem o campo, o produto não é controlado.
// Vender tira uma, e desfazer uma venda ainda não paga devolve. Abaixo de zero é o que foi vendido e falta entregar.
function mexerEstoque(estado, plano, quanto) { const o = acharPlano(estado, plano)?.opcao; if (o?.estoque !== undefined) o.estoque += quanto; }
const devolver = (estado, cobrancas) => { for (const c of cobrancas) mexerEstoque(estado, c.produto, 1); };
export const textoEstoque = (n) => (n === undefined ? 'Quantidade não informada' : n > 0 ? `${n} em estoque` : n === 0 ? 'Acabou' : `Acabou, ${n === -1 ? 'falta' : 'faltam'} ${-n}`);
// Aceita só número inteiro. Vazio vira null.
export function lerQuantidade(texto) { const m = /^\s*(-?)\s*(\d{1,6})\s*$/.exec(String(texto ?? '')); return m ? Number(m[2]) * (m[1] ? -1 : 1) : null; }
export function guardarEstoque(estado, opcaoId, quantidade) { for (const s of estado.servicos) if (ehProduto(s)) for (const x of s.subs) for (const o of x.opcoes) if (o.id === opcaoId) o.estoque = quantidade; }
export function apagarAluno(estado, id) { devolver(estado, estado.cobrancas.filter((c) => c.produto && c.alunoId === id && !resolvida(c))); estado.alunos = estado.alunos.filter((a) => a.id !== id); }
function vender(estado, aluno, plano, hoje) {
  const p = acharPlano(estado, plano), vencimento = vencimentoDaVenda(aluno, hoje);
  if (p) estado.cobrancas.push({ id: novoId(), alunoId: aluno.id, mes: mesDe(vencimento), valor: p.opcao.valor, vencimento, itens: [nomeProduto(p.servico, p.sub)], pagoEm: null, produto: plano });
  mexerEstoque(estado, plano, -1);
}
export const comprasDe = (estado, alunoId) => estado.cobrancas.filter((c) => c.produto && c.alunoId === alunoId).sort((a, b) => b.vencimento.localeCompare(a.vencimento));
// Grava o aluno, com os produtos que entraram ("novas") e as cobranças em aberto que saíram ("tirar").
export function guardarAluno(estado, a, tirar, novas, hoje) {
  const i = estado.alunos.findIndex((x) => x.id === a.id); if (i < 0) estado.alunos.push(a); else estado.alunos[i] = a;
  const saem = estado.cobrancas.filter((c) => c.produto && c.alunoId === a.id && !resolvida(c) && tirar.includes(c.id));
  estado.cobrancas = estado.cobrancas.filter((c) => !saem.includes(c)); devolver(estado, saem);
  for (const plano of novas) vender(estado, a, plano, hoje);
}

// Evento cobrado: cada aluno escolhido recebe uma cobrança única, que vence no dia do evento.
// Mudar o evento acerta as que ainda não foram pagas. O que já foi pago nunca muda nem sai.
export const cobrancasDoEvento = (estado, id) => estado.cobrancas.filter((c) => c.evento === id);
// Quem tem cobrança em aberto entra na lista mesmo que tenha saído antes, para a dívida não sumir sem a pessoa ver.
export const alunosDoEvento = (estado, e) => [...new Set([...(e.alunos ?? []), ...cobrancasDoEvento(estado, e.id).filter((c) => !resolvida(c)).map((c) => c.alunoId)])];
export function guardarEvento(estado, e, novos = []) {
  estado.alunos.push(...novos.filter((a) => e.alunos?.includes(a.id)));
  const i = estado.eventos.findIndex((x) => x.id === e.id); if (i < 0) estado.eventos.push(e); else estado.eventos[i] = e;
  if (e.presenca) { e.presenca = Object.fromEntries(Object.entries(e.presenca).filter(([id]) => e.alunos?.includes(id))); if (!Object.keys(e.presenca).length) delete e.presenca; }
  const quer = new Set(e.valor ? e.alunos : []), certo = { mes: mesDe(e.data), valor: e.valor, vencimento: e.data, itens: [e.titulo] };
  estado.cobrancas = estado.cobrancas.filter((c) => c.evento !== e.id || c.pagoEm || quer.has(c.alunoId));
  for (const c of cobrancasDoEvento(estado, e.id)) if (c.pagoEm) quer.delete(c.alunoId); else { Object.assign(c, certo); quer.delete(c.alunoId); }
  for (const alunoId of quer) estado.cobrancas.push({ id: novoId(), alunoId, ...certo, pagoEm: null, evento: e.id });
}
// Folder de divulgação do evento: o que a pessoa completou (campo "folder"). Título, dia, horário e valor vêm do próprio evento.
export const folderDoEvento = (e) => ({ local: '', texto: 'Contamos com a sua presença!', imagem: '', semValor: false, ...e.folder });
export function guardarFolder(estado, id, f) { const e = estado.eventos.find((x) => x.id === id); if (e) e.folder = { local: f.local.trim(), texto: f.texto.trim(), ...(f.imagem && { imagem: f.imagem }), ...(f.semValor && { semValor: true }) }; }
export function apagarEvento(estado, id) { estado.eventos = estado.eventos.filter((e) => e.id !== id); estado.cobrancas = estado.cobrancas.filter((c) => c.evento !== id || c.pagoEm); }

// "retomada": o aluno já cadastrado que estava inativo ou sem serviço volta a pagar daqui para a frente.
// Os meses em que ficou fora não são cobrados, e o que ele devia de antes continua lá.
export const inicioDaCobranca = (a) => (a.retomada > a.cobrarDesde ? a.retomada : a.cobrarDesde);
export function retomar(a, hoje) { const volta = primeiroMes(hoje, a.vencimento); if (a.cobrarDesde < volta) a.retomada = volta; else delete a.retomada; }
export function escolherMes(a, mes) { if (a.retomada && mes > a.cobrarDesde) a.retomada = mes; else { a.cobrarDesde = mes; delete a.retomada; } }
export const novoAluno = (hoje) => ({ id: novoId(), nome: '', nascimento: '', responsavel: '', whatsapp: '', categoria: '', planos: [], vencimento: 10, cobrarDesde: primeiroMes(hoje, 10), criadoEm: hoje, ativo: true, obs: '' });

// Aniversários: só dos alunos ativos. Quem nasceu em 29 de fevereiro comemora no dia 28 nos anos sem o dia 29.
export function aniversariantes(estado, data) {
  const ano = Number(data.slice(0, 4)), dia = data.slice(5), dias = dia === '02-28' && diasNoMes(`${ano}-02`) === 28 ? [dia, '02-29'] : [dia];
  return estado.alunos.filter((a) => a.ativo && ehData(a.nascimento) && dias.includes(a.nascimento.slice(5)) && Number(a.nascimento.slice(0, 4)) < ano).sort(porNome).map((aluno) => ({ aluno, anos: ano - Number(aluno.nascimento.slice(0, 4)) }));
}
// Mensagens do WhatsApp (Cadastro > Configurações). O que está entre colchetes é trocado pelo dado de cada aluno.
export const TEXTOS = {
  aniversario: 'Feliz aniversário, [nome]!\nQue o seu dia seja cheio de alegria, saúde e muitos gols. Parabéns de toda a escolinha!',
  cobranca: 'Olá! Este é o valor de [nome] em [mês]: [valor].\nSe já pagou, pode desconsiderar. Obrigado!',
};
export const mensagens = (estado) => ({ aniversario: { imagem: '', texto: TEXTOS.aniversario, ...estado.config.aniversario }, cobranca: { texto: TEXTOS.cobranca, ...estado.config.cobranca } });
export const montarTexto = (texto, dados) => texto.replace(/\[([^\]\n]{1,20})\]/g, (tudo, nome) => dados[semAcento(nome)] ?? tudo).trim();
export function guardarMensagens(estado, m) { estado.config = { ...estado.config, aniversario: { ...(m.aniversario.imagem && { imagem: m.aniversario.imagem }), texto: m.aniversario.texto.trim() }, cobranca: { texto: m.cobranca.texto.trim() } }; }
// O WhatsApp quer o número com o código do Brasil na frente. Sem DDD não dá para saber de quem é.
export function numeroWhatsapp(texto) { const n = String(texto ?? '').replace(/\D/g, ''); return n.length === 10 || n.length === 11 ? `55${n}` : ''; }

// Categorias: cada aluno fica em uma só, no campo "categoria". Sub-7 vem antes de Sub-11.
export const categorias = (estado) => [...estado.categorias].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR', { numeric: true }));
export const categoriaDe = (estado, aluno) => estado.categorias.find((c) => c.id === aluno.categoria);
export const alunosDaCategoria = (estado, id) => estado.alunos.filter((a) => a.categoria === id).sort(porNome);
export const ativosDaCategoria = (estado, id) => alunosDaCategoria(estado, id).filter((a) => a.ativo);
// Quem a categoria ainda acrescenta ao evento, sem repetir quem já está nele.
export const faltamNoEvento = (estado, evento, id) => ativosDaCategoria(estado, id).map((a) => a.id).filter((x) => !evento.alunos.includes(x));
// "ids" são todos os alunos da categoria: quem saiu da lista fica sem categoria, e quem estava em outra troca.
export function guardarCategoria(estado, c, ids, novos = []) {
  const i = estado.categorias.findIndex((x) => x.id === c.id), fica = new Set(ids); if (i < 0) estado.categorias.push(c); else estado.categorias[i] = c;
  estado.alunos.push(...novos.filter((a) => fica.has(a.id)));
  for (const a of estado.alunos) if (fica.has(a.id)) a.categoria = c.id; else if (a.categoria === c.id) a.categoria = '';
}
export function apagarCategoria(estado, id) { estado.categorias = estado.categorias.filter((c) => c.id !== id); for (const a of estado.alunos) if (a.categoria === id) a.categoria = ''; }
export function conferirCategoria(c, outras = []) {
  if (!c.nome.trim()) return { nome: 'Escreva o nome da categoria.' };
  return outras.some((o) => o.id !== c.id && semAcento(o.nome) === semAcento(c.nome)) ? { nome: 'Já existe uma categoria com este nome.' } : {};
}

// Conferência dos formulários: devolve { campo: mensagem } só com o que falta. ----
// Produtos podem repetir o nome: o que diferencia é o tamanho. "Tamanho M" e "M" contam como o mesmo.
const chaveTamanho = (nome) => semAcento(nome).trim().replace(/^tamanho\s+/, '');
export const produtoIgual = (s, outros) => (ehProduto(s) ? outros.find((o) => o.id !== s.id && ehProduto(o) && semAcento(o.nome).trim() === semAcento(s.nome).trim()) : undefined);
export function conferirServico(s, outros = []) {
  const e = {}, nomes = new Set(), produto = ehProduto(s), igual = produtoIgual(s, outros), chave1 = produto ? chaveTamanho : semAcento, jaTem = new Set(igual?.subs.map((x) => chaveTamanho(x.nome)));
  if (!s.nome.trim()) e.nome = `Escreva o nome do ${produto ? 'produto' : 'serviço'}.`;
  else if (!igual && outros.some((o) => o.id !== s.id && semAcento(o.nome) === semAcento(s.nome))) e.nome = `Já existe um ${produto ? 'serviço' : 'cadastro'} com este nome.`;
  s.subs.forEach((sub, i) => {
    // Produto de um tipo só não precisa de sub nome.
    if (!sub.nome.trim()) { if (!produto || s.subs.length > 1 || igual) e[`subs.${i}.nome`] = `Escreva o ${produto ? 'tamanho' : 'sub nome'}.`; }
    else if (nomes.has(chave1(sub.nome))) e[`subs.${i}.nome`] = `Este ${produto ? 'tamanho' : 'sub nome'} já está na lista.`;
    else if (jaTem.has(chave1(sub.nome))) e[`subs.${i}.nome`] = `${igual.nome} já tem este tamanho. Para mudar a quantidade, toque nele na aba Estoque.`;
    nomes.add(chave1(sub.nome));
    const usados = new Set();
    sub.opcoes.forEach((o, j) => {
      const chave = `${o.livre ? `livre ${o.valor}` : [...o.dias].sort().join()} ${o.hora || ''}`;
      if (produto) { /* sem dias */ }
      else if (o.livre) { if (usados.has(chave)) e[`subs.${i}.opcoes.${j}.livre`] = 'Já existe uma opção igual, com este valor e horário.'; }
      else if (!o.dias.length) e[`subs.${i}.opcoes.${j}.dias`] = 'Escolha pelo menos um dia.';
      else if (usados.has(chave)) e[`subs.${i}.opcoes.${j}.dias`] = 'Estes dias e horário já têm um valor.';
      usados.add(chave);
      if (!o.valor) e[`subs.${i}.opcoes.${j}.valor`] = 'Informe o valor.';
    });
  });
  return e;
}
export function conferirAluno(a, hoje, estado = vazio()) {
  const e = {}, n = a.whatsapp.replace(/\D/g, '');
  if (a.nome.trim().length < 2) e.nome = 'Escreva o nome do aluno.';
  if (a.nascimento && (!ehData(a.nascimento) || a.nascimento > hoje || a.nascimento < '1920-01-01')) e.nascimento = 'Confira a data. Exemplo: 10/05/2019.';
  if (n && n.length < 10) e.whatsapp = 'Falta número. Inclua o DDD.';
  // Sem categoria, o aluno ficaria de fora do evento quando a categoria inteira fosse marcada.
  if (a.ativo && estado.categorias.length && !categoriaDe(estado, a)) e.categoria = 'Escolha a categoria.';
  if (a.ativo) a.planos.forEach((plano, i) => { const p = acharPlano(estado, plano); if (!p) return; if (!p.dias.length) e[`planos.${i}.dias`] = 'Escolha pelo menos um dia.'; if (!p.hora) e[`planos.${i}.hora`] = 'Escolha o horário.'; });
  return e;
}
// Alunos de um serviço, pelo lado do serviço: { opcaoId: [alunoId] }. No mesmo sub nome, cada aluno fica em uma opção só.
// No produto, são os alunos com cobrança em aberto: quem já pagou sai da lista e pode comprar de novo.
export function turmasDoServico(estado, servicoId) {
  const t = {}; for (const a of [...estado.alunos].sort(porNome)) for (const p of a.planos) if (p.servicoId === servicoId) (t[p.opcaoId] ??= []).push(a.id);
  for (const c of estado.cobrancas) if (c.produto?.servicoId === servicoId && !resolvida(c) && !t[c.produto.opcaoId]?.includes(c.alunoId)) (t[c.produto.opcaoId] ??= []).push(c.alunoId);
  return t;
}
export function porNaTurma(turmas, sub, opcaoId, ids) {
  for (const o of sub.opcoes) if (turmas[o.id]) turmas[o.id] = turmas[o.id].filter((id) => !ids.includes(id));
  turmas[opcaoId] = ids;
}
// Grava o serviço e acerta os alunos dele de uma vez. "novos" são alunos cadastrados só com o nome, na própria tela do serviço.
// Produto salvo com o nome de outro: os tamanhos passam para o que já existia, com as vendas e as despesas.
function juntarProduto(estado, s) {
  const outro = produtoIgual(s, estado.servicos); if (!outro) return;
  outro.subs.push(...s.subs); estado.servicos = estado.servicos.filter((o) => o !== s);
  for (const c of estado.cobrancas) if (c.produto?.servicoId === s.id) c.produto = { ...c.produto, servicoId: outro.id };
  for (const d of estado.despesas) if (d.onde === s.id) Object.assign(d, { onde: outro.id, nome: outro.nome });
}
export function guardarServico(estado, s, turmas, novos, hoje) {
  const cobrava = new Set(estado.alunos.filter((a) => cobra(estado, a)).map((a) => a.id)), i = estado.servicos.findIndex((x) => x.id === s.id), planos = new Map();
  // Opções que a tela mostrou: só as cobranças delas podem sair ao salvar um produto.
  const vistas = new Set([...(estado.servicos[i]?.subs ?? []), ...s.subs].flatMap((x) => x.opcoes.map((o) => o.id)));
  // Como cada aluno treinava, antes de trocar: quando a opção fica sem dia ou sem horário, ele continua com os que tinha.
  const treinava = new Map(estado.alunos.flatMap((a) => a.planos.map((p) => [`${a.id} ${p.subId}`, { ...acharPlano(estado, p), propria: p.hora, opcaoId: p.opcaoId }])));
  const doAluno = (id, sub, o) => { const t = treinava.get(`${id} ${sub.id}`), hora = !o.hora ? t?.hora : t?.opcaoId === o.id && t.propria !== o.hora && t.propria; return { ...(o.livre && { dias: [...(t?.dias ?? [])] }), ...(hora && { hora }) }; };
  if (i < 0) estado.servicos.push(s); else estado.servicos[i] = s;
  for (const sub of s.subs) for (const o of sub.opcoes) for (const id of turmas[o.id] ?? []) planos.set(id, [...(planos.get(id) ?? []), { servicoId: s.id, subId: sub.id, opcaoId: o.id, ...(!ehProduto(s) && doAluno(id, sub, o)) }]);
  estado.alunos.push(...novos.filter((a) => planos.has(a.id)));
  if (ehProduto(s)) {
    const quer = (alunoId, opcaoId) => !!planos.get(alunoId)?.some((p) => p.opcaoId === opcaoId), daqui = (c) => c.produto?.servicoId === s.id && !resolvida(c) && vistas.has(c.produto.opcaoId);
    const saem = estado.cobrancas.filter((c) => daqui(c) && !quer(c.alunoId, c.produto.opcaoId)); estado.cobrancas = estado.cobrancas.filter((c) => !saem.includes(c)); devolver(estado, saem);
    for (const a of estado.alunos) for (const p of planos.get(a.id) ?? []) if (!estado.cobrancas.some((c) => daqui(c) && c.alunoId === a.id && c.produto.opcaoId === p.opcaoId)) vender(estado, a, p, hoje);
    juntarProduto(estado, s); return;
  }
  for (const a of estado.alunos) {
    a.planos = [...a.planos.filter((p) => p.servicoId !== s.id), ...(planos.get(a.id) ?? [])];
    if (!cobrava.has(a.id) && cobra(estado, a)) retomar(a, hoje);
  }
}
// No mesmo sub nome, escolher outros dias troca os que havia. Devolve true se trocou.
export function porPlano(aluno, plano) {
  const i = aluno.planos.findIndex((p) => p.subId === plano.subId);
  if (i < 0) aluno.planos.push(plano); else aluno.planos[i] = plano;
  return i >= 0;
}

// Cópia de segurança: confere cada parte antes de aceitar, para não trocar dados bons por um arquivo errado.
export function lerCopia(texto) {
  let d; try { d = JSON.parse(texto); } catch { throw new Error('Este arquivo não é uma cópia do Primeiro Toque.'); }
  if (d?.app !== 'primeiro-toque' || !d.dados) throw new Error('Este arquivo não é uma cópia do Primeiro Toque.');
  if (!(d.dados.versao <= 3)) throw new Error('Esta cópia é de uma versão mais nova do app. Atualize o app antes.');
  return validarEstado(d.dados);
}
export function validarEstado(d) {
  const dias = (v) => Array.isArray(v) && v.every((n) => num(n) && n < 7), hora = (v) => v === undefined || (t(v) && /^([01]\d|2[0-3]):[0-5]\d$/.test(v));
  const t = (v) => typeof v === 'string', data = (v) => t(v) && /^\d{4}-\d{2}-\d{2}$/.test(v), mes = (v) => t(v) && /^\d{4}-(0[1-9]|1[0-2])$/.test(v), num = (v) => Number.isInteger(v) && v >= 0;
  const foto = (v) => v === undefined || (t(v) && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v)), conf = (v) => v === undefined || (v && typeof v === 'object' && (v.texto === undefined || t(v.texto)) && foto(v.imagem));
  const presenca = (v) => v && typeof v === 'object' && !Array.isArray(v) && Object.values(v).every((x) => typeof x === 'boolean');
  const certo = d && ['servicos', 'alunos', 'cobrancas', 'eventos'].every((k) => Array.isArray(d[k]))
    && d.servicos.every((s) => t(s.id) && t(s.nome) && (s.tipo === undefined || s.tipo === 'produto') && Array.isArray(s.subs) && s.subs.every((x) => t(x.id) && t(x.nome) && Array.isArray(x.opcoes) && x.opcoes.every((o) => t(o.id) && num(o.valor) && dias(o.dias) && (o.livre === undefined || o.livre === true) && (o.estoque === undefined || Number.isInteger(o.estoque)) && hora(o.hora))))
    && d.alunos.every((a) => ['id', 'nome', 'nascimento', 'responsavel', 'whatsapp', 'obs'].every((k) => t(a[k])) && Array.isArray(a.planos) && a.planos.every((p) => p && t(p.servicoId) && t(p.subId) && t(p.opcaoId) && (p.dias === undefined || dias(p.dias)) && hora(p.hora)) && mes(a.cobrarDesde) && (a.retomada === undefined || mes(a.retomada)) && (a.categoria === undefined || t(a.categoria)) && data(a.criadoEm) && num(a.vencimento) && a.vencimento >= 1 && a.vencimento <= 31)
    && d.cobrancas.every((c) => t(c.id) && t(c.alunoId) && mes(c.mes) && data(c.vencimento) && num(c.valor) && Array.isArray(c.itens) && (c.partes === undefined || (Array.isArray(c.partes) && c.partes.every((p) => t(p?.nome) && num(p.valor) && (p.servicoId === undefined || t(p.servicoId))))) && (!c.pagoEm || (data(c.pagoEm) && num(c.valorPago))) && (c.produto === undefined || (t(c.produto?.servicoId) && t(c.produto.subId) && t(c.produto.opcaoId))) && (c.evento === undefined || t(c.evento)))
    && d.eventos.every((e) => t(e.id) && data(e.data) && t(e.titulo) && (e.concluidoEm === undefined || data(e.concluidoEm)) && (e.valor === undefined || num(e.valor)) && (e.alunos === undefined || (Array.isArray(e.alunos) && e.alunos.every(t))) && (e.presenca === undefined || presenca(e.presenca)) && (e.folder === undefined || (e.folder && t(e.folder.local) && t(e.folder.texto) && foto(e.folder.imagem) && (e.folder.semValor === undefined || e.folder.semValor === true))))
    && (d.presencas === undefined || (Array.isArray(d.presencas) && d.presencas.every((x) => x && data(x.data) && t(x.subId) && (x.hora === '' || (x.hora !== undefined && hora(x.hora))) && presenca(x.alunos))))
    && (d.despesas === undefined || (Array.isArray(d.despesas) && d.despesas.every((x) => x && t(x.id) && data(x.data) && t(x.descricao) && num(x.valor) && t(x.onde) && t(x.nome))))
    && (d.config === undefined || (d.config && typeof d.config === 'object' && conf(d.config.aniversario) && conf(d.config.cobranca)))
    && (d.categorias === undefined || (Array.isArray(d.categorias) && d.categorias.every((c) => c && t(c.id) && t(c.nome))))
    && (d.aulas === undefined || (Array.isArray(d.aulas) && d.aulas.every((x) => x && data(x.data) && t(x.subId) && (x.hora === '' || hora(x.hora)) && x.hora !== undefined && data(x.concluidoEm))));
  if (!certo) throw new Error('A cópia está incompleta ou foi alterada. Nada foi trocado.');
  return { ...vazio(), ...d, versao: 3 };
}
export const gerarCopia = (estado) => JSON.stringify({ app: 'primeiro-toque', dados: estado }, null, 1);

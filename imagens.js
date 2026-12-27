// Imagens para mandar pelo WhatsApp: o cartão de aniversário e o de cobrança.
// São desenhadas no próprio aparelho, com 1080 pontos de largura. Nada é enviado daqui.
const L = 1080, M = 72, VERDE = '#2e5924', ESCURO = '#1d3b17', CORAL = '#fd744c', TINTA = '#1a2317', CINZA = '#59644f';
const TITULO = "'Barlow Condensed', Barlow, sans-serif", TEXTO = 'Barlow, system-ui, sans-serif', fonte = (peso, tamanho, familia = TEXTO) => `${peso} ${tamanho}px ${familia}`;
const abrirImagem = (endereco) => new Promise((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => x(new Error('imagem não abriu')); i.src = endereco; });
const letras = () => Promise.all([fonte(500, 40), fonte(600, 40), fonte(700, 40), fonte(700, 40, TITULO)].map((f) => document.fonts.load(f)));
const regua = document.createElement('canvas').getContext('2d');

// Divide o texto em linhas que cabem na largura. Palavra maior que a linha é partida, e o espaço de "R$ 80,00" não separa.
function linhas(texto, letra, largura) {
  regua.font = letra; const cabe = (t) => regua.measureText(t).width <= largura, saida = [];
  for (const paragrafo of texto.replace(/R\$ (?=\d)/g, 'R$\u00a0').split('\n')) {
    let atual = '';
    for (let palavra of paragrafo.split(/[ \t\r]+/).filter(Boolean)) {
      if (cabe(atual ? `${atual} ${palavra}` : palavra)) { atual = atual ? `${atual} ${palavra}` : palavra; continue; }
      if (atual) saida.push(atual);
      while (!cabe(palavra)) { let n = [...palavra].length - 1; while (n > 1 && !cabe([...palavra].slice(0, n).join(''))) n--; saida.push([...palavra].slice(0, n).join('')); palavra = [...palavra].slice(n).join(''); }
      atual = palavra;
    }
    saida.push(atual);
  }
  return saida;
}
// Cada bloco sabe a própria altura; o papel nasce do tamanho certo.
const espaco = (altura) => ({ altura, pintar() {} });
function bloco(texto, { peso = 500, tamanho = 40, familia = TEXTO, cor = TINTA, centro = false, entre = 1.35, x = M, largura = L - 2 * M } = {}) {
  const letra = fonte(peso, tamanho, familia), l = linhas(texto, letra, largura), passo = Math.round(tamanho * entre);
  return { altura: l.length * passo, pintar(c, y) { c.font = letra; c.fillStyle = cor; c.textAlign = centro ? 'center' : 'left'; c.textBaseline = 'middle'; l.forEach((t, i) => c.fillText(t, centro ? x + largura / 2 : x, y + passo * (i + .5))); } };
}
async function montar(fundo, blocos) {
  const papel = document.createElement('canvas'); papel.width = L; papel.height = Math.ceil(blocos.reduce((t, b) => t + b.altura, 0));
  const c = papel.getContext('2d'); c.fillStyle = fundo; c.fillRect(0, 0, L, papel.height); let y = 0; for (const b of blocos) { b.pintar(c, y); y += b.altura; }
  // O toBlob espera até 1 segundo por uma folga do navegador antes de começar; assim a imagem sai na hora.
  const dados = papel.toDataURL('image/jpeg', .9); if (!dados.startsWith('data:image/jpeg')) throw new Error('imagem não ficou pronta');
  return new Blob([Uint8Array.from(atob(dados.split(',')[1]), (l) => l.charCodeAt(0))], { type: 'image/jpeg' });
}

// Sem imagem escolhida, o cartão usa o escudo com confetes.
function festa(escudo) {
  const altura = 620, cores = [CORAL, '#ffd23f', '#fff', '#8fc07a'];
  return { altura, pintar(c, y) {
    c.fillStyle = ESCURO; c.fillRect(0, y, L, altura); let n = 7; const sorte = () => (n = (n * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 90; i++) { const x = sorte() * L, z = sorte() * altura, t = 10 + sorte() * 16; if (Math.hypot(x - L / 2, z - altura / 2) < 250) { sorte(); sorte(); continue; } c.save(); c.translate(x, y + z); c.rotate(sorte() * 6); c.fillStyle = cores[Math.floor(sorte() * cores.length)]; c.fillRect(-t / 2, -t / 4, t, t / 2); c.restore(); }
    c.drawImage(escudo, L / 2 - 210, y + altura / 2 - 210, 420, 420);
  } };
}
// A primeira linha da mensagem vira o título. A imagem escolhida aparece inteira, sem nada escrito por cima.
export async function cartaoAniversario({ imagem, texto }) {
  const [foto] = await Promise.all([abrirImagem(imagem || 'icones/escudo.png'), letras()]), partes = texto.split('\n'), titulo = partes.length > 1 && partes[0].length <= 70 ? partes.shift() : '', resto = partes.join('\n').trim();
  let topo = festa(foto);
  if (imagem) { const escala = Math.min(L / foto.naturalWidth, 1350 / foto.naturalHeight), w = foto.naturalWidth * escala, a = Math.round(foto.naturalHeight * escala); topo = { altura: a, pintar: (c, y) => c.drawImage(foto, (L - w) / 2, y, w, a) }; }
  const faixa = { altura: 14, pintar(c, y) { c.fillStyle = CORAL; c.fillRect(0, y, L, 14); } };
  return montar(VERDE, [topo, ...(titulo || resto ? [faixa, espaco(56), ...(titulo ? [bloco(titulo, { peso: 700, tamanho: 92, familia: TITULO, cor: '#fff', centro: true, entre: 1.08 })] : []), ...(titulo && resto ? [espaco(24)] : []), ...(resto ? [bloco(resto, { tamanho: 44, cor: '#fff', centro: true })] : []), espaco(64)] : [])]);
}

// itens: [{ nome, detalhe, valor }], já com os valores escritos.
export async function cartaoCobranca({ mes, aluno, itens, total, texto }) {
  const [escudo] = await Promise.all([abrirImagem('icones/escudo.png'), letras()]), dentro = L - 2 * M;
  const cabeca = { altura: 210, pintar(c, y) { c.fillStyle = VERDE; c.fillRect(0, y, L, 210); c.fillStyle = CORAL; c.fillRect(0, y + 210, L, 12); c.drawImage(escudo, M - 10, y + 27, 156, 156); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = fonte(600, 38); c.fillText('Valores de', M + 172, y + 72); c.font = fonte(700, 76, TITULO); c.fillText(mes, M + 172, y + 132); } };
  const linha = ({ nome, detalhe, valor }) => {
    regua.font = fonte(700, 44); const direita = regua.measureText(valor).width, largura = dentro - direita - 40, a = bloco(nome, { peso: 700, tamanho: 44, largura, entre: 1.25 }), b = bloco(detalhe, { tamanho: 36, cor: CINZA, largura, entre: 1.3 }), altura = a.altura + b.altura + 52;
    return { altura, pintar(c, y) { a.pintar(c, y + 26); b.pintar(c, y + 26 + a.altura); c.font = fonte(700, 44); c.fillStyle = TINTA; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText(valor, L - M, y + 26 + 28); c.fillStyle = '#d9e0d3'; c.fillRect(M, y + altura - 2, dentro, 2); } };
  };
  const soma = { altura: 132, pintar(c, y) { c.fillStyle = '#e3ecdf'; c.beginPath(); (c.roundRect ?? c.rect).call(c, M - 24, y, dentro + 48, 132, 24); c.fill(); c.textBaseline = 'middle'; c.fillStyle = ESCURO; c.textAlign = 'left'; c.font = fonte(700, 46); c.fillText('Total', M + 12, y + 68); c.textAlign = 'right'; c.font = fonte(700, 76, TITULO); c.fillText(total, L - M - 12, y + 68); } };
  return montar('#fff', [cabeca, espaco(56), bloco(aluno, { peso: 700, tamanho: 72, familia: TITULO, entre: 1.1 }), espaco(12), ...itens.map(linha), espaco(36), soma, espaco(40), ...(texto ? [bloco(texto, { tamanho: 42 }), espaco(56)] : [espaco(16)])]);
}

// Diminui a foto escolhida antes de guardar, para o app e a cópia de segurança continuarem leves.
export async function reduzirFoto(arquivo) {
  const endereco = URL.createObjectURL(arquivo);
  try {
    const i = await abrirImagem(endereco), escala = Math.min(1, L / i.naturalWidth, 1350 / i.naturalHeight), papel = document.createElement('canvas'); papel.width = Math.max(1, Math.round(i.naturalWidth * escala)); papel.height = Math.max(1, Math.round(i.naturalHeight * escala));
    const c = papel.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, papel.width, papel.height); c.drawImage(i, 0, 0, papel.width, papel.height);
    let texto; for (const q of [.85, .7, .5]) { texto = papel.toDataURL('image/jpeg', q); if (texto.length < 600_000) break; } return texto;
  } finally { URL.revokeObjectURL(endereco); }
}

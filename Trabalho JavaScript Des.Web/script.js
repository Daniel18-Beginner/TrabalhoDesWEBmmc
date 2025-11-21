const idadeEl = document.getElementById('idade');
const pesoEl = document.getElementById('peso');
const alturaEl = document.getElementById('altura');
const calcularBtn = document.getElementById('calcular');
const limparBtn = document.getElementById('limpar');
const resultadoEl = document.getElementById('resultado');
const imcValEl = document.getElementById('imcVal');
const tabelaCorpo = document.getElementById('tabela-corpo');
const recomendacaoEl = document.getElementById('recomendacao');

const fmt = new Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL'});

function calcularIMC(peso, altura){
  return peso / (altura * altura);
}

function fatorComorbidadePorIMC(imc){
  if (imc < 18.5) return 10;
  if (imc < 25) return 1;
  if (imc < 30) return 6;
  if (imc < 35) return 10;
  if (imc < 40) return 20;
  return 30;
}

function calcularOperadoraA(idade, imc){
  const imcDiv = imc / 10;
  return {
    basic: 100 + (idade * 10 * imcDiv),
    standard: (150 + (idade * 15)) * imcDiv,
    premium: (200 - (imc * 10) + (idade * 20)) * imcDiv
  };
}

function calcularOperadoraB(idade, imc){
  const fator = fatorComorbidadePorIMC(imc);
  const imcDiv = imc / 10;

  return {
    basic: 100 + (fator * 10 * imcDiv),
    standard: (150 + (fator * 15)) * imcDiv,
    premium: (200 - (imc * 10) + (fator * 20)) * imcDiv,
    fator
  };
}

function limparResultados(){
  tabelaCorpo.innerHTML = '';
  recomendacaoEl.innerHTML = '';
  resultadoEl.style.display = 'none';
}

function criarLinha(op, plano, desc, valor, isBest){
  const tr = document.createElement('tr');
  if (isBest) tr.classList.add('best');

  tr.innerHTML = `
    <td>${op}</td>
    <td>${plano}</td>
    <td class="small">${desc}</td>
    <td><strong>${fmt.format(valor)}</strong></td>
  `;
  return tr;
}

calcularBtn.addEventListener('click', ()=>{
  const idade = Number(idadeEl.value);
  const peso = Number(pesoEl.value);
  const altura = Number(alturaEl.value);

  if (!idade || !peso || !altura){
    alert('Preencha idade, peso e altura corretamente.');
    return;
  }

  const imc = calcularIMC(peso, altura);
  imcValEl.textContent = imc.toFixed(2);

  const a = calcularOperadoraA(idade, imc);
  const b = calcularOperadoraB(idade, imc);

  limparResultados();
  resultadoEl.style.display = 'block';

  const planos = [
    {op:'Operadora A', plano:'Básico', valor:a.basic, desc:'100 + (idade * 10 * (IMC/10))'},
    {op:'Operadora A', plano:'Standard', valor:a.standard, desc:'(150 + (idade * 15)) * (IMC/10)'},
    {op:'Operadora A', plano:'Premium', valor:a.premium, desc:'(200 - (IMC*10) + (idade*20)) * (IMC/10)'},

    {op:'Operadora B', plano:'Básico', valor:b.basic, desc:`100 + (fator(${b.fator}) * 10 * (IMC/10))`},
    {op:'Operadora B', plano:'Standard', valor:b.standard, desc:`(150 + (fator(${b.fator}) * 15)) * (IMC/10)`},
    {op:'Operadora B', plano:'Premium', valor:b.premium, desc:`(200 - (IMC*10) + (fator(${b.fator})*20)) * (IMC/10)`}
  ];

  let menor = planos[0];
  planos.forEach(p=>{ if (p.valor < menor.valor) menor = p; });

  planos.forEach(p=>{
    tabelaCorpo.appendChild(
      criarLinha(p.op, p.plano, p.desc, p.valor, p === menor)
    );
  });

  recomendacaoEl.innerHTML = `
    <strong>Recomendação:</strong> O menor preço é 
    <strong>${fmt.format(menor.valor)}</strong> — 
    ${menor.op} (${menor.plano}).
  `;
});

limparBtn.addEventListener('click', ()=>{
  idadeEl.value = "";
  pesoEl.value = "";
  alturaEl.value = "";
  limparResultados();
});

// Importa o React instalado
// useState permite o componente ter memória (guardar valores que mudam na tela).
import { useState } from 'react'
// Importa o arquivo App.css deixando a estilização separada de App.jsx
import './App.css'

// Função principal (componente principal)
export default function App() {
  // "display" guarda o texto atual do visor (começa valendo '0').
  // "setDisplay" é a função autorizada a alterar esse valor e atualizar a tela.
  const [display, setDisplay] = useState('0')

  // Símbolos dos botões
  const botoes = [
    'C', '÷', 'x', '-',
    '7', '8', '9', '+',
    '4', '5', '6', '=',
    '1', '2', '3', '0',
    '.', '%', '00','⌫',
  ]

  // Função dedicada a calcular a conta
function calcularExpressao(texto) {
    // substitui ÷ e x por / e * para o script entender
    let expressao = texto
      .replace(/÷/g, '/')
      .replace(/x/g, '*')
      // trata soma/subtração com porcentagem: ex. "100 + 10%" -> "100 + (100 * 10 / 100)"
      .replace(
        /(\d+(?:\.\d+)?)\s*([+-])\s*(\d+(?:\.\d+)?)%/g,
        (_, base, operador, pct) => `${base}${operador}(${base}*${pct}/100)`
      )
     
    // Se tiver "%200" (um número logo depois de %), coloca "*" no meio: "10%*200"
    expressao = expressao.replace(/%(\d)/g, '%*$1')
      
    //porcentagem -  multiplicação/divisão: ex. "50%" -> "(50/100)"
    expressao = expressao.replace(/(\d+(?:\.\d+)?)%/g, '($1/100)')

    // Mantém apenas caracteres matemáticos válidos
    expressao = expressao.replace(/[^0-9+\-*/.()]/g, '')

    const resultado = Function(`"use strict"; return (${expressao})`)()

    // Evita NaN ou Infinity (como divisão por zero)
    if (typeof resultado !== 'number' || !Number.isFinite(resultado)) {
      throw new Error('Expressão inválida')
    }

    // Arredonda até 8 casas decimais para evitar dízimas/erros de ponto flutuante
    return Number(resultado.toFixed(8))
  }

  // Função do clique
  function handleClick(valor) {
    // Se clicou em "C", limpa o visor voltando para '0'
    if (valor === 'C') {
      setDisplay('0')
      return
    }
    
    // Se clicou em "⌫", apaga o último caractere do visor
    if (valor === '⌫') {
      setDisplay((atual) =>
        atual.length <= 1 || atual === 'Erro' ? '0' : atual.slice(0, -1)
      )
      return
    }

    // Se clicou em "=", tenta calcular a expressão que está no visor
    if (valor === '=') {
      try {
        const resultado = calcularExpressao(display)
        // Converte o número de volta para texto e mostra no visor
        setDisplay(String(resultado))
      } catch {
        // Se a conta estiver incompleta ou inválida (ex: "5+*"), cai sem travar a página
        setDisplay('Erro')
      }
      return
    }

    // Se o visor estava em 'Erro', começa uma nova digitação limpa
    if (display === 'Erro') {
      setDisplay(valor === '00' ? '0' : valor)
      return
    }

    // "atual" é o valor que já estava no visor antes do clique.
   // Evita deixar "00" quando o visor ainda é apenas "0".
    setDisplay((atual) => {
      if (atual === '0') {
        return valor === '00' ? '0' : valor
      }
      return atual + valor
    })
  }

  // INTERFACE DA CALCULADORA
  return (
    <main className="calculadora">
      {/* display - mostra o valor dentro da variável (visor) */}
      <div className="visor">{display}</div>

      <div className="teclado">
        {/* .map - percorre cada item da lista "botoes" e cria um botão para cada um da lista */}
        {botoes.map((btn) => (
          <button
            // key - ajuda o React a identificar cada botão individualmente na lista
            key={btn}
            type="button"
            className="tecla"
            // Quando clicar, chama handleClick passando qual botão foi apertado
            onClick={() => handleClick(btn)}
          >
            {btn}
          </button>
        ))}
      </div>
    </main>
  )
}



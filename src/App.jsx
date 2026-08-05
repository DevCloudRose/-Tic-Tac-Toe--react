import { useState, useEffect } from 'react';
import './App.css';

export default function App() {
  // Estado para el tablero (9 casillas vacías inicialmente)
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);
  
  // El humano siempre será 'X' y jugará primero. La IA será 'O'.
  const xIsNext = currentMove % 2 === 0;
  const currentSquares = history[currentMove];

  const winnerInfo = calculateWinner(currentSquares);
  const winner = winnerInfo ? winnerInfo.player : null;
  const isDraw = !winner && currentSquares.every((square) => square !== null);

  // useEffect para detectar el turno de la IA ('O')
  useEffect(() => {
    if (!xIsNext && !winner && !isDraw) {
      // Pequeño retraso de 400ms para que la respuesta de la IA se sienta natural
      const timer = setTimeout(() => {
        const cpuMove = getBestMove(currentSquares);
        if (cpuMove !== null) {
          handlePlay(cpuMove);
        }
      }, 400);

      return () => clearTimeout(timer);
    }
  }, [xIsNext, currentSquares, winner, isDraw]);

  function handlePlay(nextSquaresIndex) {
    if (currentSquares[nextSquaresIndex] || winner) return;

    const nextSquares = currentSquares.slice();
    nextSquares[nextSquaresIndex] = xIsNext ? 'X' : 'O';

    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  }

  function jumpTo(nextMove) {
    setCurrentMove(nextMove);
    if (nextMove === 0) setHistory([Array(9).fill(null)]);
  }

  // --- ALGORITMO MINIMAX ---
  
  function getBestMove(squares) {
    let bestScore = -Infinity;
    let move = null;

    for (let i = 0; i < 9; i++) {
      if (squares[i] === null) {
        squares[i] = 'O'; // Simula movimiento de la IA
        let score = minimax(squares, 0, false);
        squares[i] = null; // Deshace la simulación

        if (score > bestScore) {
          bestScore = score;
          move = i;
        }
      }
    }
    return move;
  }

  function minimax(squares, depth, isMaximizing) {
    const result = calculateWinner(squares);
    
    // Casos base: si hay un ganador o empate asignamos puntuación
    if (result) {
      return result.player === 'O' ? 10 - depth : depth - 10;
    }
    if (squares.every(s => s !== null)) {
      return 0;
    }

    if (isMaximizing) {
      let bestScore = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (squares[i] === null) {
          squares[i] = 'O';
          let score = minimax(squares, depth + 1, false);
          squares[i] = null;
          bestScore = Math.max(score, bestScore);
        }
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < 9; i++) {
        if (squares[i] === null) {
          squares[i] = 'X';
          let score = minimax(squares, depth + 1, true);
          squares[i] = null;
          bestScore = Math.min(score, bestScore);
        }
      }
      return bestScore;
    }
  }

  // --- RENDERIZADO DEL COMPONENTE ---

  let status;
  let statusClass = "status";

  if (winner) {
    status = winner === 'X' ? "🏆 ¡Winner! 'You (X)' : " : "🤖 ¡Winnerr! IA (O)";
    statusClass += " status-winner";
  } else if (isDraw) {
    status = "🤝 ¡Cat`s game!";
    statusClass += " status-draw";
  } else {
    status = "Turn: " + (xIsNext ? "You (X)" : "IA (O)");
  }

  //const moves = history.map((squares, move) => {
  //  let description;
  //  if (move > 0) {
  //    description = 'Ir al movimiento #' + move;
  //  } else {
  //    description = 'Play again';
  //  }
  //  return (
  //    <li key={move}>
  //      <button onClick={() => jumpTo(move)}>{description}</button>
  //    </li>
  //  );
 // });

  return (
    <div className="game">
      <div className="game-board">
        <div className={statusClass}>{status}</div>
        
        <div className="board-row">
          {[0, 1, 2].map(i => <Square key={i} value={currentSquares[i]} onSquareClick={() => handlePlay(i)} winnerLine={winnerInfo?.line} index={i} />)}
        </div>
        <div className="board-row">
          {[3, 4, 5].map(i => <Square key={i} value={currentSquares[i]} onSquareClick={() => handlePlay(i)} winnerLine={winnerInfo?.line} index={i} />)}
        </div>
        <div className="board-row">
          {[6, 7, 8].map(i => <Square key={i} value={currentSquares[i]} onSquareClick={() => handlePlay(i)} winnerLine={winnerInfo?.line} index={i} />)}
        </div>
        <button onClick={() => jumpTo(0)}>Play again</button>
        </div>
      </div>
  );
}

function Square({ value, onSquareClick, winnerLine, index }) {
  let textColorClass = "";
  if (value === 'X') textColorClass = "x-color";
  if (value === 'O') textColorClass = "o-color";

  // Resalta las casillas ganadoras si la partida ha terminado
  const isWinningSquare = winnerLine && winnerLine.includes(index);
  const squareStyle = isWinningSquare ? { backgroundColor: '#d4edda', borderColor: '#202c23' } : {};

  return (
    <button className={`square ${textColorClass}`} onClick={onSquareClick} style={squareStyle}>
      {value}
    </button>
  );
}

function calculateWinner(squares) {
  const lines = [ 
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]          
  ];

  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { player: squares[a], line: lines[i] };
    }
  }
  return null;
}

      
//export default App

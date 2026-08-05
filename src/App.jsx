import { useState, useEffect } from 'react';
import './App.css';

export default function App() {
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);
  
  // NUEVOS ESTADOS: Dificultad y Contador de Puntuación
  const [difficulty, setDifficulty] = useState('imbatible'); // 'facil' o 'imbatible'
  const [scores, setScores] = useState({ jugador: 0, ia: 0, empates: 0 });
  const [scoreCounted, setScoreCounted] = useState(false); // Evita contar dos veces el mismo juego

  const xIsNext = currentMove % 2 === 0;
  const currentSquares = history[currentMove];
  const winnerInfo = calculateWinner(currentSquares);
  const winner = winnerInfo ? winnerInfo.player : null;
  const isDraw = !winner && currentSquares.every((square) => square !== null);

  // EFECTO: Lógica del turno de la IA
  useEffect(() => {
    if (!xIsNext && !winner && !isDraw) {
      const timer = setTimeout(() => {
        let cpuMove = null;
        
        if (difficulty === 'facil') {
          cpuMove = getRandomMove(currentSquares);
        } else {
          cpuMove = getBestMove(currentSquares);
        }

        if (cpuMove !== null) handlePlay(cpuMove);
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [xIsNext, currentSquares, winner, isDraw, difficulty]);

  // EFECTO: Actualizar el contador de puntuación al terminar la partida
  useEffect(() => {
    if (scoreCounted) return;

    if (winner === 'X') {
      setScores(prev => ({ ...prev, jugador: prev.jugador + 1 }));
      setScoreCounted(true);
    } else if (winner === 'O') {
      setScores(prev => ({ ...prev, ia: prev.ia + 1 }));
      setScoreCounted(true);
    } else if (isDraw) {
      setScores(prev => ({ ...prev, empates: prev.empates + 1 }));
      setScoreCounted(true);
    }
  }, [winner, isDraw, scoreCounted]);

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
    if (nextMove === 0) {
      setHistory([Array(9).fill(null)]);
      setScoreCounted(false); // Resetea el candado para la nueva partida
    }
  }
  // AÑADE ESTA NUEVA FUNCIÓN AQUÍ:
  function resetAll() {
    jumpTo(0); // Limpia el tablero
    setScores({ jugador: 0, ia: 0, empates: 0 }); // Pone el marcador a 0
  }

  // --- IA MODO FÁCIL: MOVIMIENTO ALEATORIO ---
  function getRandomMove(squares) {
    const availableMoves = [];
    for (let i = 0; i < 9; i++) {
      if (squares[i] === null) availableMoves.push(i);
    }
    if (availableMoves.length === 0) return null;
    const randomIndex = Math.floor(Math.random() * availableMoves.length);
    return availableMoves[randomIndex];
  }

  // --- IA MODO IMBATIBLE: ALGORITMO MINIMAX ---
  function getBestMove(squares) {
    let bestScore = -Infinity;
    let move = null;
    for (let i = 0; i < 9; i++) {
      if (squares[i] === null) {
        squares[i] = 'O';
        let score = minimax(squares, 0, false);
        squares[i] = null;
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
    if (result) return result.player === 'O' ? 10 - depth : depth - 10;
    if (squares.every(s => s !== null)) return 0;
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

  let status;
  let statusClass = "status";
  if (winner) {
    status = winner === 'X' ? "🏆 ¡Winner! You (X)" : "🤖 ¡Winner! IA (O)";
    statusClass += " status-winner";
  } else if (isDraw) {
    status = "🤝 ¡Cat`s game!";
    statusClass += " status-draw";
  } else {
    status = "Turn: " + (xIsNext ? "👤 You (X)" : "🤖 IA (O)");
  }

  return (
    <div className="game">
      {/* SECTOR NUEVO: Selector de dificultad */}
      <div className="difficulty-container">
        <button 
          className={`mode-btn ${difficulty === 'facil' ? 'active-btn' : ''}`}
          onClick={() => setDifficulty('facil')}
        >
          👶 Easy Mode
        </button>
        <button 
          className={`mode-btn ${difficulty === 'imbatible' ? 'active-btn' : ''}`}
          onClick={() => setDifficulty('imbatible')}
        >
          🧠 IA Overloard
        </button>
      </div>

      {/* SECTOR NUEVO: Tablero de puntuaciones */}
      <div className="scoreboard">
        <div className="score-item">👤 Player: <strong>{scores.jugador}</strong></div>
        <div className="score-item">🤝 ¡Cat`s game!: <strong>{scores.empates}</strong></div>
        <div className="score-item">🤖 IA: <strong>{scores.ia}</strong></div>
      </div>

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
        <button className="reset-btn" onClick={() => jumpTo(0)}>Play again</button>
        {/* BOTÓN 2: NUEVO BOTÓN PARA PONER TODO EN 0 */}
        <button className="reset-all-btn" onClick={resetAll}>
          Reset All  🔄
        </button>
      </div>
    </div>
  );
}

function Square({ value, onSquareClick, winnerLine, index }) {
  let textColorClass = "";
  if (value === 'X') textColorClass = "x-color";
  if (value === 'O') textColorClass = "o-color";
  const isWinningSquare = winnerLine && winnerLine.includes(index);
  const squareStyle = isWinningSquare ? { backgroundColor: '#d4edda', borderColor: '#28a745' } : {};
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

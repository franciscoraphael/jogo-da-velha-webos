(function () {
  "use strict";

  var KEY = {
    LEFT: 37,
    UP: 38,
    RIGHT: 39,
    DOWN: 40,
    ENTER: 13,
    BACK_WEBOS: 461,
    BACKSPACE: 8,
    ESCAPE: 27
  };

  var WIN_LINES = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
  ];

  var cells = Array.prototype.slice.call(document.querySelectorAll(".cell"));
  var btnNew = document.getElementById("btn-new");
  var btnMode = document.getElementById("btn-mode");
  var btnReset = document.getElementById("btn-reset");
  var controls = [btnNew, btnMode, btnReset];
  var focusables = cells.concat(controls);

  var statusEl = document.getElementById("status");
  var currentModeEl = document.getElementById("current-mode");
  var lastKeyEl = document.getElementById("last-key");
  var scoreXEl = document.getElementById("score-x");
  var scoreOEl = document.getElementById("score-o");
  var scoreDrawEl = document.getElementById("score-draw");
  var labelOEl = document.getElementById("label-o");
  var clockEl = document.getElementById("clock");

  var board = ["", "", "", "", "", "", "", "", ""];
  var currentPlayer = "X";
  var gameOver = false;
  var vsAI = false;
  var aiTimer = null;
  var scores = { X: 0, O: 0, draw: 0 };
  var focusedIndex = 0; // 0..8 = casas, 9..11 = botões
  var lastBoardRow = 0;
  var lastActionAt = 0;

  function canRunAction() {
    var now = Date.now();
    if (now - lastActionAt < 120) return false;
    lastActionAt = now;
    return true;
  }

  function updateClock() {
    var now = new Date();
    var hh = String(now.getHours()).padStart(2, "0");
    var mm = String(now.getMinutes()).padStart(2, "0");
    clockEl.textContent = hh + ":" + mm;
  }

  function setFocus(index) {
    if (index < 0 || index >= focusables.length) return;
    focusedIndex = index;
    if (index < 9) {
      lastBoardRow = Math.floor(index / 3);
    }
    focusables.forEach(function (el, i) {
      el.classList.toggle("focused", i === focusedIndex);
    });
    focusables[focusedIndex].focus();
  }

  function updateScoreboard() {
    scoreXEl.textContent = String(scores.X);
    scoreOEl.textContent = String(scores.O);
    scoreDrawEl.textContent = String(scores.draw);
    labelOEl.textContent = vsAI ? "TV (O)" : "O";
    currentModeEl.textContent = vsAI ? "Contra a TV" : "2 Jogadores";
    btnMode.textContent = vsAI ? "Mudar para 2 Jogadores" : "Mudar para Contra a TV";
  }

  function setStatus(html) {
    statusEl.innerHTML = html;
  }

  function findWinner(state) {
    for (var i = 0; i < WIN_LINES.length; i++) {
      var line = WIN_LINES[i];
      var a = line[0], b = line[1], c = line[2];
      if (state[a] && state[a] === state[b] && state[a] === state[c]) {
        return { player: state[a], line: line };
      }
    }
    return null;
  }

  function isBoardFull(state) {
    for (var i = 0; i < state.length; i++) {
      if (!state[i]) return false;
    }
    return true;
  }

  function renderBoard(winLine) {
    cells.forEach(function (cell, i) {
      var val = board[i];
      cell.textContent = val;
      cell.classList.remove("mark-x", "mark-o", "win");
      if (val === "X") cell.classList.add("mark-x");
      if (val === "O") cell.classList.add("mark-o");
      if (winLine && winLine.indexOf(i) !== -1) {
        cell.classList.add("win");
      }
    });
  }

  function clearAITimer() {
    if (aiTimer !== null) {
      clearTimeout(aiTimer);
      aiTimer = null;
    }
  }

  function startNewRound(focusCell) {
    clearAITimer();
    board = ["", "", "", "", "", "", "", "", ""];
    currentPlayer = "X";
    gameOver = false;
    renderBoard(null);
    setStatus('Vez do jogador <span class="mark-x">X</span>');
    if (focusCell) {
      setFocus(4); // Centro do tabuleiro
    }
  }

  function minimax(state, isMaximizing) {
    var result = findWinner(state);
    if (result) {
      return result.player === "O" ? 10 : -10;
    }
    if (isBoardFull(state)) {
      return 0;
    }

    var best = isMaximizing ? -Infinity : Infinity;
    for (var i = 0; i < state.length; i++) {
      if (!state[i]) {
        state[i] = isMaximizing ? "O" : "X";
        var score = minimax(state, !isMaximizing);
        state[i] = "";
        if (isMaximizing) {
          if (score > best) best = score;
        } else {
          if (score < best) best = score;
        }
      }
    }
    return best;
  }

  function pickAIMove() {
    var bestScore = -Infinity;
    var bestMoves = [];
    for (var i = 0; i < board.length; i++) {
      if (!board[i]) {
        board[i] = "O";
        var score = minimax(board, false);
        board[i] = "";
        if (score > bestScore) {
          bestScore = score;
          bestMoves = [i];
        } else if (score === bestScore) {
          bestMoves.push(i);
        }
      }
    }
    return bestMoves[Math.floor(Math.random() * bestMoves.length)];
  }

  function applyMove(index, player) {
    board[index] = player;
    var winner = findWinner(board);

    if (winner) {
      gameOver = true;
      scores[winner.player] += 1;
      updateScoreboard();
      renderBoard(winner.line);
      var winnerClass = winner.player === "X" ? "mark-x" : "mark-o";
      var winnerLabel = winner.player === "O" && vsAI ? "A TV venceu!" : 'Vitória do <span class="' + winnerClass + '">' + winner.player + "</span>!";
      setStatus(winnerLabel);
      setFocus(9); // Foca "Nova Partida" para facilitar jogar de novo
      return;
    }

    if (isBoardFull(board)) {
      gameOver = true;
      scores.draw += 1;
      updateScoreboard();
      renderBoard(null);
      setStatus("Deu velha! Empate.");
      setFocus(9);
      return;
    }

    currentPlayer = player === "X" ? "O" : "X";
    renderBoard(null);

    if (vsAI && currentPlayer === "O") {
      setStatus('Vez da <span class="mark-o">TV (O)</span>...');
      aiTimer = setTimeout(function () {
        aiTimer = null;
        if (gameOver) return;
        var move = pickAIMove();
        if (typeof move === "number") {
          applyMove(move, "O");
        }
      }, 320);
    } else {
      var nextClass = currentPlayer === "X" ? "mark-x" : "mark-o";
      setStatus('Vez do jogador <span class="' + nextClass + '">' + currentPlayer + "</span>");
    }
  }

  function playCell(index) {
    if (gameOver || board[index] || (vsAI && currentPlayer === "O")) return;
    applyMove(index, currentPlayer);
  }

  cells.forEach(function (cell, i) {
    cell.addEventListener("click", function () {
      if (!canRunAction()) return;
      playCell(i);
    });
    cell.addEventListener("mouseenter", function () {
      setFocus(i);
    });
  });

  btnNew.addEventListener("click", function () {
    if (!canRunAction()) return;
    startNewRound(true);
  });

  btnMode.addEventListener("click", function () {
    if (!canRunAction()) return;
    vsAI = !vsAI;
    updateScoreboard();
    startNewRound(false);
  });

  btnReset.addEventListener("click", function () {
    if (!canRunAction()) return;
    scores = { X: 0, O: 0, draw: 0 };
    updateScoreboard();
    startNewRound(true);
  });

  controls.forEach(function (btn, idx) {
    btn.addEventListener("mouseenter", function () {
      setFocus(9 + idx);
    });
  });

  function formatKeyLabel(event) {
    var code = event.keyCode || event.which;
    if (code === KEY.LEFT) return "Esquerda (" + code + ")";
    if (code === KEY.RIGHT) return "Direita (" + code + ")";
    if (code === KEY.UP) return "Cima (" + code + ")";
    if (code === KEY.DOWN) return "Baixo (" + code + ")";
    if (code === KEY.ENTER) return "OK/Enter (" + code + ")";
    if (code === KEY.BACK_WEBOS) return "Voltar webOS (" + code + ")";
    return (event.key || "Tecla") + " (" + code + ")";
  }

  function moveFocus(direction) {
    if (focusedIndex < 9) {
      var row = Math.floor(focusedIndex / 3);
      var col = focusedIndex % 3;
      if (direction === "LEFT" && col > 0) setFocus(focusedIndex - 1);
      if (direction === "RIGHT") {
        if (col < 2) setFocus(focusedIndex + 1);
        else setFocus(9 + Math.min(row, controls.length - 1));
      }
      if (direction === "UP" && row > 0) setFocus(focusedIndex - 3);
      if (direction === "DOWN" && row < 2) setFocus(focusedIndex + 3);
    } else {
      var cIdx = focusedIndex - 9;
      if (direction === "LEFT") setFocus(lastBoardRow * 3 + 2);
      if (direction === "UP" && cIdx > 0) setFocus(focusedIndex - 1);
      if (direction === "DOWN" && cIdx < controls.length - 1) setFocus(focusedIndex + 1);
    }
  }

  document.addEventListener("keydown", function (event) {
    var code = event.keyCode || event.which;
    lastKeyEl.textContent = formatKeyLabel(event);

    switch (code) {
      case KEY.LEFT:
        event.preventDefault();
        moveFocus("LEFT");
        break;
      case KEY.RIGHT:
        event.preventDefault();
        moveFocus("RIGHT");
        break;
      case KEY.UP:
        event.preventDefault();
        moveFocus("UP");
        break;
      case KEY.DOWN:
        event.preventDefault();
        moveFocus("DOWN");
        break;
      case KEY.ENTER:
        event.preventDefault();
        if (!event.repeat) {
          focusables[focusedIndex].click();
        }
        break;
      case KEY.BACK_WEBOS:
      case KEY.ESCAPE:
      case KEY.BACKSPACE:
        event.preventDefault();
        if (board.some(Boolean)) {
          startNewRound(true);
        } else if (window.webOS && typeof window.webOS.platformBack === "function") {
          window.webOS.platformBack();
        } else {
          setStatus("Botão Voltar pressionado (na TV, isso fecha o app).");
        }
        break;
      default:
        break;
    }
  });

  // Evita clique nativo duplicado no keyup do Enter em botões focados
  document.addEventListener("keyup", function (event) {
    var code = event.keyCode || event.which;
    if (code === KEY.ENTER) {
      event.preventDefault();
    }
  });

  updateClock();
  setInterval(updateClock, 30000);
  updateScoreboard();
  startNewRound(true);
})();

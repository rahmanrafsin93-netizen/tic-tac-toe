const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const scoreXEl = document.getElementById('scoreX');
const scoreOEl = document.getElementById('scoreO');
const scoreDEl = document.getElementById('scoreD');
const resetBtn = document.getElementById('reset');
const newRoundBtn = document.getElementById('newRound');
const modeSel = document.getElementById('mode');
const starterSel = document.getElementById('starter');

const WIN_LINES = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

let board, current, over, winner, scores, mode, starter, cpuMark;

function init(keepScores=false){
  board = Array(9).fill(null);
  over = false; winner = null;
  mode = modeSel.value; starter = starterSel.value;
  current = starter;
  if(!keepScores){ scores={X:0,O:0,D:0}; }
  cpuMark = mode==='cpu'?(starter==='X'?'O':'X'):null;
  renderBoard(); updateStatus(); updateScores();
  if(mode==='cpu' && current===cpuMark) cpuTurn();
}

function renderBoard(){
  boardEl.innerHTML='';
  for(let i=0;i<9;i++){
    const btn=document.createElement('button');
    btn.className='cell'; btn.dataset.index=i;
    if(board[i]){
      btn.classList.add('filled'); btn.disabled=true;
      const span=document.createElement('span');
      span.className=`mark ${board[i]==='X'?'x':'o'}`;
      span.textContent=board[i]; btn.appendChild(span);
    }
    btn.onclick=onCellClick;
    boardEl.appendChild(btn);
  }
}

function onCellClick(e){
  const idx=+e.currentTarget.dataset.index;
  if(over||board[idx])return;
  place(idx,current);
  const res=evaluate(); if(res.done) return endRound(res);
  swap(); if(mode==='cpu'&&current===cpuMark) setTimeout(cpuTurn,250);
}

function place(i,mark){
  board[i]=mark;
  const cell=boardEl.children[i]; cell.classList.add('filled'); cell.disabled=true;
  const span=document.createElement('span'); span.className=`mark ${mark==='X'?'x':'o'}`;
  span.textContent=mark; cell.appendChild(span);
}

function evaluate(){
  for(const [a,b,c] of WIN_LINES){
    if(board[a]&&board[a]===board[b]&&board[a]===board[c]) return {done:true,winner:board[a],line:[a,b,c]};
  }
  if(board.every(Boolean)) return {done:true,winner:null};
  return {done:false};
}

function endRound(res){
  over=true; winner=res.winner;
  if(res.line){ res.line.forEach(i=>boardEl.children[i].querySelector('.mark').classList.add('win')); }
  if(winner){scores[winner]++;}else{scores.D++;}
  updateScores(); updateStatus(true);
}

function swap(){ current=current==='X'?'O':'X'; updateStatus(); }
function updateScores(){ scoreXEl.textContent=scores.X; scoreOEl.textContent=scores.O; scoreDEl.textContent=scores.D; }
function updateStatus(){ statusEl.textContent=over?(winner?`Winner: ${winner}`:'Draw!'):`Turn: ${current}`; }

function newRound(){
  starter=starter==='X'?'O':'X'; starterSel.value=starter;
  init(true);
}

// CPU (minimax)
function cpuTurn(){ if(over) return; const idx=bestMove(board,cpuMark); place(idx,cpuMark); const res=evaluate(); if(res.done)return endRound(res); swap(); }
function bestMove(b,ai){ const human=ai==='X'?'O':'X'; for(const i of emptyIndices(b)){let t=b.slice();t[i]=ai;if(isWin(t,ai))return i;} for(const i of emptyIndices(b)){let t=b.slice();t[i]=human;if(isWin(t,human))return i;} return emptyIndices(b)[0]; }
function emptyIndices(b){ return b.map((v,i)=>v?null:i).filter(v=>v!==null); }
function isWin(b,m){ return WIN_LINES.some(([a,c,d])=>b[a]===m&&b[c]===m&&b[d]===m); }

resetBtn.onclick=()=>init(false);
newRoundBtn.onclick=newRound;
modeSel.onchange=()=>init(true);
starterSel.onchange=()=>init(true);

init();

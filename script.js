
let allCards = [];
let deck = [];
let idx = 0;
let correctCount = 0;
let wrongList = [];
let answersExam = [];
let timerId = null;
let remain = 20;

const startButton = document.getElementById("startButton");
const quiz = document.getElementById("quiz");
const intro = document.getElementById("intro");
const result = document.getElementById("result");
const questionText = document.getElementById("questionText");
const optionsDiv = document.getElementById("options");
const nextBtn = document.getElementById("nextBtn");
const scoreLine = document.getElementById("scoreLine");
const reviewList = document.getElementById("reviewList");
const categoryStats = document.getElementById("categoryStats");

const examModeCb = document.getElementById("examMode");
const timerToggle = document.getElementById("timerToggle");
const secondsInput = document.getElementById("seconds");
const timerEl = document.getElementById("timer");
const progressFill = document.getElementById("progressFill");

const retryWrongBtn = document.getElementById("retryWrong");
const retryAllBtn = document.getElementById("retryAll");

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

function setTimer(sec) {
  clearInterval(timerId);
  if (!timerToggle.checked) { timerEl.textContent = ""; return; }
  remain = sec;
  timerEl.textContent = remain;
  timerId = setInterval(() => {
    remain--;
    timerEl.textContent = remain;
    if (remain <= 0) {
      clearInterval(timerId);
      if (!examModeCb.checked) showCorrect(deck[idx]);
      nextBtn.classList.remove("hidden");
    }
  }, 1000);
}

function renderQuestion() {
  const card = deck[idx];
  questionText.textContent = `【${card.category}】 ${card.q}`;
  optionsDiv.innerHTML = "";
  let opts = [card.a];
  const others = allCards.filter(c => c.a !== card.a).map(c => c.a);
  shuffle(others);
  opts = opts.concat(others.slice(0,5));
  shuffle(opts);
  opts.forEach(opt => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.textContent = opt;
    btn.onclick = () => handleAnswer(opt, card, btn);
    optionsDiv.appendChild(btn);
  });
  nextBtn.classList.add("hidden");
  progressFill.style.width = `${(idx/deck.length)*100}%`;
  setTimer(parseInt(secondsInput.value||"20",10));
}

function isCorrect(choice, card) {
  if (choice === card.a) return true;
  if (card.accept && card.accept.includes(choice)) return true;
  return false;
}

function handleAnswer(choice, card, btn) {
  clearInterval(timerId);
  const correct = isCorrect(choice, card);
  if (examModeCb.checked) {
    answersExam.push({card, user:choice});
  } else {
    if (correct) { btn.classList.add("correct"); correctCount++; }
    else { btn.classList.add("wrong"); wrongList.push({card, user:choice}); }
    showCorrect(card);
  }
  // 押し直し可能: 他の選択肢もクリック可能
  nextBtn.classList.remove("hidden");
}

function showCorrect(card) {
  [...optionsDiv.children].forEach(b => {
    if (isCorrect(b.textContent, card)) b.classList.add("correct");
  });
}

function nextQuestion() {
  if (idx+1 < deck.length) {
    idx++;
    renderQuestion();
  } else {
    finish();
  }
}

function finish() {
  quiz.classList.add("hidden");
  result.classList.remove("hidden");
  reviewList.innerHTML = "";
  categoryStats.innerHTML = "";
  let wrongs = [];
  let c = correctCount;
  if (examModeCb.checked) {
    c=0;
    answersExam.forEach(({card,user}) => {
      if (isCorrect(user, card)) c++; else wrongs.push({card,user});
    });
    wrongList = wrongs;
  }
  const pct = Math.round((c/deck.length)*100);
  scoreLine.textContent = `正答数: ${c} / ${deck.length} （正答率 ${pct}%）`;
  const cats = {};
  deck.forEach(q=>{ if(!cats[q.category]) cats[q.category]={total:0,correct:0}; cats[q.category].total++; });
  if (examModeCb.checked) {
    answersExam.forEach(({card,user})=>{ if(cats[card.category]) cats[card.category].correct += isCorrect(user, card)?1:0; });
  } else {
    deck.forEach(q=>{ if(!cats[q.category]) return; if(!wrongList.find(w=>w.card.q===q.q)) cats[q.category].correct++; });
  }
  for (let cat in cats) {
    const stat = cats[cat];
    const line = document.createElement("div");
    const pctc = Math.round((stat.correct/stat.total)*100);
    line.textContent = `${cat}: ${stat.correct}/${stat.total} (${pctc}%)`;
    categoryStats.appendChild(line);
  }
  wrongList.forEach((w,i)=>{
    const div = document.createElement("div");
    div.className="card";
    div.innerHTML = `<b>${i+1}. ${w.card.q}</b><br>正解: ${w.card.a}<br>あなたの回答: ${w.user}`;
    reviewList.appendChild(div);
  });
}

startButton.onclick=()=>{
  shuffle(allCards);
  deck=[...allCards];
  idx=0; correctCount=0; wrongList=[]; answersExam=[];
  intro.classList.add("hidden"); result.classList.add("hidden"); quiz.classList.remove("hidden");
  renderQuestion();
};
nextBtn.onclick=nextQuestion;
retryWrongBtn.onclick=()=>{ deck=wrongList.map(w=>w.card); idx=0; correctCount=0; wrongList=[]; answersExam=[]; result.classList.add("hidden"); quiz.classList.remove("hidden"); renderQuestion(); };
retryAllBtn.onclick=()=>{ deck=[...allCards]; shuffle(deck); idx=0; correctCount=0; wrongList=[]; answersExam=[]; result.classList.add("hidden"); quiz.classList.remove("hidden"); renderQuestion(); };

document.getElementById("menuButton").onclick=()=>document.getElementById("drawer").classList.remove("hidden");
document.getElementById("closeDrawer").onclick=()=>document.getElementById("drawer").classList.add("hidden");

fetch("data/ux_terms.json").then(r=>r.json()).then(d=>{allCards=d;}).catch(e=>alert("データ読み込み失敗"));

const numHorses = 5;
const finishLinePos = 4800;
const defaultEmoji = '🐎';

const horsesInput = document.getElementById('horsesInput');
const startBtn = document.getElementById('startBtn');
const setupPanel = document.getElementById('setup');
const raceTrack = document.getElementById('raceTrack');
const viewport = document.getElementById('viewport');
const exitBtn = document.getElementById('exitBtn');
const winnerBox = document.getElementById('winner');
const narrator = document.getElementById('narrator');
const countdownEl = document.getElementById('countdown');

let horseWrappers = [];
let raceInterval = null;
let countdownTimer = null;
let ranking = [];

function buildSetup() {
  horsesInput.innerHTML = '';
  for (let i = 0; i < numHorses; i++) {
    const row = document.createElement('div');
    row.className = 'horse-setup';

    const preview = document.createElement('div');
    preview.className = 'preview';
    preview.id = `preview${i}`;
    preview.textContent = defaultEmoji;

    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.id = `name${i}`;
    nameInput.value = `Horse ${i+1}`;

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.id = `file${i}`;

    fileInput.addEventListener('change', e => {
      const file = e.target.files[0];
      if (!file) { preview.textContent = defaultEmoji; return; }
      const reader = new FileReader();
      reader.onload = ev => {
        preview.innerHTML = '';
        const img = document.createElement('img');
        img.src = ev.target.result;
        preview.appendChild(img);
      };
      reader.readAsDataURL(file);
    });

    row.append(preview, nameInput, fileInput);
    horsesInput.appendChild(row);
  }
}

function startCountdown() {
  let timeLeft = 3;
  countdownEl.style.display = 'block';
  countdownEl.textContent = timeLeft;
  narrator.textContent = 'Bersiaplah rek...';

  countdownTimer = setInterval(() => {
    timeLeft--;
    if (timeLeft > 0) countdownEl.textContent = timeLeft;
    else if (timeLeft === 0) {
      countdownEl.textContent = 'GO!';
      narrator.textContent = 'Oalah cik balap kuda nya mulai!';
    } else {
      clearInterval(countdownTimer);
      countdownEl.style.display = 'none';
      startRace();
    }
  }, 1000);
}

function startRace() {
  setupPanel.style.display = 'none';
  exitBtn.style.display = 'block';
  winnerBox.style.display = 'none';
  raceTrack.innerHTML = '<div id="finishLine"></div>';
  horseWrappers = [];
  ranking = [];
  narrator.textContent = '';

  for (let i = 0; i < numHorses; i++) {
    const wrapper = document.createElement('div');
    wrapper.className = 'horse-wrapper';
    wrapper.style.left = '0px';
    wrapper.style.bottom = `${i * 70 + 0}px`;
    wrapper.dataset.name = document.getElementById(`name${i}`).value || `Horse ${i+1}`;
    wrapper.dataset.finished = 'false';

    const fileInput = document.getElementById(`file${i}`);
    const file = fileInput.files[0];

    if (file) {
      const reader = new FileReader();
      reader.onload = ev => {
        const img = document.createElement('img');
        img.src = ev.target.result;
        if (file.name.toLowerCase().endsWith('.png')) wrapper.style.background = 'transparent';
        wrapper.appendChild(img);
      };
      reader.readAsDataURL(file);
    } else {
      wrapper.classList.add('hasEmoji');
      const emojiDiv = document.createElement('div');
      emojiDiv.className = 'horse-emoji';
      emojiDiv.textContent = defaultEmoji;
      wrapper.appendChild(emojiDiv);
    }

    raceTrack.appendChild(wrapper);
    horseWrappers.push(wrapper);
  }

  runRaceLoop();
}

function runRaceLoop() {
  if (raceInterval) clearInterval(raceInterval);
  let narratorCooldown = 0;
  let leaderName = '';
  let winner = null;

  raceInterval = setInterval(() => {
    let lead = -Infinity;
    let leader = null;

    horseWrappers.forEach(horse => {
      if (horse.dataset.finished === 'true') {
        const move = Math.random() * 3 + 2;
        horse.style.left = (parseFloat(horse.style.left) + move) + 'px';
        return;
      }

      const move = Math.random() * 10 + 6;
      const left = parseFloat(horse.style.left) + move;
      horse.style.left = left + 'px';

      if (left > lead) {
        lead = left;
        leader = horse;
      }

      const finishLine = document.getElementById('finishLine');
      const finishX = finishLine.offsetLeft;
      const horseWidth = horse.offsetWidth;

      if (left + horseWidth > finishX + 50 && horse.dataset.finished === 'false') {
        horse.dataset.finished = 'true';
        ranking.push(horse.dataset.name);
        const rank = ranking.length;
        narrator.textContent = `${horse.dataset.name} crosses the finish line! Rank: ${rank}`;
        if (rank === numHorses) endRace();
      }
    });

    if (leader) viewport.scrollLeft = Math.max(0, leader.offsetLeft - (window.innerWidth / 2) + 75);

    if (winner == null) {
      if (narratorCooldown <= 0) {
        const randomEvent = Math.random();
        if (randomEvent < 0.05) {
          const randomHorse = horseWrappers[Math.floor(Math.random() * horseWrappers.length)];
          narrator.textContent = `${randomHorse.dataset.name} menyalip loh ya!`;
          narratorCooldown = 60;
        } else if (randomEvent < 0.10 && leader) {
          if (leader.dataset.name !== leaderName) {
            narrator.textContent = `${leader.dataset.name} didepan rek, mantap!`;
            leaderName = leader.dataset.name;
            narratorCooldown = 80;
          }
        } else if (randomEvent < 0.13 && leader && lead > finishLinePos - 1000) {
          narrator.textContent = `${leader.dataset.name} sudah dekat finish line loh ya!`;
          narratorCooldown = 100;
        }
      } else {
        narratorCooldown--;
      }
    }
  }, 50);
}

function endRace() {
  clearInterval(raceInterval);
  raceInterval = null;
  let results = '🏁 Final Ranking 🏁\n\n';
  ranking.forEach((r, i) => {
    results += `${i+1}. ${r}\n`;
  });
  winnerBox.innerText = results;
  winnerBox.style.display = 'block';
  narrator.textContent = 'Semua kuda sudah finish!';
  exitBtn.style.display = 'block';
}

function resetToSetup() {
  clearInterval(raceInterval);
  setupPanel.style.display = 'block';
  exitBtn.style.display = 'none';
  winnerBox.style.display = 'none';
  narrator.textContent = '';
  raceTrack.innerHTML = '<div id="finishLine"></div>';
  viewport.scrollLeft = 0;
  buildSetup();
}

startBtn.addEventListener('click', startCountdown);
exitBtn.addEventListener('click', resetToSetup);
buildSetup();
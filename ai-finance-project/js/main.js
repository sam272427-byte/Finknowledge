/* ---------- Helpers ---------- */
const $ = (id) => document.getElementById(id);
const fmt = (n) => Number(n).toLocaleString('en-IN');

/* ---------- Module 01: Fraud Detection ---------- */
function fraudFactors(amount, hour, geo) {
  const amountRisk = amount > 20000 ? 35 : amount > 5000 ? 15 : 0;
  const timingRisk = (hour < 6 || hour > 22) ? 25 : 0;
  const locationRisk = geo ? 30 : 0;
  return [amountRisk, timingRisk, locationRisk];
}

 const ROCKET_SVG = `
   
<svg viewBox="0 0 60 120">
  <path d="M30 4 C44 22 46 52 44 84 L16 84 C14 52 16 22 30 4Z" fill="#e8e6e1"/>
  <path d="M30 4 C36 12 40 22 42 34 L18 34 C20 22 24 12 30 4Z" fill="#c9a86a"/>
  <circle cx="30" cy="52" r="8" fill="#0b1426" stroke="#c9a86a" stroke-width="2"/>
  <path d="M44 62 L56 84 L44 84Z" fill="#c9a86a"/>
  <path d="M16 62 L4 84 L16 84Z" fill="#c9a86a"/>
  <rect x="22" y="84" width="16" height="6" fill="#5b7083"/>
  <g class="flame">
    <path d="M22 90 Q30 118 38 90 Q30 100 22 90Z" fill="#e6cf9a"/>
    <path d="M26 90 Q30 108 34 90 Q30 96 26 90Z" fill="#fff4d6"/>
  </g>
</svg>`;

function buildRockets() {
  const labels = ['Amount', 'Timing', 'Location'];
  $('rockets').innerHTML = labels.map((label, i) => `
    <div class="rocket-col">
      <div class="rocket" data-i="${i}">${ROCKET_SVG}</div>
      <div class="pad-base"></div>
      <span>${label}</span>
    </div>`).join('');
}

function initFraud() {
      buildRockets();
  const chart = new Chart($('fraudChart'), {
    type: 'bar',
    data: {
      labels: ['Amount', 'Timing', 'Location'],
      datasets: [{
        data: [0, 0, 0],
        backgroundColor: ['#c9a86a', '#8a9bb5', '#5b7083'],
        borderRadius: 6
      }]
    },
    options: {
      plugins: {
        legend: { display: false },
        title: { display: true, text: 'Risk contribution by factor', color: '#9aa3b5' }
      },
      scales: {
        y: { min: 0, max: 40, ticks: { color: '#9aa3b5' }, grid: { color: 'rgba(255,255,255,.05)' } },
        x: { ticks: { color: '#9aa3b5' }, grid: { display: false } }
      }
    }
  });

   const update = async () => {
    const amount = +$('amt').value;
    const hour = +$('hr').value;
    const geo = $('geo').checked;

    $('amtOut').textContent = '₹' + fmt(amount);
    $('hrOut').textContent = hour + ':00';

    try {
      const res = await fetch(`http://localhost:8080/api/fraud?amount=${amount}&hour=${hour}&geo=${geo}`);
      const data = await res.json();
      const f = [data.factors.Amount, data.factors.Timing, data.factors.Location];

      chart.data.datasets[0].data = f;
      chart.update();

      const rockets = document.querySelectorAll('#rockets .rocket');
      f.forEach((v, i) => {
        rockets[i].style.setProperty('--lift', v * 3);
        rockets[i].classList.toggle('shake', v >= 25);
      });

      $('fraudResult').innerHTML = `${data.score}/100<small>${data.level}</small>`;
      $('fraudBar').style.width = data.score + '%';
    } catch (err) {
      $('fraudResult').innerHTML = `Java server offline<small>Start it with ./mvnw spring-boot:run</small>`;
    }
  };

  ['amt', 'hr', 'geo'].forEach(id => $(id).addEventListener('input', update));
  update();
}

/* ---------- Module 02: Credit Risk Scoring ---------- */
function creditScore(income, monthlyDebt, latePayments) {
  const annualDebt = monthlyDebt * 12;
  const dti = income > 0 ? annualDebt / income : 1;
  const incomeScore = Math.min(200, (income / 5000000) * 200);
  const dtiScore = Math.max(0, 1 - dti) * 250;
  const latePenalty = latePayments * 50;
  const raw = 300 + incomeScore + dtiScore - latePenalty;
  return Math.round(Math.min(850, Math.max(300, raw)));
}

function initCredit() {
  const update = () => {
    const income = +$('inc').value;
    const debt = +$('debt').value;
    const late = +$('late').value;

    $('incOut').textContent = '₹' + fmt(income);
    $('debtOut').textContent = '₹' + fmt(debt);
    $('lateOut').textContent = late;

    const score = creditScore(income, debt, late);
    const pct = ((score - 300) / 550) * 100;

    let decision, note;
    if (score >= 650) {
      decision = 'Approved';
      note = 'Strong repayment profile. Standard interest rate applies.';
    } else if (score >= 550) {
      decision = 'Conditional';
      note = 'Eligible with additional documentation or a higher interest rate.';
    } else {
      decision = 'Declined';
      note = 'Repayment risk is too high under current criteria.';
    }

    $('creditResult').innerHTML = `${score}<small>Credit score · ${decision}</small>`;
    $('creditBar').style.width = pct + '%';
    $('creditNote').textContent = note;
  };

  ['inc', 'debt', 'late'].forEach(id => $(id).addEventListener('input', update));
  update();
}

/* ---------- Module 03: Algorithmic Trading Signals ---------- */
function generatePrices(n = 150) {
  let seed = 42;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let price = 100;
  const prices = [];
  for (let i = 0; i < n; i++) {
    price += (rnd() - 0.48) * 2 + Math.sin(i / 10);
    prices.push(+price.toFixed(2));
  }
  return prices;
}

function movingAverage(data, window) {
  return data.map((_, i) => {
    if (i < window - 1) return null;
    const slice = data.slice(i - window + 1, i + 1);
    return +(slice.reduce((a, b) => a + b, 0) / window).toFixed(2);
  });
}

function initTrading() {
  const prices = generatePrices();
  const labels = prices.map((_, i) => i + 1);

  const chart = new Chart($('tradeChart'), {
    type: 'line',
    data: {
      labels,
      datasets: [
        { label: 'Price', data: prices, borderColor: '#e8e6e1', borderWidth: 1.5, pointRadius: 0, tension: .3 },
        { label: 'Short MA', data: [], borderColor: '#c9a86a', borderWidth: 2, pointRadius: 0, tension: .3 },
        { label: 'Long MA', data: [], borderColor: '#5b7083', borderWidth: 2, pointRadius: 0, tension: .3 }
      ]
    },
    options: {
      plugins: { legend: { labels: { color: '#9aa3b5' } } },
      scales: {
        x: { display: false },
        y: { ticks: { color: '#9aa3b5' }, grid: { color: 'rgba(255,255,255,.05)' } }
      }
    }
  });

  const update = () => {
    const s = +$('shortWin').value;
    const l = +$('longWin').value;
    const shortMA = movingAverage(prices, s);
    const longMA = movingAverage(prices, l);

    chart.data.datasets[1].data = shortMA;
    chart.data.datasets[2].data = longMA;
    chart.update();

    const i = prices.length - 1;
    const prevDiff = shortMA[i - 1] - longMA[i - 1];
    const currDiff = shortMA[i] - longMA[i];

    let signal, note;
    if (prevDiff <= 0 && currDiff > 0) {
      signal = 'BUY';
      note = 'Short average has crossed above the long average: bullish momentum.';
    } else if (prevDiff >= 0 && currDiff < 0) {
      signal = 'SELL';
      note = 'Short average has crossed below the long average: bearish momentum.';
    } else {
      signal = 'HOLD';
      note = currDiff > 0
        ? 'Trend is up, but no new crossover on the latest bar.'
        : 'Trend is down, but no new crossover on the latest bar.';
    }

    $('tradeSignal').textContent = signal;
    $('tradeNote').textContent = note + ' Past patterns do not guarantee future returns.';
  };

  ['shortWin', 'longWin'].forEach(id => $(id).addEventListener('change', update));
  update();
}

/* ---------- Module 04: Robo-Advisor Portfolio ---------- */
function allocationFor(risk) {
  const cash = 5;
  const equity = 10 + risk * 8;
  const bonds = 100 - equity - cash;
  return { Equities: equity, Bonds: bonds, Cash: cash };
}

function projectValue(monthly, years, annualReturn) {
  const r = annualReturn / 12;
  const n = years * 12;
  return monthly * ((Math.pow(1 + r, n) - 1) / r);
}

function initAdvisor() {
  const chart = new Chart($('allocChart'), {
    type: 'doughnut',
    data: {
      labels: ['Equities', 'Bonds', 'Cash'],
      datasets: [{
        data: [0, 0, 0],
        backgroundColor: ['#c9a86a', '#5b7083', '#2c3a52'],
        borderColor: '#0b1426',
        borderWidth: 3
      }]
    },
    options: {
      cutout: '65%',
      plugins: { legend: { position: 'bottom', labels: { color: '#9aa3b5', padding: 16 } } }
    }
  });

  const update = () => {
    const risk = +$('risk').value;
    const years = +$('horizon').value;
    const monthly = +$('contrib').value;

    $('riskOut').textContent = risk + ' / 10';
    $('horizonOut').textContent = years + ' years';
    $('contribOut').textContent = '₹' + fmt(monthly);

    const a = allocationFor(risk);
    chart.data.datasets[0].data = Object.values(a);
    chart.update();

    const expectedReturn = 0.04 + (a.Equities / 100) * 0.08;
    const value = projectValue(monthly, years, expectedReturn);
    const invested = monthly * years * 12;

    $('projection').innerHTML =
      `Estimated value: <strong style="color:var(--gold)">₹${fmt(Math.round(value))}</strong>
       from ₹${fmt(invested)} invested, at an assumed ${(expectedReturn * 100).toFixed(1)}% annual return.
       Projections are illustrative, not guaranteed.`;
  };

  ['risk', 'horizon', 'contrib'].forEach(id => $(id).addEventListener('input', update));
  update();
}

/* ---------- Module 05: AI Financial Assistant ---------- */
const replies = [
  { keys: ['fraud', 'scam', 'suspicious'], text: 'Fraud models score each transaction against the customer’s normal behaviour, looking at amount, timing and location. See Module 01.' },
  { keys: ['credit', 'loan', 'score'], text: 'Credit models estimate repayment probability from income, debt load and payment history. See Module 02.' },
  { keys: ['trade', 'trading', 'stock', 'signal'], text: 'Trading models look for patterns such as moving-average crossovers. Past patterns do not guarantee future returns.' },
  { keys: ['invest', 'portfolio', 'risk'], text: 'A robo-advisor maps your risk tolerance to an asset mix and rebalances over time. See Module 04.' },
  { keys: ['hello', 'hey', 'good morning'], text: 'Hello. Ask me about fraud, credit, trading or investing.' }
];
const fallbackReply = 'I can answer questions about fraud, credit, trading and investing. Try one of those topics.';

function botReply(input) {
  const text = input.toLowerCase();
  const match = replies.find(r => r.keys.some(k => text.includes(k)));
  return match ? match.text : fallbackReply;
}

function addMessage(text, who) {
  const log = $('chatLog');
  const div = document.createElement('div');
  div.className = `msg ${who}`;
  div.textContent = text;
  log.appendChild(div);
  log.scrollTop = log.scrollHeight;
}

function initChat() {
  addMessage('Welcome. How can I help with your financial questions today?', 'bot');

  $('chatForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const value = $('chatInput').value.trim();
    if (!value) return;
    addMessage(value, 'user');
    $('chatInput').value = '';
    setTimeout(() => addMessage(botReply(value), 'bot'), 400);
  });
}

/* ---------- Tab routing ---------- */
function showView() {
  const id = (location.hash || '#home').slice(1);
  const target = document.getElementById(id);
  const isModule = target && target.classList.contains('module');
  const current = isModule ? id : 'home';

  $('home').classList.toggle('hidden', current !== 'home');
  document.querySelectorAll('.module').forEach(m => {
    m.classList.toggle('active', m.id === current);
  });
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + current);
  });
  window.scrollTo(0, 0);
}

/* ---------- Tab routing ---------- */
function showView() {
  const id = (location.hash || '#home').slice(1);
  const target = document.getElementById(id);
  const isModule = target && target.classList.contains('module');
  const current = isModule ? id : 'home';

  $('home').classList.toggle('hidden', current !== 'home');
  document.querySelectorAll('.module').forEach(m => {
    m.classList.toggle('active', m.id === current);
  });
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + current);
  });
  window.scrollTo(0, 0);
}

/* ---------- Start everything ---------- */
document.addEventListener('DOMContentLoaded', () => {
  initFraud();
  initCredit();
  initTrading();
  initAdvisor();
  initChat();

  showView();
  window.addEventListener('hashchange', showView);
});
/* ---------- Floating particle background ---------- */
function initParticles() {
  const canvas = $('particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let particles = [];

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const count = Math.min(90, Math.floor(window.innerWidth / 18));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.6 + 0.4,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -Math.random() * 0.35 - 0.05,
      a: Math.random() * 0.5 + 0.2
    }));
  };

  const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -5) { p.y = canvas.height + 5; p.x = Math.random() * canvas.width; }
      if (p.x < -5) p.x = canvas.width + 5;
      if (p.x > canvas.width + 5) p.x = -5;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(201,168,106,${p.a})`;
      ctx.fill();
    });

    // Faint links between nearby particles
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < 110) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(201,168,106,${0.12 * (1 - dist / 110)})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }

    if (!reduce) requestAnimationFrame(draw);
  };

  resize();
  draw();
  window.addEventListener('resize', resize);
}

document.addEventListener('DOMContentLoaded', initParticles);
/* ---------- Full-screen finance hero animation ---------- */
function initMarket() {
  const canvas = $('marketCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let candles = [];
  let ticks = [];
  let offset = 0;

  const TERMS = ['FRAUD', 'CREDIT', 'ALGO', 'RISK', 'PORTFOLIO', 'ALPHA', 'YIELD', 'LIQUIDITY'];

  const resize = () => {
    canvas.width = canvas.offsetWidth * devicePixelRatio;
    canvas.height = canvas.offsetHeight * devicePixelRatio;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    const count = Math.ceil(w / 22) + 2;
    candles = Array.from({ length: count }, (_, i) => {
      const open = h * (0.35 + Math.random() * 0.3);
      return { x: i * 22, open, close: open, high: open, low: open, target: open };
    });
    ticks = Array.from({ length: 14 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      term: TERMS[Math.floor(Math.random() * TERMS.length)],
      speed: 0.2 + Math.random() * 0.4,
      size: 11 + Math.random() * 5
    }));
  };

  const step = () => {
    candles.forEach(c => {
      if (Math.random() < 0.08) c.target = c.open + (Math.random() - 0.5) * 120;
      c.close += (c.target - c.close) * 0.03;
      c.high = Math.min(c.open, c.close) - Math.random() * 14;
      c.low = Math.max(c.open, c.close) + Math.random() * 14;
    });
    offset = (offset + 0.4) % 22;
  };

  const draw = () => {
    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(201,168,106,.06)';
    ctx.lineWidth = 1;
    for (let y = 0; y < h; y += 60) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    candles.forEach(c => {
      const x = c.x - offset;
      const up = c.close < c.open;
      const color = up ? 'rgba(201,168,106,.35)' : 'rgba(91,112,131,.4)';
      ctx.strokeStyle = color;
      ctx.beginPath(); ctx.moveTo(x + 5, c.high); ctx.lineTo(x + 5, c.low); ctx.stroke();
      ctx.fillStyle = color;
      ctx.fillRect(x, Math.min(c.open, c.close), 10, Math.max(3, Math.abs(c.close - c.open)));
    });

    ctx.font = "500 12px 'Inter', sans-serif";
    ticks.forEach(t => {
      t.x -= t.speed;
      if (t.x < -80) { t.x = w + 20; t.y = Math.random() * h; }
      ctx.fillStyle = 'rgba(201,168,106,.22)';
      ctx.font = `500 ${t.size}px 'Inter', sans-serif`;
      ctx.fillText(t.term, t.x, t.y);
    });

    ctx.strokeStyle = 'rgba(201,168,106,.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    candles.forEach((c, i) => {
      const x = c.x - offset + 5;
      const y = (c.open + c.close) / 2;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.stroke();
  };

  const loop = () => {
    step();
    draw();
    if (!reduce) requestAnimationFrame(loop);
  };

  resize();
  draw();
  if (!reduce) requestAnimationFrame(loop);
  window.addEventListener('resize', resize);
}

document.addEventListener('DOMContentLoaded', initMarket);
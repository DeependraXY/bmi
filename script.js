const metricBtn = document.getElementById('metricBtn');
const imperialBtn = document.getElementById('imperialBtn');
const heightInput = document.getElementById('height');
const weightInput = document.getElementById('weight');
const nameInput = document.getElementById('name');
const calcBtn = document.getElementById('calcBtn');
const resetBtn = document.getElementById('resetBtn');
const clearHistBtn = document.getElementById('clearHistBtn');
const bmiSpan = document.getElementById('bmiVal');
const catSpan = document.getElementById('catVal');
const resultDiv = document.getElementById('resultDiv');
const historyList = document.getElementById('historyList');


const STORAGE_KEY = 'bmi_history';
let currentUnit = 'metric';


const errorDiv = document.createElement('div');
errorDiv.id = 'errorMessage';
errorDiv.style.backgroundColor = '#ffebee';
errorDiv.style.color = '#c62828';
errorDiv.style.padding = '10px 16px';
errorDiv.style.borderRadius = '40px';
errorDiv.style.margin = '10px 0 5px';
errorDiv.style.fontWeight = '500';
errorDiv.style.textAlign = 'center';
errorDiv.style.transition = 'opacity 0.3s';
errorDiv.style.opacity = '0';
errorDiv.style.display = 'none';

resultDiv.parentNode.insertBefore(errorDiv, resultDiv.nextSibling);

function showError(message) {
  errorDiv.textContent = message;
  errorDiv.style.display = 'block';
  errorDiv.style.opacity = '1';
  setTimeout(() => {
    errorDiv.style.opacity = '0';
    setTimeout(() => {
      errorDiv.style.display = 'none';
    }, 300);
  }, 3000);
}

function setUnit(unit) {
  currentUnit = unit;
  metricBtn.classList.toggle('active', unit === 'metric');
  imperialBtn.classList.toggle('active', unit === 'imperial');
  if (unit === 'metric') {
    heightInput.placeholder = 'in cm';
    weightInput.placeholder = 'in kg';
  } else {
    heightInput.placeholder = 'in inches';
    weightInput.placeholder = 'in lb';
  }
}
metricBtn.addEventListener('click', () => setUnit('metric'));
imperialBtn.addEventListener('click', () => setUnit('imperial'));

function loadHistory() {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
}
function saveHistory(historyArray) {
  const trimmed = historyArray.slice(-10);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
}

function renderHistory() {
  const history = loadHistory();
  historyList.innerHTML = '';
  if (history.length === 0) {
    historyList.innerHTML = '<li>NO DATA</li>';
    return;
  }
  [...history].reverse().forEach(entry => {
    const li = document.createElement('li');
    li.innerHTML = `<span><span class="badge">${entry.bmi}</span> ${entry.name || 'Name'}</span> <small>${entry.category}</small>`;
    historyList.appendChild(li);
  });
}

function addHistoryEntry(name, bmiValue, category) {
  const history = loadHistory();
  history.push({
    name: name.trim() || 'Name',
    bmi: bmiValue.toFixed(2),
    category: category,
    date: new Date().toLocaleString()
  });
  saveHistory(history);
  renderHistory();
}


function calculateBMI() {
  const height = parseFloat(heightInput.value);
  const weight = parseFloat(weightInput.value);
  const name = nameInput.value;


  if (isNaN(height) || height <= 0 || isNaN(weight) || weight <= 0) {
    showError('❌ Please Enter Correct Height And Weight');
    return;
  }

  let bmi;
  if (currentUnit === 'metric') {
    const heightInMeters = height / 100;
    bmi = weight / (heightInMeters * heightInMeters);
  } else {
    bmi = (weight * 703) / (height * height);
  }

  bmi = Math.round(bmi * 100) / 100;

  let category = '', colorClass = '';
  if (bmi < 18.5) {
    category = 'Under Weight';
    colorClass = 'uw';
  } else if (bmi < 25) {
    category = 'Normal';
    colorClass = 'nw';
  } else if (bmi < 30) {
    category = 'Over WEight';
    colorClass = 'ow';
  } else {
    category = 'Mota he bsdk';
    colorClass = 'ob';
  }

  bmiSpan.textContent = bmi.toFixed(2);
  catSpan.textContent = category;
  resultDiv.className = 'result ' + colorClass;

  addHistoryEntry(name, bmi, category);
}


function resetForm() {
  heightInput.value = '';
  weightInput.value = '';
  nameInput.value = '';
  bmiSpan.textContent = '—';
  catSpan.textContent = 'Wait';
  resultDiv.className = 'result';
}


function clearHistory() {
  localStorage.removeItem(STORAGE_KEY);
  renderHistory();
}


calcBtn.addEventListener('click', calculateBMI);
resetBtn.addEventListener('click', resetForm);
clearHistBtn.addEventListener('click', clearHistory);

[heightInput, weightInput, nameInput].forEach(input => {
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') calculateBMI();
  });
});

setUnit('metric');
renderHistory();
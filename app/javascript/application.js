// Configure your import map in config/importmap.rb. Read more: https://github.com/rails/importmap-rails
// Отключили импорт Bootstrap JS/Popper, чтобы избежать ошибок загрузки модулей и не блокировать работу нашей логики.

// Простое хранилище ответов степпера в sessionStorage
// Ключ для хранилища
const STORAGE_KEY = "surveyAnswers";

function readAnswers() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (_) {
    return {};
  }
}

function writeAnswers(answers) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
  } catch (_) {}
}

function handleAnswerClick(event) {
  const target = event.target.closest(".answer-card");
  if (!target) return;

  const question = target.getAttribute("data-question");
  const value = target.getAttribute("data-value");
  if (!question) return;

  const answers = readAnswers();
  answers[question] = value;
  writeAnswers(answers);

  // Визуально отметить выбор в группе
  const group = document.querySelectorAll(`.answer-card[data-question='${question}']`);
  group.forEach(el => el.classList.toggle("is-selected", el === target));

  // Если задан URL следующего шага — перейти сразу
  const nextUrl = target.getAttribute("data-next-url");
  if (nextUrl) {
    event.preventDefault();
    window.location.assign(nextUrl);
  }
}

function logOnFinalPage() {
  const finalFlag = document.body?.dataset?.surveyFinal === "true";
  if (!finalFlag) return;
  const answers = readAnswers();
  // Вывести собранный объект в консоль
  // eslint-disable-next-line no-console
  console.log("Survey answers:", answers);
}

document.addEventListener("click", handleAnswerClick);
document.addEventListener("DOMContentLoaded", logOnFinalPage);

// Кнопка "далее" с сохранением значения из поля
document.addEventListener("click", function(e){
  const nextBtn = e.target.closest('.step-next');
  if (!nextBtn) return;

  const nextUrl = nextBtn.getAttribute('data-next-url');

  // Поддержка одного источника (data-question, data-source)
  const singleQuestion = nextBtn.getAttribute('data-question');
  const singleSourceSelector = nextBtn.getAttribute('data-source');

  // Поддержка нескольких источников (data-questions, data-sources)
  const multiQuestions = (nextBtn.getAttribute('data-questions') || '').split(',').map(s => s.trim()).filter(Boolean);
  const multiSources = (nextBtn.getAttribute('data-sources') || '').split(',').map(s => s.trim()).filter(Boolean);

  const answers = readAnswers();

  if (singleQuestion && singleSourceSelector) {
    const el = document.querySelector(singleSourceSelector);
    if (el) answers[singleQuestion] = el.value.trim();
  }

  if (multiQuestions.length && multiSources.length) {
    multiQuestions.forEach((q, idx) => {
      const sel = multiSources[idx];
      const el = sel ? document.querySelector(sel) : null;
      if (q && el) answers[q] = el.value.trim();
    });
  }

  writeAnswers(answers);

  if (nextUrl) {
    e.preventDefault();
    window.location.assign(nextUrl);
  }
});

// Восстановление сохранённых значений в инпутах (по data-restore)
document.addEventListener('DOMContentLoaded', function(){
  const answers = readAnswers();
  document.querySelectorAll('[data-restore]').forEach(el => {
    const key = el.getAttribute('data-restore');
    if (key && answers[key] !== undefined) {
      el.value = answers[key];
    }
  });
  // Универсальное включение/выключение кнопки далее на основе data-source
  const nextBtn = document.querySelector('.step-next');
  if (nextBtn) {
    const singleSource = nextBtn.getAttribute('data-source');
    const multiSources = (nextBtn.getAttribute('data-sources') || '').split(',').map(s => s.trim()).filter(Boolean);
    const sources = [];
    if (singleSource) sources.push(singleSource);
    sources.push(...multiSources);
    if (sources.length) {
      const hasAll = sources.every(sel => {
        const el = document.querySelector(sel);
        return el && el.value.trim().length > 0;
      });
      nextBtn.disabled = !hasAll;
    }
  }
});

// Делегированный слушатель на ввод (на случай повторной отрисовки/подмены DOM)
document.addEventListener('input', function(e){
  if (!e.target) return;
  const btn = document.querySelector('.step-next');
  if (!btn) return;
  const singleSource = btn.getAttribute('data-source');
  const multiSources = (btn.getAttribute('data-sources') || '').split(',').map(s => s.trim()).filter(Boolean);
  const sources = [];
  if (singleSource) sources.push(singleSource);
  sources.push(...multiSources);
  if (sources.some(sel => e.target.matches(sel))) {
    const hasAll = sources.every(sel => {
      const el = document.querySelector(sel);
      return el && el.value.trim().length > 0;
    });
    btn.disabled = !hasAll;
  }
});

// Маска для телефона (RU): +7 (XXX) XXX-XX-XX
document.addEventListener('input', function(e){
  const input = e.target;
  if (!input || input.getAttribute('data-mask') !== 'ru-phone') return;

  // Оставляем только цифры
  let digits = input.value.replace(/\D/g, '');
  // Начало всегда 7
  if (digits.length === 0) digits = '7';
  if (digits[0] !== '7') digits = '7' + digits;
  digits = digits.slice(0, 11);

  // Форматирование
  let formatted = '+7';
  if (digits.length > 1) formatted += ' (' + digits.slice(1, 4);
  if (digits.length >= 4) formatted += ') ' + digits.slice(4, 7);
  if (digits.length >= 7) formatted += '-' + digits.slice(7, 9);
  if (digits.length >= 9) formatted += '-' + digits.slice(9, 11);

  input.value = formatted;
});

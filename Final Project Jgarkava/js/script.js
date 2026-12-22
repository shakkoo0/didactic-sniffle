function getSaved(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}
function save(key, value) {
  try { localStorage.setItem(key, value); } catch (e) {}
}

const header = document.getElementById('header');
const nav = document.getElementById('nav');
const burger = document.getElementById('burger');

function setMenu(open) {
  nav.classList.toggle('open', open);
  header.classList.toggle('open', open);
  burger.classList.toggle('active', open);
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'მენიუს დახურვა' : 'მენიუს გახსნა');
}
burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));

const toTop = document.getElementById('toTop');
function onScroll() {
  header.classList.toggle('scrolled', window.scrollY > 40);
  toTop.classList.toggle('show', window.scrollY > 500);
}
window.addEventListener('scroll', onScroll);
onScroll();
toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

if ('IntersectionObserver' in window) {
  document.documentElement.classList.add('js');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  });
  document.querySelectorAll('.reveal').forEach(section => observer.observe(section));
}

const places = [
  { name: 'თბილისი', text: 'ძველი უბნები, გოგირდის აბანოები და ნარიყალა.', lat: 41.72, lon: 44.78, image: 'images/tbilisi.jpg' },
  { name: 'ბათუმი', text: 'შავი ზღვა, ბულვარი და სუბტროპიკული ბაღები.', lat: 41.64, lon: 41.64, image: 'images/batumi.jpg' },
  { name: 'ყაზბეგი', text: 'გერგეტის სამება და მყინვარწვერის ხედი.', lat: 42.66, lon: 44.64, image: 'images/kazbegi.jpg' },
  { name: 'მესტია', text: 'სვანური კოშკები და კავკასიონის მწვერვალები.', lat: 43.05, lon: 42.73, image: 'images/mestia.jpg' },
  { name: 'სიღნაღი', text: 'გალავანი, ალაზნის ველი და ქართული ღვინო.', lat: 41.62, lon: 45.92, image: 'images/sighnaghi.jpg' },
  { name: 'მცხეთა', text: 'სვეტიცხოველი, ჯვრის მონასტერი და ორი მდინარის შესართავი.', lat: 41.84, lon: 44.72, image: 'images/mtskheta.jpg' }
];

const API_URL = 'https://api.open-meteo.com/v1/forecast?current=temperature_2m'
  + '&latitude=' + places.map(p => p.lat).join(',')
  + '&longitude=' + places.map(p => p.lon).join(',');

const cards = document.getElementById('cards');
const statusText = document.getElementById('status');

function createCard(place) {
  const card = document.createElement('article');
  card.className = 'card';
  const picture = document.createElement(place.image ? 'img' : 'div');
  if (place.image) {
    picture.src = place.image;
    picture.alt = place.name;
  } else {
    picture.className = 'placeholder';
    picture.textContent = 'ფოტო: ' + place.name;
  }
  const body = document.createElement('div');
  body.className = 'card-body';
  const title = document.createElement('h3');
  title.textContent = place.name;
  const text = document.createElement('p');
  text.textContent = place.text;
  const weather = document.createElement('p');
  weather.className = 'weather';
  weather.textContent = 'ამინდი: —';
  body.append(title, text, weather);
  card.append(picture, body);
  return card;
}

async function loadWeather() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error(response.status);
    const data = await response.json();
    document.querySelectorAll('.weather').forEach((element, i) => {
      element.textContent = 'ახლა: ' + Math.round(data[i].current.temperature_2m) + ' °C';
    });
    statusText.hidden = true;
  } catch (error) {
    statusText.textContent = 'ამინდის ჩატვირთვა ვერ მოხერხდა.';
  }
}
cards.replaceChildren(...places.map(createCard));
loadWeather();

const form = document.getElementById('form');
const success = document.getElementById('success');

const rules = {
  name: { regex: /^[A-Za-zა-ჰ]{2,}([ -][A-Za-zა-ჰ]+)*$/, message: 'მინიმუმ 2 ასო, ციფრების გარეშე' },
  email: { regex: /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/, message: 'ჩაწერე სწორი ელფოსტა (name@mail.com)' },
  password: { regex: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/, message: 'მინიმუმ 8 სიმბოლო: დიდი და პატარა ლათინური ასო და ციფრი' },
  message: { regex: /^[\s\S]{10,}$/, message: 'მინიმუმ 10 სიმბოლო' }
};

function validate(fieldName) {
  const input = form.elements[fieldName];
  const value = fieldName === 'password' ? input.value : input.value.trim();
  let error = '';
  if (value === '') error = 'ველი სავალდებულოა';
  else if (!rules[fieldName].regex.test(value)) error = rules[fieldName].message;

  document.getElementById(fieldName + 'Error').textContent = error;
  input.classList.toggle('invalid', error !== '');
  input.setAttribute('aria-invalid', String(error !== ''));
  return error === '';
}

Object.keys(rules).forEach(fieldName => {
  form.elements[fieldName].addEventListener('input', () => {
    success.textContent = '';
    validate(fieldName);
    if (fieldName === 'name') save('userName', form.elements.name.value);
  });
});
form.elements.name.value = getSaved('userName') || '';

form.addEventListener('submit', event => {
  event.preventDefault();
  const results = Object.keys(rules).map(validate);
  if (results.every(Boolean)) {
    form.reset();
    success.textContent = 'მადლობა! ფორმა წარმატებით შეივსო.';
  } else {
    success.textContent = '';
    form.querySelector('.invalid').focus();
  }
});

const toggle = document.getElementById('toggle');
toggle.addEventListener('click', () => {
  const password = form.elements.password;
  const hidden = password.type === 'password';
  password.type = hidden ? 'text' : 'password';
  toggle.textContent = hidden ? 'დამალვა' : 'ჩვენება';
});

const cookie = document.getElementById('cookie');
if (getSaved('cookiesAccepted') !== 'yes') cookie.hidden = false;
document.getElementById('accept').addEventListener('click', () => {
  save('cookiesAccepted', 'yes');
  cookie.hidden = true;
});

document.getElementById('year').textContent = new Date().getFullYear();

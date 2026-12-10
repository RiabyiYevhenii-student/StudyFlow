const cards = document.querySelectorAll('.card');
cards.forEach(function (card) {
    card.style.borderLeft = "4px solid var(--primary)";
});

const main = document.querySelector('main');

const tip = document.createElement("p");
tip.textContent ="Порада: плануйте свої завдання заздалегідь!";
tip.classList.add('study-tip');
main.append(tip);

const currentDate = document.getElementById('current-date');
const today = new Date();

currentDate.textContent = today.toLocaleDateString('uk-UA', {day:"numeric", month:"long", year:"numeric"});

const moreButton = document.getElementById('more-button');
const moreText = document.getElementById('more-text');

if (moreButton) {
    moreButton.addEventListener('click', function () {
        if(moreText.hidden){
            moreText.hidden = false;
            moreButton.textContent = 'Показати менше';
        } else{
            moreText.hidden = true;
            moreButton.textContent="Показати більше";
        }
    });
}

const themeSwitch = document.querySelector('.theme-switch input');
if (localStorage.getItem('theme') === 'dark') {
    document.documentElement.classList.add('dark-theme');
    themeSwitch.checked = true;
}
themeSwitch.addEventListener('change', function () {
    if (themeSwitch.checked) {
        document.documentElement.classList.add('dark-theme');
        localStorage.setItem('theme', 'dark');
    }else{
        document.documentElement.classList.remove('dark-theme');
        localStorage.setItem('theme', 'light');
    }
});


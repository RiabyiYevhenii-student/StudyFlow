const cards = document.querySelectorAll('.card');
cards.forEach(function (card) {
    card.style.borderLeft = "4px solid var(--primary)";
});

const main = document.querySelector('main');

const tip = document.createElement("p");
tip.textContent ="Порада: плануйте свої завдання заздалегідь!";
tip.classList.add('study-tip');
main.append(tip);

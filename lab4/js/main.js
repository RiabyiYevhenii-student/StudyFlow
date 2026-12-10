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

const navLinks = document.querySelectorAll('nav a');
navLinks.forEach(function (link) {
    link.addEventListener('mouseenter', function () {
        link.classList.add('nav-hover');
    });
    link.addEventListener('mouseleave', function () {
        link.classList.remove('nav-hover');
    });
});

let fontSize = 16;
document.addEventListener('keydown', function (event) {
    if (event.target.matches("input, textarea, select")) {
        return;
    }
    if(event.key ==="ArrowUp" && fontSize <24) {
        fontSize++;
        event.preventDefault();
    } else if (event.key ==="ArrowDown" && fontSize > 12) {
        fontSize--;
        event.preventDefault();
    }
    document.documentElement.style.fontSize = fontSize + 'px';
});

const contactForm = document.getElementById('contact-form');
if(contactForm) {
    contactForm.addEventListener('submit', function (event) {
        event.preventDefault();

        const name = document.getElementById('name');
        const email = document.getElementById('email');
        const message = document.getElementById('message');
        const topic = document.getElementById('topic');
        const consent = document.getElementById('consent');
        const result = document.getElementById('form-result');

        let isValid = true;
        const errors = document.querySelectorAll('.form-error');
        errors.forEach(function (error) {
            error.textContent ="";
        });
        const fields = contactForm.querySelectorAll('.invalid');
        fields.forEach(function (field) {
            field.classList.remove('invalid');
        });
        result.textContent = "";
        if(name.value.trim().length < 3){
            showError(name,"Ім'я повинно містити мінімум 3 символи.");
            isValid = false;
        }
        if(!email.value.includes('@') || !email.validity.valid || !email.value.split("@")[1].includes('.')) {
            showError(email, "Введіть коректну електронну адресу.");
            isValid = false;
        }
        if (topic.value.trim() ===""){
            showError(topic, "Введіть тему повідомлення.");
            isValid = false;
        }
        if (message.value.trim().length < 10){
            showError(message,"Повідомлення повинно містити мінімум 10 символів.");
            isValid = false;
        }
        if(!consent.checked){
            showError(consent, "Необхідно підтвердити згоду.");
            isValid = false;
        }
        if(isValid){
            console.log("Ім'я", name.value);
            console.log("Email", email.value);
            console.log("Повідомлення", message.value);
            console.log("Тема", topic.value);
            console.log("Згода", consent.checked);

            contactForm.reset();
            result.textContent = "Форма успішно надіслана!";
        }
    });
}

function showError(field, text) {
    field.classList.add('invalid');
    const error = document.getElementById(field.id+ "-error");
    error.textContent = text;
}

const taskForm = document.getElementById('task-form');
const taskList = document.getElementById('task-list');
const emptyTask = document.getElementById('empty-tasks');

const taskSearch = document.getElementById('task-search');
const statusFilter = document.getElementById('status-filter');
const priorityFilter = document.getElementById('priority-filter');
const taskSort = document.getElementById('task-sort');

let tasks =[];
if(localStorage.getItem('tasks')){
    tasks = JSON.parse(localStorage.getItem('tasks'));
}

if(taskForm){
    taskForm.addEventListener('submit', function (event) {
        event.preventDefault();

        const name = document.getElementById('name').value.trim();
        const subject = document.getElementById('subject').value.trim();
        const date = document.getElementById('date').value;
        const priority = document.getElementById('priority').value;

        if (name==="" || subject==="" || date===""){
            return;
        }
        const newTask = {id: Date.now(), name: name, subject: subject, date: date, priority: priority, completed: false};
        tasks.push(newTask);
        saveTasks();
        renderTasks();
        taskForm.reset();
    });
}

function addTask(taskData) {
    const task = document.createElement('article');
    task.classList.add('task');

    const title = document.createElement('h3');
    title.textContent = taskData.name;

    const subjectText = document.createElement('p');
    subjectText.textContent = "Предмет: " + taskData.subject;

    const deadline = document.createElement('p');
    deadline.textContent = "Дедлайн: "+ taskData.date;

    const info = document.createElement('div');
    info.classList.add('task-info');

    const priorityText = document.createElement('span');

    if(taskData.priority==="high"){
        priorityText.classList.add('priority-high');
        priorityText.textContent = "Високий пріоритет";
    } else {
        priorityText.classList.add('priority-normal');
        priorityText.textContent = "Звичайний пріоритет";
    }

    const status = document.createElement('span');
    status.classList.add('task-status');
    status.textContent = "Не виконано";

    info.append(priorityText, status);
    task.append(title, subjectText, deadline, info);

    const buttons = document.createElement("div");
    buttons.classList.add('task-buttons');

    const completeButton = document.createElement('button');
    completeButton.textContent ="Виконано";
    completeButton.classList.add('button');

    const deleteButton = document.createElement('button');
    deleteButton.textContent ="Видалити";
    deleteButton.classList.add('delete-button');

    if (taskData.completed){
        task.classList.add('task-completed');
        status.textContent ="Виконано";
        completeButton.textContent="Відновити";
    }

    completeButton.addEventListener('click', function () {
        if (taskData.completed) {
            taskData.completed = false;
            task.classList.remove('task-completed');
            status.textContent = 'Не виконано';
            completeButton.textContent = "Виконано";
        } else{
            taskData.completed = true;
            task.classList.add('task-completed');
            status.textContent="Виконано";
            completeButton.textContent="Відновити";
        }
        saveTasks();
        renderTasks();
    });

    deleteButton.addEventListener('click', function () {
        tasks = tasks.filter(function (item) {
            return item.id !== taskData.id;
        });
        saveTasks();
        renderTasks();
    });

    buttons.append(completeButton, deleteButton);
    task.append(buttons);

    taskList.append(task);
    emptyTask.hidden = true;
}

function saveTasks(){
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

if (taskList){
    taskSearch.addEventListener("input", renderTasks);
    statusFilter.addEventListener("change", renderTasks);
    priorityFilter.addEventListener("change", renderTasks);
    taskSort.addEventListener("change", renderTasks);
    renderTasks();
}

function renderTasks(){
    taskList.innerHTML = '';
    let filteredTasks = tasks.slice();
    const search = taskSearch.value.toLowerCase().trim();

    filteredTasks = filteredTasks.filter(function (item) {
        return item.name.toLowerCase().includes(search) || item.subject.toLowerCase().includes(search);
    });
    if (statusFilter.value === "active"){
        filteredTasks = filteredTasks.filter(function (item) {
            return !item.completed;
        });
    } else if( statusFilter.value === "completed"){
        filteredTasks = filteredTasks.filter(function (item) {
            return item.completed;
        });
    }

    if (priorityFilter.value !== "all"){
        filteredTasks = filteredTasks.filter(function (item) {
            return item.priority === priorityFilter.value;
        });
    }

    if(taskSort.value === "nearest"){
        filteredTasks.sort(function(a, b){
            return new Date(a.date) - new Date(b.date);
        });
    } else if (taskSort.value === "latest"){
        filteredTasks.sort(function(a, b){
            return new Date(b.date) - new Date(a.date);
        });
    }
    emptyTask.hidden = false;

    if (tasks.length ===0){
        emptyTask.textContent = 'Поки що завдань немає.';
    } else {
        emptyTask.textContent = 'Завдань не знайдено';
    }

    filteredTasks.forEach(function (item) {
        addTask(item);
    });
}
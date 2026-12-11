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
if (localStorage.getItem('fontSize')) {
    fontSize=Number(localStorage.getItem('fontSize'));
}
document.documentElement.style.fontSize = fontSize+"px";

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
    } else{
        return;
    }
    document.documentElement.style.fontSize = fontSize + 'px';
    localStorage.setItem("fontSize", fontSize);
});

const contactForm = document.getElementById('contact-form');
if(contactForm) {
    if(typeof emailjs !=="undefined") {
        emailjs.init({
            publicKey: "4BwdG_n98zdD7vrH2",
            limitRate: {
                throttle: 10000,
            }
        });
    }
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
            if (typeof emailjs === 'undefined'){
                result.textContent ="Сервіс надсилання повідомлень недоступний.";
                result.classList.add('send-error');
                showToast("Перевірте підключення до Інтернету.", "error");
                return;
            }
            const submitButton = contactForm.querySelector('button[type="submit"]');

            submitButton.disabled = true;
            submitButton.textContent="Надсилання...";

            const emailData ={
                name: name.value.trim(),
                email: email.value.trim(),
                title: topic.value.trim(),
                message: message.value.trim(),
                time:new Date().toLocaleString("uk-UA"),
            };
            emailjs.send("service_studyflow", "template_dhfp06p", emailData).then(function () {contactForm.reset();
                result.textContent = "Форма успішно надіслана!";
                result.classList.remove('send-error');

                showToast("Повідомлення успішно надіслано!", "success");
            }).catch(function (error) {
                console.error("EmailJS:", error);
                result.textContent = "Не вдалося надіслати повідомлення. Спробуйте ще раз.";
                result.classList.add('send-error');
                showToast("Помилка надсилання повідомлення!", "error")
            }).finally(function () {
                submitButton.disabled = false;
                submitButton.textContent="Надіслати";
            });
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
const taskFormTitle = document.getElementById('task-form-title');
const taskSubmit = document.getElementById('task-submit');
const cancelEdit = document.getElementById('cancel-edit');

let editingTaskId=null;

let tasks =[];

try{
    const savedTasks = localStorage.getItem('tasks');
    if(savedTasks){
        const parsedTasks = JSON.parse(savedTasks);
        if(Array.isArray(parsedTasks)){
            tasks = parsedTasks;
        }
    }
} catch(error){
    console.error("Помилка завантаження завдань:", error);
}

if(taskForm){
    taskForm.addEventListener('submit', function (event) {
        event.preventDefault();

        const name = document.getElementById('name').value.trim();
        const subject = document.getElementById('subject').value.trim();
        const date = document.getElementById('date').value;
        const priority = document.getElementById('priority').value;
        const notes = document.getElementById('notes').value.trim();

        if (name==="" || subject==="" || date===""){
            return;
        }

        if(editingTaskId===null){
            const newTask ={id: Date.now(), name:name, subject:subject, date:date, priority:priority, notes:notes, completed:false};
            tasks.push(newTask);
            showToast("Завдання успішно додано!", "success");
        } else{
            const editedTask = tasks.find(function (item) {
                return item.id === editingTaskId;
            });
            if(editedTask){editedTask.name =name; editedTask.subject=subject; editedTask.date=date; editedTask.priority=priority; editedTask.notes=notes;
                showToast("Зміни успішно збережено!", "success")
            }

        }
        saveTasks()
        renderTasks()
        resetTaskForm()

        });
    cancelEdit.addEventListener('click', function () {
        resetTaskForm();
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

    if(!taskData.completed){
        const urgency = createUrgency(taskData);
        info.append(urgency);
    }
    const daysLeft = getDaysLeft(taskData.date);

    if(taskData.completed){
        task.classList.add('task-finished');
    } else if(daysLeft<0){
        task.classList.add('task-overdue');
    } else if(daysLeft===0){
        task.classList.add('task-today');
    } else if(daysLeft <=3){
        task.classList.add('task-soon');
    }

    task.append(title, subjectText, deadline, info);

    if (taskData.notes){
        const notesText = document.createElement('p');
        notesText.classList.add('task-notes');
        notesText.textContent="Нотатки: " + taskData.notes;
        task.append(notesText);
    }

    const buttons = document.createElement("div");
    buttons.classList.add('task-buttons');

    const completeButton = document.createElement('button');
    completeButton.textContent ="Виконано";
    completeButton.classList.add('button');

    const deleteButton = document.createElement('button');
    deleteButton.textContent ="Видалити";
    deleteButton.classList.add('delete-button');

    const editButton = document.createElement('button');
    editButton.textContent="Редагувати";
    editButton.classList.add('edit-button');
    editButton.addEventListener('click', function () {
        editTask(taskData);
    });

    if (taskData.completed){
        task.classList.add('task-completed');
        status.textContent ="Виконано";
        completeButton.textContent="Відновити";
    }

    completeButton.addEventListener('click', function () {
        if (taskData.completed) {
            taskData.completed = false;
            showToast("Завдання відновлено!", "info")
        } else{
            taskData.completed = true;
            showToast("Завдання виконано!", "success")
        }
        saveTasks();
        renderTasks();
    });

    deleteButton.addEventListener('click', function () {
        const confirmed =confirm("Ви впевнені, що хочете видалити завдання?");
        if (!confirmed) {
            return;
        }
        tasks =tasks.filter(function (item) {
            return item.id !== taskData.id;
        });
        if(editingTaskId === taskData.id){
            resetTaskForm();
        }
        saveTasks();
        renderTasks();
        showToast("Завдання видалено.", "error")
    });

    buttons.append(completeButton, editButton, deleteButton);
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

const calendarBody = document.getElementById('calendar-body');
const calendarTitle = document.getElementById('calendar-title');
const prevMonth = document.getElementById('prev-month');
const nextMonth = document.getElementById('next-month');
const todayMonth = document.getElementById('today-month');

let currentMonth = today.getMonth();
let currentYear = today.getFullYear();

let selectedDate="";

const selectedDayTitle = document.getElementById('selected-day-title');
const selectedDayTasks = document.getElementById('selected-day-tasks');
const addDayTask = document.getElementById('add-day-task');

function renderCalendar(){
    calendarBody.innerHTML = '';
    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth +1, 0);

    calendarTitle.textContent = firstDay.toLocaleDateString('uk-UA', {month:"long", year:"numeric"});

    const startDay = (firstDay.getDay() + 6) % 7;
    const daysInMonth = lastDay.getDate();

    let day =1;
    for (let week =0; week<6;week++) {
        const row = document.createElement('tr');
        for(let column=0;column<7;column++){
            const cell = document.createElement('td');

            if ((week===0 && column < startDay) || day > daysInMonth){
                cell.classList.add("empty");
            } else{
                cell.textContent = day;

                if(day === today.getDate() && currentMonth === today.getMonth() && currentYear === today.getFullYear()){
                    cell.classList.add("today");
                }
                const date = currentYear+ "-" + String(currentMonth +1).padStart(2, "0")+"-"+String(day).padStart(2, "0");
                addCalendarTasks(cell, date);

                cell.classList.add("calendar-day");
                if(date===selectedDate){
                    cell.classList.add("selected-day");
                }
                cell.addEventListener('click', function () {
                    selectedDate = date;
                    renderCalendar();
                    renderSelectedDay(date);
                });

                day++;
            }
            row.append(cell);
        }
        calendarBody.append(row);
        if(day>daysInMonth){
            break;
        }
    }
}

function addCalendarTasks(cell, date){
    const dayTasks = tasks.filter(function (item) {
        return item.date === date;
    });
    dayTasks.forEach(function (item) {
        const link = document.createElement('a');
        link.href="tasks.html";
        link.textContent = item.name;
        link.addEventListener('click', function (event) {
            event.preventDefault();
        });

        if (item.priority === "high"){
            cell.classList.remove("deadline-day");
            cell.classList.add("deadline-high");
        } else if (!cell.classList.contains("deadline-high")){
            cell.classList.add("deadline-day");
        }

        if(item.completed){
            link.classList.add("calendar-task-completed");
        }
        cell.append(link);
    });
}

if (calendarBody){
    prevMonth.addEventListener('click', function(){
        currentMonth--;
        if(currentMonth<0){
            currentMonth=11;
            currentYear--;
        }
        renderCalendar();
    });
    nextMonth.addEventListener('click', function(){
        currentMonth++;
        if(currentMonth>11){
            currentMonth=0;
            currentYear++;
        }
        renderCalendar();
    })
    todayMonth.addEventListener('click', function(){
        currentMonth=today.getMonth();
        currentYear=today.getFullYear();

        selectedDate = currentYear + "-" + String(currentMonth + 1).padStart(2, "0")+"-"+String(today.getDate()).padStart(2, "0");

        renderCalendar();
        renderSelectedDay(selectedDate);
    });
}

function renderDeadline(){
    const deadlineList = document.getElementById('deadline-list');
    if(!deadlineList){
        return;
    }

    deadlineList.innerHTML = '';
    const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    let upcoming = tasks.filter(function (item) {
        return !item.completed && new Date(item.date + "T00:00:00") >= todayDate;
    });

    upcoming.sort(function(a, b){
        return new Date(a.date) - new Date(b.date);
    });

    upcoming = upcoming.slice(0,4);
    if(upcoming.length === 0){
        const text = document.createElement("p");
        text.textContent = "Найближчих дедлайнів немає.";
        text.classList.add("muted");
        deadlineList.appendChild(text);
    }

    upcoming.forEach(function (item) {
        const card = document.createElement('article');
        card.classList.add('panel', "deadline-item");

        const dateBlock = document.createElement('div');
        dateBlock.classList.add("deadline-date");

        const date = new Date(item.date + "T00:00:00");

        const day = document.createElement('strong');
        day.textContent = date.getDate();

        const month = document.createElement('span');
        month.textContent = date.toLocaleDateString("uk-UA", {month:"long"});

        dateBlock.append(day,month);

        const info = document.createElement('div');
        const title = document.createElement('h3');
        title.textContent = item.name;
        const subject = document.createElement('p');
        subject.textContent = item.subject;
        const priority = document.createElement('span');

        if(item.priority === "high"){
            priority.classList.add("priority-high");
            priority.textContent = "Високий пріоритет";
        } else{
            priority.classList.add("priority-normal");
            priority.textContent = "Звичайний пріоритет";
        }
        info.append(title, subject, priority);
        card.append(dateBlock, info);
        deadlineList.append(card);
    });
}

renderDeadline();

function renderStats(){
    const totalTasks = document.getElementById('total-tasks');
    const completedTasks = document.getElementById('completed-tasks');
    const remainingTasks = document.getElementById('remaining-tasks');
    const overdueTasks = document.getElementById('overdue-tasks');
    const taskProgress = document.getElementById('task-progress');
    const progressText = document.getElementById('progress-text');

    if(!totalTasks){
        return;
    }

    const total = tasks.length;
    const completed = tasks.filter(function (item) {
        return item.completed;
    }).length;

    const overdue = tasks.filter(function (item) {
        return !item.completed && getDaysLeft(item.date) < 0;
    }).length;

    const remaining = total - completed;
    let percent = 0;
    if(total >0){
        percent = Math.round(completed / total *100);
    }

    totalTasks.textContent = total;
    completedTasks.textContent = completed;
    remainingTasks.textContent = remaining;
    overdueTasks.textContent = overdue;
    taskProgress.value = percent;
    progressText.textContent = "Виконано "+ completed + " з " + total + " завдань (" +percent + "%)";
}
renderStats();

function editTask(taskData){
    editingTaskId = taskData.id;

    document.getElementById("name").value = taskData.name;
    document.getElementById("subject").value = taskData.subject;
    document.getElementById("priority").value = taskData.priority;
    document.getElementById("date").value = taskData.date;
    document.getElementById("notes").value = taskData.notes || "";

    taskFormTitle.textContent = "Редагувати завдання";
    taskSubmit.textContent="Зберегти зміни";
    cancelEdit.hidden = false;
    taskFormTitle.scrollIntoView({behavior: "smooth"});
}

function resetTaskForm(){
    editingTaskId = null;
    taskForm.reset()
    taskFormTitle.textContent="Додати нове завдання"
    taskSubmit.textContent="Додати";
    cancelEdit.hidden = true;
    window.history.replaceState(null, "", "tasks.html")
}

function getDaysLeft(date){
    const deadline = new Date(date+"T00:00:00");
    const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const difference = deadline - todayDate;
    return Math.round(difference/(1000*60*60*24));
}

function createUrgency(taskData){
    const urgency = document.createElement('span');
    urgency.classList.add('urgency');
    const daysLeft = getDaysLeft(taskData.date);

    if(taskData.completed){
        urgency.textContent="Завдання виконано"
        urgency.classList.add('urgency-completed');
    } else if(daysLeft < 0){
        urgency.textContent ="Прострочено, днів: " + Math.abs(daysLeft);
        urgency.classList.add('urgency-overdue');
    } else if(daysLeft ===0){
        urgency.textContent="Дедлайн сьогодні";
        urgency.classList.add('urgency-today');
    } else if(daysLeft ===1){
        urgency.textContent="Дедлайн завтра";
        urgency.classList.add('urgency-soon');
    } else if(daysLeft <=3){
        urgency.textContent="Залишилось днів: " +daysLeft;
        urgency.classList.add('urgency-soon');
    } else{
        urgency.textContent="Залишилось днів: " +daysLeft;
        urgency.classList.add('urgency-normal');
    }
    return urgency;
}

function renderAttention(){
    const attentionList = document.getElementById('attention-list');
    if(!attentionList){
        return;
    }
    attentionList.innerHTML = '';

    let urgentTasks = tasks.filter(function (item) {
        return !item.completed && getDaysLeft(item.date) <= 3;
    });

    urgentTasks.sort(function (a,b) {
        return new Date(a.date) - new Date(b.date);
    });

    urgentTasks = urgentTasks.slice(0,5);
    if(urgentTasks.length === 0){
        const message = document.createElement('p');
        message.classList.add("muted")
        message.textContent="Термінових завдань немає."
        attentionList.append(message)
    }

    urgentTasks.forEach(function (item) {
        const card = document.createElement('article');
        card.classList.add('panel', "attention-item");

        const title = document.createElement('h3');
        title.textContent = item.name;

        const subject = document.createElement('p');
        subject.textContent = "Предмет: "+item.subject;

        const urgency = createUrgency(item)
        const daysLeft = getDaysLeft(item.date);

        if(daysLeft < 0){
            card.classList.add('task-overdue');
        } else if(daysLeft===0){
            card.classList.add('task-today');
        } else{
            card.classList.add('task-soon');
        }
        card.append(title, subject, urgency);
        attentionList.append(card);
    });
}
renderAttention();

function renderSelectedDay(date){
    if (!selectedDayTasks){
        return;
    }

    const day = new Date(date+"T00:00:00");
    selectedDayTitle.textContent = "Завдання на " + day.toLocaleDateString("uk-UA", {day:'numeric', month:'long', year:'numeric'});
    selectedDayTasks.innerHTML="";
    addDayTask.href="tasks.html?date="+date;
    const dayTasks = tasks.filter(function (item) {
        return item.date===date;
    });

    if(dayTasks.length === 0){
        const message = document.createElement('p');
        message.classList.add("muted")
        message.textContent="На цей день завдань немає."
        selectedDayTasks.append(message);
    }

    dayTasks.forEach(function (item) {
        const card = document.createElement('article');
        card.classList.add("selected-task");

        const title = document.createElement('h3');
        title.textContent = item.name;

        const subject = document.createElement('p');
        subject.textContent = "Предмет: " +item.subject;

        const urgency = createUrgency(item);

        const editLink = document.createElement('a');
        editLink.href = "tasks.html?edit="+item.id;
        editLink.textContent = "Редагувати завдання";

        card.append(title, subject, urgency, editLink);
        selectedDayTasks.append(card);
    });
}

if (calendarBody){
    selectedDate = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0")+"-"+String(today.getDate()).padStart(2, "0");
    renderCalendar();
    renderSelectedDay(selectedDate);
}

if(taskForm){
    const params = new URLSearchParams(window.location.search);
    const selectedTaskDate = params.get("date")
    const editId = params.get("edit");

    if(selectedTaskDate){
        document.getElementById("date").value=selectedTaskDate;
    }
    if(editId){
        const selectedTask = tasks.find(function (item) {
            return item.id === Number(editId);
        });
        if(selectedTask){
            editTask(selectedTask);
        }
    }
}

function showToast(message,type) {
    const oldToast = document.querySelector('.toast');
    if (oldToast) {
        oldToast.remove();
    }

    const toast = document.createElement('div');
    toast.classList.add("toast", "toast-" + type);
    toast.textContent = message;
    document.body.append(toast);
    setTimeout(function () {
        toast.remove();
    }, 3000);
}
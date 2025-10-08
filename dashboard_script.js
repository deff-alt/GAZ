// Mock данные для демонстрации
const mockData = {
    wells: [
        { id: 1, wellNumber: '245-Д', type: 'добывающая', locality: 'Северное', depth: 2850, debit: 145, pressure: 18.5, temperature: 67, status: 'active' },
        { id: 2, wellNumber: '128-Н', type: 'нагнетательная', locality: 'Северное', depth: 3200, debit: 89, pressure: 22.1, temperature: 72, status: 'active' },
        { id: 3, wellNumber: '301-Р', type: 'разведочная', locality: 'Южное', depth: 4500, debit: null, pressure: 25.3, temperature: 85, status: 'stopped' },
        { id: 4, wellNumber: '156-Д', type: 'добывающая', locality: 'Западное', depth: 2100, debit: 203, pressure: 16.8, temperature: 61, status: 'active' },
        { id: 5, wellNumber: '289-Н', type: 'нагнетательная', locality: 'Южное', depth: 3800, debit: 67, pressure: 19.2, temperature: 78, status: 'repair' }
    ],
    productionData: [145, 152, 148, 160, 155, 162, 158, 165, 170, 168, 172, 175, 178, 180, 176, 182, 185, 183, 188, 190, 187, 192, 195, 193, 198, 200, 197, 195, 190, 185]
};

// Инициализация приложения
document.addEventListener('DOMContentLoaded', function() {
    initLogin();
    initDashboard();
});

// Функции авторизации
function initLogin() {
    const loginForm = document.getElementById('loginForm');
    const loginPage = document.getElementById('loginPage');
    const mainApp = document.getElementById('mainApp');

    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        // Демо-авторизация
        if (username === 'engineer' && password === 'gazprom2024') {
            loginPage.style.display = 'none';
            mainApp.style.display = 'block';
            loadDashboardData();
        } else {
            alert('Неверный логин или пароль. Используйте: Логин: engineer, Пароль: gazprom2024');
        }
    });
}

function logout() {
    document.getElementById('mainApp').style.display = 'none';
    document.getElementById('loginPage').style.display = 'flex';
    document.getElementById('loginForm').reset();
}

// Функции дашборда
function initDashboard() {
    generateCalendar();
    initChart();
}

function loadDashboardData() {
    updateStatistics();
    renderWellsTable();
}

function updateStatistics() {
    document.getElementById('totalWells').textContent = mockData.wells.length;
    document.getElementById('activeWells').textContent = mockData.wells.filter(w => w.status === 'active').length;
    document.getElementById('pendingInspections').textContent = '3';
    document.getElementById('plannedRepairs').textContent = '2';
}

function renderWellsTable() {
    const tableBody = document.getElementById('wellsTableBody');
    tableBody.innerHTML = '';

    mockData.wells.forEach(well => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${well.wellNumber}</td>
            <td>${well.type}</td>
            <td>${well.locality}</td>
            <td>${well.depth}</td>
            <td>${well.debit || '—'}</td>
            <td>${well.pressure}</td>
            <td>${well.temperature}</td>
            <td><span class="status-badge ${well.status}">${getStatusText(well.status)}</span></td>
            <td>
                <button class="btn btn-secondary btn-sm" onclick="viewWell(${well.id})">Просмотр</button>
                <button class="btn btn-danger btn-sm" onclick="deleteWell(${well.id})">Удалить</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function getStatusText(status) {
    const statusMap = {
        'active': 'В работе',
        'repair': 'В ремонте',
        'stopped': 'Остановлена'
    };
    return statusMap[status] || 'Неизвестно';
}

// График
function initChart() {
    const ctx = document.getElementById('debitChart').getContext('2d');
    const chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: Array.from({length: 30}, (_, i) => i + 1),
            datasets: [{
                label: 'Суточный дебит, м³/сут',
                data: mockData.productionData,
                borderColor: '#0047BB',
                backgroundColor: 'rgba(0, 71, 187, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// Календарь
function generateCalendar() {
    const calendarDays = document.getElementById('calendarDays');
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();

    let calendarHTML = '';

    // Пустые ячейки для дней перед первым числом
    for (let i = 0; i < firstDay.getDay(); i++) {
        calendarHTML += '<div class="calendar-day"></div>';
    }

    // Дни месяца
    for (let day = 1; day <= daysInMonth; day++) {
        const isToday = day === today.getDate();
        const hasEvent = day === 26 || day === 28; // Демо-события
        const dayClass = `calendar-day ${isToday ? 'current' : ''} ${hasEvent ? 'event' : ''}`;

        calendarHTML += `<div class="${dayClass}">${day}</div>`;
    }

    calendarDays.innerHTML = calendarHTML;
}

// Функции фильтров
function showFilters() {
    document.getElementById('filtersPanel').style.display = 'block';
}

function hideFilters() {
    document.getElementById('filtersPanel').style.display = 'none';
}

// Модальные окна
function showModal(modalId) {
    document.getElementById(modalId).style.display = 'block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Закрытие модального окна при клике вне его
window.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
        e.target.style.display = 'none';
    }
});

// Обработка формы добавления скважины
document.getElementById('addWellForm').addEventListener('submit', function(e) {
    e.preventDefault();
    alert('Скважина успешно добавлена!');
    closeModal('addWellModal');
    this.reset();
});

// Демо-функции
function viewWell(wellId) {
    const well = mockData.wells.find(w => w.id === wellId);
    alert(`Просмотр скважины: ${well.wellNumber}\nТип: ${well.type}\nМесторождение: ${well.locality}`);
}

function deleteWell(wellId) {
    if (confirm('Вы уверены, что хотите удалить эту скважину?')) {
        alert('Скважина удалена!');
    }
}
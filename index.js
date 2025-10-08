// API base URL - замените на ваш реальный URL
const API_BASE = 'http://localhost:8080/api';

// State management
let state = {
    wells: [],
    localities: [],
    currentSection: 'dashboard'
};

// DOM elements
const elements = {
    sections: document.querySelectorAll('.section'),
    navLinks: document.querySelectorAll('.nav-link'),
    wellsTableBody: document.getElementById('wellsTableBody'),
    localityFilter: document.getElementById('localityFilter'),
    addWellForm: document.getElementById('addWellForm'),
    addLocalityForm: document.getElementById('addLocalityForm'),
    wellLocality: document.getElementById('wellLocality')
};

// Navigation - ИСПРАВЛЕННАЯ ФУНКЦИЯ
function initNavigation() {
    elements.navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const target = this.getAttribute('href').substring(1);
            showSection(target);
        });
    });
}

function showSection(sectionId) {
    console.log('Showing section:', sectionId); // Для отладки

    // Hide all sections
    elements.sections.forEach(section => {
        section.classList.remove('active');
    });

    // Show target section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    } else {
        console.error('Section not found:', sectionId);
        return;
    }

    // Update active nav link
    elements.navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
        }
    });

    state.currentSection = sectionId;

    // Load section-specific data
    loadSectionData(sectionId);
}

// Modal functions
function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
}

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.style.display = 'none';
    }
});

// API functions
async function apiCall(endpoint, options = {}) {
    try {
        // Для демонстрации возвращаем mock данные
        return await mockApiCall(endpoint, options);
    } catch (error) {
        console.error('API call failed:', error);
        alert('Ошибка при загрузке данных');
        return null;
    }
}

// Mock API для демонстрации
async function mockApiCall(endpoint, options = {}) {
    // Имитация задержки сети
    await new Promise(resolve => setTimeout(resolve, 500));

    const mockData = {
        '/wells': [
            { id: 1, wellNumber: '245-Д', type: 'добывающая', localityId: 1, currentDebit: 145 },
            { id: 2, wellNumber: '128-Н', type: 'нагнетательная', localityId: 1, currentDebit: 89 },
            { id: 3, wellNumber: '301-Р', type: 'разведочная', localityId: 2, currentDebit: null }
        ],
        '/localities': [
            { id: 1, name: 'Северное', region: 'Западная Сибирь' },
            { id: 2, name: 'Южное', region: 'Восточная Сибирь' }
        ],
        '/wells/detailed': [
            {
                id: 1,
                wellNumber: '245-Д',
                type: 'добывающая',
                localityId: 1,
                depth: 2850,
                reservoirPressure: 18.5,
                temperature: 67
            },
            {
                id: 2,
                wellNumber: '128-Н',
                type: 'нагнетательная',
                localityId: 1,
                depth: 3200,
                reservoirPressure: 22.1,
                temperature: 72
            }
        ],
        '/localities/with-stats': [
            {
                id: 1,
                name: 'Северное',
                region: 'Западная Сибирь',
                totalWells: 15,
                productionWells: 10,
                injectionWells: 3,
                explorationWells: 2
            },
            {
                id: 2,
                name: 'Южное',
                region: 'Восточная Сибирь',
                totalWells: 8,
                productionWells: 5,
                injectionWells: 2,
                explorationWells: 1
            }
        ],
        '/inspections/kg': [
            {
                id: 1,
                wellId: 1,
                startDate: '2024-08-15',
                executorOrganization: 'ООО "Нефтегазсервис"',
                endDate: '2024-08-20',
                conclusion: 'Годна к эксплуатации'
            }
        ],
        '/inspections/fa': [
            {
                id: 1,
                wellId: 1,
                startDate: '2024-10-22',
                executorOrganization: 'АО "Промнефть"',
                endDate: '2024-10-25',
                conclusion: 'Требуется замена уплотнений'
            }
        ],
        '/repairs': [
            {
                id: 1,
                wellId: 1,
                workType: 'Замена НКТ',
                plannedStartDate: '2025-03-15',
                plannedEndDate: '2025-03-25',
                actualStartDate: null,
                actualEndDate: null,
                status: 'planned'
            }
        ],
        '/production': [
            {
                id: 1,
                wellId: 1,
                date: '2024-12-25',
                dailyRate: 145,
                monthlyRate: 4350,
                quarterlyRate: 13050,
                yearlyRate: 52200
            }
        ]
    };

    // Имитация разных HTTP методов
    if (options.method === 'POST') {
        return { success: true, id: Math.floor(Math.random() * 1000) + 100 };
    }

    if (options.method === 'DELETE') {
        return { success: true };
    }

    return mockData[endpoint] || [];
}

// Data loading
async function loadWells() {
    const wells = await apiCall('/wells');
    if (wells) {
        state.wells = wells;
        renderWellsTable();
        updateStatistics();
    }
}

async function loadLocalities() {
    const localities = await apiCall('/localities');
    if (localities) {
        state.localities = localities;
        renderLocalityFilters();
    }
}

function renderWellsTable() {
    const tableBody = elements.wellsTableBody;
    if (!tableBody) return;

    tableBody.innerHTML = '';

    state.wells.forEach(well => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${well.wellNumber}</td>
            <td>${well.type}</td>
            <td>${getLocalityName(well.localityId)}</td>
            <td>${well.currentDebit || 'Н/Д'}</td>
            <td><span class="status-badge active">Активна</span></td>
            <td>
                <button class="btn btn-secondary btn-sm" onclick="viewWell(${well.id})">Просмотр</button>
                <button class="btn btn-danger btn-sm" onclick="deleteWell(${well.id})">Удалить</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function renderLocalityFilters() {
    // Update filter dropdown
    if (elements.localityFilter) {
        elements.localityFilter.innerHTML = '<option value="">Все месторождения</option>';
    }
    if (elements.wellLocality) {
        elements.wellLocality.innerHTML = '<option value="">Выберите месторождение</option>';
    }

    state.localities.forEach(locality => {
        const option = document.createElement('option');
        option.value = locality.id;
        option.textContent = locality.name;

        if (elements.localityFilter) {
            elements.localityFilter.appendChild(option.cloneNode(true));
        }
        if (elements.wellLocality) {
            elements.wellLocality.appendChild(option);
        }
    });
}

function getLocalityName(localityId) {
    const locality = state.localities.find(l => l.id === localityId);
    return locality ? locality.name : 'Неизвестно';
}

function updateStatistics() {
    const totalWells = document.getElementById('totalWells');
    const activeWells = document.getElementById('activeWells');
    const pendingInspections = document.getElementById('pendingInspections');
    const plannedRepairs = document.getElementById('plannedRepairs');

    if (totalWells) totalWells.textContent = state.wells.length;
    if (activeWells) activeWells.textContent = state.wells.length;
    if (pendingInspections) pendingInspections.textContent = '2';
    if (plannedRepairs) plannedRepairs.textContent = '1';
}

// Form handlers
if (elements.addWellForm) {
    elements.addWellForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = new FormData(e.target);
        const wellData = {
            wellNumber: formData.get('wellNumber'),
            type: formData.get('wellType'),
            localityId: parseInt(formData.get('locality')),
            depth: parseFloat(formData.get('depth')) || null,
            hangerDiameter: parseFloat(formData.get('hangerDiameter')) || null
        };

        const result = await apiCall('/wells', {
            method: 'POST',
            body: JSON.stringify(wellData)
        });

        if (result) {
            closeModal('addWellModal');
            elements.addWellForm.reset();
            await loadWells();
            alert('Скважина успешно добавлена!');
        }
    });
}

if (elements.addLocalityForm) {
    elements.addLocalityForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = new FormData(e.target);
        const localityData = {
            name: formData.get('name'),
            region: formData.get('region')
        };

        const result = await apiCall('/localities', {
            method: 'POST',
            body: JSON.stringify(localityData)
        });

        if (result) {
            closeModal('addLocalityModal');
            elements.addLocalityForm.reset();
            await loadLocalities();
            alert('Месторождение успешно добавлено!');
        }
    });
}

// Section-specific data loading
function loadSectionData(sectionId) {
    console.log('Loading data for section:', sectionId);

    switch(sectionId) {
        case 'wells':
            loadWellsManagement();
            break;
        case 'localities':
            loadLocalitiesManagement();
            break;
        case 'inspections':
            loadInspections();
            break;
        case 'repairs':
            loadRepairs();
            break;
        case 'production':
            loadProduction();
            break;
        case 'reports':
            // Reports are loaded on demand
            break;
    }
}

// Tabs functionality
function openInspectionTab(tabName) {
    // Hide all tab panes
    document.querySelectorAll('.tab-pane').forEach(pane => {
        pane.classList.remove('active');
    });

    // Remove active class from all tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Show selected tab pane
    const tabPane = document.getElementById(`${tabName}-tab`);
    if (tabPane) {
        tabPane.classList.add('active');
    }

    // Add active class to clicked tab button
    event.target.classList.add('active');

    // Load tab data
    loadInspectionTabData(tabName);
}

function loadInspectionTabData(tabName) {
    if (tabName === 'kg') {
        loadKgInspections();
    } else if (tabName === 'fa') {
        loadFaInspections();
    }
}

// Data loading for new sections
async function loadWellsManagement() {
    const wells = await apiCall('/wells/detailed');
    if (wells) {
        renderWellsManagementTable(wells);
    }
}

async function loadLocalitiesManagement() {
    const localities = await apiCall('/localities/with-stats');
    if (localities) {
        renderLocalitiesTable(localities);
    }
}

async function loadInspections() {
    loadKgInspections();
    loadFaInspections();
}

async function loadKgInspections() {
    const inspections = await apiCall('/inspections/kg');
    if (inspections) {
        renderInspectionsTable('kg', inspections);
    }
}

async function loadFaInspections() {
    const inspections = await apiCall('/inspections/fa');
    if (inspections) {
        renderInspectionsTable('fa', inspections);
    }
}

async function loadRepairs() {
    const repairs = await apiCall('/repairs');
    if (repairs) {
        renderRepairsTable(repairs);
        renderRepairsTimeline(repairs);
    }
}

async function loadProduction() {
    const production = await apiCall('/production');
    if (production) {
        renderProductionTable(production);
        renderProductionCharts(production);
    }
}

// Rendering functions
function renderWellsManagementTable(wells) {
    const tableBody = document.getElementById('wellsManagementTableBody');
    if (!tableBody) return;

    tableBody.innerHTML = '';

    wells.forEach(well => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${well.wellNumber}</td>
            <td>${well.type}</td>
            <td>${getLocalityName(well.localityId)}</td>
            <td>${well.depth || 'Н/Д'}</td>
            <td>${well.reservoirPressure || 'Н/Д'}</td>
            <td>${well.temperature || 'Н/Д'}</td>
            <td><span class="status-badge ${getWellStatus(well)}">${getWellStatusText(well)}</span></td>
            <td>
                <button class="btn btn-secondary btn-sm" onclick="viewWellDetails(${well.id})">Подробно</button>
                <button class="btn btn-danger btn-sm" onclick="deleteWell(${well.id})">Удалить</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function renderLocalitiesTable(localities) {
    const tableBody = document.getElementById('localitiesTableBody');
    if (!tableBody) return;

    tableBody.innerHTML = '';

    localities.forEach(locality => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${locality.name}</td>
            <td>${locality.region}</td>
            <td>${locality.totalWells || 0}</td>
            <td>${locality.productionWells || 0}</td>
            <td>${locality.injectionWells || 0}</td>
            <td>${locality.explorationWells || 0}</td>
            <td>
                <button class="btn btn-secondary btn-sm" onclick="viewLocality(${locality.id})">Просмотр</button>
                <button class="btn btn-danger btn-sm" onclick="deleteLocality(${locality.id})">Удалить</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function renderInspectionsTable(type, inspections) {
    const tableBody = document.getElementById(`${type}InspectionsTableBody`);
    if (!tableBody) return;

    tableBody.innerHTML = '';

    inspections.forEach(inspection => {
        const row = document.createElement('tr');
        const status = getInspectionStatus(inspection);

        row.innerHTML = `
            <td>${getWellName(inspection.wellId)}</td>
            <td>${formatDate(inspection.startDate)}</td>
            <td>${inspection.executorOrganization}</td>
            <td>${formatDate(inspection.endDate)}</td>
            <td>${inspection.conclusion || '—'}</td>
            <td><span class="status-badge ${status}">${getInspectionStatusText(status)}</span></td>
            <td>
                <button class="btn btn-secondary btn-sm" onclick="viewInspection(${inspection.id}, '${type}')">Просмотр</button>
                <button class="btn btn-danger btn-sm" onclick="deleteInspection(${inspection.id}, '${type}')">Удалить</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function renderRepairsTable(repairs) {
    const tableBody = document.getElementById('repairsTableBody');
    if (!tableBody) return;

    tableBody.innerHTML = '';

    repairs.forEach(repair => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${getWellName(repair.wellId)}</td>
            <td>${repair.workType}</td>
            <td>${formatDate(repair.plannedStartDate)}</td>
            <td>${formatDate(repair.plannedEndDate)}</td>
            <td>${formatDate(repair.actualStartDate) || '—'}</td>
            <td>${formatDate(repair.actualEndDate) || '—'}</td>
            <td><span class="status-badge ${repair.status}">${getRepairStatusText(repair.status)}</span></td>
            <td>
                <button class="btn btn-secondary btn-sm" onclick="viewRepair(${repair.id})">Просмотр</button>
                <button class="btn btn-danger btn-sm" onclick="deleteRepair(${repair.id})">Удалить</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function renderRepairsTimeline(repairs) {
    const timeline = document.getElementById('repairsTimeline');
    if (!timeline) return;

    timeline.innerHTML = '';

    // Берем только ближайшие ремонты
    const upcomingRepairs = repairs
        .filter(repair => repair.status === 'planned' || repair.status === 'in_progress')
        .slice(0, 5);

    if (upcomingRepairs.length === 0) {
        timeline.innerHTML = '<div class="empty-state">Нет запланированных ремонтов</div>';
        return;
    }

    upcomingRepairs.forEach(repair => {
        const item = document.createElement('div');
        item.className = `timeline-item ${repair.status}`;
        item.innerHTML = `
            <div class="timeline-date">${formatDate(repair.plannedStartDate)}</div>
            <div class="timeline-content">
                <div class="timeline-well">${getWellName(repair.wellId)}</div>
                <div class="timeline-work">${repair.workType}</div>
            </div>
        `;
        timeline.appendChild(item);
    });
}

function renderProductionTable(production) {
    const tableBody = document.getElementById('productionTableBody');
    if (!tableBody) return;

    tableBody.innerHTML = '';

    production.forEach(record => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${formatDate(record.date)}</td>
            <td>${getWellName(record.wellId)}</td>
            <td>${record.dailyRate || '—'}</td>
            <td>${record.monthlyRate || '—'}</td>
            <td>${record.quarterlyRate || '—'}</td>
            <td>${record.yearlyRate || '—'}</td>
            <td>
                <button class="btn btn-secondary btn-sm" onclick="viewProduction(${record.id})">Просмотр</button>
                <button class="btn btn-danger btn-sm" onclick="deleteProduction(${record.id})">Удалить</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function renderProductionCharts(production) {
    // Заглушки для графиков
    const mainChart = document.getElementById('productionChart');
    const pieChart = document.getElementById('productionPieChart');

    if (mainChart) {
        mainChart.innerHTML = '<div class="empty-state">График динамики дебитов</div>';
    }
    if (pieChart) {
        pieChart.innerHTML = '<div class="empty-state">Круговая диаграмма распределения</div>';
    }
}

// Utility functions
function getWellStatus(well) {
    return 'active';
}

function getWellStatusText(well) {
    const status = getWellStatus(well);
    const statusMap = {
        'active': 'В работе',
        'repair': 'В ремонте',
        'stopped': 'Остановлена'
    };
    return statusMap[status] || 'Неизвестно';
}

function getInspectionStatus(inspection) {
    if (!inspection.endDate) return 'pending';
    return inspection.conclusion ? 'completed' : 'in_progress';
}

function getInspectionStatusText(status) {
    const statusMap = {
        'pending': 'В процессе',
        'in_progress': 'На анализе',
        'completed': 'Завершена'
    };
    return statusMap[status] || 'Неизвестно';
}

function getRepairStatusText(status) {
    const statusMap = {
        'planned': 'Запланирован',
        'in_progress': 'В работе',
        'completed': 'Завершён',
        'cancelled': 'Отменён'
    };
    return statusMap[status] || 'Неизвестно';
}

function formatDate(dateString) {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleDateString('ru-RU');
}

function getWellName(wellId) {
    const well = state.wells.find(w => w.id === wellId);
    return well ? well.wellNumber : `Скважина #${wellId}`;
}

// Action functions
function viewWell(wellId) {
    alert(`Просмотр скважины ID: ${wellId}`);
}

function viewWellDetails(wellId) {
    alert(`Детальный просмотр скважины ID: ${wellId}`);
}

function viewLocality(localityId) {
    alert(`Просмотр месторождения ID: ${localityId}`);
}

function viewInspection(inspectionId, type) {
    alert(`Просмотр экспертизы ${type.toUpperCase()} ID: ${inspectionId}`);
}

function viewRepair(repairId) {
    alert(`Просмотр ремонта ID: ${repairId}`);
}

function viewProduction(productionId) {
    alert(`Просмотр записи добычи ID: ${productionId}`);
}

async function deleteWell(wellId) {
    if (confirm('Вы уверены, что хотите удалить эту скважину?')) {
        const result = await apiCall(`/wells/${wellId}`, {
            method: 'DELETE'
        });

        if (result) {
            await loadWells();
            alert('Скважина удалена!');
        }
    }
}

async function deleteLocality(localityId) {
    if (confirm('Вы уверены, что хотите удалить это месторождение?')) {
        const result = await apiCall(`/localities/${localityId}`, {
            method: 'DELETE'
        });

        if (result) {
            await loadLocalities();
            alert('Месторождение удалено!');
        }
    }
}

async function deleteInspection(inspectionId, type) {
    if (confirm('Вы уверены, что хотите удалить эту экспертизу?')) {
        const result = await apiCall(`/inspections/${type}/${inspectionId}`, {
            method: 'DELETE'
        });

        if (result) {
            loadInspections();
            alert('Экспертиза удалена!');
        }
    }
}

async function deleteRepair(repairId) {
    if (confirm('Вы уверены, что хотите удалить эту запись о ремонте?')) {
        const result = await apiCall(`/repairs/${repairId}`, {
            method: 'DELETE'
        });

        if (result) {
            await loadRepairs();
            alert('Ремонт удален!');
        }
    }
}

async function deleteProduction(productionId) {
    if (confirm('Вы уверены, что хотите удалить эту запись о добыче?')) {
        const result = await apiCall(`/production/${productionId}`, {
            method: 'DELETE'
        });

        if (result) {
            await loadProduction();
            alert('Запись о добыче удалена!');
        }
    }
}

// Report functionality
function generateReport(type) {
    const preview = document.getElementById('reportPreview');
    const content = document.getElementById('reportPreviewContent');

    if (!preview || !content) return;

    // Заглушка для генерации отчётов
    content.innerHTML = `
        <h4>Отчёт: ${getReportTitle(type)}</h4>
        <p>Дата формирования: ${new Date().toLocaleDateString()}</p>
        <div class="report-placeholder">
            <p>Здесь будет содержимое отчёта типа "${type}"</p>
            <p>В реальном приложении здесь будут реальные данные из базы</p>
        </div>
    `;

    preview.style.display = 'block';
    preview.scrollIntoView({ behavior: 'smooth' });
}

function previewReport(type) {
    generateReport(type);
}

function exportReport(type) {
    alert(`Экспорт отчёта "${getReportTitle(type)}" в выбранном формате`);
}

function closeReportPreview() {
    const preview = document.getElementById('reportPreview');
    if (preview) {
        preview.style.display = 'none';
    }
}

function generateComprehensiveReport() {
    generateReport('comprehensive');
}

function getReportTitle(type) {
    const titles = {
        'technical': 'Технические паспорта скважин',
        'production': 'Отчёт по добыче',
        'inspections': 'Экспертизы оборудования',
        'repairs': 'Капитальные ремонты',
        'economics': 'Экономические показатели',
        'safety': 'Отчёт по безопасности',
        'comprehensive': 'Сводный отчёт'
    };
    return titles[type] || 'Отчёт';
}

// Export functionality
function exportWellsData() {
    alert('Экспорт данных по скважинам в Excel');
}

// Initialize application
async function initApp() {
    console.log('Initializing app...');

    initNavigation();
    await loadLocalities();
    await loadWells();

    // Show initial section
    showSection('dashboard');

    console.log('App initialized successfully');
}

// Start the application when DOM is loaded
document.addEventListener('DOMContentLoaded', initApp);
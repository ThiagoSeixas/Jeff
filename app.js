const units = ['un','m²','m³','dia','etapa','pavimento','ambiente','turno','serviço'];
const list = document.querySelector('#materialList');
const catalogList = document.querySelector('#catalogList');
const sheetBackdrop = document.querySelector('#sheetBackdrop');
const summaryBackdrop = document.querySelector('#summaryBackdrop');
const projectsBackdrop = document.querySelector('#projectsBackdrop');
const projectList = document.querySelector('#projectList');
let projects = [];
let activeProjectId = null;

function renderList() {
  list.innerHTML = materials.map((item,index) => `
    <article class="material-row">
      <div class="material-icon">${item.emoji}</div>
      <div class="material-info">
        <span class="material-name">${item.name}</span>
        <div class="quantity-controls">
          <input aria-label="Quantidade de ${item.name}" type="number" min="0" step="1" value="${item.quantity}" data-index="${index}" data-field="quantity" />
          <select aria-label="Unidade de ${item.name}" data-index="${index}" data-field="unit">
            ${units.map(unit => `<option ${unit === item.unit ? 'selected' : ''} value="${unit}">${unit}</option>`).join('')}
          </select>
        </div>
      </div>
      <button class="remove-button" aria-label="Remover ${item.name}" data-remove="${index}">×</button>
    </article>
  `).join('');
  document.querySelector('#itemCount').textContent = `${materials.length} ${materials.length === 1 ? 'item' : 'itens'}`;
  document.querySelector('#progressBar').style.width = `${Math.min(materials.length * 20,100)}%`;
}

function renderCatalog(filter='') {
  catalogList.innerHTML = catalog
    .filter(item => item.name.toLowerCase().includes(filter.toLowerCase()))
    .map(item => `<button class="catalog-item" data-id="${item.id}" data-name="${item.name}" data-unit="${item.unit}" data-emoji="${item.emoji}">
      <span class="catalog-emoji">${item.emoji}</span>
      <span class="catalog-name">${item.name}</span>
      <span class="catalog-unit">Unidade: ${item.unit}</span>
    </button>`).join('');
}

function openSheet(sheet) { sheet.hidden = false; document.body.style.overflow='hidden'; }
function closeSheet(sheet) { sheet.hidden = true; document.body.style.overflow=''; }

function syncActiveProject() {
  const activeProject = projects.find(project => project.id === activeProjectId);
  if (!activeProject) return;
  activeProject.name = document.querySelector('#projectName').value.trim() || 'Nova obra';
  activeProject.date = document.querySelector('#projectDate').value;
  activeProject.activities = materials.map(item => ({
    activityId: item.id,
    quantity: item.quantity,
    unit: item.unit
  }));
  saveProjects();
}

list.addEventListener('input', event => {
  const index = Number(event.target.dataset.index);
  if (event.target.dataset.field === 'quantity') {
    materials[index].quantity = event.target.value;
    syncActiveProject();
  }
});
list.addEventListener('change', event => {
  const index = Number(event.target.dataset.index);
  if (event.target.dataset.field === 'unit') {
    materials[index].unit = event.target.value;
    syncActiveProject();
  }
});
list.addEventListener('click', event => {
  if (!event.target.dataset.remove) return;
  materials.splice(Number(event.target.dataset.remove),1);
  renderList();
  syncActiveProject();
});

document.querySelector('#projectName').addEventListener('input', syncActiveProject);
document.querySelector('#projectDate').addEventListener('change', syncActiveProject);

document.querySelector('#openCatalog').addEventListener('click', () => { renderCatalog(); openSheet(sheetBackdrop); });
document.querySelector('#closeCatalog').addEventListener('click', () => closeSheet(sheetBackdrop));
document.querySelector('#catalogSearch').addEventListener('input', event => renderCatalog(event.target.value));
catalogList.addEventListener('click', event => {
  const button = event.target.closest('.catalog-item');
  if (!button) return;
  const unit = button.dataset.unit;
  materials.push({ id:button.dataset.id, name:button.dataset.name, quantity:'1', unit, emoji:button.dataset.emoji });
  renderList();
  syncActiveProject();
  closeSheet(sheetBackdrop);
});

document.querySelector('#clearList').addEventListener('click', () => { materials=[]; renderList(); syncActiveProject(); });
document.querySelector('#closeSummary').addEventListener('click', () => closeSheet(summaryBackdrop));

document.querySelector('#generateList').addEventListener('click', () => {
  const name = document.querySelector('#projectName').value || 'Projeto sem nome';
  const dateInput = document.querySelector('#projectDate').value;
  const date = dateInput ? new Date(dateInput + 'T12:00:00').toLocaleDateString('pt-BR') : 'Sem data';
  document.querySelector('#summaryName').textContent = name;
  document.querySelector('#summaryDate').textContent = date;
  document.querySelector('#summaryTitle').textContent = 'Lista de segurança';

  if (!materials.length) {
    document.querySelector('#summaryList').innerHTML = '<div class="summary-row"><span>Nenhuma atividade na lista</span></div>';
  } else {
    document.querySelector('#summaryList').innerHTML = materials.map(item => {
      const equipment = safetyEquipment[item.id] || defaultSafetyEquipment;
      return `<div class="summary-row"><span><strong>${item.emoji} ${item.name}</strong><br><small>${equipment.join(' • ')}</small></span></div>`;
    }).join('');
  }
  openSheet(summaryBackdrop);
});

document.querySelector('#copyList').addEventListener('click', async () => {
  const name = document.querySelector('#summaryName').textContent;
  const date = document.querySelector('#summaryDate').textContent;
  const text = `${name} — ${date}\nLista de equipamentos de segurança\n` + materials.map(item => {
    const equipment = safetyEquipment[item.id] || defaultSafetyEquipment;
    return `• ${item.name}: ${equipment.join(', ')}`;
  }).join('\n');
  try { await navigator.clipboard.writeText(text); } catch (_) {}
  const toast = document.querySelector('#toast');
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'),1800);
});

function saveProjects() {
  localStorage.setItem('constructionProjects', JSON.stringify(projects));
  localStorage.setItem('activeConstructionProjectId', activeProjectId || '');
}

function renderProjects() {
  projectList.innerHTML = projects.length
    ? projects.map(project => `
      <button class="project-option ${project.id === activeProjectId ? 'active' : ''}" data-project-id="${project.id}">
        <span class="project-option-icon">🏗️</span>
        <span>
          <strong>${project.name}</strong>
          <small>${new Date(project.date + 'T12:00:00').toLocaleDateString('pt-BR')}</small>
        </span>
        <span class="project-option-arrow">›</span>
      </button>
    `).join('')
    : '<div class="empty-projects">Nenhuma obra cadastrada</div>';
}

function selectProject(projectId) {
  const project = projects.find(item => item.id === projectId);
  if (!project) return;

  activeProjectId = project.id;
  document.querySelector('#projectName').value = project.name;
  document.querySelector('#projectDate').value = project.date;
  loadProjectActivities(project.activities);
  saveProjects();
  renderProjects();
  closeSheet(projectsBackdrop);
}

function loadProjectActivities(projectActivities) {
  const activityById = new Map(catalog.map(activity => [activity.id, activity]));
  materials = (projectActivities || []).map(item => {
    const activity = activityById.get(item.activityId);
    return activity
      ? { id: activity.id, name: activity.name, quantity: item.quantity, unit: item.unit, emoji: activity.emoji }
      : null;
  }).filter(Boolean);
  renderList();
}

document.querySelector('#openProjects').addEventListener('click', () => {
  renderProjects();
  document.querySelector('#newProjectForm').hidden = true;
  document.querySelector('#showNewProject').hidden = false;
  openSheet(projectsBackdrop);
});
document.querySelector('#closeProjects').addEventListener('click', () => closeSheet(projectsBackdrop));
projectsBackdrop.addEventListener('click', event => {
  if (event.target === projectsBackdrop) closeSheet(projectsBackdrop);
});
projectList.addEventListener('click', event => {
  const button = event.target.closest('[data-project-id]');
  if (button) selectProject(button.dataset.projectId);
});
document.querySelector('#showNewProject').addEventListener('click', () => {
  document.querySelector('#newProjectForm').hidden = false;
  document.querySelector('#showNewProject').hidden = true;
  document.querySelector('#newProjectName').focus();
});
document.querySelector('#newProjectForm').addEventListener('submit', event => {
  event.preventDefault();
  const name = document.querySelector('#newProjectName').value.trim();
  const date = document.querySelector('#newProjectDate').value;
  if (!name || !date) return;

  const project = {
    id: `PROJ-${Date.now()}`,
    name,
    date,
    activities: []
  };
  projects.push(project);
  event.currentTarget.reset();
  selectProject(project.id);
});

if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));

let catalog = [];
let materials = [];
let safetyEquipment = {};
let defaultSafetyEquipment = [];

async function loadData() {
  const [activities, demoList, equipmentList, mappings, projectData] = await Promise.all([
    fetch('./data/activities.json').then(response => response.json()),
    fetch('./data/demo-list.json').then(response => response.json()),
    fetch('./data/safety-equipment.json').then(response => response.json()),
    fetch('./data/safety-mappings.json').then(response => response.json()),
    fetch('./data/projects.json').then(response => response.json())
  ]);

  catalog = activities;
  projects = JSON.parse(localStorage.getItem('constructionProjects') || 'null') || projectData;
  const storedActiveId = localStorage.getItem('activeConstructionProjectId');
  activeProjectId = storedActiveId && projects.some(project => project.id === storedActiveId)
    ? storedActiveId
    : projects[0]?.id || null;

  const activityById = new Map(activities.map(activity => [activity.id, activity]));
  const equipmentById = new Map(equipmentList.map(equipment => [equipment.id, equipment.name]));

  const selectedProject = projects.find(project => project.id === activeProjectId);
  if (selectedProject) {
    document.querySelector('#projectName').value = selectedProject.name;
    document.querySelector('#projectDate').value = selectedProject.date;
  }

  const initialActivities = selectedProject?.activities || demoList;
  materials = initialActivities.map(item => {
    const activityId = item.activityId;
    const activity = activityById.get(activityId);
    return activity
      ? { id: activity.id, name: activity.name, quantity: item.quantity, unit: item.unit, emoji: activity.emoji }
      : null;
  }).filter(Boolean);

  safetyEquipment = Object.fromEntries(
    Object.entries(mappings)
      .filter(([key]) => key !== 'default')
      .map(([activityId, equipmentIds]) => [
        activityId,
        equipmentIds.map(id => equipmentById.get(id)).filter(Boolean)
      ])
  );
  defaultSafetyEquipment = (mappings.default || [])
    .map(id => equipmentById.get(id))
    .filter(Boolean);

  renderProjects();
  renderList();
  renderCatalog();
}

loadData();

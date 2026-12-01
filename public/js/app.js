const workshopList = document.querySelector('#workshop-list');
const workshopStatus = document.querySelector('#workshop-status');
const workshopSelect = document.querySelector('#workshop');
const dataMode = document.querySelector('#data-mode');
const registrationForm = document.querySelector('#registration-form');
const formMessage = document.querySelector('#form-message');

let currentWorkshops = [];
let demoMode = false;

function escapeHtml(value) {
  const element = document.createElement('div');
  element.textContent = String(value ?? '');
  return element.innerHTML;
}

function formatDate(dateValue) {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date(dateValue));
}

function renderWorkshopCard(workshop) {
  return `
    <article class="workshop-card">
      <span class="workshop-topic">${escapeHtml(workshop.topic)}</span>
      <h3>${escapeHtml(workshop.title)}</h3>
      <p>${escapeHtml(workshop.description)}</p>
      <ul class="workshop-meta">
        <li><strong>Data:</strong> ${escapeHtml(formatDate(workshop.startsAt))}</li>
        <li><strong>Local:</strong> ${escapeHtml(workshop.location)}</li>
        <li><strong>Capacidade:</strong> ${escapeHtml(workshop.capacity)} participantes</li>
      </ul>
      <button class="button button-primary" type="button" data-workshop-id="${escapeHtml(workshop.id)}">
        Inscrever-se nesta oficina
      </button>
    </article>
  `;
}

function populateWorkshopSelect(workshops) {
  const options = workshops
    .map(
      (workshop) =>
        `<option value="${escapeHtml(workshop.id)}">${escapeHtml(workshop.title)}</option>`
    )
    .join('');

  workshopSelect.innerHTML = `<option value="">Selecione uma oficina</option>${options}`;
}

function renderWorkshops(workshops) {
  workshopStatus.hidden = true;

  if (workshops.length === 0) {
    workshopStatus.hidden = false;
    workshopStatus.textContent = 'Nenhuma oficina está com inscrições abertas neste momento.';
    workshopList.innerHTML = '';
    populateWorkshopSelect([]);
    return;
  }

  workshopList.innerHTML = workshops.map(renderWorkshopCard).join('');
  populateWorkshopSelect(workshops);
}

function selectWorkshop(workshopId) {
  workshopSelect.value = workshopId;
  document.querySelector('#inscricao').scrollIntoView({ behavior: 'smooth' });
  window.setTimeout(() => workshopSelect.focus(), 450);
}

function showFormMessage(message, type) {
  formMessage.textContent = message;
  formMessage.className = `form-message form-field-full is-visible is-${type}`;
}

async function loadWorkshops() {
  const result = await window.TechParaTodosApi.listOpenWorkshops();
  currentWorkshops = result.workshops;
  demoMode = result.demo;
  dataMode.hidden = !demoMode;
  renderWorkshops(currentWorkshops);
}

workshopList.addEventListener('click', (event) => {
  const button = event.target.closest('[data-workshop-id]');

  if (button) {
    selectWorkshop(button.dataset.workshopId);
  }
});

registrationForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const submitButton = registrationForm.querySelector('button[type="submit"]');
  const formData = new FormData(registrationForm);
  const workshopId = formData.get('workshopId');
  const participant = {
    fullName: formData.get('fullName'),
    email: formData.get('email'),
    phone: formData.get('phone') || undefined,
  };

  submitButton.disabled = true;
  submitButton.textContent = 'Enviando inscrição...';
  formMessage.className = 'form-message form-field-full';

  try {
    if (demoMode) {
      showFormMessage(
        'Formulário validado em modo de demonstração. A inscrição real estará disponível quando a API for conectada.',
        'success'
      );
      return;
    }

    const response = await window.TechParaTodosApi.createEnrollment(workshopId, participant);
    const enrollment = response.data || response;
    const message =
      enrollment.status === 'WAITLISTED'
        ? 'A turma está completa. Você entrou na lista de espera.'
        : 'Inscrição confirmada. Esperamos você na oficina!';

    showFormMessage(message, 'success');
    registrationForm.reset();
  } catch (error) {
    showFormMessage(error.message, 'error');
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = 'Confirmar inscrição';
  }
});

loadWorkshops().catch(() => {
  workshopStatus.hidden = false;
  workshopStatus.textContent = 'Não foi possível carregar as oficinas.';
});

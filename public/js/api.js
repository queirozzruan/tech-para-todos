(function exposeTechParaTodosApi(global) {
  const API_BASE_URL = '/api/v1';

  const MOCK_WORKSHOPS = [
    {
      id: 'demo-javascript',
      title: 'Introdução à programação com JavaScript',
      description:
        'Uma experiência prática para entender lógica, variáveis e criar o primeiro programa.',
      topic: 'Programação',
      location: 'Local a confirmar',
      startsAt: '2026-12-03T14:00:00-03:00',
      endsAt: '2026-12-03T16:00:00-03:00',
      capacity: 20,
      status: 'REGISTRATION_OPEN',
    },
  ];

  async function parseResponse(response) {
    const body = await response.json().catch(() => ({}));

    if (!response.ok) {
      const message = body?.error?.message || 'Não foi possível concluir a solicitação.';
      throw new Error(message);
    }

    return body;
  }

  async function listOpenWorkshops() {
    try {
      const response = await fetch(`${API_BASE_URL}/workshops?status=REGISTRATION_OPEN`, {
        headers: { Accept: 'application/json' },
      });
      const body = await parseResponse(response);
      const workshops = Array.isArray(body) ? body : body.data;

      if (!Array.isArray(workshops)) {
        throw new Error('Formato inesperado ao carregar oficinas.');
      }

      return { workshops, demo: false };
    } catch (error) {
      console.warn('API indisponível. Usando oficinas de demonstração.', error);
      return { workshops: MOCK_WORKSHOPS, demo: true };
    }
  }

  async function createEnrollment(workshopId, participant) {
    const response = await fetch(`${API_BASE_URL}/workshops/${workshopId}/enrollments`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ participant }),
    });

    return parseResponse(response);
  }

  global.TechParaTodosApi = {
    listOpenWorkshops,
    createEnrollment,
  };
})(window);

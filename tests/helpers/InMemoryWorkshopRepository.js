class InMemoryWorkshopRepository {
  constructor(initialWorkshops = []) {
    this.workshops = [...initialWorkshops];
  }

  async create(workshop) {
    this.workshops.push(workshop);
    return workshop;
  }

  async findById(id) {
    return this.workshops.find((workshop) => workshop.id === id) || null;
  }

  async findAll(filters = {}) {
    return this.workshops
      .filter((workshop) => !filters.status || workshop.status === filters.status)
      .filter((workshop) => !filters.topic || workshop.topic.includes(filters.topic))
      .filter((workshop) => !filters.from || workshop.startsAt >= new Date(filters.from))
      .filter((workshop) => !filters.to || workshop.startsAt <= new Date(filters.to))
      .sort((first, second) => first.startsAt - second.startsAt);
  }

  async update(workshop) {
    const index = this.workshops.findIndex((current) => current.id === workshop.id);
    this.workshops[index] = workshop;
    return workshop;
  }

  async delete(id) {
    const index = this.workshops.findIndex((workshop) => workshop.id === id);
    const [removed] = this.workshops.splice(index, 1);
    return removed;
  }
}

module.exports = { InMemoryWorkshopRepository };

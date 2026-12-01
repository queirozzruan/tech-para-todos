class InMemoryParticipantRepository {
  constructor() {
    this.participants = [];
  }
  async create(participant) {
    this.participants.push(participant);
    return participant;
  }
  async findById(id) {
    return this.participants.find((item) => item.id === id) || null;
  }
  async findByEmail(email) {
    return this.participants.find((item) => item.email === email.toLowerCase()) || null;
  }
  async findAll() {
    return [...this.participants].sort((a, b) => a.fullName.localeCompare(b.fullName));
  }
  async update(participant) {
    const index = this.participants.findIndex((item) => item.id === participant.id);
    this.participants[index] = participant;
    return participant;
  }
  async delete(id) {
    const index = this.participants.findIndex((item) => item.id === id);
    return this.participants.splice(index, 1)[0];
  }
}

module.exports = { InMemoryParticipantRepository };

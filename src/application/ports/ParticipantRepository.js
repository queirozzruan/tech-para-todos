class ParticipantRepository {
  async create() {
    throw new Error('ParticipantRepository.create must be implemented.');
  }
  async findById() {
    throw new Error('ParticipantRepository.findById must be implemented.');
  }
  async findByEmail() {
    throw new Error('ParticipantRepository.findByEmail must be implemented.');
  }
  async findAll() {
    throw new Error('ParticipantRepository.findAll must be implemented.');
  }
  async update() {
    throw new Error('ParticipantRepository.update must be implemented.');
  }
  async delete() {
    throw new Error('ParticipantRepository.delete must be implemented.');
  }
}

module.exports = { ParticipantRepository };

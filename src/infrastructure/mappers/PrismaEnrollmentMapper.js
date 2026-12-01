const { Enrollment } = require('../../domain/entities/Enrollment');

class PrismaEnrollmentMapper {
  static toDomain(record) {
    return record ? new Enrollment(record) : null;
  }
  static toPersistence(enrollment) {
    return enrollment.toJSON();
  }
}

module.exports = { PrismaEnrollmentMapper };

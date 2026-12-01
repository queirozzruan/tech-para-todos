const AttendanceStatus = Object.freeze({
  PENDING: 'PENDING',
  PRESENT: 'PRESENT',
  ABSENT: 'ABSENT',
});

const ATTENDANCE_STATUSES = Object.freeze(Object.values(AttendanceStatus));

module.exports = { AttendanceStatus, ATTENDANCE_STATUSES };

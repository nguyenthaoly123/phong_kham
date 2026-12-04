import { useState } from "react";
import "./Appointments.css";

function dateAfter(days, time = "09:00") {
  const date = new Date();
  date.setDate(date.getDate() + days);

  const [hour, minute] = time.split(":");
  date.setHours(Number(hour), Number(minute), 0, 0);

  return date;
}

function formatDateTime(date) {
  return date.toLocaleDateString("vi-VN") +
    " · " +
    date.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
}

function formatDateForInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function Appointments({ onNavigate }) {
  const [appointments, setAppointments] = useState([
    {
      id: 1,
      doctor: "BS. Nguyễn Văn An",
      specialty: "Nội tổng quát",
      date: dateAfter(2, "08:00"),
      room: "M-012",
      status: "upcoming",
    },
    {
      id: 2,
      doctor: "BS. Trần Thị Bình",
      specialty: "Nội tổng quát",
      date: dateAfter(3, "10:00"),
      room: "M-015",
      status: "upcoming",
    },
    {
      id: 3,
      doctor: "BS. Lê Minh Châu",
      specialty: "Da liễu",
      date: dateAfter(5, "14:00"),
      room: "D-002",
      status: "upcoming",
    },
  ]);

  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState("Bận việc đột xuất");

  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");

  const [message, setMessage] = useState("");

  const upcomingAppointments = appointments
    .filter((appointment) => appointment.status === "upcoming")
    .sort((a, b) => a.date - b.date);

  function canModify(appointment) {
    const hoursRemaining =
      (appointment.date.getTime() - Date.now()) / (1000 * 60 * 60);

    return hoursRemaining >= 24;
  }

  function openReschedule(appointment) {
    setRescheduleTarget(appointment);
    setNewDate(formatDateForInput(appointment.date));
    setNewTime(
      appointment.date.toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      })
    );
  }

  function confirmCancel() {
    if (!cancelTarget) return;

    if (!canModify(cancelTarget)) {
      setMessage("Bạn chỉ được hủy lịch trước giờ khám ít nhất 24 giờ.");
      setCancelTarget(null);
      return;
    }

    setAppointments((previous) =>
      previous.map((appointment) =>
        appointment.id === cancelTarget.id
          ? { ...appointment, status: "cancelled" }
          : appointment
      )
    );

    setCancelTarget(null);
    setMessage("Đã hủy lịch hẹn thành công.");
  }

  function confirmReschedule(event) {
    event.preventDefault();

    if (!rescheduleTarget || !newDate || !newTime) {
      setMessage("Vui lòng chọn ngày và khung giờ mới.");
      return;
    }

    const updatedDate = new Date(`${newDate}T${newTime}:00`);
    const hoursRemaining =
      (updatedDate.getTime() - Date.now()) / (1000 * 60 * 60);

    if (hoursRemaining < 24) {
      setMessage("Lịch mới phải cách thời điểm hiện tại ít nhất 24 giờ.");
      return;
    }

    if (!canModify(rescheduleTarget)) {
      setMessage("Bạn chỉ được đổi lịch trước giờ khám ít nhất 24 giờ.");
      setRescheduleTarget(null);
      return;
    }

    setAppointments((previous) =>
      previous.map((appointment) =>
        appointment.id === rescheduleTarget.id
          ? { ...appointment, date: updatedDate }
          : appointment
      )
    );

    setRescheduleTarget(null);
    setMessage("Đổi lịch hẹn thành công.");
  }

  return (
    <div className="appointments-page">
      <header className="appointments-header">
        <div className="appointments-logo">Phòng khám An Tâm</div>

        <nav className="appointments-nav">
          <button
            type="button"
            onClick={() => onNavigate?.("booking")}
          >
            Tìm bác sĩ
          </button>

          <button
            type="button"
            className="active"
            onClick={() => onNavigate?.("appointments")}
          >
            Lịch hẹn
          </button>

          <button
            type="button"
            onClick={() => onNavigate?.("history")}
          >
            Lịch sử khám
          </button>

          <div className="appointments-avatar">L</div>
        </nav>
      </header>

      <main className="appointments-container">
        <div className="appointments-title-row">
          <div>
            <h1>Lịch hẹn của tôi</h1>
            <p>Quản lý các lịch khám sắp tới của bạn</p>
          </div>

          <button
            type="button"
            className="appointment-primary-button"
            onClick={() => onNavigate?.("booking")}
          >
            + Đặt lịch mới
          </button>
        </div>

        <div className="appointments-summary">
          <div className="summary-icon">▣</div>
          <div>
            <strong>{upcomingAppointments.length}</strong>
            <span>Lịch hẹn sắp tới</span>
          </div>
        </div>

        <section className="appointments-list">
          {upcomingAppointments.length > 0 ? (
            upcomingAppointments.map((appointment) => {
              const editable = canModify(appointment);

              return (
                <article
                  className="appointment-card"
                  key={appointment.id}
                >
                  <div className="appointment-doctor-avatar">
                    {appointment.doctor
                      .replace("BS. ", "")
                      .split(" ")
                      .slice(-2)
                      .map((word) => word[0])
                      .join("")}
                  </div>

                  <div className="appointment-main-info">
                    <div className="appointment-date">
                      {formatDateTime(appointment.date)}
                    </div>

                    <h2>{appointment.doctor}</h2>

                    <p>
                      {appointment.specialty} · Phòng khám {appointment.room}
                    </p>

                    <span className="appointment-status">
                      Đã xác nhận
                    </span>
                  </div>

                  <div className="appointment-actions">
                    <button
                      type="button"
                      className="change-appointment-button"
                      disabled={!editable}
                      onClick={() => openReschedule(appointment)}
                      title={
                        editable
                          ? "Đổi lịch hẹn"
                          : "Chỉ được đổi lịch trước giờ khám ít nhất 24 giờ"
                      }
                    >
                      Đổi lịch
                    </button>

                    <button
                      type="button"
                      className="cancel-appointment-button"
                      disabled={!editable}
                      onClick={() => setCancelTarget(appointment)}
                      title={
                        editable
                          ? "Hủy lịch hẹn"
                          : "Chỉ được hủy lịch trước giờ khám ít nhất 24 giờ"
                      }
                    >
                      Hủy lịch
                    </button>
                  </div>

                  {!editable && (
                    <div className="appointment-deadline-note">
                      Không thể đổi hoặc hủy vì lịch khám còn dưới 24 giờ.
                    </div>
                  )}
                </article>
              );
            })
          ) : (
            <div className="no-appointments">
              <h2>Bạn chưa có lịch hẹn sắp tới</h2>
              <p>Hãy tìm bác sĩ và đặt lịch khám mới.</p>

              <button
                type="button"
                className="appointment-primary-button"
                onClick={() => onNavigate?.("booking")}
              >
                Tìm bác sĩ
              </button>
            </div>
          )}
        </section>

        {message && (
          <div className="appointment-message">
            <span>{message}</span>
            <button
              type="button"
              onClick={() => setMessage("")}
            >
              Đóng
            </button>
          </div>
        )}
      </main>

      {/* Hộp thoại xác nhận hủy lịch */}
      {cancelTarget && (
        <div className="appointment-modal-overlay">
          <div className="appointment-modal">
            <h2>Hủy lịch hẹn này?</h2>

            <div className="modal-appointment-info">
              <strong>{formatDateTime(cancelTarget.date)}</strong>
              <p>
                {cancelTarget.doctor} · Phòng {cancelTarget.room}
              </p>
            </div>

            <label htmlFor="cancelReason">
              Lý do hủy (không bắt buộc)
            </label>

            <select
              id="cancelReason"
              value={cancelReason}
              onChange={(event) => setCancelReason(event.target.value)}
            >
              <option>Bận việc đột xuất</option>
              <option>Không còn nhu cầu khám</option>
              <option>Muốn đổi bác sĩ</option>
              <option>Lý do khác</option>
            </select>

            <div className="modal-warning">
              Chỉ được hủy lịch khám trước ít nhất 24 giờ.
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="modal-secondary-button"
                onClick={() => setCancelTarget(null)}
              >
                Giữ lịch
              </button>

              <button
                type="button"
                className="modal-danger-button"
                onClick={confirmCancel}
              >
                Xác nhận hủy
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hộp thoại đổi lịch */}
      {rescheduleTarget && (
        <div className="appointment-modal-overlay">
          <form
            className="appointment-modal"
            onSubmit={confirmReschedule}
          >
            <h2>Đổi lịch hẹn</h2>

            <div className="modal-appointment-info">
              <strong>Lịch hiện tại</strong>
              <p>{formatDateTime(rescheduleTarget.date)}</p>
              <p>{rescheduleTarget.doctor}</p>
            </div>

            <label htmlFor="newAppointmentDate">
              Chọn ngày mới
            </label>

            <input
              id="newAppointmentDate"
              type="date"
              min={formatDateForInput(dateAfter(1))}
              value={newDate}
              onChange={(event) => setNewDate(event.target.value)}
              required
            />

            <label htmlFor="newAppointmentTime">
              Chọn khung giờ mới
            </label>

            <select
              id="newAppointmentTime"
              value={newTime}
              onChange={(event) => setNewTime(event.target.value)}
              required
            >
              <option value="">Chọn giờ khám</option>
              <option value="08:00">08:00</option>
              <option value="08:30">08:30</option>
              <option value="09:00">09:00</option>
              <option value="09:30">09:30</option>
              <option value="10:00">10:00</option>
              <option value="14:00">14:00</option>
              <option value="14:30">14:30</option>
              <option value="15:00">15:00</option>
              <option value="15:30">15:30</option>
            </select>

            <div className="modal-warning">
              Lịch mới phải cách thời điểm hiện tại ít nhất 24 giờ.
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="modal-secondary-button"
                onClick={() => setRescheduleTarget(null)}
              >
                Quay lại
              </button>

              <button
                type="submit"
                className="appointment-primary-button"
              >
                Xác nhận đổi lịch
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default Appointments;
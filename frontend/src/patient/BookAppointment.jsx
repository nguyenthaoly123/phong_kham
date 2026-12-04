import { useState } from "react";
import "./BookAppointment.css";

const doctors = [
  {
    id: 1,
    name: "BS. Nguyễn Văn An",
    initials: "NA",
    specialty: "Nội tổng quát",
    experience: 10,
    price: 300000,
    slots: ["08:00", "09:30", "14:00"],
  },
  {
    id: 2,
    name: "BS. Trần Thị Bình",
    initials: "TB",
    specialty: "Nội tổng quát",
    experience: 7,
    price: 250000,
    slots: ["08:30", "10:00", "15:30"],
  },
  {
    id: 3,
    name: "BS. Lê Minh Châu",
    initials: "LC",
    specialty: "Da liễu",
    experience: 5,
    price: 200000,
    slots: ["09:00", "11:00", "13:30"],
  },
  {
    id: 4,
    name: "BS. Phạm Quốc Huy",
    initials: "PH",
    specialty: "Tim mạch",
    experience: 8,
    price: 350000,
    slots: ["08:00", "10:30", "14:30"],
  },
];

function getTomorrow() {
  const date = new Date();
  date.setDate(date.getDate() + 1);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDate(dateString) {
  if (!dateString) return "";

  const [year, month, day] = dateString.split("-");
  return `${day}/${month}/${year}`;
}

// Đổi "27/11/2026" -> "2026-11-27" (định dạng của ô chọn ngày)
function toInputDate(dateString) {
  if (!dateString) return "";

  const [day, month, year] = dateString.split("/");
  if (!day || !month || !year) return "";

  return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
}

function formatPrice(price) {
  return price.toLocaleString("vi-VN") + "đ";
}

function BookAppointment({ onNavigate, prefill }) {
  // Dữ liệu tái khám từ trang Lịch sử khám (nếu có)
  const recheckDate = toInputDate(prefill?.date);
  const recheckExpired =
    recheckDate !== "" && recheckDate < getTomorrow();

  const [followUp, setFollowUp] = useState(
    prefill?.followUp
      ? {
          doctor: prefill.doctor,
          date: prefill.date,
          expired: recheckExpired,
        }
      : null
  );

  const [specialty, setSpecialty] = useState(prefill?.specialty ?? "");
  const [doctorName, setDoctorName] = useState(prefill?.doctor ?? "");
  const [appointmentDate, setAppointmentDate] = useState(
    recheckDate && !recheckExpired ? recheckDate : getTomorrow()
  );
  const [sortBy, setSortBy] = useState("price");

  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedTime, setSelectedTime] = useState("");

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [symptoms, setSymptoms] = useState("");

  const [searched, setSearched] = useState(Boolean(prefill?.followUp));

  const filteredDoctors = doctors
    .filter((doctor) => {
      const matchSpecialty =
        specialty === "" || doctor.specialty === specialty;

      const matchName = doctor.name
        .toLowerCase()
        .includes(doctorName.toLowerCase().trim());

      return matchSpecialty && matchName;
    })
    .sort((a, b) => {
      if (sortBy === "price") {
        return a.price - b.price;
      }

      if (sortBy === "time") {
        return a.slots[0].localeCompare(b.slots[0]);
      }

      return 0;
    });

  function handleSearch(event) {
    event.preventDefault();
    setSearched(true);
    setSelectedDoctor(null);
    setSelectedTime("");
  }

  function handleSelectTime(doctor, time) {
    setSelectedDoctor(doctor);
    setSelectedTime(time);
  }

  function handleBackToDoctors() {
    setSelectedDoctor(null);
    setSelectedTime("");
  }

  function handleSubmitBooking(event) {
    event.preventDefault();

    if (!selectedDoctor || !selectedTime) {
      alert("Vui lòng chọn bác sĩ và khung giờ khám.");
      return;
    }

    if (fullName.trim() === "" || phone.trim() === "") {
      alert("Vui lòng nhập đầy đủ họ tên và số điện thoại.");
      return;
    }

    if (!/^0\d{9}$/.test(phone.trim())) {
      alert("Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0.");
      return;
    }

    const bookingCode = "PK" + Date.now().toString().slice(-6);

    alert(
      `Đặt lịch thành công!\n\n` +
        `Mã đặt lịch: ${bookingCode}\n` +
        `Bác sĩ: ${selectedDoctor.name}\n` +
        `Ngày khám: ${formatDate(appointmentDate)}\n` +
        `Giờ khám: ${selectedTime}\n\n` +
        `Lưu ý: Đây là giao diện demo, lịch chưa được lưu vào database.`
    );

    setFollowUp(null);
    setSelectedDoctor(null);
    setSelectedTime("");
    setFullName("");
    setPhone("");
    setSymptoms("");
  }

  return (
    <div className="booking-page">
      <header className="booking-header">
        <div className="clinic-logo">Phòng khám An Tâm</div>

        <nav className="booking-nav">
          <button
            type="button"
            className="nav-link active"
            onClick={() => onNavigate?.("booking")}
          >
            Tìm bác sĩ
          </button>

          <button
            type="button"
            className="nav-link"
            onClick={() => onNavigate?.("appointments")}
          >
            Lịch hẹn
          </button>

          <button
            type="button"
            className="nav-link"
            onClick={() => onNavigate?.("history")}
          >
            Lịch sử khám
          </button>

          <div className="patient-avatar">L</div>
        </nav>
      </header>

      <main className="booking-container">
        {!selectedDoctor ? (
          <>
            <div className="page-heading">
              <h1>Tìm bác sĩ và khung giờ trống</h1>
              <p>
                Lựa chọn bác sĩ phù hợp và đặt lịch khám trực tuyến
              </p>
            </div>

            {followUp && (
              <div className="followup-notice">
                <strong>Đặt lịch tái khám</strong> với{" "}
                {followUp.doctor}. Bác sĩ đề nghị tái khám vào ngày{" "}
                {followUp.date}.
                {followUp.expired &&
                  " Ngày này đã qua, vui lòng chọn ngày khám mới."}
              </div>
            )}

            <form className="search-box" onSubmit={handleSearch}>
              <div className="search-field">
                <label>Chuyên khoa</label>
                <select
                  value={specialty}
                  onChange={(event) => setSpecialty(event.target.value)}
                >
                  <option value="">Tất cả chuyên khoa</option>
                  <option value="Nội tổng quát">Nội tổng quát</option>
                  <option value="Da liễu">Da liễu</option>
                  <option value="Tim mạch">Tim mạch</option>
                </select>
              </div>

              <div className="search-field">
                <label>Tên bác sĩ</label>
                <input
                  type="text"
                  placeholder="Nhập tên bác sĩ..."
                  value={doctorName}
                  onChange={(event) => setDoctorName(event.target.value)}
                />
              </div>

              <div className="search-field">
                <label>Ngày khám</label>
                <input
                  type="date"
                  min={getTomorrow()}
                  value={appointmentDate}
                  onChange={(event) =>
                    setAppointmentDate(event.target.value)
                  }
                  required
                />
              </div>

              <button className="primary-button search-button" type="submit">
                Tìm bác sĩ
              </button>
            </form>

            <div className="result-toolbar">
              <span>
                {searched
                  ? `Tìm thấy ${filteredDoctors.length} bác sĩ`
                  : `${filteredDoctors.length} bác sĩ có lịch trống`}
              </span>

              <div className="sort-control">
                <label htmlFor="sortDoctors">Sắp xếp:</label>
                <select
                  id="sortDoctors"
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                >
                  <option value="price">Giá khám thấp nhất</option>
                  <option value="time">Giờ khám sớm nhất</option>
                </select>
              </div>
            </div>

            <div className="doctor-list">
              {filteredDoctors.length > 0 ? (
                filteredDoctors.map((doctor) => (
                  <article className="doctor-card" key={doctor.id}>
                    <div className="doctor-info">
                      <div className="doctor-avatar">
                        {doctor.initials}
                      </div>

                      <div className="doctor-details">
                        <h2>{doctor.name}</h2>
                        <p>
                          {doctor.specialty} · {doctor.experience} năm
                          kinh nghiệm
                        </p>
                        <strong>{formatPrice(doctor.price)}</strong>
                      </div>
                    </div>

                    <div className="doctor-schedule">
                      <span className="schedule-label">
                        Khung giờ còn trống
                      </span>

                      <div className="time-list">
                        {doctor.slots.map((time) => (
                          <button
                            type="button"
                            className="time-button"
                            key={time}
                            onClick={() =>
                              handleSelectTime(doctor, time)
                            }
                          >
                            {time}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      className="primary-button doctor-book-button"
                      onClick={() =>
                        handleSelectTime(doctor, doctor.slots[0])
                      }
                    >
                      Đặt lịch
                    </button>
                  </article>
                ))
              ) : (
                <div className="empty-result">
                  <h3>Không tìm thấy bác sĩ</h3>
                  <p>
                    Bạn hãy thử chọn chuyên khoa hoặc tên bác sĩ khác.
                  </p>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="booking-confirm-page">
            <div className="page-heading">
              <button
                type="button"
                className="back-button"
                onClick={handleBackToDoctors}
              >
                ← Quay lại danh sách bác sĩ
              </button>

              <h1>Xác nhận đặt lịch khám</h1>
              <p>Vui lòng kiểm tra thông tin trước khi xác nhận</p>
            </div>

            <div className="confirm-layout">
              <section className="selected-doctor-card">
                <div className="selected-doctor-info">
                  <div className="doctor-avatar large">
                    {selectedDoctor.initials}
                  </div>

                  <div>
                    <h2>{selectedDoctor.name}</h2>
                    <p>{selectedDoctor.specialty}</p>
                    <strong>
                      {formatPrice(selectedDoctor.price)}
                    </strong>
                  </div>
                </div>

                <div className="selected-appointment">
                  <h3>Thông tin lịch khám</h3>

                  <div className="appointment-detail">
                    <span>Ngày khám</span>
                    <strong>{formatDate(appointmentDate)}</strong>
                  </div>

                  <div className="appointment-detail">
                    <span>Khung giờ</span>
                    <strong>{selectedTime}</strong>
                  </div>

                  <div className="appointment-detail">
                    <span>Chuyên khoa</span>
                    <strong>{selectedDoctor.specialty}</strong>
                  </div>

                  <div className="appointment-detail total-price">
                    <span>Phí khám dự kiến</span>
                    <strong>
                      {formatPrice(selectedDoctor.price)}
                    </strong>
                  </div>
                </div>

                <div className="booking-note">
                  Vui lòng đến trước giờ khám khoảng 15 phút.
                </div>
              </section>

              <form
                className="patient-form-card"
                onSubmit={handleSubmitBooking}
              >
                <h2>Thông tin bệnh nhân</h2>

                <div className="form-field">
                  <label htmlFor="patientName">Họ và tên</label>
                  <input
                    id="patientName"
                    type="text"
                    placeholder="Nhập họ và tên"
                    value={fullName}
                    onChange={(event) =>
                      setFullName(event.target.value)
                    }
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="patientPhone">Số điện thoại</label>
                  <input
                    id="patientPhone"
                    type="tel"
                    placeholder="0xxxxxxxxx"
                    value={phone}
                    onChange={(event) =>
                      setPhone(event.target.value)
                    }
                    maxLength={10}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="patientSymptoms">
                    Mô tả triệu chứng
                  </label>
                  <textarea
                    id="patientSymptoms"
                    placeholder="Mô tả triệu chứng hoặc lý do khám..."
                    value={symptoms}
                    onChange={(event) =>
                      setSymptoms(event.target.value)
                    }
                    rows={4}
                  />
                </div>

                <div className="booking-warning">
                  Hệ thống sẽ kiểm tra khung giờ trước khi xác nhận.
                </div>

                <button
                  className="primary-button submit-booking-button"
                  type="submit"
                >
                  Xác nhận đặt lịch
                </button>

                <p className="form-footer">
                  Thông tin đặt lịch sẽ được gửi qua SMS hoặc Email
                  khi hệ thống được kết nối.
                </p>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default BookAppointment;
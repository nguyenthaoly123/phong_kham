import { useState } from "react";
import "./Admin.css";

/* ---------- Hàm dùng chung ---------- */

function addDays(n) {
  const date = new Date();
  date.setDate(date.getDate() + n);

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

// Tạo mã mới: lấy số lớn nhất hiện có + 1 (VD: CK04 -> CK05)
function nextId(prefix, list, width = 2) {
  const max = list.reduce(
    (m, item) => Math.max(m, Number(item.id.replace(prefix, "")) || 0),
    0
  );
  return prefix + String(max + 1).padStart(width, "0");
}

const today = addDays(0);

const adminInfo = { name: "Quản trị viên", initials: "QT" };

const shifts = {
  morning: { label: "Ca sáng (07:00 - 12:00)", start: "07:00", end: "12:00" },
  afternoon: { label: "Ca chiều (13:00 - 17:00)", start: "13:00", end: "17:00" },
};

const rooms = ["P101", "P102", "P201"];

// Các mốc giờ khám: 07:00 -> 16:30, bỏ giờ nghỉ trưa
const timeSlots = [];
for (let h = 7; h <= 16; h++) {
  if (h === 12) continue;
  const hh = String(h).padStart(2, "0");
  timeSlots.push(`${hh}:00`, `${hh}:30`);
}

const appointmentStatusText = {
  ChoXacNhan: "Chờ xác nhận",
  DaXacNhan: "Đã xác nhận",
  CanDieuPhoi: "Cần điều phối",
  DaHuy: "Đã hủy",
};

const accountRoles = ["Quản trị viên", "Nhân viên", "Bác sĩ", "Bệnh nhân"];
const permissionRoles = ["Quản trị viên", "Nhân viên", "Bác sĩ"];

const permissionFeatures = [
  "Lịch hẹn",
  "Chuyên khoa",
  "Danh mục thuốc",
  "Hồ sơ bác sĩ",
  "Tài khoản",
  "Phân quyền",
];

const permissionActions = [
  ["view", "Xem"],
  ["add", "Thêm"],
  ["edit", "Sửa"],
  ["delete", "Xóa"],
  ["approve", "Xác nhận/Duyệt"],
];

function row(view, add, edit, del, approve) {
  return { view, add, edit, delete: del, approve };
}

/* ---------- Dữ liệu mẫu (demo, chưa lưu vào database) ---------- */

const initialSpecialties = [
  { id: "CK01", name: "Nội tổng quát", description: "Khám và điều trị bệnh nội khoa thông thường", active: true, fixed: true },
  { id: "CK02", name: "Da liễu", description: "Các bệnh về da, tóc, móng", active: true, fixed: false },
  { id: "CK03", name: "Tim mạch", description: "Tầm soát và điều trị bệnh tim mạch", active: true, fixed: false },
  { id: "CK04", name: "Nhi khoa", description: "Khám bệnh cho trẻ em", active: false, fixed: false },
];

const initialDoctors = [
  { id: "BS001", name: "BS. Nguyễn Văn An", specialtyId: "CK01", title: "Thạc sĩ", experience: 10, degree: "Bác sĩ CKI", active: true },
  { id: "BS002", name: "BS. Trần Thị Bình", specialtyId: "CK01", title: "Bác sĩ", experience: 7, degree: "Bác sĩ đa khoa", active: true },
  { id: "BS003", name: "BS. Lê Minh Châu", specialtyId: "CK02", title: "Bác sĩ", experience: 5, degree: "Bác sĩ CKI", active: true },
  { id: "BS004", name: "BS. Phạm Quốc Huy", specialtyId: "CK03", title: "Tiến sĩ", experience: 8, degree: "Bác sĩ CKII", active: true },
  { id: "BS005", name: "BS. Võ Văn Dũng", specialtyId: "CK02", title: "Bác sĩ", experience: 3, degree: "Bác sĩ đa khoa", active: false },
];

const initialSchedules = [
  { id: "LV01", doctorId: "BS001", date: addDays(1), shift: "morning", room: "P101" },
  { id: "LV02", doctorId: "BS002", date: addDays(1), shift: "morning", room: "P102" },
  { id: "LV03", doctorId: "BS003", date: addDays(1), shift: "afternoon", room: "P101" },
  { id: "LV04", doctorId: "BS004", date: addDays(2), shift: "morning", room: "P201" },
  { id: "LV05", doctorId: "BS001", date: addDays(2), shift: "afternoon", room: "P101" },
];

const initialAppointments = [
  { id: "PK0001", patient: "Trần Thị Mai", phone: "0901234567", symptoms: "Ho kéo dài, sốt nhẹ", specialtyId: "CK01", doctorId: "BS001", date: addDays(1), time: "08:00", status: "ChoXacNhan", note: "" },
  { id: "PK0002", patient: "Lê Văn Hùng", phone: "0912345678", symptoms: "Đau dạ dày", specialtyId: "CK01", doctorId: "BS001", date: addDays(1), time: "08:00", status: "ChoXacNhan", note: "" },
  { id: "PK0003", patient: "Phạm Thu Hà", phone: "0987654321", symptoms: "Nổi mẩn đỏ", specialtyId: "CK02", doctorId: "BS003", date: addDays(1), time: "09:00", status: "ChoXacNhan", note: "" },
  { id: "PK0004", patient: "Nguyễn Văn Nam", phone: "0933445566", symptoms: "Hồi hộp, khó thở", specialtyId: "CK03", doctorId: "BS004", date: addDays(2), time: "10:00", status: "ChoXacNhan", note: "" },
  { id: "PK0005", patient: "Hoàng Thị Lan", phone: "0977889900", symptoms: "Khám tổng quát", specialtyId: "CK01", doctorId: "BS001", date: addDays(2), time: "14:00", status: "DaXacNhan", note: "" },
];

const initialDrugs = [
  { id: "T01", name: "Paracetamol 500mg", ingredient: "Paracetamol", unit: "Viên", strength: "500mg", group: "Giảm đau - hạ sốt", stock: 200, active: true, used: true },
  { id: "T02", name: "Amoxicillin 500mg", ingredient: "Amoxicillin", unit: "Viên", strength: "500mg", group: "Kháng sinh", stock: 60, active: true, used: true },
  { id: "T03", name: "Omeprazol 20mg", ingredient: "Omeprazol", unit: "Viên", strength: "20mg", group: "Tiêu hóa", stock: 10, active: true, used: true },
  { id: "T04", name: "Siro ho Prospan", ingredient: "Cao lá thường xuân", unit: "Chai", strength: "100ml", group: "Hô hấp", stock: 15, active: true, used: false },
];

const initialAccounts = [
  { id: "TK01", fullName: "Quản trị viên hệ thống", username: "admin", email: "admin@antam.vn", role: "Quản trị viên", active: true },
  { id: "TK02", fullName: "Nguyễn Thị Lan", username: "letan01", email: "letan01@antam.vn", role: "Nhân viên", active: true },
  { id: "TK03", fullName: "Nguyễn Văn An", username: "bs.an", email: "bsan@antam.vn", role: "Bác sĩ", active: true },
  { id: "TK04", fullName: "Trần Thị Mai", username: "mai.tran", email: "mai.tran@gmail.com", role: "Bệnh nhân", active: true },
];

const initialPermissions = {
  "Quản trị viên": {
    "Lịch hẹn": row(true, true, true, true, true),
    "Chuyên khoa": row(true, true, true, true, true),
    "Danh mục thuốc": row(true, true, true, true, true),
    "Hồ sơ bác sĩ": row(true, true, true, true, true),
    "Tài khoản": row(true, true, true, true, true),
    "Phân quyền": row(true, true, true, true, true),
  },
  "Nhân viên": {
    "Lịch hẹn": row(true, true, true, false, true),
    "Chuyên khoa": row(true, false, false, false, false),
    "Danh mục thuốc": row(true, true, true, false, false),
    "Hồ sơ bác sĩ": row(true, true, true, false, false),
    "Tài khoản": row(false, false, false, false, false),
    "Phân quyền": row(false, false, false, false, false),
  },
  "Bác sĩ": {
    "Lịch hẹn": row(true, false, false, false, false),
    "Chuyên khoa": row(true, false, false, false, false),
    "Danh mục thuốc": row(true, false, false, false, false),
    "Hồ sơ bác sĩ": row(true, false, false, false, false),
    "Tài khoản": row(false, false, false, false, false),
    "Phân quyền": row(false, false, false, false, false),
  },
};

/* ---------- Kiểm tra lịch (dùng cho xác nhận và điều phối) ---------- */

function isWithinShift(time, shiftKey) {
  return time >= shifts[shiftKey].start && time < shifts[shiftKey].end;
}

// Trả về thông báo lỗi, hoặc "" nếu hợp lệ
function checkSlot(doctors, schedules, appointments, doctorId, date, time, ignoreId) {
  const doctor = doctors.find((item) => item.id === doctorId);

  if (!doctor || !doctor.active) {
    return "Bác sĩ không tồn tại hoặc đã ngừng hoạt động.";
  }

  const hasSchedule = schedules.some(
    (item) =>
      item.doctorId === doctorId &&
      item.date === date &&
      isWithinShift(time, item.shift)
  );

  if (!hasSchedule) {
    return "Bác sĩ không có lịch làm việc vào thời điểm này.";
  }

  const conflict = appointments.some(
    (item) =>
      item.id !== ignoreId &&
      item.doctorId === doctorId &&
      item.date === date &&
      item.time === time &&
      item.status === "DaXacNhan"
  );

  if (conflict) {
    return "Bác sĩ đã có lịch khám khác vào giờ này.";
  }

  return "";
}

/* ---------- Trang chính ---------- */

const navItems = [
  ["overview", "Tổng quan"],
  ["appointments", "Lịch hẹn"],
  ["specialties", "Chuyên khoa"],
  ["drugs", "Thuốc"],
  ["doctors", "Bác sĩ"],
  ["accounts", "Tài khoản"],
  ["permissions", "Phân quyền"],
];

function Admin({ onLogout }) {
  const [view, setView] = useState("overview");

  // Bộ lọc được chọn khi bấm vào các ô ở trang Tổng quan
  const [appointmentFilter, setAppointmentFilter] = useState("all");
  const [drugLowOnly, setDrugLowOnly] = useState(false);

  const [specialties, setSpecialties] = useState(initialSpecialties);
  const [doctors, setDoctors] = useState(initialDoctors);
  const [schedules, setSchedules] = useState(initialSchedules);
  const [appointments, setAppointments] = useState(initialAppointments);
  const [drugs, setDrugs] = useState(initialDrugs);
  const [accounts, setAccounts] = useState(initialAccounts);
  const [permissions, setPermissions] = useState(initialPermissions);

  // Chuyển trang, có thể kèm bộ lọc (dùng cho các ô ở trang Tổng quan)
  function goTo(page, options = {}) {
    setAppointmentFilter(options.appointmentFilter ?? "all");
    setDrugLowOnly(options.drugLowOnly ?? false);
    setView(page);
  }

  return (
    <div className="adm-page">
      <header className="adm-header">
        <div className="adm-logo">Phòng khám An Tâm</div>

        <nav className="adm-nav">
          {navItems.map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`adm-nav-link ${view === key ? "active" : ""}`}
              onClick={() => goTo(key)}
            >
              {label}
            </button>
          ))}

          <button
            type="button"
            className="adm-nav-link"
            onClick={() => onLogout?.()}
          >
            Đăng xuất
          </button>

          <div className="adm-avatar" title={adminInfo.name}>
            {adminInfo.initials}
          </div>
        </nav>
      </header>

      <main className="adm-container">
        {view === "overview" && (
          <OverviewView
            appointments={appointments}
            doctors={doctors}
            drugs={drugs}
            onGo={goTo}
          />
        )}

        {view === "appointments" && (
          <AppointmentsView
            initialFilter={appointmentFilter}
            appointments={appointments}
            setAppointments={setAppointments}
            doctors={doctors}
            specialties={specialties}
            schedules={schedules}
          />
        )}

        {view === "specialties" && (
          <SpecialtiesView
            specialties={specialties}
            setSpecialties={setSpecialties}
            doctors={doctors}
            appointments={appointments}
          />
        )}

        {view === "drugs" && (
          <DrugsView
            drugs={drugs}
            setDrugs={setDrugs}
            initialLowOnly={drugLowOnly}
          />
        )}

        {view === "doctors" && (
          <DoctorsView
            doctors={doctors}
            setDoctors={setDoctors}
            specialties={specialties}
            schedules={schedules}
            setSchedules={setSchedules}
            appointments={appointments}
          />
        )}

        {view === "accounts" && (
          <AccountsView accounts={accounts} setAccounts={setAccounts} />
        )}

        {view === "permissions" && (
          <PermissionsView
            permissions={permissions}
            setPermissions={setPermissions}
          />
        )}
      </main>
    </div>
  );
}

/* ---------- Tổng quan (thống kê đơn giản) ---------- */

function OverviewView({ appointments, doctors, drugs, onGo }) {
  const total = appointments.length;
  const pending = appointments.filter((a) => a.status === "ChoXacNhan").length;
  const needDispatch = appointments.filter((a) => a.status === "CanDieuPhoi").length;
  const confirmed = appointments.filter((a) => a.status === "DaXacNhan").length;
  const activeDoctors = doctors.filter((d) => d.active).length;
  const lowStock = drugs.filter((d) => d.active && d.stock <= 10);

  const rate = total > 0 ? Math.round((confirmed / total) * 100) : 0;

  // [nhãn, giá trị, trang đích, bộ lọc]
  const stats = [
    ["Tổng lịch hẹn", total, "appointments", { appointmentFilter: "all" }],
    ["Chờ xác nhận", pending, "appointments", { appointmentFilter: "ChoXacNhan" }],
    ["Cần điều phối", needDispatch, "appointments", { appointmentFilter: "CanDieuPhoi" }],
    ["Tỷ lệ xác nhận thành công", `${rate}%`, "appointments", { appointmentFilter: "DaXacNhan" }],
    ["Bác sĩ đang hoạt động", activeDoctors, "doctors", {}],
    ["Thuốc sắp hết", lowStock.length, "drugs", { drugLowOnly: true }],
  ];

  return (
    <>
      <div className="adm-heading">
        <h1>Tổng quan</h1>
        <p>
          Ngày {formatDate(today)} · Bấm vào từng ô để xem chi tiết
        </p>
      </div>

      <div className="adm-stat-grid">
        {stats.map(([label, value, page, options]) => (
          <button
            type="button"
            className="adm-stat"
            key={label}
            onClick={() => onGo(page, options)}
          >
            <span>{label}</span>
            <strong>{value}</strong>
            <em>Xem chi tiết →</em>
          </button>
        ))}
      </div>

      {lowStock.length > 0 && (
        <div className="adm-notice">
          Thuốc sắp hết hàng (từ 10 đơn vị trở xuống):{" "}
          {lowStock.map((d) => `${d.name} (còn ${d.stock})`).join(", ")}
        </div>
      )}
    </>
  );
}

/* ---------- Tiếp nhận, xác nhận và điều phối lịch hẹn ---------- */

function AppointmentsView({
  initialFilter,
  appointments,
  setAppointments,
  doctors,
  specialties,
  schedules,
}) {
  const [filter, setFilter] = useState(initialFilter ?? "all");
  const [dispatchId, setDispatchId] = useState(null);
  const [dDoctor, setDDoctor] = useState("");
  const [dDate, setDDate] = useState("");
  const [dTime, setDTime] = useState("");

  const specialtyName = (id) =>
    specialties.find((item) => item.id === id)?.name || "";
  const doctorName = (id) =>
    doctors.find((item) => item.id === id)?.name || "Chưa phân công";

  function updateAppointment(id, patch) {
    setAppointments((list) =>
      list.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }

  function handleConfirm(appointment) {
    const missing =
      !appointment.patient ||
      !appointment.phone ||
      !appointment.specialtyId ||
      !appointment.date ||
      !appointment.time;

    if (missing) {
      alert("Thông tin lịch hẹn chưa đầy đủ, không thể xác nhận.");
      return;
    }

    const error = checkSlot(
      doctors,
      schedules,
      appointments,
      appointment.doctorId,
      appointment.date,
      appointment.time,
      appointment.id
    );

    // Không có bác sĩ/khung giờ phù hợp -> chuyển sang điều phối
    if (error) {
      updateAppointment(appointment.id, { status: "CanDieuPhoi", note: error });
      alert(`Không thể xác nhận: ${error}\nLịch hẹn đã được chuyển sang điều phối.`);
      return;
    }

    updateAppointment(appointment.id, { status: "DaXacNhan", note: "" });
    alert("Đã xác nhận lịch hẹn. Hệ thống đã gửi thông báo cho bệnh nhân.");
  }

  function handleCancel(appointment) {
    if (!window.confirm(`Hủy lịch hẹn ${appointment.id} của ${appointment.patient}?`)) {
      return;
    }

    updateAppointment(appointment.id, { status: "DaHuy", note: "" });
    alert("Đã hủy lịch hẹn và thông báo cho bệnh nhân.");
  }

  function openDispatch(appointment) {
    setDispatchId(appointment.id);
    setDDoctor(appointment.doctorId);
    setDDate(appointment.date);
    setDTime(appointment.time);
  }

  function handleDispatch(event) {
    event.preventDefault();

    if (!dDoctor || !dDate || !dTime) {
      alert("Vui lòng chọn đầy đủ bác sĩ, ngày và giờ.");
      return;
    }

    const error = checkSlot(
      doctors,
      schedules,
      appointments,
      dDoctor,
      dDate,
      dTime,
      dispatchId
    );

    if (error) {
      alert(`Không thể điều phối: ${error}`);
      return;
    }

    updateAppointment(dispatchId, {
      doctorId: dDoctor,
      date: dDate,
      time: dTime,
      status: "DaXacNhan",
      note: "",
    });

    setDispatchId(null);
    alert("Điều phối thành công. Đã gửi thông báo cho bệnh nhân và bác sĩ.");
  }

  const filtered = appointments
    .filter((item) => filter === "all" || item.status === filter)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

  const dispatchAppointment = appointments.find((item) => item.id === dispatchId);
  const dispatchDoctors = dispatchAppointment
    ? doctors.filter(
        (d) => d.active && d.specialtyId === dispatchAppointment.specialtyId
      )
    : [];

  return (
    <>
      <div className="adm-heading">
        <h1>Lịch hẹn trực tuyến</h1>
        <p>Kiểm tra, xác nhận và điều phối lịch bệnh nhân đã đặt</p>
      </div>

      <div className="adm-tabs">
        {[["all", "Tất cả"], ...Object.entries(appointmentStatusText)].map(
          ([key, label]) => (
            <button
              key={key}
              type="button"
              className={`adm-tab ${filter === key ? "active" : ""}`}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          )
        )}
      </div>

      <div className="adm-card">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Mã</th>
              <th>Bệnh nhân</th>
              <th>Chuyên khoa / Bác sĩ</th>
              <th>Thời gian</th>
              <th>Trạng thái</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan="6">Không có lịch hẹn nào.</td>
              </tr>
            )}

            {filtered.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>
                  {item.patient}
                  <br />
                  <span className="adm-muted">{item.phone}</span>
                  <br />
                  <span className="adm-muted">{item.symptoms}</span>
                </td>
                <td>
                  {specialtyName(item.specialtyId)}
                  <br />
                  <span className="adm-muted">{doctorName(item.doctorId)}</span>
                </td>
                <td>
                  {formatDate(item.date)}
                  <br />
                  {item.time}
                </td>
                <td>
                  <span className={`adm-tag ${item.status}`}>
                    {appointmentStatusText[item.status]}
                  </span>
                  {item.note && <div className="adm-error-text">{item.note}</div>}
                </td>
                <td>
                  <div className="adm-actions">
                    {item.status === "ChoXacNhan" && (
                      <button
                        type="button"
                        className="adm-primary-button"
                        onClick={() => handleConfirm(item)}
                      >
                        Xác nhận
                      </button>
                    )}

                    {(item.status === "ChoXacNhan" ||
                      item.status === "CanDieuPhoi") && (
                      <button
                        type="button"
                        className="adm-secondary-button"
                        onClick={() => openDispatch(item)}
                      >
                        Điều phối
                      </button>
                    )}

                    {item.status !== "DaHuy" && (
                      <button
                        type="button"
                        className="adm-danger-button"
                        onClick={() => handleCancel(item)}
                      >
                        Hủy
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {dispatchAppointment && (
        <form className="adm-card" onSubmit={handleDispatch}>
          <h2>Điều phối lịch {dispatchAppointment.id}</h2>
          <p className="adm-muted">
            Bệnh nhân {dispatchAppointment.patient} · Chuyên khoa{" "}
            {specialtyName(dispatchAppointment.specialtyId)}. Chỉ hiện bác sĩ
            cùng chuyên khoa đang hoạt động.
          </p>

          <div className="adm-row">
            <div className="adm-form-field">
              <label htmlFor="dDoctor">Bác sĩ</label>
              <select
                id="dDoctor"
                value={dDoctor}
                onChange={(event) => setDDoctor(event.target.value)}
              >
                <option value="">-- Chọn bác sĩ --</option>
                {dispatchDoctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="adm-form-field">
              <label htmlFor="dDate">Ngày khám</label>
              <input
                id="dDate"
                type="date"
                min={today}
                value={dDate}
                onChange={(event) => setDDate(event.target.value)}
              />
            </div>

            <div className="adm-form-field">
              <label htmlFor="dTime">Giờ khám</label>
              <select
                id="dTime"
                value={dTime}
                onChange={(event) => setDTime(event.target.value)}
              >
                {timeSlots.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="adm-actions">
            <button type="submit" className="adm-primary-button">
              Xác nhận điều phối
            </button>
            <button
              type="button"
              className="adm-secondary-button"
              onClick={() => setDispatchId(null)}
            >
              Đóng
            </button>
          </div>
        </form>
      )}
    </>
  );
}

/* ---------- Quản lý chuyên khoa ---------- */

function SpecialtiesView({ specialties, setSpecialties, doctors, appointments }) {
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  function resetForm() {
    setEditingId(null);
    setName("");
    setDescription("");
  }

  function handleEdit(item) {
    setEditingId(item.id);
    setName(item.name);
    setDescription(item.description);
  }

  function handleSave(event) {
    event.preventDefault();

    if (name.trim() === "" || description.trim() === "") {
      alert("Vui lòng nhập đầy đủ tên và mô tả chuyên khoa.");
      return;
    }

    const duplicated = specialties.some(
      (item) =>
        item.id !== editingId &&
        item.name.toLowerCase() === name.trim().toLowerCase()
    );

    if (duplicated) {
      alert("Tên chuyên khoa đã tồn tại.");
      return;
    }

    if (editingId) {
      setSpecialties((list) =>
        list.map((item) =>
          item.id === editingId
            ? { ...item, name: name.trim(), description: description.trim() }
            : item
        )
      );
    } else {
      setSpecialties((list) => [
        ...list,
        {
          id: nextId("CK", list),
          name: name.trim(),
          description: description.trim(),
          active: true,
          fixed: false,
        },
      ]);
    }

    resetForm();
  }

  function isInUse(id) {
    return (
      doctors.some((d) => d.specialtyId === id) ||
      appointments.some((a) => a.specialtyId === id)
    );
  }

  function handleToggle(item) {
    setSpecialties((list) =>
      list.map((s) => (s.id === item.id ? { ...s, active: !s.active } : s))
    );
  }

  function handleDelete(item) {
    if (isInUse(item.id)) {
      alert(
        "Chuyên khoa đang được bác sĩ hoặc lịch hẹn sử dụng nên không thể xóa. Hãy chuyển sang trạng thái ngừng hoạt động."
      );
      return;
    }

    if (!window.confirm(`Xóa chuyên khoa ${item.name}?`)) return;

    setSpecialties((list) => list.filter((s) => s.id !== item.id));
  }

  return (
    <>
      <div className="adm-heading">
        <h1>Quản lý chuyên khoa</h1>
        <p>Chuyên khoa cố định không thể ngừng hoạt động hoặc xóa</p>
      </div>

      <form className="adm-card" onSubmit={handleSave}>
        <h2>{editingId ? `Sửa chuyên khoa ${editingId}` : "Thêm chuyên khoa"}</h2>

        <div className="adm-row">
          <div className="adm-form-field">
            <label htmlFor="spName">Tên chuyên khoa</label>
            <input
              id="spName"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>

          <div className="adm-form-field grow">
            <label htmlFor="spDesc">Mô tả</label>
            <input
              id="spDesc"
              type="text"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>
        </div>

        <div className="adm-actions">
          <button type="submit" className="adm-primary-button">
            {editingId ? "Lưu thay đổi" : "Thêm chuyên khoa"}
          </button>
          {editingId && (
            <button
              type="button"
              className="adm-secondary-button"
              onClick={resetForm}
            >
              Hủy sửa
            </button>
          )}
        </div>
      </form>

      <div className="adm-card">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Mã</th>
              <th>Tên chuyên khoa</th>
              <th>Mô tả</th>
              <th>Trạng thái</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {specialties.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.name}</td>
                <td>{item.description}</td>
                <td>
                  <span className={`adm-tag ${item.active ? "Active" : "Inactive"}`}>
                    {item.active ? "Hoạt động" : "Ngừng hoạt động"}
                  </span>
                  {item.fixed && <div className="adm-muted">Khoa cố định</div>}
                </td>
                <td>
                  <div className="adm-actions">
                    <button
                      type="button"
                      className="adm-secondary-button"
                      onClick={() => handleEdit(item)}
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      className="adm-secondary-button"
                      onClick={() => handleToggle(item)}
                      disabled={item.fixed}
                    >
                      {item.active ? "Ngừng hoạt động" : "Kích hoạt"}
                    </button>
                    <button
                      type="button"
                      className="adm-danger-button"
                      onClick={() => handleDelete(item)}
                      disabled={item.fixed}
                    >
                      Xóa
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

/* ---------- Quản lý danh mục thuốc ---------- */

const emptyDrugForm = {
  name: "",
  ingredient: "",
  unit: "Viên",
  strength: "",
  group: "",
  stock: 0,
};

function DrugsView({ drugs, setDrugs, initialLowOnly }) {
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyDrugForm);
  const [search, setSearch] = useState("");
  const [lowOnly, setLowOnly] = useState(Boolean(initialLowOnly));

  const setField = (field) => (event) =>
    setForm({ ...form, [field]: event.target.value });

  function resetForm() {
    setEditingId(null);
    setForm(emptyDrugForm);
  }

  function handleEdit(drug) {
    setEditingId(drug.id);
    setForm({
      name: drug.name,
      ingredient: drug.ingredient,
      unit: drug.unit,
      strength: drug.strength,
      group: drug.group,
      stock: drug.stock,
    });
  }

  function handleSave(event) {
    event.preventDefault();

    const missing =
      form.name.trim() === "" ||
      form.ingredient.trim() === "" ||
      form.unit.trim() === "" ||
      form.strength.trim() === "" ||
      form.group.trim() === "";

    if (missing) {
      alert("Vui lòng nhập đầy đủ tên thuốc, hoạt chất, đơn vị, hàm lượng và nhóm thuốc.");
      return;
    }

    if (Number(form.stock) < 0 || form.stock === "") {
      alert("Số lượng tồn kho không hợp lệ.");
      return;
    }

    const exists = drugs.some(
      (drug) =>
        drug.id !== editingId &&
        drug.name.toLowerCase() === form.name.trim().toLowerCase()
    );

    if (exists) {
      alert("Thuốc này đã tồn tại trong danh mục.");
      return;
    }

    const data = {
      name: form.name.trim(),
      ingredient: form.ingredient.trim(),
      unit: form.unit.trim(),
      strength: form.strength.trim(),
      group: form.group.trim(),
      stock: Number(form.stock),
    };

    if (editingId) {
      setDrugs((list) =>
        list.map((drug) => (drug.id === editingId ? { ...drug, ...data } : drug))
      );
    } else {
      setDrugs((list) => [
        ...list,
        { id: nextId("T", list), ...data, active: true, used: false },
      ]);
    }

    resetForm();
  }

  function handleToggle(drug) {
    setDrugs((list) =>
      list.map((d) => (d.id === drug.id ? { ...d, active: !d.active } : d))
    );
  }

  function handleDelete(drug) {
    if (drug.used) {
      alert(
        "Thuốc đã được sử dụng trong hệ thống nên không thể xóa. Hãy chuyển sang trạng thái ngừng sử dụng để giữ dữ liệu lịch sử."
      );
      return;
    }

    if (!window.confirm(`Xóa thuốc ${drug.name}?`)) return;

    setDrugs((list) => list.filter((d) => d.id !== drug.id));
  }

  const keyword = search.toLowerCase().trim();
  const filtered = drugs.filter((drug) => {
    const matchKeyword =
      keyword === "" ||
      drug.name.toLowerCase().includes(keyword) ||
      drug.ingredient.toLowerCase().includes(keyword);

    // "Sắp hết": thuốc đang dùng và tồn kho từ 10 trở xuống
    const matchLow = !lowOnly || (drug.active && drug.stock <= 10);

    return matchKeyword && matchLow;
  });

  return (
    <>
      <div className="adm-heading">
        <h1>Danh mục thuốc</h1>
        <p>Theo dõi tồn kho và quản lý thông tin thuốc</p>
      </div>

      <form className="adm-card" onSubmit={handleSave}>
        <h2>{editingId ? `Sửa thuốc ${editingId}` : "Thêm thuốc mới"}</h2>

        <div className="adm-grid-3">
          <div className="adm-form-field">
            <label htmlFor="drugName">Tên thuốc</label>
            <input id="drugName" type="text" value={form.name} onChange={setField("name")} />
          </div>

          <div className="adm-form-field">
            <label htmlFor="drugIng">Hoạt chất</label>
            <input id="drugIng" type="text" value={form.ingredient} onChange={setField("ingredient")} />
          </div>

          <div className="adm-form-field">
            <label htmlFor="drugGroup">Nhóm thuốc</label>
            <input id="drugGroup" type="text" value={form.group} onChange={setField("group")} />
          </div>

          <div className="adm-form-field">
            <label htmlFor="drugUnit">Đơn vị</label>
            <input id="drugUnit" type="text" value={form.unit} onChange={setField("unit")} />
          </div>

          <div className="adm-form-field">
            <label htmlFor="drugStrength">Hàm lượng</label>
            <input id="drugStrength" type="text" placeholder="VD: 500mg" value={form.strength} onChange={setField("strength")} />
          </div>

          <div className="adm-form-field">
            <label htmlFor="drugStock">Tồn kho</label>
            <input id="drugStock" type="number" min="0" value={form.stock} onChange={setField("stock")} />
          </div>
        </div>

        <div className="adm-actions">
          <button type="submit" className="adm-primary-button">
            {editingId ? "Lưu thay đổi" : "Thêm thuốc"}
          </button>
          {editingId && (
            <button type="button" className="adm-secondary-button" onClick={resetForm}>
              Hủy sửa
            </button>
          )}
        </div>
      </form>

      <div className="adm-card">
        <div className="adm-form-field">
          <label htmlFor="drugSearch">Tìm thuốc</label>
          <input
            id="drugSearch"
            type="text"
            placeholder="Nhập tên thuốc hoặc hoạt chất..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <label className="adm-checkbox">
          <input
            type="checkbox"
            checked={lowOnly}
            onChange={(event) => setLowOnly(event.target.checked)}
          />
          Chỉ hiện thuốc sắp hết (tồn kho từ 10 trở xuống)
        </label>

        <table className="adm-table">
          <thead>
            <tr>
              <th>Mã</th>
              <th>Tên thuốc</th>
              <th>Hoạt chất / Nhóm</th>
              <th>Tồn kho</th>
              <th>Trạng thái</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan="6">Không có thuốc nào phù hợp.</td>
              </tr>
            )}

            {filtered.map((drug) => (
              <tr key={drug.id}>
                <td>{drug.id}</td>
                <td>
                  {drug.name}
                  <br />
                  <span className="adm-muted">Hàm lượng {drug.strength}</span>
                </td>
                <td>
                  {drug.ingredient}
                  <br />
                  <span className="adm-muted">{drug.group}</span>
                </td>
                <td>
                  {drug.stock} {drug.unit}
                  {drug.stock <= 10 && <div className="adm-error-text">Sắp hết</div>}
                </td>
                <td>
                  <span className={`adm-tag ${drug.active ? "Active" : "Inactive"}`}>
                    {drug.active ? "Đang dùng" : "Ngừng sử dụng"}
                  </span>
                </td>
                <td>
                  <div className="adm-actions">
                    <button type="button" className="adm-secondary-button" onClick={() => handleEdit(drug)}>
                      Sửa
                    </button>
                    <button type="button" className="adm-secondary-button" onClick={() => handleToggle(drug)}>
                      {drug.active ? "Ngừng sử dụng" : "Dùng lại"}
                    </button>
                    <button type="button" className="adm-danger-button" onClick={() => handleDelete(drug)}>
                      Xóa
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

/* ---------- Quản lý hồ sơ bác sĩ và lịch làm việc ---------- */

const emptyDoctorForm = {
  name: "",
  specialtyId: "",
  title: "",
  experience: 0,
  degree: "",
  active: true,
};

function DoctorsView({
  doctors,
  setDoctors,
  specialties,
  schedules,
  setSchedules,
  appointments,
}) {
  const [tab, setTab] = useState("profile");

  // Hồ sơ bác sĩ
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyDoctorForm);

  // Lịch làm việc
  const [sDoctor, setSDoctor] = useState("");
  const [sDate, setSDate] = useState(addDays(1));
  const [sShift, setSShift] = useState("morning");
  const [sRoom, setSRoom] = useState(rooms[0]);

  const specialtyName = (id) =>
    specialties.find((item) => item.id === id)?.name || "";
  const doctorName = (id) =>
    doctors.find((item) => item.id === id)?.name || "";

  const setField = (field) => (event) =>
    setForm({ ...form, [field]: event.target.value });

  function resetForm() {
    setEditingId(null);
    setForm(emptyDoctorForm);
  }

  function handleEdit(doctor) {
    setEditingId(doctor.id);
    setForm({
      name: doctor.name,
      specialtyId: doctor.specialtyId,
      title: doctor.title,
      experience: doctor.experience,
      degree: doctor.degree,
      active: doctor.active,
    });
  }

  function handleSaveDoctor(event) {
    event.preventDefault();

    if (
      form.name.trim() === "" ||
      form.specialtyId === "" ||
      form.title.trim() === "" ||
      form.degree.trim() === ""
    ) {
      alert("Vui lòng nhập đầy đủ họ tên, chuyên khoa, chức danh và bằng cấp.");
      return;
    }

    if (Number(form.experience) < 0 || form.experience === "") {
      alert("Số năm kinh nghiệm không hợp lệ.");
      return;
    }

    const data = {
      name: form.name.trim(),
      specialtyId: form.specialtyId,
      title: form.title.trim(),
      experience: Number(form.experience),
      degree: form.degree.trim(),
      active: form.active,
    };

    if (editingId) {
      setDoctors((list) =>
        list.map((d) => (d.id === editingId ? { ...d, ...data } : d))
      );
    } else {
      setDoctors((list) => [...list, { id: nextId("BS", list, 3), ...data }]);
    }

    resetForm();
  }

  function handleToggleDoctor(doctor) {
    setDoctors((list) =>
      list.map((d) => (d.id === doctor.id ? { ...d, active: !d.active } : d))
    );
  }

  function handleAddSchedule(event) {
    event.preventDefault();

    const doctor = doctors.find((d) => d.id === sDoctor);

    if (!doctor) {
      alert("Vui lòng chọn bác sĩ.");
      return;
    }

    // Chỉ bác sĩ đang hoạt động mới được phân lịch
    if (!doctor.active) {
      alert("Bác sĩ đang ngừng hoạt động, không thể phân lịch.");
      return;
    }

    if (!sDate) {
      alert("Vui lòng chọn ngày làm việc.");
      return;
    }

    const sameDoctor = schedules.some(
      (s) => s.doctorId === sDoctor && s.date === sDate && s.shift === sShift
    );

    if (sameDoctor) {
      alert("Bác sĩ đã có lịch làm việc trong ca này (trùng thời gian).");
      return;
    }

    const sameRoom = schedules.find(
      (s) => s.room === sRoom && s.date === sDate && s.shift === sShift
    );

    if (sameRoom) {
      alert(`Phòng ${sRoom} đã được ${doctorName(sameRoom.doctorId)} sử dụng trong ca này.`);
      return;
    }

    setSchedules((list) => [
      ...list,
      { id: nextId("LV", list), doctorId: sDoctor, date: sDate, shift: sShift, room: sRoom },
    ]);
  }

  function handleDeleteSchedule(schedule) {
    const hasAppointment = appointments.some(
      (a) =>
        a.doctorId === schedule.doctorId &&
        a.date === schedule.date &&
        a.status === "DaXacNhan" &&
        isWithinShift(a.time, schedule.shift)
    );

    if (hasAppointment) {
      alert("Ca làm việc này đã có lịch hẹn được xác nhận. Hãy điều phối lịch hẹn trước khi xóa.");
      return;
    }

    if (!window.confirm("Xóa ca làm việc này?")) return;

    setSchedules((list) => list.filter((s) => s.id !== schedule.id));
  }

  const activeSpecialties = specialties.filter((s) => s.active);
  const sortedSchedules = [...schedules].sort((a, b) =>
    (a.date + a.shift).localeCompare(b.date + b.shift)
  );

  return (
    <>
      <div className="adm-heading">
        <h1>Quản lý bác sĩ</h1>
        <p>Hồ sơ bác sĩ và lịch làm việc</p>
      </div>

      <div className="adm-tabs">
        <button
          type="button"
          className={`adm-tab ${tab === "profile" ? "active" : ""}`}
          onClick={() => setTab("profile")}
        >
          Hồ sơ bác sĩ
        </button>
        <button
          type="button"
          className={`adm-tab ${tab === "schedule" ? "active" : ""}`}
          onClick={() => setTab("schedule")}
        >
          Lịch làm việc
        </button>
      </div>

      {tab === "profile" && (
        <>
          <form className="adm-card" onSubmit={handleSaveDoctor}>
            <h2>{editingId ? `Sửa hồ sơ ${editingId}` : "Thêm bác sĩ"}</h2>

            <div className="adm-grid-3">
              <div className="adm-form-field">
                <label htmlFor="dcName">Họ và tên</label>
                <input id="dcName" type="text" value={form.name} onChange={setField("name")} />
              </div>

              <div className="adm-form-field">
                <label htmlFor="dcSpec">Chuyên khoa</label>
                <select id="dcSpec" value={form.specialtyId} onChange={setField("specialtyId")}>
                  <option value="">-- Chọn chuyên khoa --</option>
                  {activeSpecialties.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="adm-form-field">
                <label htmlFor="dcTitle">Chức danh</label>
                <input id="dcTitle" type="text" placeholder="VD: Thạc sĩ" value={form.title} onChange={setField("title")} />
              </div>

              <div className="adm-form-field">
                <label htmlFor="dcExp">Kinh nghiệm (năm)</label>
                <input id="dcExp" type="number" min="0" value={form.experience} onChange={setField("experience")} />
              </div>

              <div className="adm-form-field">
                <label htmlFor="dcDegree">Bằng cấp</label>
                <input id="dcDegree" type="text" value={form.degree} onChange={setField("degree")} />
              </div>

              <div className="adm-form-field">
                <label htmlFor="dcActive">Trạng thái</label>
                <select
                  id="dcActive"
                  value={form.active ? "1" : "0"}
                  onChange={(event) =>
                    setForm({ ...form, active: event.target.value === "1" })
                  }
                >
                  <option value="1">Hoạt động</option>
                  <option value="0">Ngừng hoạt động</option>
                </select>
              </div>
            </div>

            <div className="adm-actions">
              <button type="submit" className="adm-primary-button">
                {editingId ? "Lưu thay đổi" : "Thêm bác sĩ"}
              </button>
              {editingId && (
                <button type="button" className="adm-secondary-button" onClick={resetForm}>
                  Hủy sửa
                </button>
              )}
            </div>
          </form>

          <div className="adm-card">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Mã</th>
                  <th>Bác sĩ</th>
                  <th>Chuyên khoa</th>
                  <th>Kinh nghiệm</th>
                  <th>Trạng thái</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {doctors.map((doctor) => (
                  <tr key={doctor.id}>
                    <td>{doctor.id}</td>
                    <td>
                      {doctor.name}
                      <br />
                      <span className="adm-muted">
                        {doctor.title} · {doctor.degree}
                      </span>
                    </td>
                    <td>{specialtyName(doctor.specialtyId)}</td>
                    <td>{doctor.experience} năm</td>
                    <td>
                      <span className={`adm-tag ${doctor.active ? "Active" : "Inactive"}`}>
                        {doctor.active ? "Hoạt động" : "Ngừng hoạt động"}
                      </span>
                    </td>
                    <td>
                      <div className="adm-actions">
                        <button type="button" className="adm-secondary-button" onClick={() => handleEdit(doctor)}>
                          Sửa
                        </button>
                        <button type="button" className="adm-secondary-button" onClick={() => handleToggleDoctor(doctor)}>
                          {doctor.active ? "Ngừng hoạt động" : "Kích hoạt"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "schedule" && (
        <>
          <form className="adm-card" onSubmit={handleAddSchedule}>
            <h2>Thiết lập lịch làm việc</h2>

            <div className="adm-row">
              <div className="adm-form-field">
                <label htmlFor="scDoctor">Bác sĩ</label>
                <select id="scDoctor" value={sDoctor} onChange={(event) => setSDoctor(event.target.value)}>
                  <option value="">-- Chọn bác sĩ --</option>
                  {doctors
                    .filter((d) => d.active)
                    .map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                </select>
              </div>

              <div className="adm-form-field">
                <label htmlFor="scDate">Ngày</label>
                <input id="scDate" type="date" min={today} value={sDate} onChange={(event) => setSDate(event.target.value)} />
              </div>

              <div className="adm-form-field">
                <label htmlFor="scShift">Ca làm việc</label>
                <select id="scShift" value={sShift} onChange={(event) => setSShift(event.target.value)}>
                  {Object.entries(shifts).map(([key, shift]) => (
                    <option key={key} value={key}>
                      {shift.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="adm-form-field">
                <label htmlFor="scRoom">Phòng khám</label>
                <select id="scRoom" value={sRoom} onChange={(event) => setSRoom(event.target.value)}>
                  {rooms.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </div>

              <button type="submit" className="adm-primary-button">
                Thêm lịch
              </button>
            </div>
          </form>

          <div className="adm-card">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Ngày</th>
                  <th>Ca</th>
                  <th>Bác sĩ</th>
                  <th>Phòng</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {sortedSchedules.length === 0 && (
                  <tr>
                    <td colSpan="5">Chưa có lịch làm việc nào.</td>
                  </tr>
                )}

                {sortedSchedules.map((s) => (
                  <tr key={s.id}>
                    <td>{formatDate(s.date)}</td>
                    <td>{shifts[s.shift].label}</td>
                    <td>{doctorName(s.doctorId)}</td>
                    <td>{s.room}</td>
                    <td>
                      <button type="button" className="adm-danger-button" onClick={() => handleDeleteSchedule(s)}>
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}

/* ---------- Quản lý tài khoản ---------- */

const emptyAccountForm = { fullName: "", username: "", email: "", role: "Nhân viên" };

function AccountsView({ accounts, setAccounts }) {
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyAccountForm);

  const setField = (field) => (event) =>
    setForm({ ...form, [field]: event.target.value });

  function resetForm() {
    setEditingId(null);
    setForm(emptyAccountForm);
  }

  function handleEdit(account) {
    setEditingId(account.id);
    setForm({
      fullName: account.fullName,
      username: account.username,
      email: account.email,
      role: account.role,
    });
  }

  function handleSave(event) {
    event.preventDefault();

    if (
      form.fullName.trim() === "" ||
      form.username.trim() === "" ||
      form.email.trim() === ""
    ) {
      alert("Vui lòng nhập đầy đủ họ tên, tên đăng nhập và email.");
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      alert("Email không đúng định dạng.");
      return;
    }

    // Username / email phải là duy nhất
    const usernameExists = accounts.some(
      (a) =>
        a.id !== editingId &&
        a.username.toLowerCase() === form.username.trim().toLowerCase()
    );
    const emailExists = accounts.some(
      (a) =>
        a.id !== editingId &&
        a.email.toLowerCase() === form.email.trim().toLowerCase()
    );

    if (usernameExists) {
      alert("Tên đăng nhập đã tồn tại.");
      return;
    }

    if (emailExists) {
      alert("Email đã được sử dụng.");
      return;
    }

    const data = {
      fullName: form.fullName.trim(),
      username: form.username.trim(),
      email: form.email.trim(),
      role: form.role,
    };

    if (editingId) {
      setAccounts((list) =>
        list.map((a) => (a.id === editingId ? { ...a, ...data } : a))
      );
    } else {
      setAccounts((list) => [
        ...list,
        { id: nextId("TK", list), ...data, active: true },
      ]);
      alert("Đã tạo tài khoản. Thông tin đăng nhập sẽ được gửi qua email khi hệ thống được kết nối.");
    }

    resetForm();
  }

  function handleToggle(account) {
    // Không khóa quản trị viên cuối cùng
    if (account.active && account.role === "Quản trị viên") {
      const activeAdmins = accounts.filter(
        (a) => a.role === "Quản trị viên" && a.active
      ).length;

      if (activeAdmins <= 1) {
        alert("Không thể khóa tài khoản quản trị viên cuối cùng.");
        return;
      }
    }

    const action = account.active ? "khóa" : "mở khóa";

    if (!window.confirm(`Bạn có chắc muốn ${action} tài khoản ${account.username}?`)) {
      return;
    }

    setAccounts((list) =>
      list.map((a) => (a.id === account.id ? { ...a, active: !a.active } : a))
    );
  }

  return (
    <>
      <div className="adm-heading">
        <h1>Quản lý tài khoản</h1>
        <p>Tài khoản được khóa hoặc mở khóa, không xóa để giữ lịch sử hoạt động</p>
      </div>

      <form className="adm-card" onSubmit={handleSave}>
        <h2>{editingId ? `Sửa tài khoản ${editingId}` : "Tạo tài khoản"}</h2>

        <div className="adm-grid-2">
          <div className="adm-form-field">
            <label htmlFor="acName">Họ và tên</label>
            <input id="acName" type="text" value={form.fullName} onChange={setField("fullName")} />
          </div>

          <div className="adm-form-field">
            <label htmlFor="acUser">Tên đăng nhập</label>
            <input id="acUser" type="text" value={form.username} onChange={setField("username")} />
          </div>

          <div className="adm-form-field">
            <label htmlFor="acEmail">Email</label>
            <input id="acEmail" type="text" value={form.email} onChange={setField("email")} />
          </div>

          <div className="adm-form-field">
            <label htmlFor="acRole">Vai trò</label>
            <select id="acRole" value={form.role} onChange={setField("role")}>
              {accountRoles.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="adm-actions">
          <button type="submit" className="adm-primary-button">
            {editingId ? "Lưu thay đổi" : "Tạo tài khoản"}
          </button>
          {editingId && (
            <button type="button" className="adm-secondary-button" onClick={resetForm}>
              Hủy sửa
            </button>
          )}
        </div>
      </form>

      <div className="adm-card">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Mã</th>
              <th>Họ tên</th>
              <th>Đăng nhập / Email</th>
              <th>Vai trò</th>
              <th>Trạng thái</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((account) => (
              <tr key={account.id}>
                <td>{account.id}</td>
                <td>{account.fullName}</td>
                <td>
                  {account.username}
                  <br />
                  <span className="adm-muted">{account.email}</span>
                </td>
                <td>{account.role}</td>
                <td>
                  <span className={`adm-tag ${account.active ? "Active" : "Inactive"}`}>
                    {account.active ? "Hoạt động" : "Đã khóa"}
                  </span>
                </td>
                <td>
                  <div className="adm-actions">
                    <button type="button" className="adm-secondary-button" onClick={() => handleEdit(account)}>
                      Sửa
                    </button>
                    <button
                      type="button"
                      className={account.active ? "adm-danger-button" : "adm-primary-button"}
                      onClick={() => handleToggle(account)}
                    >
                      {account.active ? "Khóa" : "Mở khóa"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

/* ---------- Phân quyền truy cập ---------- */

function clonePermissions(rolePermissions) {
  const copy = {};
  Object.keys(rolePermissions).forEach((feature) => {
    copy[feature] = { ...rolePermissions[feature] };
  });
  return copy;
}

function PermissionsView({ permissions, setPermissions }) {
  const [role, setRole] = useState(permissionRoles[1]);
  const [draft, setDraft] = useState(clonePermissions(permissions[permissionRoles[1]]));

  const isAdminRole = role === "Quản trị viên";

  function handleRoleChange(event) {
    const newRole = event.target.value;
    setRole(newRole);
    setDraft(clonePermissions(permissions[newRole]));
  }

  function handleToggle(feature, action) {
    setDraft({
      ...draft,
      [feature]: { ...draft[feature], [action]: !draft[feature][action] },
    });
  }

  function handleSave() {
    setPermissions({ ...permissions, [role]: draft });
    alert(`Đã lưu phân quyền cho vai trò ${role}. Quyền mới áp dụng cho các tài khoản thuộc vai trò này.`);
  }

  return (
    <>
      <div className="adm-heading">
        <h1>Phân quyền truy cập</h1>
        <p>Chọn vai trò và thiết lập quyền theo từng chức năng</p>
      </div>

      <div className="adm-card">
        <div className="adm-form-field">
          <label htmlFor="permRole">Vai trò</label>
          <select id="permRole" value={role} onChange={handleRoleChange}>
            {permissionRoles.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </div>

        {isAdminRole && (
          <div className="adm-notice">
            Quản trị viên luôn có toàn quyền, không thể chỉnh sửa.
          </div>
        )}

        <table className="adm-table">
          <thead>
            <tr>
              <th>Chức năng</th>
              {permissionActions.map(([key, label]) => (
                <th key={key}>{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {permissionFeatures.map((feature) => (
              <tr key={feature}>
                <td>{feature}</td>
                {permissionActions.map(([key]) => (
                  <td key={key}>
                    <input
                      type="checkbox"
                      checked={draft[feature][key]}
                      disabled={isAdminRole}
                      onChange={() => handleToggle(feature, key)}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        {!isAdminRole && (
          <button type="button" className="adm-primary-button" onClick={handleSave}>
            Lưu phân quyền
          </button>
        )}
      </div>
    </>
  );
}

export default Admin;

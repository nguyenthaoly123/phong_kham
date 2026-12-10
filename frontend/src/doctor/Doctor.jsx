import { useState } from "react";
import html2pdf from "html2pdf.js";
import "./Doctor.css";

/* ---------- Dữ liệu mẫu (demo, chưa lưu vào database) ---------- */

const doctorInfo = {
  name: "BS. Nguyễn Văn An",
  initials: "NA",
  specialty: "Nội tổng quát",
};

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

const today = addDays(0);

// status: ChoKham | DangKham | HoanThanh | CanDoiLich
const initialAppointments = [
  {
    id: "CK001",
    patientId: "BN001",
    patient: "Trần Thị Mai",
    phone: "0901234567",
    date: today,
    time: "08:00",
    reason: "Ho kéo dài, sốt nhẹ",
    status: "ChoKham",
    record: null,
  },
  {
    id: "CK002",
    patientId: "BN002",
    patient: "Lê Văn Hùng",
    phone: "0912345678",
    date: today,
    time: "09:00",
    reason: "Đau dạ dày",
    status: "ChoKham",
    record: null,
  },
  {
    id: "CK003",
    patientId: "BN003",
    patient: "Phạm Thu Hà",
    phone: "0987654321",
    date: today,
    time: "14:00",
    reason: "Đau đầu, mất ngủ",
    status: "ChoKham",
    record: null,
  },
  {
    id: "CK004",
    patientId: "BN001",
    patient: "Trần Thị Mai",
    phone: "0901234567",
    date: addDays(3),
    time: "08:30",
    reason: "Tái khám",
    status: "ChoKham",
    record: null,
  },
];

const initialDrugs = [
  { id: "T01", name: "Paracetamol 500mg", ingredient: "Paracetamol", unit: "Viên", stock: 200 },
  { id: "T02", name: "Amoxicillin 500mg", ingredient: "Amoxicillin", unit: "Viên", stock: 60 },
  { id: "T03", name: "Omeprazol 20mg", ingredient: "Omeprazol", unit: "Viên", stock: 10 },
  { id: "T04", name: "Siro ho Prospan", ingredient: "Cao lá thường xuân", unit: "Chai", stock: 15 },
];

// Lịch sử khám cũ theo mã bệnh nhân
const oldHistory = {
  BN001: [
    {
      date: "2026-08-12",
      diagnosis: "Viêm họng cấp",
      medicines: "Amoxicillin 500mg x 15 viên; Paracetamol 500mg x 10 viên",
    },
  ],
  BN002: [
    {
      date: "2026-06-03",
      diagnosis: "Viêm dạ dày",
      medicines: "Omeprazol 20mg x 14 viên",
    },
  ],
};

const clsTypes = ["Xét nghiệm máu", "X-Quang", "Siêu âm"];

const shifts = {
  morning: { label: "Ca sáng (07:00 - 12:00)", start: "07:00" },
  afternoon: { label: "Ca chiều (13:00 - 17:00)", start: "13:00" },
};

const statusText = {
  ChoKham: "Chờ khám",
  DangKham: "Đang khám",
  HoanThanh: "Hoàn thành",
  CanDoiLich: "Cần dời lịch",
};

function createEmptyRecord(appointment) {
  return {
    symptoms: appointment.reason || "",
    pulse: "",
    bloodPressure: "",
    temperature: "",
    cls: [],
    diagnosis: "",
    advice: "",
    saved: false,
    prescription: [],
  };
}

/* ---------- Trang chính ---------- */

function Doctor({ onLogout }) {
  const [view, setView] = useState("schedule"); // schedule | waiting | exam
  const [appointments, setAppointments] = useState(initialAppointments);
  const [drugs, setDrugs] = useState(initialDrugs);
  const [busyList, setBusyList] = useState([]);
  const [currentId, setCurrentId] = useState(null);

  const currentAppointment = appointments.find(
    (item) => item.id === currentId
  );

  function updateAppointment(id, patch) {
    setAppointments((list) =>
      list.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }

  // Mỗi thời điểm bác sĩ chỉ được khám 1 bệnh nhân
  function handleStartExam(id) {
    const running = appointments.find(
      (item) => item.status === "DangKham" && item.id !== id
    );

    if (running) {
      alert(
        `Bạn đang khám bệnh nhân ${running.patient}. Vui lòng hoàn tất ca này trước.`
      );
      return;
    }

    updateAppointment(id, { status: "DangKham" });
    setCurrentId(id);
    setView("exam");
  }

  function handleContinueExam(id) {
    setCurrentId(id);
    setView("exam");
  }

  // Hoàn tất: trừ kho, đổi trạng thái, khóa bệnh án
  function handleFinishExam(id, prescription) {
    setDrugs((list) =>
      list.map((drug) => {
        const used = prescription
          .filter((line) => line.drugId === drug.id)
          .reduce((sum, line) => sum + line.total, 0);

        return used ? { ...drug, stock: drug.stock - used } : drug;
      })
    );

    updateAppointment(id, { status: "HoanThanh" });
    alert("Đã hoàn tất ca khám. Bệnh án đã được khóa chỉnh sửa.");
  }

  function handleAddBusy(date, shift) {
    if (!date) {
      alert("Vui lòng chọn ngày báo bận.");
      return;
    }

    // Báo bận phải trước tối thiểu 24 giờ
    const hours =
      (new Date(`${date}T${shifts[shift].start}`) - new Date()) / 36e5;

    if (hours < 24) {
      alert("Báo bận phải thực hiện trước ít nhất 24 giờ.");
      return;
    }

    const affected = appointments.filter(
      (item) =>
        item.date === date &&
        item.status === "ChoKham" &&
        (shift === "morning" ? item.time < "12:00" : item.time >= "12:00")
    );

    setBusyList((list) => [...list, { date, shift }]);
    affected.forEach((item) =>
      updateAppointment(item.id, { status: "CanDoiLich" })
    );

    alert(
      affected.length > 0
        ? `Đã báo bận. Có ${affected.length} lịch hẹn bị ảnh hưởng, hệ thống sẽ thông báo cho bệnh nhân dời hoặc hủy lịch.`
        : "Đã báo bận. Không có lịch hẹn nào bị ảnh hưởng."
    );
  }

  return (
    <div className="doc-page">
      <header className="doc-header">
        <div className="doc-logo">Phòng khám An Tâm</div>

        <nav className="doc-nav">
          <button
            type="button"
            className={`doc-nav-link ${view === "schedule" ? "active" : ""}`}
            onClick={() => setView("schedule")}
          >
            Lịch biểu
          </button>

          <button
            type="button"
            className={`doc-nav-link ${view === "waiting" ? "active" : ""}`}
            onClick={() => setView("waiting")}
          >
            Danh sách chờ
          </button>

          <button
            type="button"
            className={`doc-nav-link ${view === "exam" ? "active" : ""}`}
            onClick={() => currentAppointment && setView("exam")}
            disabled={!currentAppointment}
          >
            Khám bệnh
          </button>

          <button
            type="button"
            className="doc-nav-link"
            onClick={() => onLogout?.()}
          >
            Đăng xuất
          </button>

          <div className="doc-avatar" title={doctorInfo.name}>
            {doctorInfo.initials}
          </div>
        </nav>
      </header>

      <main className="doc-container">
        {view === "schedule" && (
          <ScheduleView
            appointments={appointments}
            busyList={busyList}
            onAddBusy={handleAddBusy}
          />
        )}

        {view === "waiting" && (
          <WaitingView
            appointments={appointments}
            onStart={handleStartExam}
            onContinue={handleContinueExam}
          />
        )}

        {view === "exam" && currentAppointment && (
          <ExamView
            key={currentAppointment.id}
            appointment={currentAppointment}
            allAppointments={appointments}
            drugs={drugs}
            onUpdate={updateAppointment}
            onFinish={handleFinishExam}
            onBack={() => setView("waiting")}
          />
        )}
      </main>
    </div>
  );
}

/* ---------- Lịch biểu & báo bận ---------- */

function ScheduleView({ appointments, busyList, onAddBusy }) {
  const [busyDate, setBusyDate] = useState(addDays(2));
  const [busyShift, setBusyShift] = useState("morning");

  const todayList = appointments
    .filter((item) => item.date === today)
    .sort((a, b) => a.time.localeCompare(b.time));

  return (
    <>
      <div className="doc-heading">
        <h1>Lịch biểu hôm nay</h1>
        <p>
          {formatDate(today)} · Tổng số ca được phân công:{" "}
          <strong>{todayList.length}</strong>
        </p>
      </div>

      <div className="doc-card">
        <table className="doc-table">
          <thead>
            <tr>
              <th>Giờ</th>
              <th>Bệnh nhân</th>
              <th>Lý do khám</th>
              <th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {todayList.length === 0 && (
              <tr>
                <td colSpan="4">Hôm nay chưa có ca khám nào.</td>
              </tr>
            )}

            {todayList.map((item) => (
              <tr key={item.id}>
                <td>{item.time}</td>
                <td>{item.patient}</td>
                <td>{item.reason}</td>
                <td>
                  <span className={`doc-tag ${item.status}`}>
                    {statusText[item.status]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="doc-card">
        <h2>Đăng ký lịch / báo bận</h2>
        <p className="doc-muted">
          Báo bận phải thực hiện trước ít nhất 24 giờ để hệ thống kịp thông báo
          dời hoặc hủy lịch cho bệnh nhân.
        </p>

        <div className="doc-row">
          <div className="doc-form-field">
            <label htmlFor="busyDate">Ngày bận</label>
            <input
              id="busyDate"
              type="date"
              min={addDays(1)}
              value={busyDate}
              onChange={(event) => setBusyDate(event.target.value)}
            />
          </div>

          <div className="doc-form-field">
            <label htmlFor="busyShift">Ca làm việc</label>
            <select
              id="busyShift"
              value={busyShift}
              onChange={(event) => setBusyShift(event.target.value)}
            >
              {Object.entries(shifts).map(([key, shift]) => (
                <option key={key} value={key}>
                  {shift.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="doc-primary-button"
            onClick={() => onAddBusy(busyDate, busyShift)}
          >
            Báo bận
          </button>
        </div>

        {busyList.length > 0 && (
          <ul className="doc-busy-list">
            {busyList.map((busy, index) => (
              <li key={index}>
                {formatDate(busy.date)} - {shifts[busy.shift].label}
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

/* ---------- Danh sách chờ khám ---------- */

function WaitingView({ appointments, onStart, onContinue }) {
  const waitingList = appointments
    .filter(
      (item) =>
        item.date === today &&
        (item.status === "ChoKham" || item.status === "DangKham")
    )
    .sort((a, b) => a.time.localeCompare(b.time));

  return (
    <>
      <div className="doc-heading">
        <h1>Danh sách chờ khám</h1>
        <p>Bệnh nhân hôm nay, sắp xếp theo khung giờ hẹn</p>
      </div>

      <div className="doc-list">
        {waitingList.length > 0 ? (
          waitingList.map((item) => (
            <article className="doc-patient-card" key={item.id}>
              <div className="doc-patient-info">
                <div className="doc-avatar large">
                  {item.patient.split(" ").pop().charAt(0)}
                </div>

                <div>
                  <h2>{item.patient}</h2>
                  <p>
                    {item.phone} · Giờ hẹn {item.time}
                  </p>
                  <span className="doc-reason">{item.reason}</span>
                </div>
              </div>

              {item.status === "ChoKham" ? (
                <button
                  type="button"
                  className="doc-primary-button"
                  onClick={() => onStart(item.id)}
                >
                  Bắt đầu khám
                </button>
              ) : (
                <button
                  type="button"
                  className="doc-secondary-button"
                  onClick={() => onContinue(item.id)}
                >
                  Đang khám - tiếp tục
                </button>
              )}
            </article>
          ))
        ) : (
          <div className="doc-empty">
            <h3>Không có bệnh nhân đang chờ</h3>
            <p>Các ca khám mới sẽ xuất hiện ở đây.</p>
          </div>
        )}
      </div>
    </>
  );
}

/* ---------- Màn hình khám bệnh ---------- */

const examTabs = [
  ["history", "Lịch sử y tế"],
  ["exam", "Thăm khám"],
  ["cls", "Cận lâm sàng"],
  ["conclusion", "Kết luận & Bệnh án"],
  ["rx", "Kê đơn thuốc"],
];

function ExamView({
  appointment,
  allAppointments,
  drugs,
  onUpdate,
  onFinish,
  onBack,
}) {
  const [tab, setTab] = useState("exam");

  const record = appointment.record ?? createEmptyRecord(appointment);
  const locked = appointment.status === "HoanThanh";

  function setRecord(patch) {
    onUpdate(appointment.id, { record: { ...record, ...patch } });
  }

  return (
    <>
      <div className="doc-heading">
        <button type="button" className="doc-back-button" onClick={onBack}>
          ← Quay lại danh sách chờ
        </button>

        <h1>Khám bệnh: {appointment.patient}</h1>
        <p>
          Mã BN: {appointment.patientId} · SĐT: {appointment.phone} · Giờ hẹn:{" "}
          {appointment.time}
        </p>
      </div>

      {locked && (
        <div className="doc-notice">
          Ca khám đã hoàn tất, bệnh án đã bị khóa chỉnh sửa.
        </div>
      )}

      <div className="doc-tabs">
        {examTabs.map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`doc-tab ${tab === key ? "active" : ""}`}
            onClick={() => setTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="doc-card">
        {tab === "history" && (
          <HistoryTab
            appointment={appointment}
            allAppointments={allAppointments}
          />
        )}

        {tab === "exam" && (
          <ExamTab record={record} setRecord={setRecord} locked={locked} />
        )}

        {tab === "cls" && (
          <ClsTab record={record} setRecord={setRecord} locked={locked} />
        )}

        {tab === "conclusion" && (
          <ConclusionTab
            record={record}
            setRecord={setRecord}
            locked={locked}
          />
        )}

        {tab === "rx" && (
          <PrescriptionTab
            appointment={appointment}
            record={record}
            setRecord={setRecord}
            locked={locked}
            drugs={drugs}
            onFinish={onFinish}
          />
        )}
      </div>
    </>
  );
}

/* Tab 1: Lịch sử y tế */
function HistoryTab({ appointment, allAppointments }) {
  const [picked, setPicked] = useState(null);

  const done = allAppointments
    .filter(
      (item) =>
        item.patientId === appointment.patientId &&
        item.status === "HoanThanh" &&
        item.id !== appointment.id
    )
    .map((item) => ({
      date: item.date,
      diagnosis: item.record?.diagnosis,
      medicines: item.record?.prescription
        .map((line) => `${line.name} x ${line.total} ${line.unit}`)
        .join("; "),
    }));

  const list = [...(oldHistory[appointment.patientId] || []), ...done];

  if (list.length === 0) {
    return <p>Bệnh nhân chưa có lịch sử khám.</p>;
  }

  return (
    <>
      <p>Chọn ngày khám để xem chi tiết:</p>

      <div className="doc-row">
        {list.map((item, index) => (
          <button
            key={index}
            type="button"
            className={
              picked === index ? "doc-primary-button" : "doc-secondary-button"
            }
            onClick={() => setPicked(index)}
          >
            {formatDate(item.date)}
          </button>
        ))}
      </div>

      {picked !== null && (
        <div className="doc-detail-box">
          <p>
            <strong>Chẩn đoán:</strong> {list[picked].diagnosis}
          </p>
          <p>
            <strong>Đơn thuốc:</strong>{" "}
            {list[picked].medicines || "Không kê đơn"}
          </p>
        </div>
      )}
    </>
  );
}

/* Tab 2: Thăm khám */
function ExamTab({ record, setRecord, locked }) {
  return (
    <>
      <div className="doc-form-field">
        <label htmlFor="symptoms">Triệu chứng</label>
        <textarea
          id="symptoms"
          rows={4}
          disabled={locked}
          value={record.symptoms}
          onChange={(event) => setRecord({ symptoms: event.target.value })}
        />
      </div>

      <div className="doc-grid-3">
        <div className="doc-form-field">
          <label htmlFor="pulse">Nhịp tim (lần/phút)</label>
          <input
            id="pulse"
            type="text"
            disabled={locked}
            value={record.pulse}
            onChange={(event) => setRecord({ pulse: event.target.value })}
          />
        </div>

        <div className="doc-form-field">
          <label htmlFor="bp">Huyết áp (mmHg)</label>
          <input
            id="bp"
            type="text"
            placeholder="120/80"
            disabled={locked}
            value={record.bloodPressure}
            onChange={(event) =>
              setRecord({ bloodPressure: event.target.value })
            }
          />
        </div>

        <div className="doc-form-field">
          <label htmlFor="temp">Nhiệt độ (°C)</label>
          <input
            id="temp"
            type="text"
            disabled={locked}
            value={record.temperature}
            onChange={(event) =>
              setRecord({ temperature: event.target.value })
            }
          />
        </div>
      </div>
    </>
  );
}

/* Tab 3: Cận lâm sàng */
function ClsTab({ record, setRecord, locked }) {
  const [type, setType] = useState(clsTypes[0]);
  const [note, setNote] = useState("");
  const [results, setResults] = useState({});

  function handleSend() {
    const item = {
      id: Date.now(),
      type,
      note,
      result: "",
      status: "ChoKetQua",
    };

    setRecord({ cls: [...record.cls, item] });
    setNote("");
  }

  // Giả lập phòng chức năng trả kết quả
  function handleReceive(id) {
    if (!results[id] || results[id].trim() === "") {
      alert("Vui lòng nhập kết quả trước.");
      return;
    }

    setRecord({
      cls: record.cls.map((item) =>
        item.id === id
          ? { ...item, result: results[id], status: "DaHoanThanh" }
          : item
      ),
    });
  }

  return (
    <>
      {!locked && (
        <div className="doc-row">
          <div className="doc-form-field">
            <label htmlFor="clsType">Loại chỉ định</label>
            <select
              id="clsType"
              value={type}
              onChange={(event) => setType(event.target.value)}
            >
              {clsTypes.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>

          <div className="doc-form-field grow">
            <label htmlFor="clsNote">Yêu cầu kỹ thuật</label>
            <input
              id="clsNote"
              type="text"
              placeholder="Không bắt buộc"
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </div>

          <button
            type="button"
            className="doc-primary-button"
            onClick={handleSend}
          >
            Gửi chỉ định
          </button>
        </div>
      )}

      {record.cls.length === 0 ? (
        <p className="doc-muted">
          Chưa có chỉ định nào. Nếu ca khám không cần cận lâm sàng, chuyển sang
          tab Kết luận & Bệnh án.
        </p>
      ) : (
        <table className="doc-table">
          <thead>
            <tr>
              <th>Loại</th>
              <th>Yêu cầu</th>
              <th>Trạng thái</th>
              <th>Kết quả</th>
            </tr>
          </thead>
          <tbody>
            {record.cls.map((item) => (
              <tr key={item.id}>
                <td>{item.type}</td>
                <td>{item.note}</td>
                <td>
                  <span className={`doc-tag ${item.status}`}>
                    {item.status === "ChoKetQua"
                      ? "Chờ kết quả"
                      : "Đã có kết quả"}
                  </span>
                </td>
                <td>
                  {item.status === "DaHoanThanh"
                    ? item.result
                    : !locked && (
                        <div className="doc-row tight">
                          <input
                            type="text"
                            placeholder="Kết quả trả về"
                            value={results[item.id] || ""}
                            onChange={(event) =>
                              setResults({
                                ...results,
                                [item.id]: event.target.value,
                              })
                            }
                          />
                          <button
                            type="button"
                            className="doc-secondary-button"
                            onClick={() => handleReceive(item.id)}
                          >
                            Nhận kết quả
                          </button>
                        </div>
                      )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

/* Tab 4: Kết luận & Bệnh án */
function ConclusionTab({ record, setRecord, locked }) {
  function handleSave() {
    if (record.diagnosis.trim() === "") {
      alert('Vui lòng nhập "Chẩn đoán chính" để lưu bệnh án.');
      return;
    }

    setRecord({ saved: true });
    alert("Đã lưu bệnh án.");
  }

  return (
    <>
      <div className="doc-form-field">
        <label htmlFor="diagnosis">Chẩn đoán chính (bắt buộc)</label>
        <input
          id="diagnosis"
          type="text"
          disabled={locked}
          value={record.diagnosis}
          onChange={(event) =>
            setRecord({ diagnosis: event.target.value, saved: false })
          }
        />
      </div>

      <div className="doc-form-field">
        <label htmlFor="advice">Lời dặn của bác sĩ</label>
        <textarea
          id="advice"
          rows={4}
          disabled={locked}
          value={record.advice}
          onChange={(event) =>
            setRecord({ advice: event.target.value, saved: false })
          }
        />
      </div>

      {!locked && (
        <button
          type="button"
          className="doc-primary-button"
          onClick={handleSave}
        >
          Lưu bệnh án
        </button>
      )}

      {record.saved && <span className="doc-ok"> ✓ Đã lưu bệnh án</span>}
    </>
  );
}

/* Tab 5: Kê đơn thuốc */
function PrescriptionTab({
  appointment,
  record,
  setRecord,
  locked,
  drugs,
  onFinish,
}) {
  const [search, setSearch] = useState("");
  const [selectedDrug, setSelectedDrug] = useState(null);
  const [usage, setUsage] = useState("");
  const [perTime, setPerTime] = useState(1);
  const [timesPerDay, setTimesPerDay] = useState(2);
  const [days, setDays] = useState(5);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);

  // Tải đơn thuốc PDF (giống trang Lịch sử khám của bệnh nhân)
  async function handleDownloadPDF() {
    const element = document.getElementById("prescription-pdf");

    if (!element) return;

    setDownloading(true);

    try {
      await html2pdf()
        .set({
          margin: 10,
          filename: `Don-thuoc-${appointment.patientId}-${appointment.date}.pdf`,
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: {
            scale: 2,
            useCORS: true,
            ignoreElements: (el) => el.classList?.contains("no-pdf"),
          },
          jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        })
        .from(element)
        .save();
    } catch (err) {
      console.error("Lỗi khi tạo PDF:", err);
      alert("Không thể tải PDF. Vui lòng thử lại.");
    } finally {
      setDownloading(false);
    }
  }

  const keyword = search.toLowerCase().trim();
  const foundDrugs =
    keyword === ""
      ? []
      : drugs.filter(
          (drug) =>
            drug.name.toLowerCase().includes(keyword) ||
            drug.ingredient.toLowerCase().includes(keyword)
        );

  // Tổng số lượng = số lượng/lần × số lần/ngày × số ngày
  const total = Number(perTime) * Number(timesPerDay) * Number(days);

  function handleAddLine() {
    setError("");

    if (!selectedDrug) {
      setError("Vui lòng chọn thuốc.");
      return;
    }

    if (!(total > 0)) {
      setError("Số lượng, số lần/ngày và số ngày phải lớn hơn 0.");
      return;
    }

    const alreadyInRx = record.prescription
      .filter((line) => line.drugId === selectedDrug.id)
      .reduce((sum, line) => sum + line.total, 0);

    if (alreadyInRx + total > selectedDrug.stock) {
      setError(
        `Vượt quá tồn kho. ${selectedDrug.name} chỉ còn ${selectedDrug.stock} ${selectedDrug.unit}.`
      );
      return;
    }

    const line = {
      drugId: selectedDrug.id,
      name: selectedDrug.name,
      unit: selectedDrug.unit,
      usage,
      perTime: Number(perTime),
      timesPerDay: Number(timesPerDay),
      days: Number(days),
      total,
    };

    setRecord({ prescription: [...record.prescription, line] });
    setSelectedDrug(null);
    setSearch("");
    setUsage("");
  }

  function handleRemoveLine(index) {
    setRecord({
      prescription: record.prescription.filter((_, i) => i !== index),
    });
  }

  function handleFinish() {
    if (!record.saved) {
      setError(
        "Vui lòng lưu bệnh án (có Chẩn đoán chính) ở tab Kết luận trước khi hoàn tất."
      );
      return;
    }

    if (!window.confirm("Hoàn tất ca khám? Sau đó không thể chỉnh sửa bệnh án.")) {
      return;
    }

    onFinish(appointment.id, record.prescription);
  }

  return (
    <>
      {!locked && (
        <>
          <div className="doc-form-field">
            <label htmlFor="drugSearch">Tìm thuốc trong kho</label>
            <input
              id="drugSearch"
              type="text"
              placeholder="Nhập tên thuốc hoặc hoạt chất..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setSelectedDrug(null);
              }}
            />
          </div>

          {keyword !== "" && foundDrugs.length === 0 && (
            <p className="doc-error">Không có thuốc trong kho.</p>
          )}

          {foundDrugs.map((drug) => (
            <div
              key={drug.id}
              className={`doc-drug-item ${
                selectedDrug?.id === drug.id ? "picked" : ""
              }`}
              onClick={() => setSelectedDrug(drug)}
            >
              {drug.name} · còn {drug.stock} {drug.unit}
            </div>
          ))}

          {selectedDrug && (
            <div className="doc-detail-box">
              <p>
                Đang kê: <strong>{selectedDrug.name}</strong>
              </p>

              <div className="doc-grid-4">
                <div className="doc-form-field">
                  <label htmlFor="usage">Liều dùng</label>
                  <input
                    id="usage"
                    type="text"
                    placeholder="VD: sau ăn"
                    value={usage}
                    onChange={(event) => setUsage(event.target.value)}
                  />
                </div>

                <div className="doc-form-field">
                  <label htmlFor="perTime">Số lượng/lần</label>
                  <input
                    id="perTime"
                    type="number"
                    min="1"
                    value={perTime}
                    onChange={(event) => setPerTime(event.target.value)}
                  />
                </div>

                <div className="doc-form-field">
                  <label htmlFor="timesPerDay">Số lần/ngày</label>
                  <input
                    id="timesPerDay"
                    type="number"
                    min="1"
                    value={timesPerDay}
                    onChange={(event) => setTimesPerDay(event.target.value)}
                  />
                </div>

                <div className="doc-form-field">
                  <label htmlFor="days">Số ngày</label>
                  <input
                    id="days"
                    type="number"
                    min="1"
                    value={days}
                    onChange={(event) => setDays(event.target.value)}
                  />
                </div>
              </div>

              <p>
                Tổng số lượng:{" "}
                <strong>
                  {total || 0} {selectedDrug.unit}
                </strong>
              </p>

              <button
                type="button"
                className="doc-primary-button"
                onClick={handleAddLine}
              >
                Thêm vào đơn
              </button>
            </div>
          )}
        </>
      )}

      {error && <p className="doc-error">{error}</p>}

      <div className="doc-print-area" id="prescription-pdf">
        <h2>ĐƠN THUỐC</h2>
        <p>
          Bệnh nhân: {appointment.patient} ({appointment.patientId}) · Ngày
          khám: {formatDate(appointment.date)}
        </p>
        <p>Chẩn đoán: {record.diagnosis || "(chưa nhập)"}</p>

        <table className="doc-table">
          <thead>
            <tr>
              <th>Thuốc</th>
              <th>Cách dùng</th>
              <th>Tổng</th>
              {!locked && <th className="no-pdf"></th>}
            </tr>
          </thead>
          <tbody>
            {record.prescription.length === 0 && (
              <tr>
                <td colSpan="4">Chưa có thuốc trong đơn.</td>
              </tr>
            )}

            {record.prescription.map((line, index) => (
              <tr key={index}>
                <td>{line.name}</td>
                <td>
                  {line.perTime} {line.unit} × {line.timesPerDay} lần/ngày ×{" "}
                  {line.days} ngày {line.usage && `(${line.usage})`}
                </td>
                <td>
                  {line.total} {line.unit}
                </td>
                {!locked && (
                  <td className="no-pdf">
                    <button
                      type="button"
                      className="doc-secondary-button"
                      onClick={() => handleRemoveLine(index)}
                    >
                      Xóa
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>

        <p>Lời dặn: {record.advice}</p>
        <p>Bác sĩ kê đơn: {doctorInfo.name}</p>
      </div>

      <div className="doc-row">
        {!locked && (
          <button
            type="button"
            className="doc-primary-button"
            onClick={handleFinish}
          >
            Hoàn tất ca khám
          </button>
        )}

        <button
          type="button"
          className="doc-secondary-button"
          onClick={handleDownloadPDF}
          disabled={downloading}
        >
          {downloading ? "Đang tạo PDF..." : "Tải đơn thuốc PDF"}
        </button>
      </div>
    </>
  );
}

export default Doctor;
import { useState } from "react";
import html2pdf from "html2pdf.js";
import "./History.css";

// Dữ liệu mẫu: chỉ chứa những lần khám đã hoàn thành
const medicalHistory = [
  {
    id: 1,
    date: "20/11/2026",
    time: "08:30",
    doctor: "BS. Nguyễn Văn An",
    specialty: "Nội tổng quát",
    reason: "Đau đầu, mệt mỏi",
    diagnosis: "Viêm họng cấp",
    advice:
      "Uống thuốc đúng liều. Nghỉ ngơi, uống nhiều nước. Nếu sốt cao hoặc triệu chứng kéo dài, hãy quay lại phòng khám.",
    tests: [
      {
        name: "Công thức máu",
        result: "Các chỉ số trong giới hạn bình thường",
      },
      {
        name: "Đo nhiệt độ",
        result: "37.2°C",
      },
    ],
    medicines: [
      {
        name: "Paracetamol 500mg",
        dosage: "1 viên/lần",
        frequency: "3 lần/ngày",
        duration: "5 ngày",
        quantity: 15,
      },
      {
        name: "Vitamin C 500mg",
        dosage: "1 viên/lần",
        frequency: "2 lần/ngày",
        duration: "5 ngày",
        quantity: 10,
      },
    ],
    services: [
      {
        name: "Phí khám bệnh",
        price: 150000,
      },
      {
        name: "Công thức máu",
        price: 100000,
      },
    ],
    recheck: "27/11/2026",
    status: "Đã khám",
  },
  {
    id: 2,
    date: "02/10/2026",
    time: "09:00",
    doctor: "BS. Trần Thị Bình",
    specialty: "Da liễu",
    reason: "Ngứa và nổi mẩn đỏ",
    diagnosis: "Viêm da dị ứng",
    advice:
      "Tránh tiếp xúc với các tác nhân gây dị ứng. Không tự ý sử dụng thuốc ngoài đơn.",
    tests: [],
    medicines: [
      {
        name: "Cetirizine 10mg",
        dosage: "1 viên/lần",
        frequency: "1 lần/ngày",
        duration: "7 ngày",
        quantity: 7,
      },
    ],
    services: [
      {
        name: "Phí khám bệnh",
        price: 150000,
      },
    ],
    recheck: "",
    status: "Đã khám",
  },
  {
    id: 3,
    date: "05/12/2026",
    time: "08:00",
    doctor: "BS. Nguyễn Văn An",
    specialty: "Nội tổng quát",
    reason: "Khám sức khỏe định kỳ",
    diagnosis: "Sức khỏe ổn định",
    advice: "Duy trì chế độ ăn uống và sinh hoạt lành mạnh.",
    tests: [
      {
        name: "Đo huyết áp",
        result: "120/80 mmHg",
      },
    ],
    medicines: [],
    services: [
      {
        name: "Phí khám bệnh",
        price: 150000,
      },
      {
        name: "Đo huyết áp",
        price: 30000,
      },
    ],
    recheck: "",
    status: "Đã khám",
  },
];

function formatCurrency(value) {
  return new Intl.NumberFormat("vi-VN").format(value) + " đ";
}

function History({ onNavigate }) {
  const [selectedVisit, setSelectedVisit] = useState(
    medicalHistory[0]
  );
  const [downloading, setDownloading] = useState(false);

  // Chỉ lấy những lần khám đã hoàn thành
  const completedVisits = medicalHistory.filter(
    (visit) => visit.status === "Đã khám"
  );

  const totalService = selectedVisit.services.reduce(
    (total, service) => total + service.price,
    0
  );

  const handleDownloadPDF = async () => {
    const element = document.getElementById("medical-report");

    if (!element) return;

    setDownloading(true);

    try {
      const options = {
        margin: 10,
        filename: `Don-thuoc-${selectedVisit.date.replaceAll(
          "/",
          "-"
        )}.pdf`,
        image: {
          type: "jpeg",
          quality: 0.98,
        },
        html2canvas: {
          scale: 2,
          useCORS: true,
          // Không đưa nút "Đặt lịch tái khám" vào file PDF
          ignoreElements: (el) =>
            el.classList?.contains("no-pdf"),
        },
        jsPDF: {
          unit: "mm",
          format: "a4",
          orientation: "portrait",
        },
      };

      await html2pdf()
        .set(options)
        .from(element)
        .save();
    } catch (error) {
      console.error("Lỗi khi tạo PDF:", error);
      alert("Không thể tải PDF. Vui lòng thử lại.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="history-page">
      {/* Thanh điều hướng */}
      <header className="history-header">
        <div className="history-logo">
          Phòng khám An Tâm
        </div>

        <nav className="history-nav">
          <button onClick={() => onNavigate?.("booking")}>
            Tìm bác sĩ
          </button>

          <button onClick={() => onNavigate?.("appointments")}>
            Lịch hẹn
          </button>

          <button className="active">
            Lịch sử khám
          </button>

          <div className="history-avatar">L</div>
        </nav>
      </header>

      <main className="history-main">
        <h3 className="history-title">Lịch sử khám</h3>

        <div className="history-layout">
          {/* Danh sách lần khám */}
          <aside className="history-list">
            {completedVisits.map((visit) => (
              <button
                key={visit.id}
                className={`history-item ${
                  selectedVisit.id === visit.id
                    ? "selected"
                    : ""
                }`}
                onClick={() => setSelectedVisit(visit)}
              >
                <strong>
                  {visit.date} - {visit.time}
                </strong>

                <span>{visit.doctor}</span>
                <span>{visit.specialty}</span>

                <small className="completed-status">
                  {visit.status}
                </small>
              </button>
            ))}
          </aside>

          {/* Chi tiết lần khám */}
          <section className="history-detail">
            <div className="history-detail-header">
              <h3>
                Chi tiết lần khám {selectedVisit.date}
              </h3>

              <div className="history-actions">
                <button
                  type="button"
                  className="pdf-button"
                  onClick={handleDownloadPDF}
                  disabled={downloading}
                >
                  {downloading ? "Đang tải..." : "Tải PDF"}
                </button>
              </div>
            </div>

            {/* Nội dung được xuất thành PDF */}
            <div
              id="medical-report"
              className="medical-report"
            >
              <div className="report-heading">
                <h2>PHÒNG KHÁM AN TÂM</h2>
                <h3>PHIẾU KHÁM BỆNH VÀ ĐƠN THUỐC</h3>
                <p>
                  Ngày khám: {selectedVisit.date} -{" "}
                  {selectedVisit.time}
                </p>
              </div>

              {/* Thông tin ca khám */}
              <section className="report-section">
                <h4>1. Thông tin ca khám</h4>

                <p>
                  <strong>Bác sĩ:</strong>{" "}
                  {selectedVisit.doctor}
                </p>

                <p>
                  <strong>Chuyên khoa:</strong>{" "}
                  {selectedVisit.specialty}
                </p>

                <p>
                  <strong>Ngày giờ khám:</strong>{" "}
                  {selectedVisit.date} - {selectedVisit.time}
                </p>

                <p>
                  <strong>Lý do khám:</strong>{" "}
                  {selectedVisit.reason}
                </p>
              </section>

              {/* Chẩn đoán */}
              <section className="report-section">
                <h4>2. Chẩn đoán và lời dặn</h4>

                <p>
                  <strong>Chẩn đoán chính:</strong>{" "}
                  {selectedVisit.diagnosis}
                </p>

                <p>
                  <strong>Lời dặn của bác sĩ:</strong>{" "}
                  {selectedVisit.advice}
                </p>
              </section>

              {/* Cận lâm sàng */}
              <section className="report-section">
                <h4>3. Chỉ định cận lâm sàng và kết quả</h4>

                {selectedVisit.tests.length > 0 ? (
                  <table className="report-table">
                    <thead>
                      <tr>
                        <th>Chỉ định</th>
                        <th>Kết quả</th>
                      </tr>
                    </thead>

                    <tbody>
                      {selectedVisit.tests.map(
                        (test, index) => (
                          <tr key={index}>
                            <td>{test.name}</td>
                            <td>{test.result}</td>
                          </tr>
                        )
                      )}
                    </tbody>
                  </table>
                ) : (
                  <p>Không có chỉ định cận lâm sàng.</p>
                )}
              </section>

              {/* Đơn thuốc */}
              <section className="report-section">
                <h4>4. Đơn thuốc</h4>

                {selectedVisit.medicines.length > 0 ? (
                  <table className="report-table">
                    <thead>
                      <tr>
                        <th>Tên thuốc</th>
                        <th>Liều dùng</th>
                        <th>Số lượng</th>
                        <th>Số ngày</th>
                      </tr>
                    </thead>

                    <tbody>
                      {selectedVisit.medicines.map(
                        (medicine, index) => (
                          <tr key={index}>
                            <td>{medicine.name}</td>
                            <td>
                              {medicine.dosage}
                              <br />
                              {medicine.frequency}
                            </td>
                            <td>{medicine.quantity}</td>
                            <td>{medicine.duration}</td>
                          </tr>
                        )
                      )}
                    </tbody>
                  </table>
                ) : (
                  <p>Không có thuốc được kê.</p>
                )}
              </section>

              {/* Hóa đơn */}
              <section className="report-section">
                <h4>5. Hóa đơn dịch vụ</h4>

                <table className="report-table">
                  <thead>
                    <tr>
                      <th>Dịch vụ</th>
                      <th>Thành tiền</th>
                    </tr>
                  </thead>

                  <tbody>
                    {selectedVisit.services.map(
                      (service, index) => (
                        <tr key={index}>
                          <td>{service.name}</td>
                          <td>
                            {formatCurrency(service.price)}
                          </td>
                        </tr>
                      )
                    )}

                    <tr className="total-row">
                      <td>Tổng thanh toán</td>
                      <td>
                        {formatCurrency(totalService)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </section>

              {/* Tái khám */}
              <section className="report-section">
                <h4>6. Ngày tái khám</h4>

                {selectedVisit.recheck ? (
                  <>
                    <p>
                      Bác sĩ đề nghị tái khám vào ngày{" "}
                      <strong>{selectedVisit.recheck}</strong>
                    </p>

                    {/* Chỉ hiện khi bác sĩ yêu cầu tái khám; không xuất vào PDF */}
                    <div className="recheck-box no-pdf">
                      <button
                        type="button"
                        className="recheck-button"
                        onClick={() =>
                          onNavigate?.("booking", {
                            followUp: true,
                            doctor: selectedVisit.doctor,
                            specialty: selectedVisit.specialty,
                            date: selectedVisit.recheck,
                          })
                        }
                      >
                        Đặt lịch tái khám
                      </button>
                    </div>
                  </>
                ) : (
                  <p>
                    Bác sĩ không yêu cầu lịch tái khám.
                  </p>
                )}
              </section>

              <div className="report-footer">
                <p>
                  Phiếu khám bệnh được lưu tại hệ thống
                  Phòng khám An Tâm.
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default History;
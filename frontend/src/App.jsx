import { useState } from "react";
import "./App.css";
import BookAppointment from "./patient/BookAppointment";
import Appointments from "./patient/Appointments";
import History from "./patient/History";

const ROLES = ["Bệnh nhân", "Bác sĩ", "Quản trị"];

function App() {
  const [role, setRole] = useState("Bệnh nhân");
  const [isRegister, setIsRegister] = useState(false);
  const [loggedInRole, setLoggedInRole] = useState(null);

  // Trang hiện tại của bệnh nhân
  const [activePatientPage, setActivePatientPage] = useState("booking");

  // Dữ liệu truyền sang trang đặt lịch (dùng cho "Đặt lịch tái khám")
  const [bookingPrefill, setBookingPrefill] = useState(null);

  // Chuyển trang của bệnh nhân, có thể kèm dữ liệu (bác sĩ, chuyên khoa, ngày)
  const handlePatientNavigate = (page, data = null) => {
    setBookingPrefill(page === "booking" ? data : null);
    setActivePatientPage(page);
  };

  const [registerForm, setRegisterForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleRegisterChange = (field) => (e) =>
    setRegisterForm({ ...registerForm, [field]: e.target.value });

  const handleLogin = (e) => {
    e.preventDefault();

    // Đăng nhập demo (chưa kết nối backend)
    setActivePatientPage("booking");
    setBookingPrefill(null);
    setLoggedInRole(role);
  };

  const handleRegister = (e) => {
    e.preventDefault();

    if (registerForm.password !== registerForm.confirmPassword) {
      alert("Mật khẩu xác nhận không khớp.");
      return;
    }

    alert("Đăng ký tài khoản bệnh nhân thành công!");

    setRegisterForm({
      fullName: "",
      phone: "",
      email: "",
      password: "",
      confirmPassword: "",
    });

    setIsRegister(false);
  };

  // Bệnh nhân đăng nhập
  if (loggedInRole === "Bệnh nhân") {
    // Trang lịch hẹn
    if (activePatientPage === "appointments") {
      return (
        <Appointments
          onNavigate={handlePatientNavigate}
        />
      );
    }

    // Trang lịch sử khám
    if (activePatientPage === "history") {
      return <History onNavigate={handlePatientNavigate} />;
    }

    // Trang đặt lịch khám
    return (
      <BookAppointment
        onNavigate={handlePatientNavigate}
        prefill={bookingPrefill}
      />
    );
  }

  // Bác sĩ / Quản trị (chưa làm giao diện)
  if (loggedInRole) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h2>Phòng khám An Tâm</h2>

          <p className="subtitle">
            Giao diện {loggedInRole} đang được phát triển
          </p>

          <button
            type="button"
            className="submit-btn"
            onClick={() => setLoggedInRole(null)}
          >
            Đăng xuất
          </button>
        </div>
      </div>
    );
  }

  // Đăng ký (chỉ dành cho bệnh nhân)
  if (isRegister) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h2>Đăng ký tài khoản bệnh nhân</h2>

          <p className="subtitle">
            Tài khoản bác sĩ và nhân viên do quản trị viên tạo
          </p>

          <form onSubmit={handleRegister}>
            <label>Họ và tên</label>

            <input
              type="text"
              value={registerForm.fullName}
              onChange={handleRegisterChange("fullName")}
              required
            />

            <div className="form-row">
              <div>
                <label>Số điện thoại</label>

                <input
                  type="tel"
                  value={registerForm.phone}
                  onChange={handleRegisterChange("phone")}
                  required
                />
              </div>

              <div>
                <label>Email</label>

                <input
                  type="email"
                  value={registerForm.email}
                  onChange={handleRegisterChange("email")}
                  required
                />
              </div>
            </div>

            <label>Mật khẩu</label>

            <input
              type="password"
              value={registerForm.password}
              onChange={handleRegisterChange("password")}
              required
            />

            <label>Xác nhận mật khẩu</label>

            <input
              type="password"
              value={registerForm.confirmPassword}
              onChange={handleRegisterChange("confirmPassword")}
              required
            />

            <button
              type="submit"
              className="submit-btn"
            >
              Đăng ký
            </button>
          </form>

          <p className="switch-page">
            Đã có tài khoản?{" "}

            <button
              type="button"
              onClick={() => setIsRegister(false)}
            >
              Đăng nhập
            </button>
          </p>
        </div>
      </div>
    );
  }

  // Đăng nhập
  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Phòng khám An Tâm</h2>

        <p className="subtitle">
          Đăng nhập để tiếp tục
        </p>

        <form onSubmit={handleLogin}>
          <label>Bạn là</label>

          <div className="role-options">
            {ROLES.map((item) => (
              <button
                key={item}
                type="button"
                className={role === item ? "active" : ""}
                onClick={() => setRole(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <label>
            Email / Số điện thoại / Tên đăng nhập
          </label>

          <input
            type="text"
            required
          />

          <label>Mật khẩu</label>

          <input
            type="password"
            required
          />

          <button
            type="submit"
            className="submit-btn"
          >
            Đăng nhập
          </button>
        </form>

        <div className="forgot-password">
          <button type="button">
            Quên mật khẩu?
          </button>
        </div>

        {role === "Bệnh nhân" && (
          <p className="switch-page">
            <button
              type="button"
              onClick={() => setIsRegister(true)}
            >
              Đăng ký tài khoản bệnh nhân
            </button>
          </p>
        )}
      </div>
    </div>
  );
}

export default App;
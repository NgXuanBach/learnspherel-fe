$(document).ready(function () {
    // Thêm style cho Swal confirm nếu chưa có
    if (!$('#swal2-theme-fix').length) {
        $('<style id="swal2-theme-fix">.swal2-confirm{background-color:#3f81fb!important;border-color:#3f81fb!important;}</style>').appendTo('head');
    }

    // ===== Hàm tiện ích =====
    function checkAuthentication() {
        return !!localStorage.getItem("token");
    }

    function getUserRole() {
        const user = localStorage.getItem("userInfo");
        if (!user) return null;
        try {
            return JSON.parse(user).vaiTro || null;
        } catch {
            return null;
        }
    }

    function showAlert(message, type = "info", redirectUrl = null) {
        Swal.fire({
            icon: type,
            title: message,
            confirmButtonText: 'OK',
            confirmButtonColor: '#3f81fb'
        }).then(() => {
            if (redirectUrl) {
                window.location.href = redirectUrl;
            }
        });
    }

    function redirectToLoginWithAlert() {
        Swal.fire({
            icon: 'warning',
            title: 'Vui lòng đăng nhập để truy cập trang này',
            text: 'Bạn sẽ được chuyển hướng đến trang đăng nhập...',
            timer: 2000,
            timerProgressBar: true,
            showConfirmButton: false,
            allowOutsideClick: false,
            allowEscapeKey: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        setTimeout(() => {
            window.location.href = '../login.html';
        }, 2000);
    }

    // ===== Kiểm tra quyền truy cập cho các trang đặc biệt =====
    const path = window.location.pathname;

    if (path.includes("/admin/")) {
        if (!checkAuthentication()) {
            redirectToLoginWithAlert();
        } else {
            const role = getUserRole();
            if (role !== "QUAN_TRI") {
                if (role === "GIANG_VIEN") {
                    showAlert("Bạn không có quyền truy cập trang quản trị viên", "error", "../instructor/instructor_dashboard.html");
                } else {
                    showAlert("Bạn không có quyền truy cập trang quản trị viên", "error", "../index.html");
                }
            }
        }
    }

    if (path.includes("/instructor/")) {
        if (!checkAuthentication()) {
            redirectToLoginWithAlert();
        } else {
            const role = getUserRole();
            if (role !== "GIANG_VIEN") {
                if (role === "QUAN_TRI") {
                    showAlert("Bạn không có quyền truy cập trang giảng viên", "error", "../admin/admin_user_manage.html");
                } else
                    showAlert("Bạn không có quyền truy cập trang giảng viên", "error", "../index.html");
            }
        }
    }

    // ===== Cập nhật giao diện navbar dựa trên trạng thái đăng nhập =====
    function updateNavbar() {
        if (checkAuthentication()) {
            $('.nav-item.dropdown .dropdown-menu').show();
            $('.nav-item.dropdown .dropdown-item.login, .signup').hide();
        } else {
            $('.nav-item.dropdown .dropdown-menu').show();
            $('.nav-item.dropdown .dropdown-item:not(.login, .signup, .team, .testimonial)').hide();
            $('.nav-item.dropdown .dropdown-item.login, .nav-item.dropdown .dropdown-item.signup').show();
        }
    }

    // ===== Đăng xuất =====
    $('.logout').click(function (e) {
        e.preventDefault();
        localStorage.removeItem("token");
        const vaiTro = getUserRole();
        localStorage.removeItem("userInfo");
        Swal.fire({
            icon: 'success',
            title: 'Bạn đã đăng xuất!',
            showConfirmButton: false,
            timer: 1000,
            timerProgressBar: true
        }).then(() => {
            console.log("Vai trò người dùng:", vaiTro);
            if (vaiTro == "GIANG_VIEN" || vaiTro == "QUAN_TRI") {
                window.location.href = "../../index.html";
            }
            else {
                window.location.href = "index.html";
            }
        });
    });

    updateNavbar();
});

// Load SweetAlert2 nếu chưa có
if (typeof Swal === 'undefined') {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/sweetalert2@11';
    document.head.appendChild(script);
}
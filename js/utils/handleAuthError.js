// 📁 js/handleAuthError.js
export function handleAuthError(xhr) {
    const status = xhr.responseJSON.statusCode;
    const errorCode = xhr.responseJSON.errorCode;
    const message = xhr.responseJSON.message || "Lỗi xác thực.";

    if (status === 401 && errorCode === "UNAUTHORIZED") {
        Swal.fire({
            icon: 'warning',
            title: 'Phiên đăng nhập đã hết hạn',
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
            localStorage.removeItem('token');
            localStorage.removeItem('userInfo');
            window.location.href = 'login.html';
        }, 2000);

        return true;
    }

    if (status === 403 && errorCode === "FORBIDDEN") {
        Swal.fire({
            icon: 'error',
            title: 'Bạn không có quyền truy cập',
            text: 'Sẽ chuyển về trang chủ...',
            timer: 2500,
            timerProgressBar: true,
            showConfirmButton: false,
            allowOutsideClick: false,
            allowEscapeKey: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2500);

        return true;
    }

    return false; // không xử lý được → fallback về lỗi khác
}

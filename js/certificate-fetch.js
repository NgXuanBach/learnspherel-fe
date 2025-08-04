// js/certificate-fetch.js
$(document).ready(function () {
    // 1. Lấy maKhoaHoc từ URL (dạng ?courseId=123 hoặc /certificate.html?courseId=123)
    function getCourseIdFromUrl() {
        const url = new URL(window.location.href);
        return url.searchParams.get("id");
    }

    // 2. Lấy userInfo từ localStorage
    function getUserIdFromLocalStorage() {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            return userInfo && userInfo.maNguoiDung ? userInfo.maNguoiDung : null;
        } catch {
            return null;
        }
    }

    // 3. Gọi API lấy chứng chỉ
    function fetchCertificate(userId, courseId) {
        console.log("Fetching certificate for userId:", userId, "and courseId:", courseId);
        if (!userId || !courseId) {
            showError("Không tìm thấy thông tin học viên hoặc khoá học.");
            return;
        }
        $.ajax({
            url: `http://localhost:8080/api/certificates/user/${userId}/course/${courseId}`,
            type: "GET",
            headers: {
                'Authorization': localStorage.getItem('token') ? 'Bearer ' + localStorage.getItem('token') : ''
            },
            success: function (res) {
                // Xử lý đổ dữ liệu lên UI
                $('#studentName').text(res.tenNguoiDung);
                $('#courseTitle').text(res.tenKhoaHoc);
                $('#instructorName').text(res.nguoiKy ? res.nguoiKy : 'Giảng viên');
                $('#certDate').text(formatVNDate(res.ngayCap));
                $('#finalScore').text(res.diemCuoiKhoa ? res.diemCuoiKhoa + '/100' : '--');
                $('#certId').text(res.maChungChiXacNhan);
            },
            error: function (xhr) {
                let msg = "Không tìm thấy chứng chỉ hoặc bạn chưa hoàn thành khoá học.";
                if (xhr.responseJSON && xhr.responseJSON.message) msg = xhr.responseJSON.message;
                showError(msg);
            }
        });
    }

    // 4. Format ngày yyyy-MM-ddTHH:mm:ss thành dd/MM/yyyy
    function formatVNDate(str) {
        if (!str) return "--";
        const d = new Date(str);
        return (d.getDate().toString().padStart(2, '0')) + '/' + 
               ((d.getMonth() + 1).toString().padStart(2, '0')) + '/' + 
               d.getFullYear();
    }

    // 5. Hiển thị lỗi ra UI
    function showError(msg) {
        $('.certificate-container').html(
            `<div style="padding: 50px 0; text-align:center; color: #d32f2f; font-size: 1.25rem;">
                <i class="fa fa-times-circle" style="font-size:2.5rem; margin-bottom:12px;"></i><br>
                ${msg}
                <div style="margin-top:18px;">
                  <a href="my-courses.html" class="btn btn-primary"><i class="fa fa-arrow-left"></i> Quay lại Khoá học của tôi</a>
                </div>
            </div>`
        );
    }

    // ==== MAIN ====
    const courseId = getCourseIdFromUrl();
    const userId = getUserIdFromLocalStorage();
    fetchCertificate(userId, courseId);
});

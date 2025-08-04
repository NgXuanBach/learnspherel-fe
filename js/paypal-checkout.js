import { handleAuthError } from './utils/handleAuthError.js';
$(document).ready(function () {
    $('#checkout-btn').on('click', function (e) {
        e.preventDefault();

        const $btn = $(this);
        $btn.prop('disabled', true).html(`
            <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
            Đang xử lý...
        `);

        setTimeout(() => {
            const token = localStorage.getItem("token");
            const selectedIds = [];

            $('input.course-select:checked').each(function () {
                const id = $(this).data('id');
                if (id) selectedIds.push(id);
            });

            if (selectedIds.length === 0) {
                Swal.fire({
                    icon: 'info',
                    title: 'Vui lòng chọn ít nhất một khóa học để thanh toán'
                });
                restoreButton();
                return;
            }

            $.ajax({
                url: 'http://localhost:8080/api/thanh-toan/paypal/create',
                type: 'POST',
                contentType: 'application/json',
                data: JSON.stringify(selectedIds),
                headers: { 'Authorization': 'Bearer ' + token },
                success: function (res) {
                    // ✅ Trường hợp thanh toán miễn phí
                    if (res.success === true && !res.data) {
                        // Xoá các dòng <tr> của khóa học đã chọn
                        $('input.course-select:checked').each(function () {
                            $(this).closest('tr').remove();
                        });

                        // Cập nhật lại tổng tiền và tổng số lượng (nếu muốn thì tính lại)
                        $('#total-courses').text('0');
                        $('#total-price').text('0 VNĐ');

                        // Thông báo + redirect khi bấm nút
                        Swal.fire({
                            icon: 'success',
                            title: '🎉 Đăng ký khóa học miễn phí thành công!',
                            text: res.message || '',
                            showCancelButton: true,
                            confirmButtonText: 'Xem khóa học của tôi',
                            cancelButtonText: 'Đóng',
                            confirmButtonColor: '#3f81fb'
                        }).then((result) => {
                            if (result.isConfirmed) {
                                window.location.href = 'my-courses.html';
                            }
                        });

                        restoreButton();
                        return;
                    }

                    // ✅ Trường hợp thanh toán qua PayPal
                    if (res.success && res.data) {
                        window.location.href = res.data;
                    } else {
                        Swal.fire({
                            icon: 'error',
                            title: 'Không thể tạo thanh toán',
                            text: res.message || 'Lỗi không xác định'
                        });
                        restoreButton();
                    }
                },
                error: function (xhr) {
                    if (handleAuthError(xhr)) return;
                    const msg = xhr.responseJSON?.message || 'Lỗi kết nối đến máy chủ';
                    Swal.fire({
                        icon: 'error',
                        title: 'Lỗi khi thanh toán',
                        text: msg
                    });
                    restoreButton();
                }
            });
        }, 1500);

        function restoreButton() {
            $btn.prop('disabled', false).html(`
                <img src="https://www.paypalobjects.com/webstatic/icon/pp258.png" alt="PayPal" style="height: 20px;">
                Thanh toán qua PayPal
            `);
        }
    });
});

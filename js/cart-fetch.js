import { handleAuthError } from './utils/handleAuthError.js';
$(document).ready(function () {
    if (!$('#swal2-theme-fix').length) {
        $('<style id="swal2-theme-fix">.swal2-confirm{background-color:#3f81fb!important;border-color:#3f81fb!important;}</style>').appendTo('head');
    }

    function showAlert(message, type = "info", redirectUrl = null) {
        Swal.fire({
            icon: type,
            title: message,
            confirmButtonText: 'OK',
            confirmButtonColor: '#3f81fb'
        }).then(() => {
            if (redirectUrl) window.location.href = redirectUrl;
        });
    }

    const token = localStorage.getItem("token");
    if (!token) {
        $('#cart-items').html('<tr><td colspan="5">Vui lòng đăng nhập để xem giỏ hàng.</td></tr>');
        return;
    }

    function updateSummary() {
        let selectedCourses = 0;
        let selectedPrice = 0;

        $('input.course-select:checked').each(function () {
            selectedCourses++;
            const price = parseInt($(this).data('price')) || 0;
            selectedPrice += price;
        });

        $('#total-courses').text(selectedCourses);
        $('#total-price').text(selectedPrice.toLocaleString('vi-VN') + ' VNĐ');
    }

    $.ajax({
        url: "http://localhost:8080/api/gio-hang",
        type: "GET",
        headers: { Authorization: `Bearer ${token}` },
        success: function (response) {
            if (!response.success || !response.data || response.data.length === 0) {
                $('#cart-items').html('<tr><td colspan="5">Giỏ hàng của bạn đang trống.</td></tr>');
                return;
            }

            let html = "";

            response.data.forEach(khoaHoc => {
                const img = khoaHoc.anhDaiDienKhoaHoc || "/img/course-default.jpg";
                const trinhDo = khoaHoc.trinhDo === "TRUNG_CAP" ? "Trung cấp" : khoaHoc.trinhDo === "CO_BAN" ? "Cơ bản" : "Nâng cao";
                const giaNumber = khoaHoc.coPhi ? (khoaHoc.gia || 0) : 0;
                const gia = giaNumber.toLocaleString('vi-VN') + ' VNĐ';
                const id = khoaHoc.maGioHang || null;
                const khoaHocId = khoaHoc.maKhoaHoc || null;

                html += `
                    <tr>
                        <td>
                            <input type="checkbox" class="course-select" data-id="${khoaHocId}" data-price="${giaNumber}">
                        </td>
                        <td>
                            <div class="d-flex align-items-center">
                                <img src="${img}" alt="${khoaHoc.tenKhoaHoc}" style="width: 80px; height: 60px; object-fit: cover; margin-right: 10px;">
                                <div>
                                    <strong>${khoaHoc.tenKhoaHoc}</strong><br>
                                    <small>${khoaHoc.tenGiangVien || ''}</small>
                                </div>
                            </div>
                        </td>
                        <td>${trinhDo}</td>
                        <td>${gia}</td>
                        <td>
                            <button class="btn btn-sm btn-danger remove-item" data-id="${id}"><i class="fa fa-trash"></i></button>
                        </td>
                    </tr>
                `;
            });

            $('#cart-items').html(html);

            // Gỡ khóa học
            $('.remove-item').on('click', function () {
                const $button = $(this);
                const khoaHocId = $button.data('id');

                $.ajax({
                    url: `http://localhost:8080/api/gio-hang/${khoaHocId}`,
                    type: "DELETE",
                    headers: { Authorization: `Bearer ${token}` },
                    success: function () {
                        // ✅ Xoá <tr> khỏi bảng ngay
                        const $row = $button.closest('tr');
                        $row.remove();

                        // Nếu không còn dòng nào, hiển thị "Giỏ hàng trống"
                        if ($('#cart-items tr').length === 0) {
                            $('#cart-items').html('<tr><td colspan="5">Giỏ hàng của bạn đang trống.</td></tr>');
                            $('#total-courses').text('0');
                            $('#total-price').text('0 VNĐ');
                        }
                    },
                    error: function (xhr) {
                        if (handleAuthError(xhr)) return;
                        showAlert("Lỗi khi xóa khóa học khỏi giỏ hàng.", "error");
                    }
                });
            });


            // Tính tổng khi tích chọn
            $('input.course-select').on('change', updateSummary);

            // Select All
            $('#select-all').on('change', function () {
                const checked = this.checked;
                $('input.course-select').prop('checked', checked);
                updateSummary();
            });
        },
        error: function (xhr) {
            if (handleAuthError(xhr)) return;
            $('#cart-items').html('<tr><td colspan="5">Không thể tải giỏ hàng. Vui lòng thử lại sau.</td></tr>');
        }
    });
});

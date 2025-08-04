import { handleAuthError } from './utils/handleAuthError.js';
$(document).ready(function () {
    const token = localStorage.getItem("token");

    $.ajax({
        url: "http://localhost:8080/api/dang-ky-khoa-hoc/history",
        type: "GET",
        headers: {
            Authorization: `Bearer ${token}`
        },
        success: function (res) {
            const orders = res.data;
            const $tableBody = $('#order-list');
            $tableBody.empty();

            if (orders.length === 0) {
                $tableBody.append('<tr><td colspan="7" class="text-center">Chưa có đơn hàng nào.</td></tr>');
                return;
            }

            orders.forEach(order => {
                const canRetry = order.trangThaiThanhToan === "THAT_BAI" || order.trangThaiThanhToan === "DANG_XU_LY";

                const row = `
        <tr class="text-center align-middle">
            <td>
                <img src="${order.anhDaiDien||`img/course-default.jpg`}" alt="Ảnh khóa học" style="width: 60px; height: auto; object-fit: cover;">
            </td>
            <td class="text-start">
                <a href="single.html?id=${order.maKhoaHoc}" class="text-decoration-none fw-bold" style="color: #3f81fb;">
                    ${order.tieuDe}
                </a>
            </td>
            <td>${formatCurrency(order.gia)}</td>
            <td>${formatDate(order.ngayGiaoDich)}</td>
            <td>${order.phuongThuc || '-'}</td>
            <td>${order.maGiaoDichNganHang || '-'}</td>
            <td>${renderPaymentStatus(order.trangThaiThanhToan)}</td>
            <td>
                ${canRetry
                        ? `<button class="btn btn-sm btn-outline-primary retry-btn" data-id="${order.maKhoaHoc}">
                        <i class="fas fa-redo"></i> Thanh toán lại
                       </button>`
                        : "-"
                    }
            </td>
        </tr>
    `;
                $tableBody.append(row);
            });

        },
        error: function (xhr) {
            if (handleAuthError(xhr)) return;
            Swal.fire("Không thể tải đơn hàng", "", "error");
        }
    });
    // Retry payment button handler
    $(document).on("click", ".retry-btn", function () {
        const khoaHocId = [$(this).data("id")];
        if (!khoaHocId || khoaHocId.length === 0) {
            Swal.fire("Không có khóa học để thanh toán lại", "", "warning");
            return;
        }


        Swal.fire({
            icon: 'question',
            title: 'Xác nhận thanh toán lại?',
            showCancelButton: true,
            confirmButtonText: 'Tiếp tục',
            cancelButtonText: 'Hủy',
        }).then((result) => {
            if (!result.isConfirmed) return;
            const $button = $(this);
            $button.prop("disabled", true).html(`
             <span class="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
             Đang xử lý...`);
            $.ajax({
                url: "http://localhost:8080/api/thanh-toan/paypal/create",
                type: "POST",
                contentType: "application/json",
                headers: {
                    Authorization: `Bearer ${token}`
                },
                data: JSON.stringify(khoaHocId),
                success: function (res) {
                    if (res.success && res.data) {
                        window.location.href = res.data;
                    } else {
                        Swal.fire("Không thể tạo thanh toán lại", res.message || "", "error");
                    }
                },
                error: function (xhr) {
                    if (handleAuthError(xhr)) return;
                    Swal.fire("Lỗi khi tạo thanh toán lại", "", "error");
                    $button.prop("disabled", false).html(`<i class="fas fa-redo"></i> Thanh toán lại`);

                }
            });
        });
    });

    function formatCurrency(number) {
        if (number == null || number === 0) return "Miễn phí";
        return number.toLocaleString("vi-VN") + " VNĐ";
    }

    function formatDate(dateString) {
        if (!dateString) return "-";
        const d = new Date(dateString);
        return d.toLocaleDateString("vi-VN") + " " + d.toLocaleTimeString("vi-VN");
    }

    function renderPaymentStatus(status) {
        switch (status) {
            case "HOAN_THANH":
                return `<span class="badge bg-success">Hoàn thành</span>`;
            case "DANG_XU_LY":
                return `<span class="badge bg-warning text-dark">Đang xử lý</span>`;
            case "THAT_BAI":
                return `<span class="badge bg-danger">Thất bại</span>`;
            default:
                return `<span class="badge bg-secondary">-</span>`;
        }
    }
});

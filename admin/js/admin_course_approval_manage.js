$(document).ready(function () {
  fetchApprovalRequests();

  function fetchApprovalRequests() {
    $("#spinner").show();
    $.ajax({
      url: 'http://localhost:8080/api/khoa-hoc/pending-approval', // Đổi thành API lấy các khoá DANG_DUYET
      type: 'GET',
      headers: { Authorization: 'Bearer ' + localStorage.getItem('token') },
      success: function (res) {
        $("#spinner").hide();
        if (res.success && res.data) {
          renderApprovalRequests(res.data);
        } else {
          Swal.fire('Lỗi', res.message || 'Không lấy được danh sách!', 'error');
        }
      },
      error: function (xhr) {
        $("#spinner").hide();
        Swal.fire('Lỗi', xhr.responseJSON?.message || 'Không lấy được danh sách!', 'error');
      }
    });
  }

  function renderApprovalRequests(list) {
    const $tbody = $('#approval-requests-table-body');
    $tbody.empty();
    if (!list || !list.length) {
      $tbody.append('<tr><td colspan="7" class="text-center text-muted">Chưa có khoá học nào chờ duyệt</td></tr>');
      $("#count-approval-requests").text("0 khoá học chờ duyệt");
      return;
    }
    $("#count-approval-requests").text(list.length + " khoá học chờ duyệt");
    list.forEach(course => {
      const rowClass = course.trangThai !== 'DANG_DUYET' ? 'disabled-row' : '';
      $tbody.append(`
        <tr class="${rowClass}">
          <td>${course.maKhoaHoc}</td>
          <td>
            <a href="../single.html?id=${course.maKhoaHoc}" target="_blank" class="fw-bold text-primary view-course-link" data-id="${course.maKhoaHoc}">
              ${escapeHtml(course.tieuDe)}
            </a>
          </td>
          <td>${escapeHtml(course.tenGiangVien || "")}</td>
          <td>${formatDate(course.ngayTao)}</td>
          <td>${renderStatus(course.trangThai)}</td>
          <td>${course.lyDoTuChoi ? `<span title="${escapeHtml(course.lyDoTuChoi)}">${escapeHtml(course.lyDoTuChoi)}</span>` : ''}</td>
          <td>
            ${course.trangThai === 'DANG_DUYET' ? `
              <button class="btn btn-success btn-sm btn-approve-course" data-id="${course.maKhoaHoc}"><i class="fa fa-check"></i> Duyệt</button>
              <button class="btn btn-danger btn-sm btn-reject-course" data-id="${course.maKhoaHoc}"><i class="fa fa-times"></i> Từ chối</button>
            ` : `<span class="text-muted">Đã xử lý</span>`}
          </td>
        </tr>
      `);
    });

    // Xử lý duyệt
    $('.btn-approve-course').off().on('click', function () {
      const id = $(this).data('id');
      Swal.fire({
        title: 'Duyệt khoá học?',
        text: "Bạn chắc chắn muốn duyệt khoá học này? Trạng thái sẽ chuyển sang 'Đang mở'!",
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Duyệt',
        cancelButtonText: 'Huỷ'
      }).then(result => {
        if (result.isConfirmed) {
          $.ajax({
            url: `http://localhost:8080/api/khoa-hoc/${id}/approve`,
            type: 'POST',
            headers: { Authorization: 'Bearer ' + localStorage.getItem('token') },
            success: function (res) {
              Swal.fire('Thành công', res.message || 'Đã duyệt khoá học!', 'success');
              fetchApprovalRequests();
            },
            error: function (xhr) {
              Swal.fire('Lỗi', xhr.responseJSON?.message || 'Không thể duyệt khoá học', 'error');
            }
          });
        }
      });
    });

    // Xử lý từ chối
    $('.btn-reject-course').off().on('click', function () {
      const id = $(this).data('id');
      Swal.fire({
        title: 'Từ chối duyệt khoá học?',
        input: 'textarea',
        inputLabel: 'Nhập lý do từ chối (bắt buộc)',
        inputPlaceholder: 'Lý do từ chối...',
        inputAttributes: { "aria-label": "Lý do từ chối" },
        showCancelButton: true,
        confirmButtonText: 'Từ chối',
        cancelButtonText: 'Huỷ',
        preConfirm: (lyDo) => {
          if (!lyDo || lyDo.trim().length < 5) {
            Swal.showValidationMessage("Vui lòng nhập lý do từ chối (tối thiểu 5 ký tự)");
          }
        }
      }).then(result => {
        if (result.isConfirmed) {
          $.ajax({
            url: `http://localhost:8080/api/khoa-hoc/${id}/reject`,
            type: 'POST',
            headers: { Authorization: 'Bearer ' + localStorage.getItem('token'), 'Content-Type': 'application/json' },
            success: function (res) {
              Swal.fire('Đã từ chối', res.message || 'Đã từ chối khoá học', 'info');
              fetchApprovalRequests();
            },
            error: function (xhr) {
              Swal.fire('Lỗi', xhr.responseJSON?.message || 'Không thể từ chối', 'error');
            }
          });
        }
      });
    });
  }

  function formatDate(dateStr) {
    const d = new Date(dateStr);
    if (isNaN(d)) return '';
    return d.toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }
  function renderStatus(status) {
    switch (status) {
      case "DANG_DUYET": return `<span class="badge bg-warning text-dark"><i class="fa fa-clock"></i> Đang chờ duyệt</span>`;
      case "DANG_MO": return `<span class="badge bg-success"><i class="fa fa-check-circle"></i> Đang mở</span>`;
      case "BI_TU_CHOI": return `<span class="badge bg-danger"><i class="fa fa-times-circle"></i> Từ chối</span>`;
      default: return `<span class="badge bg-secondary">${status}</span>`;
    }
  }
  function escapeHtml(text) {
    return String(text || "").replace(/[&<>"'`=\/]/g, function (s) {
      return ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
        '/': '&#x2F;', '`': '&#x60;', '=': '&#x3D;'
      })[s];
    });
  }
});

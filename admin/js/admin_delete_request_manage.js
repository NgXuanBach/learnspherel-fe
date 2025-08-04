$(document).ready(function () {
  // Load danh sách yêu cầu xoá khi trang sẵn sàng
  fetchDeleteRequests();

  function fetchDeleteRequests() {
    $("#spinner").show();
    $.ajax({
      url: 'http://localhost:8080/api/yeu-cau-xoa-khoa-hoc',
      type: 'GET',
      headers: { Authorization: 'Bearer ' + localStorage.getItem('token') },
      success: function (res) {
        $("#spinner").hide();
        if (res.success && res.data) {
          renderDeleteRequests(res.data);
        } else {
          Swal.fire('Lỗi', res.message || 'Lấy danh sách yêu cầu thất bại', 'error');
        }
      },
      error: function (xhr) {
        $("#spinner").hide();
        Swal.fire('Lỗi', xhr.responseJSON?.message || 'Lấy danh sách yêu cầu thất bại', 'error');
      }
    });
  }

  function renderDeleteRequests(list) {
    const $tbody = $('#delete-requests-table-body');
    // $("#count-requests").text(list.length + " yêu cầu chờ xử lý");
    $tbody.empty();
    if (!list || !list.length) {
      $tbody.append('<tr><td colspan="8" class="text-center text-muted">Chưa có yêu cầu nào</td></tr>');
      return;
    }
    list.forEach(req => {
      const isPending = req.trangThai === 'CHO_DUYET';
      const rowClass = !isPending ? 'disabled-row' : '';
      $tbody.append(`
        <tr class="${rowClass}">
          <td>REQ${String(req.maYeuCau).padStart(3, '0')}</td>
          <td>${req.tenKhoaHoc}</td>
          <td>${req.tenGiangVien}</td>
          <td>${escapeHtml(req.lyDo)}</td>
          <td>${req.ngayTao ? formatDate(req.ngayTao) : ''}</td>
          <td>${renderStatus(req.trangThai)}</td>
<td>${req.lyDoTuChoi ? `<span title="${escapeHtml(req.lyDoTuChoi)}">${escapeHtml(req.lyDoTuChoi)}</span>` : ''}</td>
          <td>
            ${isPending ? `
              <button class="btn btn-success btn-sm btn-approve" data-id="${req.maYeuCau}"><i class="fa fa-check"></i> Duyệt</button>
              <button class="btn btn-danger btn-sm btn-reject" data-id="${req.maYeuCau}"><i class="fa fa-times"></i> Từ chối</button>
            ` : `<span class="text-muted">Đã xử lý</span>`}
          </td>
        </tr>
      `);
    });

    // Gắn sự kiện duyệt
    $('.btn-approve').off().on('click', function () {
      const id = $(this).data('id');
      Swal.fire({
        title: 'Xác nhận duyệt xoá?',
        text: "Bạn chắc chắn muốn duyệt yêu cầu này? Khoá học sẽ bị chuyển trạng thái 'đã xoá'!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Duyệt',
        cancelButtonText: 'Huỷ'
      }).then(result => {
        if (result.isConfirmed) {
          $.ajax({
            url: `http://localhost:8080/api/yeu-cau-xoa-khoa-hoc/${id}/phe-duyet`,
            type: 'POST',
            headers: { Authorization: 'Bearer ' + localStorage.getItem('token') },
            success: function (res) {
              Swal.fire('Thành công', res.message || 'Đã duyệt yêu cầu xoá!', 'success');
              fetchDeleteRequests();
            },
            error: function (xhr) {
              Swal.fire('Lỗi', xhr.responseJSON?.message || 'Không thể duyệt yêu cầu', 'error');
            }
          });
        }
      });
    });

    // Gắn sự kiện từ chối
    $('.btn-reject').off().on('click', function () {
      const id = $(this).data('id');
      Swal.fire({
        title: 'Từ chối yêu cầu?',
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
            url: `http://localhost:8080/api/yeu-cau-xoa-khoa-hoc/${id}/tu-choi`,
            type: 'POST',
            headers: { Authorization: 'Bearer ' + localStorage.getItem('token'), 'Content-Type': 'application/json' },
            data: JSON.stringify({ lyDoTuChoi: result.value }),
            success: function (res) {
              Swal.fire('Đã từ chối', res.message || 'Đã từ chối yêu cầu xoá', 'info');
              fetchDeleteRequests();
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
      case "CHO_DUYET": return `<span class="badge bg-warning text-dark"><i class="fa fa-clock"></i> Chờ xử lý</span>`;
      case "DA_DUYET": return `<span class="badge bg-success"><i class="fa fa-check-circle"></i> Đã duyệt</span>`;
      case "TU_CHOI": return `<span class="badge bg-danger"><i class="fa fa-times-circle"></i> Từ chối</span>`;
      default: return `<span class="badge bg-secondary">${status}</span>`;
    }
  }
  function escapeHtml(text) {
    return String(text).replace(/[&<>"'`=\/]/g, function (s) {
      return ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
        '/': '&#x2F;', '`': '&#x60;', '=': '&#x3D;'
      })[s];
    });
  }
});

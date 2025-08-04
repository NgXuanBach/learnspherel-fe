$(document).ready(function () {
  // Hàm lấy danh sách người dùng
  function fetchUsers() {

    $.ajax({
      url: 'http://localhost:8080/api/auth/users',
      type: 'GET',
      headers: {
        Authorization: 'Bearer ' + localStorage.getItem('token')
      },
      success: function (res) {
        // Swal.close();
        if (res.success && res.data) {
          const $tableBody = $('#user-table-body');
          $tableBody.empty();
          res.data.forEach(user => {
            $tableBody.append(`
              <tr>
                <td>U${String(user.maNguoiDung).padStart(3, '0')}</td>
                <td>${user.tenNguoiDung || 'N/A'}</td>
                <td>${user.email}</td>
                <td>
                  <select class="form-select role-select" data-id="${user.maNguoiDung}">
                    <option value="HOC_VIEN" ${user.vaiTro === 'HOC_VIEN' ? 'selected' : ''}>Học viên</option>
                    <option value="GIANG_VIEN" ${user.vaiTro === 'GIANG_VIEN' ? 'selected' : ''}>Giảng viên</option>
                    <option value="QUAN_TRI" ${user.vaiTro === 'QUAN_TRI' ? 'selected' : ''}>Quản trị</option>
                  </select>
                </td>
                <td>
                  <button class="btn btn-primary btn-update" data-id="${user.maNguoiDung}">Cập nhật</button>
                  <button class="btn btn-danger btn-delete" data-id="${user.maNguoiDung}">Xóa</button>
                </td>
              </tr>
            `);
          });

          // Gắn sự kiện cho nút Cập nhật
          $('.btn-update').on('click', function () {
            const userId = $(this).data('id');
            const role = $(this).closest('tr').find('.role-select').val();
            updateUserRole(userId, role);
          });

          // Gắn sự kiện cho nút Xóa
          $('.btn-delete').on('click', function () {
            const userId = $(this).data('id');
            Swal.fire({
              title: 'Xác nhận xóa',
              text: 'Bạn có chắc chắn muốn xóa người dùng này?',
              icon: 'warning',
              showCancelButton: true,
              confirmButtonText: 'Xóa',
              cancelButtonText: 'Hủy'
            }).then((result) => {
              if (result.isConfirmed) {
                deleteUser(userId);
              }
            });
          });
        } else {
          Swal.fire('Lỗi', res.message || 'Lấy danh sách người dùng thất bại', 'error');
        }
      },
      error: function (xhr) {
        // Swal.close();
        Swal.fire('Lỗi', xhr.responseJSON?.message || 'Lấy danh sách người dùng thất bại', 'error');
      }
    });
  }

  // Hàm cập nhật vai trò
  function updateUserRole(userId, role) {
    // Swal.fire({
    //   title: 'Đang cập nhật...',
    //   text: 'Vui lòng chờ trong khi cập nhật vai trò',
    //   allowOutsideClick: false,
    //   didOpen: () => {
    //     Swal.showLoading();
    //   }
    // });

    $.ajax({
      url: `http://localhost:8080/api/auth/users/${userId}/role`,
      type: 'PUT',
      headers: {
        Authorization: 'Bearer ' + localStorage.getItem('token')
      },
      contentType: 'application/json',
      data: JSON.stringify({ vaiTro: role }),
      success: function (res) {
        // Swal.close();
        if (res.success) {
          Swal.fire('Thành công', 'Cập nhật vai trò thành công', 'success');
          fetchUsers(); // Làm mới danh sách
        } else {
          Swal.fire('Lỗi', res.message || 'Cập nhật vai trò thất bại', 'error');
        }
      },
      error: function (xhr) {
        Swal.close();
        Swal.fire('Lỗi', xhr.responseJSON?.message || 'Cập nhật vai trò thất bại', 'error');
      }
    });
  }

  // Hàm xóa người dùng
  function deleteUser(userId) {
    Swal.fire({
      title: 'Đang xóa...',
      text: 'Vui lòng chờ trong khi xóa người dùng',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    $.ajax({
      url: `http://localhost:8080/api/auth/users/${userId}`,
      type: 'DELETE',
      headers: {
        Authorization: 'Bearer ' + localStorage.getItem('token')
      },
      success: function (res) {
        Swal.close();
        if (res.success) {
          Swal.fire('Thành công', 'Xóa người dùng thành công', 'success');
          fetchUsers(); // Làm mới danh sách
        } else {
          Swal.fire('Lỗi', res.message || 'Xóa người dùng thất bại', 'error');
        }
      },
      error: function (xhr) {
        Swal.close();
        Swal.fire('Lỗi', xhr.responseJSON?.message || 'Xóa người dùng thất bại', 'error');
      }
    });
  }

  // Kiểm tra quyền admin
  $.ajax({
    url: 'http://localhost:8080/api/auth/me',
    type: 'GET',
    headers: {
      Authorization: 'Bearer ' + localStorage.getItem('token')
    },
    success: function (res) {
      if (res.success && res.data && res.data.vaiTro === 'QUAN_TRI') {
        fetchUsers();
      } else {
        Swal.fire('Lỗi', 'Bạn không có quyền truy cập trang này', 'error').then(() => {
          window.location.href = '/login.html';
        });
      }
    },
    error: function () {
      Swal.fire('Lỗi', 'Vui lòng đăng nhập để truy cập', 'error').then(() => {
        window.location.href = '/login.html';
      });
    }
  });

  // Load SweetAlert2 if not already loaded
  if (typeof Swal === 'undefined') {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/sweetalert2@11';
    document.head.appendChild(script);
    script.onload = fetchUsers;
  }
});
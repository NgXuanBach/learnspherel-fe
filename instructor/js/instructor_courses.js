$(document).ready(function () {
  let allCourses = [];
  let currentCourseId = null;
  const courseModal = new bootstrap.Modal(document.getElementById("courseModal"));
  function filterCourses() {
    // Lấy giá trị filter hiện tại
    const levelText = $("#filterLevel").val();
    const typeText = $("#filterType").val();
    const keyword = $("#searchInput").val().toLowerCase().trim();

    // Hàm map enum trình độ sang text filter (cho chắc)
    function getLevelTextFromEnum(enumValue) {
      switch (enumValue) {
        case "CO_BAN": return "Người mới bắt đầu";
        case "TRUNG_CAP": return "Trung cấp";
        case "NANG_CAO": return "Nâng cao";
        default: return "";
      }
    }

    // Lọc mảng
    let filtered = allCourses.filter(course => {
      let match = true;
      // Filter trình độ
      if (levelText && getLevelTextFromEnum(course.trinhDo) !== levelText) match = false;
      // Filter loại khoá học
      if (typeText) {
        if (typeText === "free" && course.gia > 0) match = false;
        if (typeText === "paid" && (course.gia == 0 || course.gia == null)) match = false;
      }
      // Filter từ khoá
      if (keyword && !course.tieuDe.toLowerCase().includes(keyword)) match = false;
      return match;
    });

    renderCourseTable(filtered);
  }

  function getCurrentGiangVienId() {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    return userInfo ? userInfo.maNguoiDung : null;
  }

  fetchCourses();

  function getLevelVN(level) {
    switch (level) {
      case "CO_BAN": return "Cơ bản";
      case "TRUNG_CAP": return "Trung cấp";
      case "NANG_CAO": return "Nâng cao";
      default: return "";
    }
  }

  function getDurationVN(thoiHan) {
    switch (thoiHan) {
      case "TRON_DOI": return "Trọn đời";
      case "ONE_NAM": return "1 năm";
      case "SIX_THANG": return "6 tháng";
      case "THREE_THANG": return "3 tháng";
      default: return thoiHan ? (thoiHan + " ngày") : "";
    }
  }

  function fetchCourses() {
    $.ajax({
      url: "http://localhost:8080/api/khoa-hoc/instructor-courses",
      type: "GET",
      headers: { Authorization: "Bearer " + localStorage.getItem("token") },
      success: function (res) {
        if (res.success && res.data) {
          allCourses = res.data;
          filterCourses(); // Lọc ngay sau khi lấy dữ liệu
        }
      }
    });
  }

  function renderCourseTable(courses) {
    let html = "";
    courses.forEach(course => {
      // Xác định trạng thái disable
      let disabled = course.coYeuCauXoaDangCho || course.trangThai === "DANG_DUYET" ? "disabled" : "";
      let rowClass = course.coYeuCauXoaDangCho ? ' class="table-secondary"' : '';

      html += `
      <tr${rowClass}>
        <td><img src="${course.anhDaiDien || "../img/course-default.jpg"}" style="max-width:70px;max-height:45px" /></td>
        <td>${course.tieuDe}</td>
        <td>${getLevelVN(course.trinhDo)}</td>
        <td>${course.gia ? course.gia.toLocaleString() + " VNĐ" : "Miễn phí"}</td>
        <td>${getDurationVN(course.thoiHan)}</td>
        <td>
          <button class="btn btn-sm btn-primary btn-edit" data-id="${course.maKhoaHoc}" ${disabled}>Sửa</button>
          <button class="btn btn-sm btn-warning btn-edit-lessons" data-id="${course.maKhoaHoc}" ${disabled}>Sửa chương/bài học</button>
          <button class="btn btn-sm btn-danger btn-request-delete" data-id="${course.maKhoaHoc}" ${disabled}>
            ${course.coYeuCauXoaDangCho ? "Đã gửi yêu cầu xoá" : "Yêu cầu xoá"}
          </button>
          ${(course.trangThai === "DA_DONG") ? `
            <button class="btn btn-info btn-request-approval mt-1" data-id="${course.maKhoaHoc}" ${disabled}>Yêu cầu duyệt</button>
          ` : ""}
          ${(course.trangThai === "DANG_DUYET") ? `
            <span class="badge bg-info text-dark mt-1">Đang chờ duyệt khoá học</span>
          ` : ""}
        </td>
      </tr>
      `;
    });
    $("#courseList tbody").html(html);
  }


  function resetForm() {
    $("#courseForm")[0].reset();
    $("#preview-image").addClass("d-none");
    $("#preview-video").addClass("d-none");
    $("#video-filename").text("");
  }

  $("#btnAddCourse").on("click", function () {
    resetForm();
    currentCourseId = null;
    courseModal.show();
  });

  // Sửa khoá học
  $(document).on("click", ".btn-edit", function () {
    currentCourseId = $(this).data("id");
    const course = allCourses.find(c => c.maKhoaHoc === currentCourseId);
    if (!course) return;
    $('input[name="title"]').val(course.tieuDe);
    $('select[name="duration"]').val(course.thoiHan || "TRON_DOI");
    $('select[name="level"]').val(course.trinhDo);
    $('textarea[name="description"]').val(course.moTa);
    $('input[name="price"]').val(course.gia);
    $('input[name="language"]').val(course.ngonNgu);
    if (course.anhDaiDien) {
      $("#preview-image").attr("src", course.anhDaiDien).removeClass("d-none");
    } else {
      $("#preview-image").addClass("d-none");
    }
    if (course.videoDemoUrl) {
      $("#preview-video source").attr("src", course.videoDemoUrl);
      $("#preview-video")[0].load();
      $("#preview-video").removeClass("d-none");
      $("#video-filename").text(course.videoDemoUrl.split('/').pop());
    } else {
      $("#preview-video").addClass("d-none");
      $("#video-filename").text("");
    }
    $('select[name="certificate"]').val(course.chungChi ? "yes" : "no");
    courseModal.show();
  });

  // Lưu khoá học (chỉ info cơ bản)
  $("#saveCourseBtn").on("click", function (e) {
    e.preventDefault(); // NGĂN RELOAD!

    const requestData = {
      tieuDe: $('input[name="title"]').val(),
      moTa: $('textarea[name="description"]').val() || "",
      trinhDo: $('select[name="level"]').val(),
      gia: parseFloat($('input[name="price"]').val()) || 0,
      coPhi: $('input[name="price"]').val() > 0,
      ngonNgu: $('input[name="language"]').val(),
      thoiHan: $('select[name="duration"]').val(),
      chungChi: $('select[name="certificate"]').val() === "yes",
      maGiangVien: getCurrentGiangVienId()
    };

    const thumbnailFile = $('input[name="thumbnail"]')[0].files[0];
    const videoFile = $('input[name="video"]')[0].files[0];

    // Upload ảnh xong mới upload video (fix lỗi race/reload)
    const uploadMedia = (courseId, cb) => {
      if (!thumbnailFile && !videoFile) { cb(); return; }
      Swal.fire({
        title: 'Đang tải lên...',
        html: '<b id="upload-step"></b>',
        allowOutsideClick: false,
        allowEscapeKey: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });

      const formData = new FormData();
      if (thumbnailFile) formData.append("thumbnail", thumbnailFile);
      if (videoFile) formData.append("videoDemo", videoFile);

      $.ajax({
        url: `http://localhost:8080/api/khoa-hoc/${courseId}/upload-media`,
        type: "POST",
        headers: { Authorization: "Bearer " + localStorage.getItem("token") },
        data: formData,
        processData: false, contentType: false,
        success: function () { },
        error: function () {
          Swal.fire("Lỗi!", "Không upload được media.", "error");
        },
        complete: function () {
          Swal.close();
          cb();
        }
      });
    };


    if (!currentCourseId) {
      $.ajax({
        url: `http://localhost:8080/api/khoa-hoc`,
        type: "POST",
        headers: { Authorization: "Bearer " + localStorage.getItem("token"), "Content-Type": "application/json" },
        data: JSON.stringify(requestData),
        success: function (res) {
          if (res.success && res.data) {
            const newId = res.data.maKhoaHoc;
            uploadMedia(newId, function () {
              courseModal.hide();
              fetchCourses();
              Swal.fire({
                icon: 'success',
                title: 'Thành công!',
                text: 'Đã thêm khoá học mới.',
                timer: 2000,
                showConfirmButton: false
              });
            });
          }
        }
      });
    } else {
      $.ajax({
        url: `http://localhost:8080/api/khoa-hoc/${currentCourseId}`,
        type: "PUT",
        headers: { Authorization: "Bearer " + localStorage.getItem("token"), "Content-Type": "application/json" },
        data: JSON.stringify(requestData),
        success: function (res) {
          uploadMedia(currentCourseId, function () {
            Swal.fire({
              icon: 'success',
              title: 'Cập nhật thành công!',
              text: 'Khoá học đã được cập nhật.',
              timer: 2000,
              showConfirmButton: false
            });
            courseModal.hide();
            fetchCourses();
          });
        }
      });
    }
  });

  // Ảnh/video preview
  $('input[name="thumbnail"]').on('change', function () {
    const file = this.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = function (e) {
        $('#preview-image').attr('src', e.target.result).removeClass('d-none');
      };
      reader.readAsDataURL(file);
    }
  });
  $('input[name="video"]').on("change", function () {
    const file = this.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      $("#preview-video source").attr("src", url);
      $("#preview-video")[0].load();
      $("#preview-video").removeClass("d-none");
      $("#video-filename").text(file.name);
    }
  });

  // Điều hướng sang modal quản lý chương & bài học
  $(document).on("click", ".btn-edit-lessons", function () {
    const courseId = $(this).data("id");
    window.openLessonsModal(courseId);
  });

  // NGĂN SUBMIT FORM/reload khi bấm enter hoặc submit ngầm
  $("#courseForm").on("submit", function (e) {
    e.preventDefault();
  });
  $('#courseForm input').on('keypress', function (e) {
    if (e.which === 13) return false;
  });
  $("#filterLevel, #filterType").on("change", function () {
    filterCourses();
  });
  $("#searchInput").on("input", function () {
    filterCourses();
  });
  $(document).on("click", ".btn-request-delete", function () {
    const maKhoaHoc = $(this).data("id");
    Swal.fire({
      title: "Gửi yêu cầu xoá khoá học?",
      input: "textarea",
      inputLabel: "Lý do bạn muốn xoá khoá học này",
      inputPlaceholder: "Nhập lý do...",
      inputAttributes: { "aria-label": "Nhập lý do" },
      showCancelButton: true,
      confirmButtonText: "Gửi yêu cầu",
      cancelButtonText: "Huỷ",
      preConfirm: (lyDo) => {
        if (!lyDo || lyDo.trim().length < 5) {
          Swal.showValidationMessage("Vui lòng nhập lý do xoá (tối thiểu 5 ký tự)");
        }
      }
    }).then((result) => {
      if (result.isConfirmed) {
        const maGiangVien = getCurrentGiangVienId();
        $.ajax({
          url: "http://localhost:8080/api/yeu-cau-xoa-khoa-hoc",
          type: "POST",
          headers: { Authorization: "Bearer " + localStorage.getItem("token"), "Content-Type": "application/json" },
          data: JSON.stringify({
            maKhoaHoc: maKhoaHoc,
            maGiangVien: maGiangVien,
            lyDo: result.value
          }),
          success: function (res) {
            Swal.fire({
              icon: "success",
              title: "Đã gửi yêu cầu xoá",
              text: res.message || "Yêu cầu của bạn sẽ được admin xét duyệt.",
              timer: 2500,
              showConfirmButton: false
            });
            fetchCourses();
          },
          error: function (xhr) {
            let msg = "Lỗi gửi yêu cầu xoá!";
            if (xhr.responseJSON && xhr.responseJSON.message) msg = xhr.responseJSON.message;
            Swal.fire("Lỗi", msg, "error");
          }
        });
      }
    });
  });
  $(document).on("click", ".btn-request-approval", function () {
    const maKhoaHoc = $(this).data("id");
    Swal.fire({
      title: "Bạn chắc chắn muốn gửi yêu cầu duyệt khóa học này?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Gửi",
      cancelButtonText: "Huỷ"
    }).then((result) => {
      if (result.isConfirmed) {
        $.ajax({
          url: `http://localhost:8080/api/khoa-hoc/${maKhoaHoc}/request-approval`,
          type: "PUT",
          headers: { Authorization: "Bearer " + localStorage.getItem("token") },
          success: function (res) {
            Swal.fire("Thành công!", "Đã gửi yêu cầu duyệt khoá học.", "success");
            fetchCourses();
          },
          error: function () {
            Swal.fire("Lỗi!", "Không gửi được yêu cầu duyệt.", "error");
          }
        });
      }
    });
  });

});
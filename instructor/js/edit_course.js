window.openLessonsModal = function (courseId) {
  const lessonsModal = new bootstrap.Modal(document.getElementById("lessonsModal"));
  let chapters = [];
  $("#chaptersContainer").empty();

  // Fetch chương từ API
  $.ajax({
    url: `http://localhost:8080/api/chuong-trinh/khoa-hoc/${courseId}`,
    type: "GET",
    headers: { Authorization: "Bearer " + localStorage.getItem("token") },
    success: function (res) {
      chapters = (res.data && res.data.length) ? res.data : [];
      if (chapters.length === 0) addChapter();
      else chapters.forEach(renderChapter);
      lessonsModal.show();
    },
    error: function () {
      addChapter();
      lessonsModal.show();
    }
  });

  // Thêm 1 chương rỗng
  function addChapter() {
    const chapterIdx = $("#chaptersContainer .chapter").length;
    const html = `
      <div class="chapter mb-3 border p-3 rounded" data-chapter-index="${chapterIdx}" data-ma-chuong="" data-ma-khoahoc="${courseId}">
        <div class="chapter-header d-flex justify-content-between align-items-center">
          <h6 class="mb-0">
            <input type="text" class="form-control d-inline-block w-auto" name="tieuDeChuong" placeholder="Tên chương" required>
          </h6>
          <div>
            <button type="button" class="btn btn-success btn-sm save-chapter-btn me-1"><i class="fa fa-save"></i> Lưu</button>
            <button type="button" class="btn btn-danger btn-sm remove-chapter-btn"><i class="fa fa-trash"></i> Xóa chương</button>
            <button type="button" class="btn btn-outline-primary btn-sm ms-2 manage-lessons-btn">
              <i class="fa fa-book"></i> Quản lý bài học
            </button>

          </div>
        </div>
        <div class="mt-2">
          <textarea class="form-control" name="moTaChuong" rows="2" placeholder="Mô tả chương (không bắt buộc)"></textarea>
        </div>
      </div>`;
    $("#chaptersContainer").append(html);
  }

  // Render 1 chương đã có sẵn
  function renderChapter(chapter, idx) {
    addChapter();
    const $chapter = $("#chaptersContainer .chapter").last();
    $chapter.attr("data-ma-chuong", chapter.maChuongTrinh || "");
    $chapter.find('input[name="tieuDeChuong"]').val(chapter.tieuDe || "");
    $chapter.find('textarea[name="moTaChuong"]').val(chapter.moTa || "");
  }

  // Thêm chương mới
  $("#addChapterBtn").off().on("click", function () {
    addChapter();
  });

  // Xoá chương
  $(document).off("click", ".remove-chapter-btn").on("click", ".remove-chapter-btn", function () {
    const $chapter = $(this).closest(".chapter");
    const maChuong = $chapter.attr("data-ma-chuong");
    if (maChuong) {
      Swal.fire({
        title: "Xác nhận xoá chương này?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Xoá",
        cancelButtonText: "Huỷ"
      }).then((r) => {
        if (r.isConfirmed) {
          $.ajax({
            url: `http://localhost:8080/api/chuong-trinh/${maChuong}`,
            type: "DELETE",
            headers: { Authorization: "Bearer " + localStorage.getItem("token") },
            success: function () {
              $chapter.remove();
              Swal.fire("Đã xoá chương!", "", "success");
            },
            error: function () {
              Swal.fire("Lỗi", "Không xoá được chương!", "error");
            }
          });
        }
      });
    } else {
      $chapter.remove();
    }
  });

  // Lưu chương (thêm mới hoặc update)
  $(document).off("click", ".save-chapter-btn").on("click", ".save-chapter-btn", function () {
    const $chapter = $(this).closest(".chapter");
    const maChuong = $chapter.attr("data-ma-chuong") || null;
    const tieuDe = $chapter.find('input[name="tieuDeChuong"]').val().trim();
    const moTa = $chapter.find('textarea[name="moTaChuong"]').val().trim();
    const thuTuChuong = $chapter.index() + 1;

    if (!tieuDe) {
      Swal.fire("Lỗi", "Tên chương không được để trống!", "error");
      return;
    }
    const dto = {
      maKhoaHoc: courseId,
      tieuDe: tieuDe,
      moTa: moTa,
      thuTuChuong: thuTuChuong
    };

    if (!maChuong) {
      // Thêm mới chương
      $.ajax({
        url: `http://localhost:8080/api/chuong-trinh`,
        type: "POST",
        headers: { Authorization: "Bearer " + localStorage.getItem("token"), "Content-Type": "application/json" },
        data: JSON.stringify(dto),
        success: function (res) {
          $chapter.attr("data-ma-chuong", res.data.maChuongTrinh);
          Swal.fire("Thành công", "Đã thêm chương!", "success");
        },
        error: function () {
          Swal.fire("Lỗi", "Không thêm được chương!", "error");
        }
      });
    } else {
      // Update chương
      $.ajax({
        url: `http://localhost:8080/api/chuong-trinh/${maChuong}`,
        type: "PUT",
        headers: { Authorization: "Bearer " + localStorage.getItem("token"), "Content-Type": "application/json" },
        data: JSON.stringify(dto),
        success: function () {
          Swal.fire("Thành công", "Đã cập nhật chương!", "success");
        },
        error: function () {
          Swal.fire("Lỗi", "Không cập nhật được chương!", "error");
        }
      });
    }
  });

  // Đóng modal thì reload lại giao diện ngoài nếu muốn (tuỳ bạn)
  $("#lessonsModal").off("hidden.bs.modal").on("hidden.bs.modal", function () {
    // window.location.reload(); // tuỳ chọn, hoặc gọi lại hàm fetchCourses ngoài dashboard
  });
};

let currentMaChuongTrinh = null;
let lessonsModalInstance = null;
let currentMaKhoaHoc = null;

$(document).on("click", ".manage-lessons-btn", function () {
    const $chapter = $(this).closest(".chapter");
    currentMaChuongTrinh = $chapter.attr("data-ma-chuong");
    currentMaKhoaHoc = $chapter.attr("data-ma-khoahoc"); // Lưu ý bạn phải set attribute này khi render chương, hoặc lấy qua API
    if (!currentMaChuongTrinh) {
        Swal.fire("Lưu chương trước khi thêm bài học!", "", "info");
        return;
    }

    // Lấy danh sách bài học từ API
    $.ajax({
        url: `http://localhost:8080/api/bai-hoc/chuong/${currentMaChuongTrinh}`,
        type: "GET",
        headers: { Authorization: "Bearer " + localStorage.getItem("token") },
        success: function (res) {
            const lessons = res.data || [];
            renderLessonList(lessons);

            // Hiển thị modal Bootstrap 5 đúng cách
            if (!lessonsModalInstance) {
                lessonsModalInstance = new bootstrap.Modal(document.getElementById("lessonsModal2"));
            }
            lessonsModalInstance.show();
        },
        error: function () {
            renderLessonList([]);
            if (!lessonsModalInstance) {
                lessonsModalInstance = new bootstrap.Modal(document.getElementById("lessonsModal2"));
            }
            lessonsModalInstance.show();
        }
    });
});

function renderLessonList(lessons) {
    let html = `<div id="lessonList">`;
    lessons.forEach((lesson, idx) => {
        html += `
      <div class="lesson-row mb-2 p-2 border rounded" data-ma-bai-hoc="${lesson.maBaiHoc || ''}">
        <div class="d-flex align-items-center mb-2">
          <input type="text" class="form-control me-2" name="lesson-title" value="${lesson.tieuDe || ''}" placeholder="Tên bài học" required>
          <input type="file" class="form-control me-2" name="lesson-video" accept="video/*">
          <span class="current-video small me-2">${lesson.videoUrl ? ('<a href="' + lesson.videoUrl + '" target="_blank">' + (lesson.videoUrl.split('/').pop()) + '</a>') : ''}</span>
          <button type="button" class="btn btn-danger btn-sm remove-lesson-btn"><i class="fa fa-trash"></i></button>
        </div>
      </div>
    `;
    });
    html += `</div>
    <button type="button" class="btn btn-outline-success btn-sm mt-2" id="addLessonBtn">
      + Thêm bài học
    </button>
  `;
    $("#lessonListArea").html(html);
}

// Thêm bài học mới (client only)
$(document).off("click", "#addLessonBtn").on("click", "#addLessonBtn", function () {
    $("#lessonList").append(`
    <div class="lesson-row mb-2 p-2 border rounded" data-ma-bai-hoc="">
      <div class="d-flex align-items-center mb-2">
        <input type="text" class="form-control me-2" name="lesson-title" value="" placeholder="Tên bài học" required>
        <input type="file" class="form-control me-2" name="lesson-video" accept="video/*">
        <span class="current-video small me-2"></span>
        <button type="button" class="btn btn-danger btn-sm remove-lesson-btn"><i class="fa fa-trash"></i></button>
      </div>
    </div>
  `);
});

$(document).off("click", ".remove-lesson-btn").on("click", ".remove-lesson-btn", function () {
    const $row = $(this).closest(".lesson-row");
    const maBaiHoc = $row.attr("data-ma-bai-hoc");

    if (maBaiHoc) {
        Swal.fire({
            title: "Bạn chắc chắn muốn xoá bài học này?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Xoá",
            cancelButtonText: "Huỷ"
        }).then((result) => {
            if (result.isConfirmed) {
                $.ajax({
                    url: `http://localhost:8080/api/bai-hoc/${maBaiHoc}`,
                    type: "DELETE",
                    headers: { Authorization: "Bearer " + localStorage.getItem("token") },
                    success: function () {
                        $row.remove();
                        Swal.fire("Đã xoá bài học!", "", "success");
                    },
                    error: function () {
                        Swal.fire("Lỗi", "Không xoá được bài học!", "error");
                    }
                });
            }
        });
    } else {
        $row.remove();
    }
});


// Lưu thay đổi (add/update tất cả bài học cho chương này, kèm video từng bài học)
$(document).off("click", "#saveLessonsBtn").on("click", "#saveLessonsBtn", function () {
    const lessonDtos = [];
    let valid = true;
    const videos = [];

    $("#lessonList .lesson-row").each(function (idx) {
        const tieuDe = $(this).find('input[name="lesson-title"]').val().trim();
        const maBaiHoc = $(this).attr("data-ma-bai-hoc") || null;
        const videoFile = $(this).find('input[name="lesson-video"]')[0].files[0] || null;
        const videoUrlOld = $(this).find('.current-video a').attr('href') || null;
        if (!tieuDe) valid = false;
        lessonDtos.push({
            tieuDe: tieuDe,
            maBaiHoc: maBaiHoc,
            thuTuBaiHoc: idx + 1,
            videoUrl: (!videoFile && videoUrlOld) ? videoUrlOld : null,
            maKhoaHoc: currentMaKhoaHoc
        });
        videos.push(videoFile || new Blob());
    });

    if (!valid) {
        Swal.fire("Lỗi", "Tên bài học không được để trống!", "error");
        return;
    }

    const formData = new FormData();
    formData.append("lessons", JSON.stringify(lessonDtos));
    videos.forEach(f => formData.append("videos", f));

    $.ajax({
        url: `http://localhost:8080/api/bai-hoc/chuong/${currentMaChuongTrinh}/batch`,
        type: "POST",
        headers: { Authorization: "Bearer " + localStorage.getItem("token") },
        data: formData,
        processData: false, contentType: false,
        success: function () {
            Swal.fire("Thành công", "Đã lưu danh sách bài học!", "success");
            if (lessonsModalInstance) lessonsModalInstance.hide();
        },
        error: function () {
            Swal.fire("Lỗi", "Không lưu được danh sách bài học!", "error");
        }
    });
});

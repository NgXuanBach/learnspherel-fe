import { handleAuthError } from './utils/handleAuthError.js';
$(document).ready(function () {
    const token = localStorage.getItem("token");
    const khoaHocId = new URLSearchParams(window.location.search).get("id");
    let currentVideoId = null;
    let chuongList = [];

    fetchLessons();
    checkKhoaHocHoanThanh();

    function fetchLessons() {
        $.ajax({
            url: `http://localhost:8080/api/chuong-trinh/khoa-hoc/${khoaHocId}/bai-hoc`,
            type: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            },
            success: function (res) {
                const data = res.data;
                chuongList = data.chuongHocResponses || [];

                // Cập nhật tên khóa học
                if (data.tenKhoaHoc) {
                    $(".section-title").text(data.tenKhoaHoc);
                }

                renderLessonList();

                const firstLesson = chuongList.find(c => c.baiHoc.length)?.baiHoc[0];
                if (firstLesson) {
                    loadVideo(firstLesson.maBaiHoc);
                } else {
                    $(".empty-state").removeClass("d-none");
                }
            },
            error: function (xhr) {
                if (handleAuthError(xhr)) return;
                $(".empty-state").removeClass("d-none");
            }
        });
    }

    function renderLessonList() {
        const $container = $("#lesson-list");
        $container.empty();

        if (!chuongList.length) {
            $(".empty-state").removeClass("d-none");
            return;
        }

        chuongList.forEach(chuong => {
            const chuongId = `chuong-${chuong.maChuong}`;
            let html = `
            <div class="accordion mb-2" id="accordion-${chuongId}">
                <div class="accordion-item">
                    <h2 class="accordion-header" id="heading-${chuongId}">
                        <button class="accordion-button collapsed" type="button"
                            data-bs-toggle="collapse" data-bs-target="#collapse-${chuongId}">
                            ${chuong.tenChuong}
                        </button>
                    </h2>
                    <div id="collapse-${chuongId}" class="accordion-collapse collapse">
                        <div class="accordion-body p-0">
        `;

            if (chuong.baiHoc.length === 0) {
                html += `<div class="p-3 text-muted">Chưa có bài học nào trong chương này.</div>`;
            } else {
                chuong.baiHoc.forEach(bai => {
                    const isActive = bai.maBaiHoc === currentVideoId;
                    const statusIcon =
                        bai.status === "watched" ? "fas fa-check-circle text-success" :
                            bai.status === "watching" ? "fas fa-play-circle text-primary" : "far fa-circle";

                    html += `
                    <div class="lesson-item ${isActive ? 'active' : ''}" data-id="${bai.maBaiHoc}" data-url="${bai.videoUrl}">
                        <div class="d-flex justify-content-between align-items-center px-3 py-2">
                            <div>
                                <i class="${statusIcon} me-2 status-icon"></i>
                                <span>${bai.tieuDe}</span>
                            </div>
                            <span>${bai.thoiLuong}</span>
                        </div>
                    </div>
                `;
                });
            }

            html += `
                        </div>
                    </div>
                </div>
            </div>
        `;

            $container.append(html);
        });
    }

    function loadVideo(lessonId) {
        let selectedLesson = null;
        let selectedChuongId = null;

        // Tìm bài học và chương tương ứng
        chuongList.forEach(ch => {
            ch.baiHoc.forEach(bai => {
                if (bai.maBaiHoc === lessonId) {
                    selectedLesson = bai;
                    selectedChuongId = ch.maChuong;
                }
            });
        });

        if (!selectedLesson) return;

        currentVideoId = lessonId;

        // 🧠 Nếu không có video
        if (!selectedLesson.videoUrl) {
            $("#main-video").addClass("d-none");
            Swal.fire({ icon: 'error', title: 'Không thể tải video', text: 'Bài học này chưa có video hoặc video bị lỗi.' });
            return;
        }

        // 🧠 Load video vào player
        $("#main-video").removeClass("d-none");
        $("#video-source").attr("src", selectedLesson.videoUrl);
        $("#main-video")[0].load();

        // 🧠 Nếu chưa có trạng thái thì cập nhật API
        if (selectedLesson.status !== "watched" && selectedLesson.status !== "watching") {
            // Cập nhật trạng thái bài học local trước
            chuongList.forEach(ch => {
                ch.baiHoc.forEach(bai => {
                    if (bai.maBaiHoc === lessonId) {
                        bai.status = "watching";
                    }
                });
            });

            // Gọi API để lưu trạng thái
            $.ajax({
                url: "http://localhost:8080/api/tien-do-hoc-tap",
                type: "POST",
                headers: {
                    Authorization: "Bearer " + token,
                    "Content-Type": "application/json"
                },
                data: JSON.stringify({
                    maBaiHoc: lessonId,
                    trangThai: "DANG_HOC"
                }),
                success: function () {
                    console.log("Trạng thái đang học được cập nhật thành công.");
                },
                error: function (xhr) {
                    if (handleAuthError(xhr)) return;
                    console.error("Không thể cập nhật trạng thái đang học:", xhr);
                    // Hoàn tác trạng thái local nếu cần
                    chuongList.forEach(ch => {
                        ch.baiHoc.forEach(bai => {
                            if (bai.maBaiHoc === lessonId) {
                                bai.status = null; // Hoặc trạng thái trước đó
                            }
                        });
                    });
                    updateLessonListAndAccordion(selectedChuongId); // Render lại để cập nhật giao diện
                }
            });
        }

        // Render danh sách và mở chương
        updateLessonListAndAccordion(selectedChuongId);

        // Hiển thị thông tin
        $("#video-title").text(selectedLesson.tieuDe);
        $("#video-duration").text(selectedLesson.thoiLuong);
        $(".mark-watched-btn").removeClass("d-none").data("id", lessonId);
    }

    // Hàm helper để render danh sách và mở chương
    function updateLessonListAndAccordion(selectedChuongId) {
        renderLessonList();
        if (selectedChuongId) {
            $(".accordion-collapse").removeClass("show");
            $(`.accordion-button`).addClass("collapsed");
            $(`#collapse-chuong-${selectedChuongId}`).addClass("show");
            $(`#accordion-${selectedChuongId} .accordion-button`).removeClass("collapsed");
        }
    }


    $(document).on("click", ".lesson-item", function () {
        const lessonId = parseInt($(this).data("id"));
        loadVideo(lessonId);
    });

    $(document).on("click", ".mark-watched-btn", function () {
        const lessonId = parseInt($(this).data("id"));

        Swal.fire({
            title: 'Xác nhận',
            text: 'Bạn có chắc muốn đánh dấu bài học này là đã xem?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Đánh dấu',
            cancelButtonText: 'Huỷ',
            confirmButtonColor: '#28a745'
        }).then((result) => {
            if (result.isConfirmed) {
                $.ajax({
                    url: "http://localhost:8080/api/tien-do-hoc-tap",
                    type: "POST",
                    headers: {
                        Authorization: "Bearer " + token,
                        "Content-Type": "application/json"
                    },
                    data: JSON.stringify({
                        maBaiHoc: lessonId,
                        trangThai: "HOAN_THANH"
                    }),
                    success: function () {
                        // Cập nhật trạng thái bài học local
                        chuongList.forEach(ch => {
                            ch.baiHoc.forEach(bai => {
                                if (bai.maBaiHoc === lessonId) {
                                    bai.status = "watched";
                                }
                            });
                        });

                        renderLessonList();

                        Swal.fire({
                            icon: 'success',
                            title: 'Đã đánh dấu',
                            text: 'Bài giảng đã được đánh dấu là đã xem.',
                            timer: 1500,
                            showConfirmButton: false
                        });
                        checkKhoaHocHoanThanh();
                    },
                    error: function (xhr) {
                        if (handleAuthError(xhr)) return;
                        Swal.fire({
                            icon: 'error',
                            title: 'Thất bại',
                            text: 'Không thể cập nhật tiến độ. Vui lòng thử lại.',
                        });
                    }
                });
            }
        });
    });
    function checkKhoaHocHoanThanh() {
        $.ajax({
            url: `http://localhost:8080/api/tien-do-hoc-tap/hoan-thanh/${khoaHocId}`,
            type: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            },
            success: function (res) {
                if (res.data === true) {
                    // Check tiếp xem user đã có chứng chỉ chưa
                    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
                    if (!userInfo || !userInfo.maNguoiDung) {
                        // Không xác định được user => không hiện nút kiểm tra
                        $("#quiz-button-container").empty();
                        return;
                    }
                    // Gọi API lấy chứng chỉ theo userId và courseId
                    $.ajax({
                        url: `http://localhost:8080/api/certificates/user/${userInfo.maNguoiDung}/course/${khoaHocId}`,
                        type: "GET",
                        headers: {
                            Authorization: `Bearer ${token}`
                        },
                        // ... đoạn success của ajax lấy chứng chỉ ...
                        // ... (sau khi đã có chứng chỉ, trong success của ajax lấy chứng chỉ)
                        success: function (certRes) {
                            $("#quiz-button-container").html(`
                            <div class="alert alert-success text-center mt-4">
                                <i class="fas fa-award me-2"></i>
                                Bạn đã nhận chứng chỉ cho khoá học này!
                                <br>
                                <a href="certificate.html?id=${khoaHocId}" class="btn btn-outline-primary mt-3">
                                    Xem chứng chỉ
                                </a>
                            </div>
                            `);

                            // Kiểm tra đã đánh giá khoá học hay chưa
                            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
                            if (!userInfo || !userInfo.maNguoiDung) {
                                $("#review-button-container").empty();
                                return;
                            }
                            $.ajax({
                                url: `http://localhost:8080/api/danh-gia-khoa-hoc/khoa-hoc/${khoaHocId}`,
                                method: "GET",
                                headers: {
                                    Authorization: `Bearer ${token}`
                                },
                                success: function (reviews) {
                                    // Kiểm tra xem user đã đánh giá chưa
                                    const reviewed = reviews.some(r => r.maNguoiDung === userInfo.maNguoiDung);
                                    if (reviewed) {
                                        // Đã đánh giá, hiện nút đã disabled
                                        $("#review-button-container").html(`
                                        <button class="btn btn-lg btn-secondary mt-3" id="btnRateCourse" disabled>
                                            <i class="fa fa-star"></i> Đã đánh giá khoá học
                                        </button>
                                        `);
                                    } else {
                                        // Chưa đánh giá, cho phép đánh giá
                                        $("#review-button-container").html(`
                                        <button class="btn btn-lg btn-warning mt-3" id="btnRateCourse">
                                            <i class="fa fa-star"></i> Đánh giá khoá học
                                        </button>
                                        `);
                                    }
                                },
                                error: function () {
                                    // Nếu không lấy được đánh giá, vẫn cho nút đánh giá (phòng lỗi backend)
                                    $("#review-button-container").html(`
                                    <button class="btn btn-lg btn-warning mt-3" id="btnRateCourse">
                                        <i class="fa fa-star"></i> Đánh giá khoá học
                                    </button>
                                    `);
                                }
                            });
                            // ... (sau khi xử lý xong nút đánh giá khóa học)
                            maGiangVien = certRes && certRes.maGiangVien ? certRes.maGiangVien : (certRes && certRes.giangVienId ? certRes.giangVienId : null);
                            if (maGiangVien) {
                                // Kiểm tra đã đánh giá giảng viên chưa
                                $.ajax({
                                    url: `http://localhost:8080/api/danh-gia-giang-vien/giang-vien/${maGiangVien}`,
                                    method: "GET",
                                    headers: {
                                        Authorization: `Bearer ${token}`
                                    },
                                    success: function (teacherReviews) {
                                        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
                                        const reviewedTeacher = teacherReviews.some(r => r.maNguoiDung === userInfo.maNguoiDung);
                                        if (reviewedTeacher) {
                                            $("#teacher-review-button-container").html(`
                                                <button class="btn btn-lg btn-secondary mt-3" id="btnRateTeacher" disabled>
                                                     <i class="fa fa-graduation-cap"></i>  Đã đánh giá giảng viên
                                                </button>
                                            `);
                                        } else {
                                            $("#teacher-review-button-container").html(`
                                                <button class="btn btn-lg btn-info mt-3" id="btnRateTeacher">
                                                     <i class="fa fa-graduation-cap"></i> Đánh giá giảng viên
                                                </button>
                                            `);
                                        }
                                    },
                                    error: function () {
                                        // Nếu lỗi, vẫn hiện nút để user có thể đánh giá
                                        $("#teacher-review-button-container").html(`
                                            <button class="btn btn-lg btn-info mt-3" id="btnRateTeacher">
                                                 <i class="fa fa-graduation-cap"></i> Đánh giá giảng viên
                                            </button>
                                        `);
                                    }
                                });
                            } else {
                                // Nếu không lấy được mã giảng viên, ẩn nút
                                $("#teacher-review-button-container").empty();
                            }

                        },


                        error: function (xhr) {
                            // Nếu chưa có chứng chỉ (thường trả về 404), thì hiển thị nút kiểm tra cuối khoá
                            if (xhr.status === 404) {
                                const quizButton = `
                                <div class="text-center mt-4">
                                    <a href="final-quiz.html?id=${khoaHocId}" class="btn btn-lg btn-outline-primary shadow-sm" id="quiz-btn">
                                        <i class="fas fa-clipboard-check me-2"></i> Kiểm tra cuối khoá
                                    </a>
                                </div>`;
                                $("#quiz-button-container").html(quizButton);
                            } else {
                                // Nếu lỗi khác (hệ thống), có thể log ra hoặc ẩn luôn nút kiểm tra
                                $("#quiz-button-container").empty();
                            }
                        }
                    });
                } else {
                    // Chưa hoàn thành khoá học nên chưa cho kiểm tra
                    $("#quiz-button-container").empty();
                }
            },
            error: function (xhr) {
                if (handleAuthError(xhr)) return;
                console.error("Lỗi kiểm tra hoàn thành khoá học:", xhr);
                $("#quiz-button-container").empty();
            }
        });
    }
    $(document).on("click", "#btnRateCourse", function () {
        Swal.fire({
            title: 'Đánh giá khoá học',
            html:
                `<div id="starRating" style="font-size:2.2rem;">
                <i class="fa fa-star-o rate-star" data-value="1"></i>
                <i class="fa fa-star-o rate-star" data-value="2"></i>
                <i class="fa fa-star-o rate-star" data-value="3"></i>
                <i class="fa fa-star-o rate-star" data-value="4"></i>
                <i class="fa fa-star-o rate-star" data-value="5"></i>
            </div>
            <textarea id="courseComment" class="swal2-textarea" rows="3" placeholder="Nhận xét của bạn..."></textarea>`,
            showCancelButton: true,
            confirmButtonText: 'Gửi đánh giá',
            cancelButtonText: 'Huỷ',
            focusConfirm: false,
            didOpen: () => {
                let selected = 0;
                $('.rate-star').on('mouseenter', function () {
                    const v = $(this).data('value');
                    $('.rate-star').each(function (i) {
                        $(this).toggleClass('fa-star', i < v).toggleClass('fa-star-o', i >= v);
                    });
                }).on('mouseleave', function () {
                    $('.rate-star').each(function (i) {
                        $(this).toggleClass('fa-star', i < selected).toggleClass('fa-star-o', i >= selected);
                    });
                }).on('click', function () {
                    selected = $(this).data('value');
                    $('.rate-star').each(function (i) {
                        $(this).toggleClass('fa-star', i < selected).toggleClass('fa-star-o', i >= selected);
                    });
                    $('#starRating').data('selected', selected);
                });
            },
            preConfirm: () => {
                const stars = $('#starRating').data('selected') || 0;
                const comment = $('#courseComment').val().trim();
                if (stars === 0) {
                    Swal.showValidationMessage('Bạn chưa chọn số sao!');
                    return false;
                }
                return { stars, comment };
            }
        }).then((result) => {
            if (result.isConfirmed) {
                const stars = result.value.stars;
                const comment = result.value.comment;
                sendCourseReview(stars, comment);
            }
        });
    });

    // Gửi đánh giá lên server
    function sendCourseReview(stars, comment) {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (!userInfo || !userInfo.maNguoiDung) {
            Swal.fire("Lỗi!", "Bạn chưa đăng nhập.", "error");
            return;
        }
        $.ajax({
            url: "http://localhost:8080/api/danh-gia-khoa-hoc",
            method: "POST",
            contentType: "application/json",
            headers: {
                Authorization: `Bearer ${localStorage.getItem('token')}`
            },
            data: JSON.stringify({
                maKhoaHoc: khoaHocId,
                maNguoiDung: userInfo.maNguoiDung,
                diemSo: stars,
                binhLuan: comment
            }),
            success: function () {
                Swal.fire('Cảm ơn!', 'Đánh giá của bạn đã được ghi nhận.', 'success');
                $("#btnRateCourse").prop("disabled", true).text("★Đã đánh giá");
            },
            error: function () {
                Swal.fire("Lỗi!", "Không gửi được đánh giá. Vui lòng thử lại.", "error");
            }
        });
    }
    $(document).on("click", "#btnRateTeacher", function () {
        Swal.fire({
            title: 'Đánh giá giảng viên',
            html:
                `<div id="teacherStarRating" style="font-size:2.2rem;">
                <i class="fa fa-star-o rate-teacher-star" data-value="1"></i>
                <i class="fa fa-star-o rate-teacher-star" data-value="2"></i>
                <i class="fa fa-star-o rate-teacher-star" data-value="3"></i>
                <i class="fa fa-star-o rate-teacher-star" data-value="4"></i>
                <i class="fa fa-star-o rate-teacher-star" data-value="5"></i>
            </div>
            <textarea id="teacherComment" class="swal2-textarea" rows="3" placeholder="Nhận xét của bạn về giảng viên..."></textarea>`,
            showCancelButton: true,
            confirmButtonText: 'Gửi đánh giá',
            cancelButtonText: 'Huỷ',
            focusConfirm: false,
            didOpen: () => {
                let selected = 0;
                $('.rate-teacher-star').on('mouseenter', function () {
                    const v = $(this).data('value');
                    $('.rate-teacher-star').each(function (i) {
                        $(this).toggleClass('fa-star', i < v).toggleClass('fa-star-o', i >= v);
                    });
                }).on('mouseleave', function () {
                    $('.rate-teacher-star').each(function (i) {
                        $(this).toggleClass('fa-star', i < selected).toggleClass('fa-star-o', i >= selected);
                    });
                }).on('click', function () {
                    selected = $(this).data('value');
                    $('.rate-teacher-star').each(function (i) {
                        $(this).toggleClass('fa-star', i < selected).toggleClass('fa-star-o', i >= selected);
                    });
                    $('#teacherStarRating').data('selected', selected);
                });
            },
            preConfirm: () => {
                const stars = $('#teacherStarRating').data('selected') || 0;
                const comment = $('#teacherComment').val().trim();
                if (stars === 0) {
                    Swal.showValidationMessage('Bạn chưa chọn số sao!');
                    return false;
                }
                return { stars, comment };
            }
        }).then((result) => {
            if (result.isConfirmed) {
                const stars = result.value.stars;
                const comment = result.value.comment;
                sendTeacherReview(stars, comment);
            }
        });
    });
    let maGiangVien = null;
    function sendTeacherReview(stars, comment) {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (!userInfo || !userInfo.maNguoiDung) {
            Swal.fire("Lỗi!", "Bạn chưa đăng nhập.", "error");
            return;
        }
        // Lấy maGiangVien từ certRes hoặc biến toàn cục bạn đã lưu
        if (!maGiangVien) {
            Swal.fire("Lỗi!", "Không xác định được giảng viên.", "error");
            return;
        }
        $.ajax({
            url: "http://localhost:8080/api/danh-gia-giang-vien",
            method: "POST",
            contentType: "application/json",
            headers: {
                Authorization: `Bearer ${localStorage.getItem('token')}`
            },
            data: JSON.stringify({
                maNguoiDung: userInfo.maNguoiDung,
                maGiangVien: maGiangVien,
                diemSo: stars,
                binhLuan: comment
            }),
            success: function () {
                Swal.fire('Cảm ơn!', 'Đánh giá của bạn về giảng viên đã được ghi nhận.', 'success');
                $("#btnRateTeacher").prop("disabled", true).text("Đã đánh giá giảng viên");
            },
            error: function () {
                Swal.fire("Lỗi!", "Không gửi được đánh giá. Vui lòng thử lại.", "error");
            }
        });
    }


    new WOW().init();
});

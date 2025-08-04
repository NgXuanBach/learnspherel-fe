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
            if (redirectUrl) {
                window.location.href = redirectUrl;
            }
        });
    }

    const urlParams = new URLSearchParams(window.location.search);
    const courseId = urlParams.get('id');
    if (!courseId) {
        showAlert('Không tìm thấy ID khóa học.', 'error');
        return;
    }
    $('#demo-learn-button').on('click', function (e) {
        e.preventDefault();
        if (courseId) {
            window.location.href = `trial.html?id=${courseId}`;
        } else {
            showAlert("Không tìm thấy mã khóa học để chuyển trang học thử.", 'error');
        }
    });

    $.ajax({
        url: `http://localhost:8080/api/khoa-hoc/${courseId}`,
        method: "GET",
        contentType: "application/json",
        success: function (res) {
            if (res.success && res.data) {
                const course = res.data;

                $('#course-title').text(course.tieuDe || 'Chưa có tiêu đề');
                $('#course-title-nav').text(course.tieuDe || 'Khóa học');
                $('#course-full-description').text(course.moTa || 'Chưa có mô tả');

                const image = course.anhDaiDien || '/img/course-default.jpg';
                console.log('Image URL:', course.anhDaiDien);
                $('#course-image-container img').attr('src', image).attr('alt', course.tieuDe || 'Ảnh khoá học');
                const imageGiangVien = course.anhDaiDienGiangVien ? course.anhDaiDienGiangVien.replace(/^\/+/, '') : 'img/avatar-default.jpg';
                $('.img-giangvien').attr('src', imageGiangVien).attr('alt', course.tenGiangVien || 'Ảnh đại diện giảng viên');
                $('#course-image-container-sidebar img').attr('src', image).attr('alt', course.tieuDe || 'Ảnh khoá học');

                $('#course-rating').text(course.diemDanhGiaKhoaHoc ? course.diemDanhGiaKhoaHoc.toFixed(1) : 'Chưa có');
                $('#course-participants').text(`${(course.soNguoiThamGia || 0).toLocaleString("vi-VN")} học viên`);
                $('#course-participants-detail').text(`${(course.soNguoiThamGia || 0).toLocaleString("vi-VN")} học viên`);
                $('#course-level').text(getTrinhDo(course.trinhDo));
                $('#course-level-detail').text(getTrinhDo(course.trinhDo));
                $('#course-duration').text((course.tongThoiLuong || 0).toFixed(1));
                $('#course-duration-detail').text((course.tongThoiLuong || 0).toFixed(1) + ' giờ');
                $('#course-lectures').text(course.soBaiGiang || 0);
                $('#course-language').text(course.ngonNgu || 'Chưa xác định');
                $('#course-access').text(getThoiHan(course.thoiHan));
                $('#course-certificate').text(course.chungChi ? 'Có' : 'Không');

                $('#instructor-name').text(course.tenGiangVien || 'Giảng viên LearnSpherel');
                $('#instructor-name-detail').text(course.tenGiangVien || 'Giảng viên LearnSpherel');
                setTextAfterIcon('#instructor-rating', `Xếp hạng giảng viên: ${course.diemDanhGiaGiangVien ? course.diemDanhGiaGiangVien.toFixed(2) : 'Chưa có'}`);
                setTextAfterIcon('#instructor-reviews', `${(course.soDanhGiaGiangVien || 0).toLocaleString("vi-VN")} đánh giá`);
                setTextAfterIcon('#instructor-students', `${(course.soHocVienGiangVien || 0).toLocaleString("vi-VN")} học viên`);
                setTextAfterIcon('#instructor-courses', `${(course.soKhoaHocGiangVien || 0)} khóa học`);
                $('#instructor-bio').text('Giám đốc chương trình học tại LearnSpherel và chuyên gia công nghệ sáng tạo.');

                $('#course-price-status').text(course.coPhi ? 'TRẢ PHÍ' : 'MIỄN PHÍ');
                $('#course-price').html(course.coPhi ? `${(course.gia || 0).toLocaleString("vi-VN")} VNĐ <small><del>999.000 VNĐ</del></small>` : '0 VNĐ');

                // $.ajax({
                //     url: 'http://localhost:8080/api/ky-nang',
                //     method: 'GET',
                //     contentType: 'application/json',
                //     success: function (kyNangRes) {
                //         if (kyNangRes.success && kyNangRes.data) {
                //             const kyNangMap = {};
                //             kyNangRes.data.forEach(kyNang => {
                //                 kyNangMap[kyNang.maKyNang] = kyNang.tenKyNang;
                //             });
                //             if (course.kyNangIds && course.kyNangIds.length) {
                //                 let skillsHtml = '';
                //                 course.kyNangIds.forEach(id => {
                //                     const skillName = kyNangMap[id] || `Kỹ năng ${id}`;
                //                     skillsHtml += `<span class="badge rounded-pill text-white bg-primary px-4 py-2 m-2" style="font-size: 15px; font-weight: normal;">${skillName}</span>`;
                //                 });
                //                 $('#course-skills').html(skillsHtml);
                //             } else {
                //                 $('#course-skills').html('Chưa có kỹ năng');
                //             }
                //         } else {
                //             $('#course-skills').html('Chưa có kỹ năng');
                //         }
                //     },
                //     error: function (xhr) {
                //         $('#course-skills').html('Chưa có kỹ năng');
                //     }
                // });

                // ✅ Load chương trình học theo khóa học
                $.ajax({
                    url: `http://localhost:8080/api/chuong-trinh/khoa-hoc/${courseId}`,
                    method: 'GET',
                    contentType: 'application/json',
                    success: function (chuongTrinhRes) {
                        if (chuongTrinhRes.success && chuongTrinhRes.data) {
                            const programs = chuongTrinhRes.data;
                            let accordionHtml = '';
                            programs.forEach((module, index) => {
                                const moduleId = `chuong-trinh-${index}`;
                                let lessonsHtml = '';
                                if (module.baiHocs && module.baiHocs.length) {
                                    lessonsHtml = module.baiHocs.map(lesson => `<li><i class="fa fa-video text-danger"></i> ${lesson.tieuDe}</li>`).join('');
                                } else {
                                    lessonsHtml = '<li>Chưa có bài học</li>';
                                }
                                accordionHtml += `
                                    <div class="accordion-item">
                                        <h2 class="accordion-header">
                                            <button class="accordion-button collapsed" type="button"
                                                data-bs-toggle="collapse" data-bs-target="#${moduleId}"
                                                aria-expanded="false" aria-controls="${moduleId}">
                                                ${module.tieuDe}
                                            </button>
                                        </h2>
                                        <div id="${moduleId}" class="accordion-collapse collapse"
                                            data-bs-parent="#accordionFlushExample">
                                            <div class="accordion-body">
                                                <ul>${lessonsHtml}</ul>
                                            </div>
                                        </div>
                                    </div>`;
                            });
                            $('#accordionFlushExample').html(accordionHtml);
                        } else {
                            $('#accordionFlushExample').html('<p>Không có chương trình học.</p>');
                        }
                    },
                    error: function (xhr) {
                        console.log(xhr.responseJSON.statusCode);
                        if (xhr.responseJSON.statusCode === 404) {
                            $('#accordionFlushExample').html(`<p>${xhr.responseJSON.message}</p>`);
                        } else {
                            $('#accordionFlushExample').html('<p>Lỗi khi tải chương trình học.</p>');
                        }
                    }
                });

                // Nút "THÊM VÀO GIỎ HÀNG"
                $('#add-to-cart').off('click').on('click', function () {
                    const token = localStorage.getItem('token');
                    if (!token) {
                        showAlert('Vui lòng đăng nhập để thêm vào giỏ hàng', 'warning', 'login.html');
                        return;
                    }

                    // Gọi API lấy thông tin người dùng (giả sử có sẵn maNguoiDung trong localStorage hoặc gọi API)
                    const userInfo = JSON.parse(localStorage.getItem("userInfo")) || {};
                    const maNguoiDung = userInfo.maNguoiDung; // hoặc thay thế bằng trường chính xác

                    if (!maNguoiDung) {
                        showAlert('Không tìm thấy thông tin người dùng.', 'error');
                        return;
                    }

                    $.ajax({
                        url: 'http://localhost:8080/api/gio-hang',
                        method: 'POST',
                        contentType: 'application/json',
                        headers: { "Authorization": "Bearer " + token },
                        data: JSON.stringify({
                            maNguoiDung: maNguoiDung,
                            maKhoaHoc: Number(courseId)
                        }),
                        success: function (response) {
                            Swal.fire({
                                icon: 'success',
                                title: response.message || 'Đã thêm vào giỏ hàng',
                                showCancelButton: true,
                                confirmButtonText: 'Xem giỏ hàng',
                                cancelButtonText: 'Tiếp tục xem khóa học',
                                confirmButtonColor: '#3f81fb'
                            }).then((result) => {
                                if (result.isConfirmed) {
                                    window.location.href = 'cart.html';
                                }
                            });
                        },
                        error: function (xhr) {
                            if (handleAuthError(xhr)) return;
                            const errMsg = xhr.responseJSON.message || 'Lỗi khi thêm vào giỏ hàng';
                            showAlert(errMsg, 'error');
                        }
                    });
                });

            }
        },
        error: function (xhr) {
            const message = xhr.responseJSON ? xhr.responseJSON.message : 'Không thể tải thông tin khóa học. Vui lòng thử lại sau.';
        }
    });
    function renderStars(num) {
        let html = '';
        for (let i = 1; i <= 5; i++) {
            html += `<i class="fa${i <= num ? 's' : 'r'} fa-star text-warning"></i>`;
        }
        return html;
    }

    function renderReviewList(reviews) {
        if (!reviews.length) {
            $("#course-review-list").html('<div class="text-muted">Chưa có đánh giá nào cho khoá học này.</div>');
            return;
        }
        let html = '';
        reviews.forEach(r => {
            html += `
        <div class="card mb-2 shadow-sm">
            <div class="card-body p-3">
                <div class="d-flex align-items-center mb-2">
                    <div class="avatar bg-light rounded-circle text-center me-3" style="width:44px;height:44px;">
                        <i class="fa fa-user text-primary" style="font-size:2rem;line-height:44px"></i>
                    </div>
                    <div>
                        <b>${r.tenNguoiDung || 'Học viên ẩn danh'}</b><br>
                        <span class="small text-muted">${new Date(r.ngayTao).toLocaleDateString('vi-VN')}</span>
                    </div>
                    <div class="ms-auto">${renderStars(r.diemSo)}</div>
                </div>
                <div class="ps-2" style="white-space: pre-line">${r.binhLuan ? r.binhLuan : '<span class="text-muted">Không có nhận xét</span>'}</div>
            </div>
        </div>`;
        });
        $("#course-review-list").html(html);
    }

    function loadCourseReviews(courseId) {
        $.ajax({
            url: `http://localhost:8080/api/danh-gia-khoa-hoc/khoa-hoc/${courseId}`,
            method: "GET",
            success: function (reviews) {
                renderReviewList(reviews);
            },
            error: function () {
                $("#course-review-list").html('<div class="text-danger">Không thể tải đánh giá khoá học.</div>');
            }
        });
    }

    // ... Bên trong $(document).ready(function () { ... }) sau khi xác định courseId:
    loadCourseReviews(courseId);

    if (typeof Swal === 'undefined') {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/sweetalert2@11';
        document.head.appendChild(script);
    }

    function getTrinhDo(val) {
        if (val === 'CO_BAN') return 'Người mới bắt đầu';
        if (val === 'TRUNG_CAP') return 'Trung cấp';
        if (val === 'NANG_CAO') return 'Nâng cao';
        return 'Chưa xác định';
    }

    function getThoiHan(val) {
        if (val === 'TRON_DOI') return 'Trọn đời';
        if (val === 'ONE_NAM') return '1 năm';
        if (val === 'SIX_THANG') return '6 tháng';
        if (val === 'THREE_THANG') return '3 tháng';
        return 'Chưa xác định';
    }

    function setTextAfterIcon(selector, text) {
        $(selector).contents().filter(function () {
            return this.nodeType === 3;
        }).first().replaceWith(' ' + text);
    }
});

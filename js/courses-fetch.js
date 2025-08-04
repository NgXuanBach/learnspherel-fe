$(document).ready(function () {
    $(".container-xxl .row.g-4.py-2").empty();

    let allCourses = [];
    let currentFilter = "all";
    let currentKeyword = "";

    function renderCourses(courses) {
        let html = '';
        if (!courses.length) {
            html = `
                <div class="col-12 text-center">
                    <h5>Không tìm thấy khoá học nào phù hợp!</h5>
                </div>
            `;
            $(".container-xxl .row.g-4.py-2").html(html);
            return;
        }
        courses.forEach(function (course, idx) {
            const courseImage = course.anhDaiDien || `img/course-default.jpg`;
            const courseType = course.coPhi ? "TRẢ PHÍ" : "MIỄN PHÍ";
            const coursePrice = course.coPhi
                ? (course.gia ? course.gia.toLocaleString("vi-VN") + " VNĐ" : "Liên hệ")
                : "0 VNĐ";
            const badgeColor = course.coPhi ? "#0ed44c" : "#3f81fb";
            const courseLevel = course.trinhDo === "CO_BAN"
                ? "Người mới bắt đầu"
                : (course.trinhDo === "TRUNG_CAP" ? "Trung cấp" : "Nâng cao");
            const rating = course.diemDanhGiaKhoaHoc ? course.diemDanhGiaKhoaHoc.toFixed(2) : "Chưa có";
            const learners = course.soNguoiThamGia ? `${course.soNguoiThamGia.toLocaleString("vi-VN")} học viên` : "0 học viên";
            const duration = course.tongThoiLuong ? `${course.tongThoiLuong.toFixed(1)} Giờ` : "Chưa xác định";
            html += `
                <div class="col-lg-3 col-md-6 wow fadeInUp" data-wow-delay="0.1s">
                    <div class="course-item shadow">
                        <div class="position-relative overflow-hidden text-light image">
                            <img class="img-fluid" src="${courseImage}" alt="${course.tieuDe}">
                            <div style="position:absolute;top:15px;left:16px;font-size:12px;border-radius:3px;background-color:${badgeColor};"
                                class="px-2 py-1 fw-bold text-uppercase">${courseType}</div>
                        </div>
                        <div class="p-2 pb-0">
                            <h5 class="mb-1"><a href="single.html?id=${course.maKhoaHoc}" class="text-dark">${course.tieuDe}</a></h5>
                        </div>
                        <div class="d-flex">
                            <small class="flex-fill text-center py-1 px-2"><i class="fa fa-star text-warning me-2"></i>${rating}</small>
                            <small class="flex-fill text-center py-1 px-2"><i class="fa fa-user-graduate me-2"></i>${learners}</small>
                            <small class="flex-fill text-center py-1 px-2"><i class="fa fa-user me-2"></i>${courseLevel}</small>
                        </div>
                        <div class="d-flex">
                            <small class="flex-fill text-left p-2 px-2"><i class="fa fa-clock me-2"></i>${duration}</small>
                            <small class="py-1 px-2 fw-bold fs-6 text-center">${coursePrice}</small>
                            <small class="text-primary py-1 px-2 fw-bold fs-6" style="float:right;">
                                <a href="single.html?id=${course.maKhoaHoc}">Tìm hiểu</a>
                                <i class="fa fa-chevron-right me-2 fs-10"></i>
                            </small>
                        </div>
                    </div>
                </div>
            `;
        });
        $(".container-xxl .row.g-4.py-2").html(html);
    }

    function filterCourses() {
        let filtered = allCourses;
        // Lọc theo từ khóa trước
        if (currentKeyword) {
            const keyword = currentKeyword.toLowerCase();
            filtered = filtered.filter(course =>
                (course.tieuDe && course.tieuDe.toLowerCase().includes(keyword)) ||
                (course.moTa && course.moTa.toLowerCase().includes(keyword)) ||
                (course.tenGiangVien && course.tenGiangVien.toLowerCase().includes(keyword))
            );
        }
        // Lọc theo filter button
        switch (currentFilter) {
            case "free":
                filtered = filtered.filter(c => !c.coPhi);
                break;
            case "paid":
                filtered = filtered.filter(c => c.coPhi);
                break;
            case "basic":
                filtered = filtered.filter(c => c.trinhDo === "CO_BAN");
                break;
            case "intermediate":
                filtered = filtered.filter(c => c.trinhDo === "TRUNG_CAP");
                break;
            case "advanced":
                filtered = filtered.filter(c => c.trinhDo === "NANG_CAO");
                break;
            // "all" không filter thêm gì
        }
        renderCourses(filtered);
    }

    // Lấy danh sách khoá học
    $.ajax({
        url: "http://localhost:8080/api/khoa-hoc",
        method: "GET",
        contentType: "application/json",
        success: function (res) {
            if (res.success && res.data && res.data.length > 0) {
                allCourses = res.data;
                filterCourses();
            } else {
                renderCourses([]);
            }
        },
        error: function (xhr) {
            $(".container-xxl .row.g-4.py-2").html(`
                <div class="col-12 text-center">
                    <h5 class="text-danger">Không thể tải danh sách khóa học!</h5>
                </div>
            `);
        }
    });

    // Filter khi nhập vào ô tìm kiếm
    $(document).on("input", "#course-search", function () {
        currentKeyword = $(this).val().trim();
        filterCourses();
    });

    // Filter khi click button
    $(document).on("click", ".filter-btn", function () {
        $(".filter-btn").removeClass("active");
        $(this).addClass("active");
        currentFilter = $(this).data("filter");
        filterCourses();
    });
});

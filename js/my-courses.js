import { handleAuthError } from './utils/handleAuthError.js';
$(document).ready(function () {
    const token = localStorage.getItem("token");
    let myCourses = [];

    function fetchMyCourses() {
        $.ajax({
            url: "http://localhost:8080/api/khoa-hoc/my-courses",
            type: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            },
            success: function (res) {
                myCourses = res.data || [];
                loadCourses("all");
            },
            error: function (xhr) {
                if (handleAuthError(xhr)) return;
                $(".empty-state").removeClass("d-none").find("h4").text("Không thể tải khóa học.");
            }
        });
    }

    function loadCourses(filter = "all") {
        const $list = $("#course-list");
        $list.empty();

        if (!myCourses || myCourses.length === 0) {
            $(".empty-state").removeClass("d-none");
            return;
        }

        $(".empty-state").addClass("d-none");

        let filtered = myCourses.filter(course => {
            if (filter === "all") return true;
            if (filter === "in-progress") return course.status === "in-progress";
            if (filter === "completed") return course.status === "completed";
            if (filter === "free") return course.type === "MIỄN PHÍ";
            if (filter === "paid") return course.type === "TRẢ PHÍ";
            return true;
        });

        if (filtered.length === 0) {
            $list.append(`<div class="col-12"><div class="empty-state">Không có khóa học phù hợp.</div></div>`);
            return;
        }

        filtered.forEach(course => {
            const thumbnail = course.anhDaiDien || 'img/course-default.jpg';
            $list.append(`
        <div class="col-lg-4 col-md-6 mb-4 wow fadeInUp" data-wow-delay="0.1s">
            <div class="course-card card shadow-sm h-100">
                <img src="${thumbnail}" alt="${course.tieuDe}" class="card-img-top" style="height: 180px; object-fit: cover;" />
                <div class="card-body">
                    <span class="badge ${course.type === 'MIỄN PHÍ' ? 'bg-success' : 'bg-warning'} mb-2">${course.type}</span>
                    <h5 class="card-title">${course.tieuDe}</h5>
                    <p class="card-text">
                        <i class="fa fa-star text-warning"></i> ${course.rating.toFixed(1)} | ${course.thoiLuong}
                    </p>
                    <div class="progress mb-2">
                        <div class="progress-bar bg-primary" role="progressbar"
                            style="width: ${course.tienDo}%;" aria-valuenow="${course.tienDo}"
                            aria-valuemin="0" aria-valuemax="100"></div>
                    </div>
                    <p class="card-text">Tiến độ: ${course.tienDo.toFixed(2)}%</p>
                    <div class="d-flex justify-content-between">
                        <a href="learning.html?id=${course.maKhoaHoc}" class="btn btn-primary btn-sm">Tiếp tục học</a>
                        <span class="text-muted small align-self-center">${course.thoiLuong}</span>
                    </div>
                </div>
            </div>
        </div>
        `);
        });

    }

    $(".filter-btn").click(function () {
        $(".filter-btn").removeClass("active");
        $(this).addClass("active");
        const filter = $(this).data("filter");
        loadCourses(filter);
    });

    // Init
    fetchMyCourses();
});

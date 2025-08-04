$(document).ready(function () {
    $("#spinner").show();

    // Biến toàn cục
    let allReport = [];

    // 1. Lấy tổng doanh thu admin nhận
    function fetchTotalRevenue(month, year) {
        $.ajax({
            url: "http://localhost:8080/api/admin/revenue/total"
                + (month && year ? `?month=${month}&year=${year}` : ""),
            type: "GET",
            headers: { Authorization: "Bearer " + localStorage.getItem("token") },
            success: function (res) {
                if (res.success) {
                    $("#total-revenue").text((res.data || 0).toLocaleString("vi-VN") + " VNĐ");
                    // animateNumber("#total-revenue", res.data || 0, " VNĐ");
                }
            }
        });
    }

    // 2. Lấy chi tiết report
    function fetchRevenueReport(month, year) {
        $("#spinner").show();
        $.ajax({
            url: "http://localhost:8080/api/admin/revenue/report"
                + (month && year ? `?month=${month}&year=${year}` : ""),
            type: "GET",
            headers: { Authorization: "Bearer " + localStorage.getItem("token") },
            success: function (res) {
                $("#spinner").hide();
                if (res.success && Array.isArray(res.data)) {
                    allReport = res.data;
                    renderRevenueTable(allReport);
                    renderDashboard(allReport);
                    renderRevenueChart(allReport);
                }
            },
            error: function () { $("#spinner").hide(); }
        });
    }

    // 3. Render bảng doanh thu
    function renderRevenueTable(list) {
        let html = "";
        if (!list || list.length === 0) {
            html = `<tr><td colspan="5" class="text-center text-muted">Không có dữ liệu</td></tr>`;
            $("#revenue-table-body").html(html);
            return;
        }
        list.forEach(row => {
            html += `<tr>
                <td>Tháng ${row.month}/${row.year}</td>
                <td>${row.tenKhoaHoc}</td>
                <td>${row.soDonHang}</td>
                <td>${(row.adminNhanDuoc || 0).toLocaleString("vi-VN")} VNĐ</td>
                <td>30%</td>
            </tr>`;
        });
        $("#revenue-table-body").html(html);
    }

    // 4. Render dashboard (tổng số khoá học có doanh thu, tổng số học viên)
    function renderDashboard(list) {
        // Đếm số khoá học duy nhất
        let courses = new Set();
        let totalOrders = 0;
        list.forEach(r => {
            courses.add(r.maKhoaHoc);
            totalOrders += r.soDonHang;
        });
        $("#revenue-courses").text(courses.size + " khóa học");
        $("#total-students").text(totalOrders + " học viên");
        // animateNumber("#revenue-courses", courses.size, " khóa học");
        // animateNumber("#total-students", totalOrders, " học viên");
    }

    // 5. Render chart (theo từng tháng, tổng doanh thu admin)
    let chartInstance = null;
    function renderRevenueChart(list) {
        if (!window.Chart) return;
        // Gom doanh thu từng tháng/năm
        const labels = [];
        const data = [];
        const group = {};
        list.forEach(r => {
            let key = `T${r.month}/${r.year}`;
            group[key] = (group[key] || 0) + (r.adminNhanDuoc || 0);
        });
        Object.keys(group).sort().forEach(k => {
            labels.push(k);
            data.push(group[k]);
        });

        // Hủy chart cũ nếu có
        if (chartInstance) chartInstance.destroy();
        const ctx = document.getElementById("revenue-chart").getContext("2d");
        chartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Doanh thu admin nhận (VNĐ)',
                    data: data,
                    borderWidth: 1
                }]
            },
            options: {
                plugins: { legend: { display: false } },
                responsive: true,
                scales: {
                    y: { beginAtZero: true, ticks: { callback: value => value.toLocaleString("vi-VN") } }
                }
            }
        });
    }

    // 6. Filter theo tháng
    $("#month-filter").on("change", function () {
        const val = $(this).val();
        if (!val) {
            renderRevenueTable(allReport);
            renderDashboard(allReport);
            renderRevenueChart(allReport);
            fetchTotalRevenue(); // toàn bộ
        } else {
            const [month, year] = val.split(" ");
            const filtered = allReport.filter(r => r.month == month && r.year == year);
            renderRevenueTable(filtered);
            renderDashboard(filtered);
            renderRevenueChart(filtered);
            fetchTotalRevenue(month, year);
        }
    });
    function animateNumber(selector, value, suffix = '') {
        const el = document.querySelector(selector);
        if (!el) return;
        // Dùng đúng constructor
        const countUp = new window.CountUp.CountUp(selector.replace('#', ''), value, {
            duration: 1.3, separator: '.', decimal: ',', suffix: suffix
        });
        if (!countUp.error) countUp.start();
        else el.textContent = value + suffix;
    }



    // --- KHỞI TẠO ---
    fetchRevenueReport();
    fetchTotalRevenue();

    // Tùy chọn: load lại khi reload trang, hoặc kết hợp chọn năm động theo năm thực tế
});

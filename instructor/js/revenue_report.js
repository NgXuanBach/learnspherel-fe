$(document).ready(function () {
  function formatVND(amount) {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  }

  function formatMonthDisplay(monthYear) {
    const [month, year] = monthYear.split(" ");
    return `Tháng ${month} ${year}`;
  }

  function sortMonthYear(a, b) {
    const [ma, ya] = a.monthYear.split(" ").map(Number);
    const [mb, yb] = b.monthYear.split(" ").map(Number);
    return ya !== yb ? ya - yb : ma - mb;
  }

  function fetchRevenueData(year, month) {
    Swal.fire({
      title: "Đang tải...",
      text: "Vui lòng chờ trong khi lấy dữ liệu doanh thu",
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    const url = new URL("http://localhost:8080/api/khoa-hoc/revenue-by-month");
    if (year) url.searchParams.append("year", year);
    if (month) url.searchParams.append("month", month);

    $.ajax({
      url: url.toString(),
      type: "GET",
      headers: {
        Authorization: "Bearer " + localStorage.getItem("token"),
      },
      success: function (res) {
        Swal.close();
        if (res.success && res.data) {
          const raw = res.data;
          const monthlyRevenues = Array.isArray(raw) ? raw : [raw];

          // Sắp xếp theo tháng tăng dần
          monthlyRevenues.sort(sortMonthYear);

          const labels = [];
          const chartData = [];

          let totalRevenue = 0;
          let revenueCourses = new Set();
          let totalStudents = 0;

          const $tableBody = $("#revenue-table-body");
          $tableBody.empty();

          monthlyRevenues.forEach((monthData) => {
            const displayMonth = formatMonthDisplay(monthData.monthYear);
            labels.push(displayMonth);
            chartData.push(monthData.totalRevenue || 0);

            monthData.courses.forEach((course) => {
              if (course.doanhThu > 0) {
                revenueCourses.add(course.tieuDe);
                totalRevenue += course.doanhThu;
                totalStudents += course.soDonHang;
              }

              $tableBody.append(`
                <tr>
                  <td>${displayMonth}</td>
                  <td>${course.tieuDe}</td>
                  <td>${course.soDonHang}</td>
                  <td>${formatVND(course.doanhThu)}</td>
                  <td>${course.tyLe}</td>
                </tr>
              `);
            });
          });

          $tableBody.append(`
            <tr>
              <td><strong>Tổng cộng</strong></td>
              <td></td>
              <td></td>
              <td><strong>${formatVND(totalRevenue)}</strong></td>
              <td><strong>–</strong></td>
            </tr>
          `);

          $("#total-revenue").text(formatVND(totalRevenue));
          $("#revenue-courses").text(`${revenueCourses.size} khóa học`);
          $("#total-students").text(`${totalStudents} học viên`);

          // Vẽ biểu đồ
          const ctx = document.getElementById("revenue-chart").getContext("2d");
          if (window.revenueChart) window.revenueChart.destroy();
          window.revenueChart = new Chart(ctx, {
            type: "line",
            data: {
              labels: labels,
              datasets: [{
                label: "Doanh thu (VNĐ)",
                data: chartData,
                borderColor: "rgba(63,129,251,1)",
                backgroundColor: "rgba(63,129,251,0.2)",
                fill: true,
                tension: 0.4,
              }],
            },
            options: {
              responsive: true,
              scales: {
                y: {
                  beginAtZero: true,
                  ticks: {
                    callback: (value) => formatVND(value),
                  }
                }
              }
            }
          });
        } else {
          Swal.fire("Lỗi", res.message || "Không có dữ liệu.", "error");
        }
      },
      error: function (xhr) {
        Swal.close();
        Swal.fire("Lỗi", xhr.responseJSON?.message || "Không thể tải dữ liệu.", "error");
      }
    });
  }

  // Load tất cả tháng ban đầu
  fetchRevenueData();

  $("#month-filter").on("change", function () {
    const value = $(this).val();
    if (value) {
      const [month, year] = value.split(" ");
      fetchRevenueData(parseInt(year), parseInt(month));
    } else {
      fetchRevenueData();
    }
  });

  if (typeof Chart === "undefined") {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js";
    document.head.appendChild(script);
    script.onload = () => fetchRevenueData();
  }

  if (typeof Swal === "undefined") {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/sweetalert2@11";
    document.head.appendChild(script);
  }
});

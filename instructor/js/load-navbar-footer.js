$(document).ready(function () {
    $("#navbar-placeholder").load("navbar/navbar-admin.html", function () {
        // Hiển thị tên user nếu đã đăng nhập
        // Lấy info user từ localStorage
        // const userInfo = JSON.parse(localStorage.getItem("userInfo") || "null");
        // if (userInfo && userInfo.tenDangNhap) {
        //     $("#navbar-username").removeClass("d-none").text(userInfo.tenDangNhap);
        // } else {
        //     $("#navbar-username").addClass("d-none").text("");
        // }
    });
    $("#footer-placeholder").load("footer/footer-admin.html");
});
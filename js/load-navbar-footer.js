$(document).ready(function () {
    $("#navbar-placeholder").load("navbar.html", function () {
        updateActiveNavLink();
        // Hiển thị tên user nếu đã đăng nhập
        // Lấy info user từ localStorage
        // const userInfo = JSON.parse(localStorage.getItem("userInfo") || "null");
        // if (userInfo && userInfo.tenDangNhap) {
        //     $("#navbar-username").removeClass("d-none").text(userInfo.tenDangNhap);
        // } else {
        //     $("#navbar-username").addClass("d-none").text("");
        // }
    });
    $("#footer-placeholder").load("footer.html");
    // Hàm cập nhật class active dựa trên URL
    function updateActiveNavLink() {
        var currentPath = window.location.pathname;
        currentPath = currentPath.split('/').pop(); // Lấy phần cuối của đường dẫn
        $('.navbar-nav a.nav-link').removeClass('active');

        // Thêm class 'active' cho nav-link phù hợp
        $('.navbar-nav a.nav-link').each(function () {
            var linkPath = $(this).attr('href');
            if (linkPath === currentPath) {
                $(this).addClass('active');
            }
        });
    }
});
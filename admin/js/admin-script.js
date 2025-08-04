$(document).ready(function () {
    // Load navbar, sidebar, and footer
    $("#navbar-placeholder").load("admin_navbar.html");
    $("#footer-placeholder").load("../instructor/footer/footer-admin.html");
    $.get("admin_sidebar.html", function (data) {
        $("#sidebar-placeholder").replaceWith(data);
        updateActiveNavLink(); // Cập nhật liên kết điều hướng đang hoạt động
    });

    // Function to update active nav link
    function updateActiveNavLink() {
        var currentPath = window.location.pathname.split('/').pop();
        $('.sidebar a').removeClass('active');
        $('.navbar-nav a.nav-link').removeClass('active');
        $('.sidebar a').each(function () {
            var linkPath = $(this).attr('href').split('/').pop();
            if (linkPath === currentPath) {
                $(this).addClass('active');
                return false;
            }
        });
    }
});
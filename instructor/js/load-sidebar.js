$(document).ready(function () {
    $.get("sidebar/sidebar.html", function (data) {
        $("#sidebar-placeholder").replaceWith(data);
        updateActiveNavLink(); // Cập nhật liên kết điều hướng đang hoạt động
    });
    // updateActiveNavLink(); // Cập nhật liên kết điều hướng đang hoạt động
});
function updateActiveNavLink() {
    var currentPath = window.location.pathname;
    currentPath = currentPath.substring(currentPath.lastIndexOf('/') + 1); // Lấy phần cuối của đường dẫn
    $('.sidebar a').removeClass('active'); // Áp dụng cho sidebar
    $('.sidebar a').each(function () {
        var linkPath = $(this).attr('href');
        if (linkPath === currentPath) {
            $(this).addClass('active');
            return false; // Dừng vòng lặp khi tìm thấy liên kết phù hợp
        }
    });
}
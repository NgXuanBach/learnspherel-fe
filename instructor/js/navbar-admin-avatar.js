$(document).ready(function () {
    function updateNavbarAvatar() {
        const token = localStorage.getItem("token");
        let userInfo = null;
        try {
            userInfo = JSON.parse(localStorage.getItem("userInfo") || "null");
        } catch (e) { userInfo = null; }
        let isLogin = !!(token && userInfo && userInfo.tenDangNhap);
        let avatarUrl = "../../img/avatar-default.jpg"; // Đường dẫn mặc định nếu không có avatar
        let userName = "";
        let hasAvatar = false;

        if (isLogin) {
            if (userInfo.anhDaiDien) {
                avatarUrl = userInfo.anhDaiDien.substring(1);
                avatarUrl = avatarUrl.startsWith("http") ? avatarUrl : `../../${avatarUrl}`;
                hasAvatar = true;
            }
            userName = userInfo.tenNguoiDung || userInfo.tenDangNhap || "";
        }

        // Xử lý hiển thị avatar hoặc icon user
        if (isLogin && hasAvatar) {
            $("#navbar-user-avatar").attr("src", avatarUrl).show();
            $("#navbar-user-icon").hide();
        } else {
            $("#navbar-user-avatar").hide();
            $("#navbar-user-icon").show();
        }

        // Hiển thị tên user nếu có
        if (isLogin && userName) {
            $("#navbar-username").text(userName).show();
        } else {
            $("#navbar-username").text("").hide();
        }
    }

    // Gọi khi vừa load hoặc vừa login/logout
    updateNavbarAvatar();

    // Lắng nghe thay đổi userInfo hoặc token (đa tab)
    window.addEventListener('storage', function (e) {
        if (e.key === "userInfo" || e.key === "token") {
            updateNavbarAvatar();
        }
    });

    // Bạn nên gọi updateNavbarAvatar() sau khi logout ở các file xử lý logout nếu có!
});

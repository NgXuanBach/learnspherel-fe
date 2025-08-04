$(document).ready(function () {
    // Thêm style màu xanh cho Swal confirm button nếu chưa có
    if (!$('#swal2-theme-fix').length) {
        $('<style id="swal2-theme-fix">.swal2-confirm{background-color:#3f81fb!important;border-color:#3f81fb!important;}</style>').appendTo('head');
    }

    // Hàm kiểm tra password mạnh
    function isStrongPassword(pw) {
        // Ít nhất 8 ký tự, 1 hoa, 1 thường, 1 số, 1 ký tự đặc biệt
        return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&._-])[A-Za-z\d@$!%*?&._-]{8,}$/.test(pw);
    }

    // ===== LOGIN =====
    $("#loginForm").submit(function (event) {
        event.preventDefault();

        // Xóa lỗi cũ
        $("#loginEmail, #loginPassword").removeClass("is-invalid");
        $("#loginEmailError, #loginPasswordError").text("");

        let userOrEmail = $("#loginEmail").val().trim();
        let pw = $("#loginPassword").val().trim();
        let valid = true;

        if (userOrEmail.length === 0) {
            $("#loginEmail").addClass("is-invalid");
            $("#loginEmailError").text("Vui lòng nhập email hoặc tên đăng nhập.");
            valid = false;
        }
        if (pw.length === 0) {
            $("#loginPassword").addClass("is-invalid");
            $("#loginPasswordError").text("Vui lòng nhập mật khẩu.");
            valid = false;
        }
        if (!valid) return;

        // Gửi request login nếu hợp lệ
        const duLieuDangNhap = {
            nguoiDungHoacEmail: userOrEmail,
            matKhau: pw
        };

        $.ajax({
            url: "http://localhost:8080/api/auth/login",
            type: "POST",
            contentType: "application/json",
            data: JSON.stringify(duLieuDangNhap),
            success: function (response) {
                localStorage.setItem("token", response.data.token);

                // Lấy info user
                $.ajax({
                    url: "http://localhost:8080/api/auth/me",
                    type: "GET",
                    headers: { "Authorization": "Bearer " + response.data.token },
                    success: function (userRes) {
                        localStorage.setItem("userInfo", JSON.stringify(userRes.data));
                        Swal.fire({
                            icon: 'success',
                            title: 'Đăng nhập thành công! ✨',
                            text: 'Chào mừng bạn đến với LearnSpherel.',
                            showConfirmButton: false,
                            timer: 1000,
                            timerProgressBar: true
                        }).then(() => {
                            const vaiTro = userRes.data.vaiTro;
                            if (vaiTro === "GIANG_VIEN") {
                                window.location.href = "instructor/instructor_manage_courses.html";
                            } else if (vaiTro === "QUAN_TRI") {
                                window.location.href = "admin/admin_user_manage.html";
                            }else{
                                window.location.href = "index.html";
                            }
                        });
                    },
                    error: function () {
                        Swal.fire({
                            icon: 'error',
                            title: 'Không lấy được thông tin người dùng.',
                            confirmButtonColor: '#3f81fb'
                        });
                    }
                });
            },
            error: function (xhr) {
                // Nếu backend trả về lỗi trường nào, hiển thị trực tiếp
                if (xhr.responseJSON && xhr.responseJSON.errors) {
                    const errors = xhr.responseJSON.data;
                    if (errors.nguoiDungHoacEmail) {
                        $("#loginEmail").addClass("is-invalid");
                        $("#loginEmailError").text(errors.nguoiDungHoacEmail);
                    }
                    if (errors.matKhau) {
                        $("#loginPassword").addClass("is-invalid");
                        $("#loginPasswordError").text(errors.matKhau);
                    }
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: 'Đăng nhập thất bại',
                        text: xhr.responseJSON && xhr.responseJSON.message ? xhr.responseJSON.message : "Vui lòng kiểm tra lại thông tin.",
                        confirmButtonColor: '#3f81fb'
                    });
                }
            }
        });
    });

    // ===== AVATAR PREVIEW (chọn ảnh, xem trước, xoá) =====
    $("#chooseAvatarBtn").click(function () {
        $("#avatarInput").click();
    });

    $("#avatarInput").change(function () {
        const file = this.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function (e) {
                $("#avatarPreview").attr("src", e.target.result).show();
                $("#removeAvatarBtn").show();
            }
            reader.readAsDataURL(file);
        } else {
            $("#avatarPreview").hide();
            $("#removeAvatarBtn").hide();
        }
    });

    $("#removeAvatarBtn").click(function () {
        $("#avatarInput").val("");
        $("#avatarPreview").hide();
        $(this).hide();
    });

    // ===== SIGNUP (Đăng ký) với avatar =====
    $("#signupForm").submit(function (event) {
        event.preventDefault();

        // Reset lỗi cũ
        $("#displayName, #username, #signupEmail, #signupPassword, #confirmPassword").removeClass("is-invalid");
        $("#signupDisplayNameError, #signupUsernameError, #signupEmailError, #signupPasswordError, #signupConfirmPasswordError, #signupAvatarError").text("");

        let displayName = $("#displayName").val().trim();
        let username = $("#username").val().trim();
        let email = $("#signupEmail").val().trim();
        let pw = $("#signupPassword").val();
        let confirm = $("#confirmPassword").val();
        let avatarFile = $("#avatarInput")[0].files[0];
        let valid = true;

        // Validate tên người dùng
        if (displayName.length === 0) {
            $("#displayName").addClass("is-invalid");
            $("#signupDisplayNameError").text("Vui lòng nhập tên người dùng.");
            valid = false;
        }

        // Validate tên đăng nhập
        if (username.length === 0) {
            $("#username").addClass("is-invalid");
            $("#signupUsernameError").text("Vui lòng nhập tên đăng nhập.");
            valid = false;
        }

        // Validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (email.length === 0) {
            $("#signupEmail").addClass("is-invalid");
            $("#signupEmailError").text("Vui lòng nhập email.");
            valid = false;
        } else if (!emailRegex.test(email)) {
            $("#signupEmail").addClass("is-invalid");
            $("#signupEmailError").text("Email không đúng định dạng.");
            valid = false;
        }

        // Validate mật khẩu mạnh
        if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&._-])[A-Za-z\d@$!%*?&._-]{8,}$/.test(pw)) {
            $("#signupPassword").addClass("is-invalid");
            $("#signupPasswordError").text("Mật khẩu phải chứa ít nhất 1 chữ hoa, 1 chữ thường, 1 số, 1 ký tự đặc biệt và tối thiểu 8 ký tự.");
            valid = false;
        }

        // Xác nhận lại mật khẩu
        if (confirm !== pw) {
            $("#confirmPassword").addClass("is-invalid");
            $("#signupConfirmPasswordError").text("Mật khẩu xác nhận không khớp.");
            valid = false;
        }

        if (!valid) return;

        // Chuẩn bị dữ liệu dạng FormData để gửi cả file và JSON
        const formData = new FormData();
        const registerRequest = {
            tenNguoiDung: displayName,
            tenDangNhap: username,
            email: email,
            matKhau: pw
        };
        formData.append("request", new Blob([JSON.stringify(registerRequest)], { type: "application/json" }));
        if (avatarFile) {
            formData.append("avatar", avatarFile);
        }

        // Disable button đăng ký
        $("#signupBtn").attr("disabled", "disabled");
        $("#signupBtnText").text("Đang xử lý...");
        $("#signupSpinner").removeClass("d-none");

        $.ajax({
            url: "http://localhost:8080/api/auth/register",
            type: "POST",
            data: formData,
            processData: false,
            contentType: false,
            success: function (response) {
                Swal.fire({
                    icon: 'success',
                    title: 'Đăng ký thành công 🎉',
                    text: 'Vui lòng đăng nhập để tiếp tục.',
                    confirmButtonText: 'Đăng nhập ngay',
                    confirmButtonColor: '#3f81fb'
                }).then(() => window.location.href = "login.html");
            },
            error: function (xhr) {
                $("#signupBtn").removeAttr("disabled");
                $("#signupBtnText").text("Đăng ký");
                $("#signupSpinner").addClass("d-none");
                if (xhr.responseJSON && xhr.responseJSON.errors) {
                    const errors = xhr.responseJSON.data;
                    if (errors.tenNguoiDung) {
                        $("#displayName").addClass("is-invalid");
                        $("#signupDisplayNameError").text(errors.tenNguoiDung);
                    }
                    if (errors.tenDangNhap) {
                        $("#username").addClass("is-invalid");
                        $("#signupUsernameError").text(errors.tenDangNhap);
                    }
                    if (errors.email) {
                        $("#signupEmail").addClass("is-invalid");
                        $("#signupEmailError").text(errors.email);
                    }
                    if (errors.matKhau) {
                        $("#signupPassword").addClass("is-invalid");
                        $("#signupPasswordError").text(errors.matKhau);
                    }
                    if (errors.avatar) {
                        $("#signupAvatarError").text(errors.avatar);
                    }
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: 'Đăng ký thất bại',
                        text: xhr.responseJSON && xhr.responseJSON.message ? xhr.responseJSON.message : "Đăng ký thất bại. Vui lòng kiểm tra lại thông tin.",
                        confirmButtonColor: '#3f81fb'
                    });
                }
            }
        });
    });

});

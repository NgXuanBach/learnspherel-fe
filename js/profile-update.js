import { handleAuthError } from './utils/handleAuthError.js';
$(document).ready(function () {
    // SweetAlert2 style
    if (!$('#swal2-theme-fix').length) {
        $('<style id="swal2-theme-fix">.swal2-confirm{background-color:#3f81fb!important;border-color:#3f81fb!important;}</style>').appendTo('head');
    }

    function isStrongPassword(pw) {
        return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&._-])[A-Za-z\d@$!%*?&._-]{8,}$/.test(pw);
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Hiển thị thông tin lên giao diện
    function loadProfileUI() {
        const userInfo = JSON.parse(localStorage.getItem("userInfo") || "null");
        if (!userInfo) return;
        $("#avatar-preview").attr("src", userInfo.anhDaiDien || "img/avatar-default.jpg");
        $("#displayname-text").text(userInfo.tenNguoiDung || "");
        $("#displayname-input").val(userInfo.tenNguoiDung || "");
        $("#username-text").text(userInfo.tenDangNhap || "");
        $("#username-input").val(userInfo.tenDangNhap || "").prop("disabled", true);
        $("#email-text").text(userInfo.email || "");
        $("#email-input").val(userInfo.email || "");
        $("#password-text").text("****");
        $("#old-password-input, #password-input").val("");
        // Hide all edit input, remove errors
        $(".edit-input").removeClass("is-invalid");
        $(".invalid-feedback").text("");
        $(".profile-item.editing").removeClass("editing");
        // Reset trạng thái nút lưu avatar
        disableSaveAvatar();
        selectedAvatarFile = null;
        isRemoveAvatar = false;
    }

    // ==== Xử lý ẢNH ĐẠI DIỆN ====
    let selectedAvatarFile = null;
    let isRemoveAvatar = false;

    function enableSaveAvatar() {
        $("#save-avatar-btn").removeAttr("disabled");
    }
    function disableSaveAvatar() {
        $("#save-avatar-btn").attr("disabled", "disabled");
    }

    $("#change-avatar-btn").on("click", function () {
        $("#avatar-input").click();
    });
    $("#avatar-input").on("change", function () {
        const file = this.files[0];
        if (file) {
            selectedAvatarFile = file;
            isRemoveAvatar = false;
            const reader = new FileReader();
            reader.onload = function (e) {
                $("#avatar-preview").attr("src", e.target.result);
            }
            reader.readAsDataURL(file);
            enableSaveAvatar();
        }
    });
    $("#remove-avatar-btn").on("click", function () {
        selectedAvatarFile = null; 
        isRemoveAvatar = true;
        $("#avatar-preview").attr("src", "img/avatar-default.jpg");
        enableSaveAvatar();
    });

    $("#save-avatar-btn").on("click", function () {
        if ($("#save-avatar-btn").is(":disabled")) return;
        updateProfileOnServer({ avatarOnly: true });
    });

    // ===== Chỉ cho phép edit displayname, email, password =====
    $(".profile-item[data-field='username'] .edit-icon, .profile-item[data-field='username'] .edit-buttons").hide();
    $(".profile-item[data-field='username'] .edit-input").prop("disabled", true);

    // ====== Edit/Cancel/Save logic ======
    $(".edit-icon").click(function () {
        const $item = $(this).closest(".profile-item");
        if ($(".profile-item.editing").length > 0) {
            Swal.fire({
                icon: 'warning',
                title: 'Vui lòng hoàn thành chỉnh sửa hiện tại trước!',
                confirmButtonColor: '#3f81fb'
            });
            return;
        }
        $item.addClass("editing");
        $item.find(".edit-input").first().focus();
    });
    $(".cancel-btn").click(function () {
        $(".profile-item.editing").removeClass("editing");
        loadProfileUI();
    });

    // ===== LƯU =====
    $(".save-btn").click(function () {
        const $item = $(this).closest(".profile-item");
        const field = $item.data("field");
        // Reset lỗi trước
        resetInputError(field);
        // Validate phía client
        if (field === "displayname") {
            let val = $("#displayname-input").val().trim();
            if (!val) {
                showInputError(field, "Vui lòng nhập tên người dùng.");
                return;
            }
        }
        if (field === "email") {
            let val = $("#email-input").val().trim();
            if (!val) {
                showInputError(field, "Vui lòng nhập email.");
                return;
            } else if (!emailRegex.test(val)) {
                showInputError(field, "Email không đúng định dạng.");
                return;
            }
        }
        if (field === "password") {
            let oldPass = $("#old-password-input").val();
            let newPass = $("#password-input").val();
            if (!oldPass) {
                $("#old-password-input").addClass("is-invalid");
                $("#old-password-feedback").text("Vui lòng nhập mật khẩu cũ.");
                return;
            }
            if (!newPass) {
                $("#password-input").addClass("is-invalid");
                $("#password-feedback").text("Vui lòng nhập mật khẩu mới.");
                return;
            }
            if (!isStrongPassword(newPass)) {
                $("#password-input").addClass("is-invalid");
                $("#password-feedback").text("Mật khẩu mới phải chứa ít nhất 1 chữ hoa, 1 chữ thường, 1 số, 1 ký tự đặc biệt và tối thiểu 8 ký tự.");
                return;
            }
        }
        updateProfileOnServer({ field: field });
    });

    function resetInputError(field) {
        if (field === "displayname") {
            $("#displayname-input").removeClass("is-invalid");
            if ($("#displayname-input").next(".invalid-feedback").length)
                $("#displayname-input").next(".invalid-feedback").text("");
        }
        if (field === "email") {
            $("#email-input").removeClass("is-invalid");
            if ($("#email-input").next(".invalid-feedback").length)
                $("#email-input").next(".invalid-feedback").text("");
        }
        if (field === "password") {
            $("#old-password-input, #password-input").removeClass("is-invalid");
            $("#old-password-feedback, #password-feedback").text("");
        }
    }
    function showInputError(field, msg) {
        if (field === "displayname") {
            $("#displayname-input").addClass("is-invalid");
            if ($("#displayname-input").next(".invalid-feedback").length)
                $("#displayname-input").next(".invalid-feedback").text(msg);
        }
        if (field === "email") {
            $("#email-input").addClass("is-invalid");
            if ($("#email-input").next(".invalid-feedback").length)
                $("#email-input").next(".invalid-feedback").text(msg);
        }
        if (field === "password") {
            // Nếu cần dùng thì có thể truyền lỗi cho từng trường cụ thể
        }
    }

    // ===== Gửi API cập nhật =====
    function updateProfileOnServer({ field = null, avatarOnly = false } = {}) {
        const token = localStorage.getItem("token");
        if (!token) {
            Swal.fire({
                icon: "warning",
                title: "Bạn chưa đăng nhập!",
                confirmButtonColor: '#3f81fb'
            });
            return;
        }
        const userInfo = JSON.parse(localStorage.getItem("userInfo") || "null");
        if (!userInfo) return;

        let updateObj = {
            tenNguoiDung: userInfo.tenNguoiDung,
            email: userInfo.email,
            matKhauMoi: null,
            matKhauCu: null
        };
        // Lấy dữ liệu form
        if (avatarOnly) {
            // chỉ update ảnh đại diện
        } else if (field === "displayname") {
            updateObj.tenNguoiDung = $("#displayname-input").val().trim();
        } else if (field === "email") {
            updateObj.email = $("#email-input").val().trim();
        } else if (field === "password") {
            updateObj.matKhauCu = $("#old-password-input").val();
            updateObj.matKhauMoi = $("#password-input").val();
        }

        const formData = new FormData();
        formData.append("request", new Blob([JSON.stringify(updateObj)], { type: "application/json" }));

        // Nếu đã bấm xóa ảnh: không gửi file, backend sẽ tự update về /img/avatar-default.jpg
        if (avatarOnly && isRemoveAvatar) {
            formData.append("file", new Blob()); // Gửi một blob rỗng để xóa ảnh
        } else if ((avatarOnly || !avatarOnly) && selectedAvatarFile) {
            formData.append("file", selectedAvatarFile);
        }

        $.ajax({
            url: "http://localhost:8080/api/auth/me",
            method: "PUT",
            data: formData,
            headers: { "Authorization": "Bearer " + token },
            processData: false,
            contentType: false,
            success: function (res) {
                if (res.success && res.statusCode === 200) {
                    // Cập nhật lại thông tin user mới (nếu có)
                    if (res.data) {
                        localStorage.setItem("userInfo", JSON.stringify(res.data));
                    }

                    Swal.fire({
                        icon: "success",
                        title: res.message || "Cập nhật thành công! 🎊",
                        confirmButtonColor: '#3f81fb'
                    }).then(() => {
                        // Reload lại trang để load giao diện mới
                        window.location.reload();
                    });
                } else {
                    // Một trường hợp hiếm: trả về 200 nhưng success = false (cực kỳ hiếm, do backend xử lý kiểu cũ)
                    Swal.fire({
                        icon: "error",
                        title: res.message || "Có lỗi xảy ra!",
                        confirmButtonColor: '#3f81fb'
                    });
                }
            },
            error: function (xhr) {
                if (handleAuthError(xhr)) return;
                // Hiện lỗi dưới input nếu là lỗi đổi mật khẩu
                if (
                    xhr.responseJSON &&
                    xhr.responseJSON.statusCode === 401 &&
                    xhr.responseJSON.message &&
                    $(".profile-item[data-field='password']").hasClass("editing")
                ) {
                    // Đây là lỗi đổi mật khẩu cũ sai, show trực tiếp dưới trường mật khẩu cũ
                    $("#old-password-input").addClass("is-invalid");
                    $("#old-password-feedback").text(xhr.responseJSON.message);
                    return;
                }
                // Nếu có errors object (lỗi validate form)
                if (xhr.responseJSON && xhr.responseJSON.errors) {
                    const errors = xhr.responseJSON.errors;
                    if (errors.matKhauCu) {
                        $("#old-password-input").addClass("is-invalid");
                        $("#old-password-feedback").text(errors.matKhauCu);
                    }
                    if (errors.matKhauMoi) {
                        $("#password-input").addClass("is-invalid");
                        $("#password-feedback").text(errors.matKhauMoi);
                    }
                    // ... có thể bổ sung lỗi cho các trường khác nếu muốn
                    return;
                }
                // Các lỗi khác, show chung
                Swal.fire({
                    icon: "error",
                    title: "Cập nhật thất bại",
                    text: xhr.responseJSON && xhr.responseJSON.message ? xhr.responseJSON.message : "Vui lòng kiểm tra lại thông tin.",
                    confirmButtonColor: '#3f81fb'
                });
            }
        });

    }

    // ==== Load info khi vào trang ====
    loadProfileUI();
});

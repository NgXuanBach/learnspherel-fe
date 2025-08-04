$(document).ready(function () {
    $("#forgotPasswordForm").submit(function (e) {
        e.preventDefault();

        $("#forgotEmail").removeClass("is-invalid");
        $("#forgotEmailError").text("");

        const email = $("#forgotEmail").val().trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        let valid = true;

        if (email.length === 0) {
            $("#forgotEmail").addClass("is-invalid");
            $("#forgotEmailError").text("Vui lòng nhập email.");
            valid = false;
        } else if (!emailRegex.test(email)) {
            $("#forgotEmail").addClass("is-invalid");
            $("#forgotEmailError").text("Email không đúng định dạng.");
            valid = false;
        }

        if (!valid) return;

        $("#forgotBtn").attr("disabled", true);
        $("#forgotBtnText").text("Đang gửi...");
        $("#forgotSpinner").removeClass("d-none");

        $.ajax({
            url: "http://localhost:8080/api/auth/forgot-password",
            type: "POST",
            contentType: "application/json",
            data: JSON.stringify({ emailOrUsername: email }),
            success: function () {
                Swal.fire({
                    icon: "success",
                    title: "Đã gửi email!",
                    text: "Hãy kiểm tra hộp thư của bạn để đặt lại mật khẩu.",
                    confirmButtonColor: "#3f81fb",
                });
                $("#forgotBtn").attr("disabled", false);
                $("#forgotBtnText").text("Gửi liên kết đặt lại mật khẩu");
                $("#forgotSpinner").addClass("d-none");
            },
            error: function (xhr) {
                let msg = "Không gửi được email, vui lòng thử lại.";
                if (xhr.responseJSON && xhr.responseJSON.message)
                    msg = xhr.responseJSON.message;
                Swal.fire({
                    icon: "error",
                    title: "Lỗi!",
                    text: msg,
                    confirmButtonColor: "#3f81fb",
                });
                $("#forgotBtn").attr("disabled", false);
                $("#forgotBtnText").text("Gửi liên kết đặt lại mật khẩu");
                $("#forgotSpinner").addClass("d-none");
            },
        });
    });
});

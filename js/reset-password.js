$(document).ready(function () {
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get("token");

  // Mắt ẩn/hiện
  $("#toggleNewPassword").on("click", function () {
    const input = $("#newPassword");
    const type = input.attr("type") === "password" ? "text" : "password";
    input.attr("type", type);
    $(this).toggleClass("bi-eye-slash bi-eye");
  });

  $("#toggleConfirmPassword").on("click", function () {
    const input = $("#confirmPassword");
    const type = input.attr("type") === "password" ? "text" : "password";
    input.attr("type", type);
    $(this).toggleClass("bi-eye-slash bi-eye");
  });

  // Biểu thức kiểm tra mật khẩu mạnh
  function isStrongPassword(password) {
    const strongRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,}$/;
    return strongRegex.test(password);
  }

  $("#resetPasswordForm").submit(function (e) {
    e.preventDefault();

    const pw = $("#newPassword").val().trim();
    const cf = $("#confirmPassword").val().trim();

    // Reset lỗi
    $("#newPasswordError").text("");
    $("#confirmPasswordError").text("");
    $("#newPassword").removeClass("is-invalid");
    $("#confirmPassword").removeClass("is-invalid");

    let hasError = false;

    if (!isStrongPassword(pw)) {
      $("#newPasswordError").html("Mật khẩu phải có ít nhất <strong>8 ký tự</strong>, gồm: chữ hoa, chữ thường, số và ký tự đặc biệt.");
      $("#newPassword").addClass("is-invalid");
      hasError = true;
    }

    if (pw !== cf) {
      $("#confirmPasswordError").text("Mật khẩu xác nhận không khớp.");
      $("#confirmPassword").addClass("is-invalid");
      hasError = true;
    }

    if (hasError) return;

    // Gửi API
    $("#resetBtn").attr("disabled", true);
    $("#resetBtnText").text("Đang xử lý...");
    $("#resetSpinner").removeClass("d-none");

    $.ajax({
      url: "http://localhost:8080/api/auth/reset-password",
      type: "POST",
      contentType: "application/json",
      data: JSON.stringify({ token: token, newPassword  : pw }),
      success: function () {
        Swal.fire({
          icon: "success",
          title: "Thành công!",
          text: "Mật khẩu đã được đặt lại.",
          confirmButtonColor: "#3f81fb",
        }).then(() => {
          window.location.href = "login.html";
        });

        $("#resetBtn").attr("disabled", false);
        $("#resetBtnText").text("Đặt lại mật khẩu");
        $("#resetSpinner").addClass("d-none");
      },
      error: function (xhr) {
        let msg = "Không thể đặt lại mật khẩu.";
        if (xhr.responseJSON && xhr.responseJSON.message)
          msg = xhr.responseJSON.message;

        Swal.fire({
          icon: "error",
          title: "Lỗi!",
          text: msg,
          confirmButtonColor: "#3f81fb",
        });

        $("#resetBtn").attr("disabled", false);
        $("#resetBtnText").text("Đặt lại mật khẩu");
        $("#resetSpinner").addClass("d-none");
      }
    });
  });
});

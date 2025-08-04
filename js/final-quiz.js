import { handleAuthError } from './utils/handleAuthError.js';

// Lấy mã khoá học từ URL, hoặc localStorage, hoặc hardcode (ví dụ: 4)
const maKhoaHoc = 19; // Thay đổi mã khoá học động tuỳ thực tế!
const API_URL = `http://localhost:8080/api/bai-kiem-tra/khoa-hoc/${maKhoaHoc}/loai/CUOI_KHOA`;

let questions = [];
let diemDat = 80; // Mặc định, sẽ lấy theo API
let currentIndex = 0;
const userAnswers = [];

// Parse đáp án JSON dạng string
function parseDapAn(str) {
    try { return JSON.parse(str); } catch { return {}; }
}

function renderQuestion(index) {
    if (questions.length === 0) return;

    const q = questions[index];
    $("#questionText").text(`${index + 1}. ${q.noiDung}`);
    $("#optionsContainer").empty();

    const dapAn = parseDapAn(q.dapAn);
    // Lấy các đáp án (A, B, C, D...)
    const optionKeys = Object.keys(dapAn).filter(k => k !== "correct");
    optionKeys.forEach((key, i) => {
        const isActive = userAnswers[index] === key ? "active" : "";
        $("#optionsContainer").append(`
            <div class="quiz-option ${isActive}" data-key="${key}">
                ${dapAn[key]}
            </div>
        `);
    });

    $("#prevBtn").prop("disabled", index === 0);
    $("#nextBtn").text(index === questions.length - 1 ? "Nộp bài" : "Tiếp theo ➡️");

    const progress = Math.round(((index + 1) / questions.length) * 100);
    $("#quizProgress").css("width", `${progress}%`);
    $("#progressText").text(`Câu ${index + 1} / ${questions.length}`);
}

function showResultDialog(correct, total, score) {
    if (score >= diemDat) {
        Swal.fire({
            icon: 'success',
            title: '🎉 Chúc mừng bạn đã hoàn thành khoá học!',
            html: `Bạn trả lời đúng <strong>${correct} / ${total}</strong> câu (<strong>${score}%</strong>).`,
            confirmButtonText: 'Nhận chứng chỉ',
            allowOutsideClick: false
        }).then(() => {
            // Gọi API tạo chứng chỉ, truyền điểm và chuyển hướng qua certificate.html
            createCertificate(score);
        });
    } else {
        Swal.fire({
            icon: 'warning',
            title: 'Bạn chưa đạt yêu cầu!',
            html: `Bạn trả lời đúng <strong>${correct} / ${total}</strong> câu (<strong>${score}%</strong>).<br>Vui lòng quay lại học và kiểm tra lại sau !.`,
            confirmButtonText: 'Quay lại học'
        }).then(() => {
            window.location.href = `learning.html?id=${maKhoaHoc}`;
        });
    }
}

// Thêm function này ở ngoài
function createCertificate(score) {
    // Lấy userInfo từ localStorage
    let userInfo = null;
    try {
        userInfo = JSON.parse(localStorage.getItem('userInfo'));
    } catch { }
    if (!userInfo || !userInfo.maNguoiDung) {
        Swal.fire("Lỗi!", "Không xác định được người dùng.", "error");
        return;
    }
    // Lấy maKhoaHoc từ URL hoặc biến có sẵn (tùy cách bạn thiết lập)
    const url = new URL(window.location.href);
    let maKhoaHoc = url.searchParams.get("id");
    if (!maKhoaHoc) maKhoaHoc = window.maKhoaHoc || null;
    if (!maKhoaHoc) {
        Swal.fire("Lỗi!", "Không xác định được khoá học.", "error");
        return;
    }

    // Gọi API tạo chứng chỉ
    $.ajax({
        url: "http://localhost:8080/api/certificates",
        method: "POST",
        contentType: "application/json",
        headers: {
            'Authorization': localStorage.getItem('token') ? 'Bearer ' + localStorage.getItem('token') : ''
        },
        data: JSON.stringify({
            maNguoiDung: userInfo.maNguoiDung,
            maKhoaHoc: maKhoaHoc,
            diemCuoiKhoa: score,
            nguoiKy: "" // Có thể truyền tên instructor nếu cần
        }),
        success: function (res) {
            // Chuyển hướng qua trang chứng chỉ, truyền courseId qua URL để fetch
            window.location.href = "certificate.html?id=" + maKhoaHoc;
        },
        error: function (xhr) {
            let msg = "Đã có chứng chỉ cho khoá học này hoặc lỗi hệ thống.";
            if (xhr.responseJSON && xhr.responseJSON.message) msg = xhr.responseJSON.message;
            Swal.fire("Thông báo!", msg, "error").then(() => {
                // Nếu muốn vẫn chuyển sang certificate.html để học viên xem lại chứng chỉ cũ:
                window.location.href = "certificate.html?id=" + maKhoaHoc;
            });
        }
    });
}


function handleQuizLogic() {
    renderQuestion(currentIndex);

    $(document).on("click", ".quiz-option", function () {
        $(".quiz-option").removeClass("active");
        $(this).addClass("active");
        const selectedKey = $(this).data("key");
        userAnswers[currentIndex] = selectedKey;
    });

    $("#nextBtn").on("click", function () {
        if (!userAnswers[currentIndex]) {
            Swal.fire("Oops!", "Vui lòng chọn đáp án trước khi tiếp tục.", "warning");
            return;
        }

        if (currentIndex === questions.length - 1) {
            // Chấm điểm
            let correct = 0;
            questions.forEach((q, i) => {
                const dapAn = parseDapAn(q.dapAn);
                if (userAnswers[i] === dapAn.correct) correct++;
            });
            const score = Math.round((correct / questions.length) * 100);

            showResultDialog(correct, questions.length, score);
        } else {
            currentIndex++;
            renderQuestion(currentIndex);
        }
    });

    $("#prevBtn").on("click", function () {
        if (currentIndex > 0) {
            currentIndex--;
            renderQuestion(currentIndex);
        }
    });
}

function loadQuiz() {
    $.ajax({
        url: API_URL,
        method: 'GET',
        dataType: 'json',
        success: function (res) {
            if (res.success && res.data && res.data.length > 0) {
                // Lọc ra bài kiểm tra cuối khoá đầu tiên có dữ liệu
                const quiz = res.data.find(bkt => bkt.loai === 'CUOI_KHOA' && bkt.cauHois && bkt.cauHois.length > 0)
                    || res.data[0];
                questions = quiz.cauHois || [];
                diemDat = quiz.diemDat || 80;
                handleQuizLogic();
            } else {
                $("#questionText").text("Không có câu hỏi kiểm tra cuối khoá nào.");
                $("#optionsContainer").empty();
                $("#nextBtn, #prevBtn").prop("disabled", true);
            }
        },
        error: function () {
            if (handleAuthError(xhr)) return;
            $("#questionText").text("Không thể tải bài kiểm tra. Vui lòng thử lại sau.");
            $("#optionsContainer").empty();
            $("#nextBtn, #prevBtn").prop("disabled", true);
        }
    });
}

$(document).ready(function () {
    loadQuiz();
});
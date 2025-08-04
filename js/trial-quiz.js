// js/trial-quiz.js
$(document).ready(function () {
    const urlParams = new URLSearchParams(window.location.search);
    const courseId = urlParams.get("id");
    if (!courseId) {
        Swal.fire("Lỗi!", "Không tìm thấy mã khoá học.", "error");
        return;
    }
    $("#back-to-course").attr("href", `single.html?id=${courseId}`);

    const API_URL = `http://localhost:8080/api/bai-kiem-tra/khoa-hoc/${courseId}/loai/DAU_VAO`;
    let questions = [];
    let currentIndex = 0;
    const userAnswers = [];
    let correctAnswers = [];

    function parseDapAn(str) { try { return JSON.parse(str); } catch { return {}; } }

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

    function showResultDialog(correct, total, percent) {
        let message = `Bạn trả lời đúng <strong>${correct}/${total}</strong> câu (<strong>${percent}%</strong>).<br>`;
        if (percent >= 80) {
            Swal.fire({
                icon: 'success',
                title: '🎉 Bạn đã sẵn sàng học khoá này!',
                html: message + "Hãy đăng ký và bắt đầu chinh phục kiến thức!",
                confirmButtonText: 'Đăng ký khoá học',
                confirmButtonColor: '#3f81fb'
            }).then(() => {
                // Điều hướng tới trang khoá cơ bản (tùy bạn)
                window.location.href = "single.html?id=" + courseId;
            });
        } else if (percent < 50) {
            Swal.fire({
                icon: 'warning',
                title: 'Gợi ý cho bạn',
                html: message + "<b>Bạn nên học một khoá cơ bản/nền tảng trước để chắc chắn hiểu kiến thức.</b>",
                confirmButtonText: 'Xem khoá cơ bản',
                confirmButtonColor: '#3f81fb'
            }).then(() => {
                // Điều hướng tới trang khoá cơ bản (tùy bạn)
                window.location.href = "courses.html";
            });
        } else {
            Swal.fire({
                icon: 'info',
                title: 'Bạn cần củng cố thêm',
                html: message + "Bạn có thể học thử tiếp hoặc tham khảo thêm kiến thức nền.",
                confirmButtonText: 'Quay lại khoá học'
            });
        }
    }

    function handleQuizLogic() {
        renderQuestion(currentIndex);

        $(document).off("click", ".quiz-option").on("click", ".quiz-option", function () {
            $(".quiz-option").removeClass("active");
            $(this).addClass("active");
            const selectedKey = $(this).data("key");
            userAnswers[currentIndex] = selectedKey;
        });

        $("#nextBtn").off().on("click", function () {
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
                const percent = Math.round((correct / questions.length) * 100);
                showResultDialog(correct, questions.length, percent);
            } else {
                currentIndex++;
                renderQuestion(currentIndex);
            }
        });

        $("#prevBtn").off().on("click", function () {
            if (currentIndex > 0) {
                currentIndex--;
                renderQuestion(currentIndex);
            }
        });
    }

    // Load quiz
    $.ajax({
        url: API_URL,
        method: "GET",
        dataType: "json",
        success: function (res) {
            if (res.success && res.data && res.data.length > 0) {
                const quiz = res.data[0];
                questions = quiz.cauHois || [];
                handleQuizLogic();
            } else {
                $("#questionText").text("Không có câu hỏi kiểm tra đầu vào.");
                $("#optionsContainer").empty();
                $("#nextBtn, #prevBtn").prop("disabled", true);
            }
        },
        error: function () {
            $("#questionText").text("Không thể tải bài kiểm tra. Vui lòng thử lại sau.");
            $("#optionsContainer").empty();
            $("#nextBtn, #prevBtn").prop("disabled", true);
        }
    });
});

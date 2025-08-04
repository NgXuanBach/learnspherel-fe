
import { handleAuthError } from './utils/handleAuthError.js';

$(document).ready(function () {
    const urlParams = new URLSearchParams(window.location.search);
    const courseId = urlParams.get("id");
    let correctAnswers = [];

    if (!courseId) {
        Swal.fire({
            icon: 'error',
            title: 'Không tìm thấy mã khóa học.',
            confirmButtonColor: '#3f81fb'
        });
        return;
    }
    $('#test-button').attr('href', `trial-quiz.html?id=${courseId}`);
    $('#back-to-course').on('click', function (e) {
        e.preventDefault();
        if (courseId) {
            window.location.href = `single.html?id=${courseId}`;
        }
    });

    // Load video demo
    $.ajax({
        url: `http://localhost:8080/api/khoa-hoc/${courseId}/video-demo`,
        method: "GET",
        contentType: "application/json",
        success: function (res) {
            if (res.success && res.data) {
                const videoUrl = res.data.startsWith("/") ? res.data.slice(1) : res.data;
                const videoHtml = `
                    <div class="video-wrapper position-relative">
                <video id="demo-video" class="styled-video" width="100%" height="auto" controls>
                <source src="${videoUrl} " type="video/mp4" />
                Trình duyệt không hỗ trợ video.
                </video>
                <div id="big-play-button" class="big-play-overlay">
                    <i class="fa fa-play-circle"></i>
                </div>
                </div>

                `;
                $(".video-container").html(videoHtml);
                const video = document.getElementById('demo-video');
                const playBtn = document.getElementById('big-play-button');

                if (video && playBtn) {
                    playBtn.addEventListener('click', () => {
                        video.play();
                        playBtn.style.display = 'none';
                    });

                    // Nếu người dùng pause → hiện lại nút
                    video.addEventListener('pause', () => {
                        playBtn.style.display = 'block';
                    });

                    // Nếu video play → ẩn nút
                    video.addEventListener('play', () => {
                        playBtn.style.display = 'none';
                    });
                }

            } else {
                $(".video-container").html('<div class="alert alert-warning">Không tìm thấy video học thử.</div>');
            }
        },
        error: function (xhr) {
            if (handleAuthError(xhr)) return;
            $(".video-container").html('<div class="alert alert-danger">Lỗi khi tải video học thử.</div>');
        }
    });

    if (typeof Swal === 'undefined') {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/sweetalert2@11';
        document.head.appendChild(script);
    }

    if (!$('#swal2-theme-fix').length) {
        $('<style id="swal2-theme-fix">.swal2-confirm{background-color:#3f81fb!important;border-color:#3f81fb!important;}</style>').appendTo('head');
    }
});

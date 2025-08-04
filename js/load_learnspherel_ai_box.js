// js/load_learnspherel_ai_box.js
fetch("shared/learnspherel-ai-box.html")
  .then(res => res.text())
  .then(html => {
    document.body.insertAdjacentHTML('beforeend', html);
    // Import luôn file JS logic nếu chưa có
    let s = document.createElement("script");
    s.src = "js/learnspherel-ai.js";
    document.body.appendChild(s);
  });

# LearnSphereL - Frontend

This is the frontend of **LearnSphereL**, a personalized e-learning web platform that supports learners, instructors, and admins with tailored interfaces and seamless user experience. The UI is built using HTML, CSS, JavaScript, and Bootstrap 5, with dynamic behavior powered by Ajax and SweetAlert2.

## 🎯 Key Features

- Responsive UI for learners, instructors, and admins  
- Role-based login and personalized dashboards  
- Course browsing and enrollment  
- Real-time quiz taking and submission  
- Progress tracking and smart content recommendations  
- Alert and feedback system using SweetAlert2  
- Admin dashboard to manage users, courses, and feedback

## 🧰 Tech Stack

- **HTML5**, **CSS3**, **JavaScript (ES6)**  
- **Bootstrap 5**  
- **jQuery**, **Ajax**  
- **SweetAlert2** for enhanced user notifications  
- **RESTful API Integration** with backend

## 📦 Project Structure

```
learnspherel-fe/
├── assets/
│   ├── css/
│   ├── js/
│   ├── images/
├── pages/
│   ├── login.html
│   ├── dashboard.html
│   ├── courses.html
│   └── ...
├── index.html
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Live backend API running (`learnspherel-be`)
- Any static file server (optional for production)

### Run Locally

You can simply open `index.html` in your browser, or serve it with any local server like `Live Server` in VS Code.

### Configure API Endpoint

If your backend is hosted separately, update all API base URLs inside JS files accordingly (e.g., `/api/courses` → `http://localhost:8080/api/courses`)

## 💡 Tips

- Ensure CORS is enabled on your backend if frontend and backend are on different ports.
- Use browser dev tools to trace API responses during development.

## 📄 License

This project is for educational and portfolio purposes.

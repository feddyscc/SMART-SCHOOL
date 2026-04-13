// Dark Mode Logic
const themeBtn = document.getElementById('theme-btn');
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('nav-menu');
const body = document.body;

// Mobile Menu Toggle
if (hamburger) hamburger.addEventListener('click', () => {
    navMenu.classList.toggle('active');
});

// Sahifa yuklanganda tanlangan mavzuni qo'llash
window.addEventListener('DOMContentLoaded', () => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        body.classList.add('dark-theme');
        if (themeBtn.querySelector('i')) themeBtn.querySelector('i').classList.replace('fa-moon', 'fa-sun');
    }
});

const toggleTheme = () => {
    body.classList.toggle('dark-theme');
    const icons = document.querySelectorAll('.theme-toggle i');
    const isDark = body.classList.contains('dark-theme');
    
    icons.forEach(icon => {
        if (isDark) {
            icon.classList.replace('fa-moon', 'fa-sun');
        } else {
            icon.classList.replace('fa-sun', 'fa-moon');
        }
    });
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
};

if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

// AI Chat Logic
const sendBtn = document.getElementById('send-btn');
const userInput = document.getElementById('user-input');
const chatBody = document.getElementById('chat-body');
const loader = document.getElementById('ai-loader');

// Haqiqiy Google Gemini API ulanishi
const API_KEY = "AIzaSyCov4eIKYD-VyGTqR_OsMHcsXel-utfQkI"; // Bu yerga kalitni qo'ying

async function getAIResponse(prompt) {
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${API_KEY}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{ parts: [{ text: `Sen 18-maktabning aqlli yordamchisisan. O'quvchilarga maktab va darslar haqida yordam berasan. Savol: ${prompt}` }] }]
            })
        });
        const data = await response.json();
        return data.candidates[0].content.parts[0].text;
    } catch (e) {
        return "Hozirda AI bilan ulanishda texnik muammo bor. Iltimos, API kalitini tekshiring!";
    }
}

async function sendMessage() {
    if (!userInput) return;
    const text = userInput.value;
    if (text === "") return;

    const userDiv = document.createElement('div');
    userDiv.className = 'message user-msg';
    userDiv.textContent = text;
    chatBody.appendChild(userDiv);
    userInput.value = "";
    chatBody.scrollTop = chatBody.scrollHeight;

    loader.style.display = 'block';
    const reply = await getAIResponse(text);
    loader.style.display = 'none';

    const aiDiv = document.createElement('div');
    aiDiv.className = 'message ai-msg';
    aiDiv.textContent = reply;
    chatBody.appendChild(aiDiv);
    chatBody.scrollTop = chatBody.scrollHeight;
}

if (sendBtn) sendBtn.addEventListener('click', sendMessage);
if (userInput) userInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') sendMessage(); });

// Scroll Reveal Animation
const revealElements = document.querySelectorAll('[data-reveal]');

const scrollReveal = () => {
    revealElements.forEach(el => {
        const elementTop = el.getBoundingClientRect().top;
        if (elementTop < window.innerHeight - 100) {
            el.classList.add('active');
        }
    });
};

window.addEventListener('scroll', scrollReveal);
window.addEventListener('load', scrollReveal);

// Page Transition "Wow" Effect
window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 1s ease';
        document.body.style.opacity = '1';
    }, 100);
});

// Counter Animation
const counters = document.querySelectorAll('.counter');
counters.forEach(counter => {
    const target = +counter.getAttribute('data-target');
    const count = () => {
        const current = +counter.innerText;
        const inc = target / 100;
        if (current < target) {
            counter.innerText = Math.ceil(current + inc);
            setTimeout(count, 30);
        } else {
            counter.innerText = target;
        }
    };
    count();
});

// Calendar Logic
const calendarBody = document.getElementById('calendar-body');
const monthYearText = document.getElementById('month-year');
const prevMonthBtn = document.getElementById('prev-month');
const nextMonthBtn = document.getElementById('next-month');
const scheduleList = document.getElementById('schedule-list');

let currentDate = new Date();

const schoolSchedule = {
    1: ["Matematika", "Fizika", "Informatika", "Ona tili", "Ingliz tili"],
    2: ["Biologiya", "Kimyo", "Tarix", "Geometriya", "Jismoniy tarbiya"],
    3: ["Algebra", "Adabiyot", "Rus tili", "Geografiya", "Huquq"],
    4: ["Ingliz tili", "Fizika", "Kimyo", "Tarix", "Informatika"],
    5: ["Matematika", "Ona tili", "Biologiya", "Musiqa", "Texnologiya"],
    6: ["Mustaqil mutolaa", "To'garaklar", "Sport mashg'ulotlari"],
    0: ["Dam olish kuni", "Oila davrasida hordiq"]
};

function renderCalendar() {
    if (!calendarBody) return;
    calendarBody.innerHTML = "";
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    monthYearText.innerText = new Intl.DateTimeFormat('uz-UZ', { month: 'long', year: 'numeric' }).format(currentDate);
    
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    let startDay = firstDay === 0 ? 6 : firstDay - 1; // Du-Ya format
    
    for (let i = 0; i < startDay; i++) {
        calendarBody.innerHTML += `<div class="empty-cell"></div>`;
    }
    
    for (let day = 1; day <= daysInMonth; day++) {
        const dayEl = document.createElement('div');
        dayEl.className = 'calendar-day';
        if (day === new Date().getDate() && month === new Date().getMonth() && year === new Date().getFullYear()) {
            dayEl.classList.add('today');
        }
        dayEl.innerText = day;
        dayEl.onclick = () => {
            document.querySelectorAll('.calendar-day').forEach(d => d.classList.remove('active'));
            dayEl.classList.add('active');
            showSchedule(new Date(year, month, day).getDay());
        };
        calendarBody.appendChild(dayEl);
    }
}

function showSchedule(dayIndex) {
    if (!scheduleList) return;
    scheduleList.innerHTML = "";
    const subjects = schoolSchedule[dayIndex] || ["Darslar mavjud emas"];
    subjects.forEach((sub, index) => {
        const li = document.createElement('li');
        li.innerHTML = `<strong>${index + 1}-soat:</strong> ${sub}`;
        scheduleList.appendChild(li);
    });
}

if (prevMonthBtn) prevMonthBtn.onclick = () => { currentDate.setMonth(currentDate.getMonth() - 1); renderCalendar(); };
if (nextMonthBtn) nextMonthBtn.onclick = () => { currentDate.setMonth(currentDate.getMonth() + 1); renderCalendar(); };

renderCalendar();

// Quiz System Logic
const quizQuestions = [
    { q: "O'zbekiston poytaxti qaysi shahar?", a: ["Samarqand", "Buxoro", "Toshkent", "Xiva"], c: 2 },
    { q: "18-maktab qaysi fanlarga ixtisoslashgan?", a: ["Aniq fanlar", "Tabiiy fanlar", "Gumanitar", "Barchasi"], c: 3 },
    { q: "Algebra fanining asoschisi kim?", a: ["Beruniy", "Al-Xorazmiy", "Ibn Sino", "Ulug'bek"], c: 1 },
    { q: "Informatikada eng kichik o'lchov birligi?", a: ["Bayt", "Kilobayt", "Bit", "Megabayt"], c: 2 },
    { q: "O'zbekiston mustaqilligi qachon e'lon qilingan?", a: ["1990", "1991", "1992", "1993"], c: 1 }
];

let currentQ = 0;
let score = 0;

function initQuiz() {
    const qBox = document.getElementById('quiz-content');
    if (!qBox) return;
    loadQuestion();
}

function loadQuestion() {
    const qData = quizQuestions[currentQ];
    document.getElementById('question').innerText = qData.q;
    document.getElementById('q-counter').innerText = `Savol ${currentQ + 1}/${quizQuestions.length}`;
    document.getElementById('progress').style.width = `${((currentQ + 1) / quizQuestions.length) * 100}%`;
    
    const optionsDiv = document.getElementById('options');
    optionsDiv.innerHTML = "";
    
    qData.a.forEach((opt, index) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerText = opt;
        btn.onclick = () => checkAnswer(index);
        optionsDiv.appendChild(btn);
    });
}

function checkAnswer(idx) {
    if (idx === quizQuestions[currentQ].c) score++;
    
    currentQ++;
    if (currentQ < quizQuestions.length) {
        loadQuestion();
    } else {
        showResults();
    }
}

function showResults() {
    document.getElementById('quiz-content').style.display = 'none';
    const resScreen = document.getElementById('result-screen');
    resScreen.style.display = 'block';
    document.getElementById('score-text').innerText = `Siz ${quizQuestions.length} tadan ${score} ta to'g'ri javob berdingiz.`;
}

// Edit Profile Modal Logic
const editBtn = document.getElementById('edit-profile-btn');
const editModal = document.getElementById('edit-modal');
const closeModal = document.querySelector('.close-modal');
const editForm = document.getElementById('edit-profile-form');

if (editBtn && editModal) {
    editBtn.onclick = () => {
        const currentName = document.querySelector('.profile-sidebar h2').innerText;
        const currentClass = document.querySelector('.profile-sidebar p').innerText;
        document.getElementById('edit-name').value = currentName;
        document.getElementById('edit-class').value = currentClass;
        editModal.style.display = 'block';
    };
}

if (closeModal) {
    closeModal.onclick = () => {
        editModal.style.display = 'none';
    };
}

window.addEventListener('click', (event) => {
    if (event.target == editModal) {
        editModal.style.display = 'none';
    }
});

if (editForm) {
    editForm.onsubmit = (e) => {
        e.preventDefault();
        const nameDisplay = document.querySelector('.profile-sidebar h2');
        const classDisplay = document.querySelector('.profile-sidebar p');
        if (nameDisplay) nameDisplay.innerText = document.getElementById('edit-name').value;
        if (classDisplay) classDisplay.innerText = document.getElementById('edit-class').value;
        editModal.style.display = 'none';
    };
}

// Telegram Bot Integration for Contact Form
const contactForm = document.getElementById('contact-form');
// ESLATMA: Quyidagi o'zgaruvchilarga o'zingizning Bot Token va Chat ID'ingizni qo'ying
const TG_BOT_TOKEN = '7123456789:ABCDefghIJKLmnopqRSTuvwXYZ123456'; 
const TG_CHAT_ID = '123456789';

if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = contactForm.querySelector('input[type="text"]').value;
        const email = contactForm.querySelector('input[type="email"]').value;
        const msg = contactForm.querySelector('textarea').value;

        const text = `📬 *Yangi Murojaat!*\n\n👤 *Ism:* ${name}\n📧 *Email:* ${email}\n📝 *Xabar:* ${msg}`;

        try {
            await fetch(`https://api.telegram.org/bot${TG_BOT_TOKEN}/sendMessage`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ chat_id: TG_CHAT_ID, text: text, parse_mode: 'Markdown' })
            });
            alert("Xabaringiz muvaffaqiyatli yuborildi! Tez orada javob beramiz. ✅");
            contactForm.reset();
        } catch (err) {
            alert("Xatolik! Telegram botga ulanishda muammo yuz berdi. ❌");
        }
    });
}

// Teacher Dashboard Journal Save Logic
const saveJournalBtn = document.getElementById('save-journal-btn');
const journalTable = document.getElementById('journal-table');

if (saveJournalBtn && journalTable) {
    saveJournalBtn.addEventListener('click', () => {
        const studentData = [];
        const rows = journalTable.querySelectorAll('tbody tr');

        rows.forEach(row => {
            const studentName = row.querySelector('td:first-child').textContent.trim();
            const attendanceCheckbox = row.querySelector('.attendance-checkbox');
            const gradeInput = row.querySelector('.grade-input');
            const commentInput = row.querySelector('.comment-input');

            const attendance = attendanceCheckbox ? attendanceCheckbox.checked : false;
            const grade = gradeInput ? gradeInput.value : '';
            const comment = commentInput ? commentInput.value : '';

            studentData.push({
                name: studentName,
                attendance: attendance,
                grade: grade,
                comment: comment
            });
        });

        // Ma'lumotlarni konsolga chiqarish orqali "saqlash"ni simulyatsiya qilamiz
        console.log("Jurnal ma'lumotlari saqlandi:", studentData);
        alert("Jurnal ma'lumotlari muvaffaqiyatli saqlandi! (Konsolni tekshiring)");
    });
}

// Theme toggle for teacher dashboard (if it exists)
const themeBtnTeacher = document.getElementById('theme-btn-teacher');
if (themeBtnTeacher) themeBtnTeacher.addEventListener('click', toggleTheme); 

// Welcome Audio & Speech Synthesis Fallback (Fix for Mars Space)
const playWelcomeMessage = () => {
    // Asosiy saytga (index.html) kirganda yoki qaytganda har doim ovoz chiqishi uchun
    const page = window.location.pathname.split("/").pop();
    const isMainPage = page === "index.html" || page === "";

    if (!isMainPage && sessionStorage.getItem('welcomePlayed')) return;

    const audio = document.getElementById('welcome-audio');
    const message = "Mars Space-ga xush kelibsiz!";

    const cleanup = () => {
        sessionStorage.setItem('welcomePlayed', 'true');
        // Listenerlarni o'chiramiz
        ['click', 'touchstart', 'keydown'].forEach(type => {
            document.removeEventListener(type, playWelcomeMessage);
        });
    };

    // 1. MP3 faylni chalishga urinish
    if (audio) {
        audio.volume = 1.0;
        audio.play().then(cleanup).catch(() => {
            // 2. Agar MP3 bo'lmasa yoki bloklansa, o'zi gapiradi
            if ('speechSynthesis' in window) {
                const utterance = new SpeechSynthesisUtterance(message);
                utterance.lang = 'uz-UZ'; // O'zbek tili
                utterance.rate = 0.9;
                window.speechSynthesis.speak(utterance);
                cleanup();
            }
        });
    }
};

// Brauzer cheklovini yengish uchun foydalanuvchi harakatini kutamiz
['click', 'touchstart', 'keydown'].forEach(type => {
    document.addEventListener(type, playWelcomeMessage, { once: true });
});

// Info Widget Logic (Time, Battery, Weather)
const updateInfoWidget = () => {
    const currentTimeSpan = document.getElementById('current-time');
    const weatherInfoSpan = document.getElementById('weather-info');

    // Update Current Time
    if (currentTimeSpan) {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        currentTimeSpan.textContent = `${hours}:${minutes}`;
    }

    // Weather (Placeholder - requires API integration)
    if (weatherInfoSpan) {
        // Haqiqiy ob-havo ma'lumotlarini olish uchun OpenWeatherMap yoki shunga o'xshash API dan foydalanishingiz mumkin.
        // Masalan: fetch('https://api.openweathermap.org/data/2.5/weather?q=Tashkent&appid=YOUR_API_KEY')
        // .then(response => response.json()).then(data => { weatherInfoSpan.textContent = `${Math.round(data.main.temp - 273.15)}°C`; });
        weatherInfoSpan.textContent = '25°C'; // Statik joy egasi
        weatherInfoSpan.previousElementSibling.className = 'fas fa-cloud-sun'; // Statik belgi
    }
};

const initBatteryStatus = () => {
    const batteryLevelSpan = document.getElementById('battery-level');
    if (!batteryLevelSpan) return;

    if (navigator.getBattery) {
        navigator.getBattery().then((battery) => {
            // Batareya holati o'zgarganda UI ni yangilash funksiyasi
            const updateBatteryUI = () => {
                batteryLevelSpan.textContent = `${Math.floor(battery.level * 100)}%`;
                const batteryIcon = batteryLevelSpan.previousElementSibling;
                
                if (batteryIcon) {
                    if (battery.charging) {
                        batteryIcon.className = 'fas fa-battery-charging';
                    } else if (battery.level > 0.9) {
                        batteryIcon.className = 'fas fa-battery-full';
                    } else if (battery.level > 0.6) {
                        batteryIcon.className = 'fas fa-battery-three-quarters';
                    } else if (battery.level > 0.3) {
                        batteryIcon.className = 'fas fa-battery-half';
                    } else if (battery.level > 0.1) {
                        batteryIcon.className = 'fas fa-battery-quarter';
                    } else {
                        batteryIcon.className = 'fas fa-battery-empty';
                    }
                }
            };

            // Dastlabki holatni yuklash
            updateBatteryUI();

            // Siz bergan mantiq asosida event listenerlarni qo'shish
            battery.addEventListener("chargingchange", () => {
                updateBatteryUI();
            });

            battery.addEventListener("levelchange", () => {
                updateBatteryUI();
            });
        });
    } else {
        batteryLevelSpan.textContent = 'N/A';
    }
};

setInterval(updateInfoWidget, 1000); // Vaqtni har soniyada yangilash
window.addEventListener('DOMContentLoaded', updateInfoWidget); // Sahifa yuklanganda birinchi marta yangilash
window.addEventListener('DOMContentLoaded', initBatteryStatus);

// Countdown Functionality
const startCountdown = () => {
    let timeLeft = 5;
    const countdownNumber = document.getElementById('countdown-number');
    const preloader = document.getElementById('preloader');

    if (!countdownNumber || !preloader) return;

    // Birinchi raqam uchun animatsiya
    countdownNumber.classList.add('num-pop');

    const timer = setInterval(() => {
        timeLeft--;
        if (timeLeft > 0) {
            countdownNumber.innerText = timeLeft;
            
            // Animatsiyani qayta ishga tushirish (reflow trigger)
            countdownNumber.classList.remove('num-pop');
            void countdownNumber.offsetWidth; 
            countdownNumber.classList.add('num-pop');
            
        } else {
            clearInterval(timer);
            countdownNumber.innerText = "0";
            preloader.style.opacity = '0';
            setTimeout(() => {
                preloader.style.display = 'none';
                // Countdown tugagach ovozli xabarni chiqarish
                playWelcomeMessage();
                initStickers();
            }, 800);
        }
    }, 1000);
};

window.addEventListener('load', startCountdown);
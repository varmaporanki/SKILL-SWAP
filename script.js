let students = JSON.parse(localStorage.getItem("students")) || [
    {name:"Ravi Dev", email:"r@r.com", pass:"123", teach:"Node.js", learn:"Python Programming", bio:"", pic:"", linkedin:"", credits: 120},
    {name:"Ananya", email:"a@a.com", pass:"123", teach:"Python Programming", learn:"Node.js", bio:"", pic:"", linkedin:"", credits: 120}
];
let currentStudent = JSON.parse(localStorage.getItem("currentStudent")) || null;
let chatPartner = null;

function showPage(p) {
    document.querySelectorAll(".page").forEach(pg => pg.style.display = "none");
    const target = document.getElementById(p);
    if(target) target.style.display = "flex";
    closeNav();
    if(currentStudent) {
        document.getElementById('navProfileIcon').src = currentStudent.pic || "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";
    }
}

function openNav() { document.getElementById("mySidebar").style.width = "250px"; }
function closeNav() { document.getElementById("mySidebar").style.width = "0"; }

function registerAccount() {
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const pass = document.getElementById('regPass').value;
    const teach = document.getElementById('regTeach').value;
    const learn = document.getElementById('regLearn').value;

    if(!name || !email || !pass || !teach || !learn) return alert("Please fill all fields!");

    const newUser = { name, email, pass, teach, learn, bio: "", pic: "", linkedin: "", credits: 120 };
    students.push(newUser);
    localStorage.setItem("students", JSON.stringify(students));
    alert("Account created! Please Login.");
    showPage('login');
}

function login() {
    const email = document.getElementById('loginEmail').value;
    const pass = document.getElementById('loginPass').value;
    const user = students.find(s => s.email === email && s.pass === pass);
    if(user) {
        currentStudent = user;
        localStorage.setItem("currentStudent", JSON.stringify(user));
        showDashboard();
    } else { alert("Login failed. Check credentials."); }
}

function showDashboard() {
    showPage("dashboard");
    const tList = document.getElementById('teachersList');
    const lList = document.getElementById('learnersList');
    tList.innerHTML = ""; lList.innerHTML = "";
    document.getElementById('creditVal').innerText = currentStudent.credits || 120;
    
    let peers = 0;
    students.forEach(s => {
        if(s.email !== currentStudent.email) {
            peers++;
            let card = `
                <div class="student-card" onclick="startChat('${s.email}')">
                    <div><strong>${s.name}</strong><br><small>${s.teach}</small></div>
                    <span style="color:var(--magenta-glow)">Chat &rsaquo;</span>
                </div>`;
            if(s.teach === currentStudent.learn) tList.innerHTML += card;
            else lList.innerHTML += card;
        }
    });
    document.getElementById('peerCount').innerText = peers;
}

function showProfile() {
    showPage("profile");
    document.getElementById('profName').value = currentStudent.name || "";
    document.getElementById('profBio').value = currentStudent.bio || "";
    document.getElementById('profLinkedin').value = currentStudent.linkedin || "";
    document.getElementById('displayPic').src = currentStudent.pic || "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";
}

function saveProfile() {
    currentStudent.name = document.getElementById('profName').value;
    currentStudent.bio = document.getElementById('profBio').value;
    currentStudent.linkedin = document.getElementById('profLinkedin').value;
    let idx = students.findIndex(s => s.email === currentStudent.email);
    students[idx] = currentStudent;
    localStorage.setItem("students", JSON.stringify(students));
    localStorage.setItem("currentStudent", JSON.stringify(currentStudent));
    alert("Profile Saved!");
    showDashboard();
}

function previewImage(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            currentStudent.pic = e.target.result;
            document.getElementById('displayPic').src = e.target.result;
        };
        reader.readAsDataURL(file);
    }
}

function startChat(partnerEmail) {
    chatPartner = students.find(s => s.email === partnerEmail);
    document.getElementById('chatPartnerName').innerText = chatPartner.name;
    showPage("chat");
    loadMessages();
}

function sendMessage() {
    const text = document.getElementById('chatInput').value.trim();
    if(!text) return;
    const chatKey = `chat_${[currentStudent.email, chatPartner.email].sort().join('_')}`;
    let history = JSON.parse(localStorage.getItem(chatKey)) || [];
    history.push({ sender: currentStudent.email, text: text, time: new Date().toLocaleTimeString() });
    localStorage.setItem(chatKey, JSON.stringify(history));
    document.getElementById('chatInput').value = "";
    loadMessages();
}

function loadMessages() {
    const chatKey = `chat_${[currentStudent.email, chatPartner.email].sort().join('_')}`;
    let history = JSON.parse(localStorage.getItem(chatKey)) || [];
    const container = document.getElementById('chatBox');
    container.innerHTML = history.map(m => `
        <div class="msg ${m.sender === currentStudent.email ? 'sent' : 'received'}">
            ${m.text}<br><small style="font-size:10px; opacity:0.6">${m.time}</small>
        </div>
    `).join('');
    container.scrollTop = container.scrollHeight;
}

function logout() { localStorage.removeItem("currentStudent"); location.reload(); }

window.onload = () => { if(currentStudent) showDashboard(); else showPage('login'); };
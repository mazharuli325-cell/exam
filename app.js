// ১. Supabase কানেকশন (আপনার নিজের Key এখানে বসান)
const SB_URL = 'https://irfrkewhtoiwdtkigwzf.supabase.co';
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlyZnJrZXdodG9pd2R0a2lnd3pmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY2NTYyOTUsImV4cCI6MjA5MjIzMjI5NX0.Dy0yq_MPFRYzukZ8cPZgwani42k5tcUMdipEoKXJxBY';
const supabase = supabase.createClient(SB_URL, SB_KEY);

// ২. অটো লোড
document.addEventListener('DOMContentLoaded', () => {
    loadCourses();
    checkHighlighter();
});

// ৩. কোর্স লিস্ট লোড করা
async function loadCourses() {
    const { data } = await supabase.from('courses').select('*');
    const list = document.getElementById('course-list');
    const select = document.getElementById('admin-course-select');
    
    list.innerHTML = '';
    select.innerHTML = '<option value="">Select Course</option>';

    data.forEach(c => {
        list.innerHTML += `<div class="card" onclick="loadRoutine(${c.id}, '${c.name}')">${c.name}</div>`;
        select.innerHTML += `<option value="${c.id}">${c.name}</option>`;
    });
}

// ৪. রুটিন দেখা (ইউজারদের জন্য)
async function loadRoutine(id, name) {
    const { data } = await supabase.from('routines').select('*').eq('course_id', id).order('exam_date', {ascending: true});
    document.getElementById('user-view').classList.add('hidden');
    document.getElementById('routine-view').classList.remove('hidden');
    document.getElementById('course-name-title').innerText = name;

    const tbody = document.getElementById('routine-table-body');
    tbody.innerHTML = '';
    data.forEach(r => {
        tbody.innerHTML += `<tr>
            <td>${r.exam_date}</td>
            <td>${r.subject_name}</td>
            <td style="color:${r.is_permitted ? 'green' : 'orange'}">${r.is_permitted ? '✅ Confirmed' : '⏳ Pending'}</td>
        </tr>`;
    });
}

// ৫. ৩ দিন আগের হাইলাইটার লজিক
async function checkHighlighter() {
    const today = new Date();
    const future = new Date();
    future.setDate(today.getDate() + 3);
    const dateStr = future.toISOString().split('T')[0];

    const { data } = await supabase.from('routines').select('subject_name').eq('exam_date', dateStr);
    if(data.length > 0) {
        document.getElementById('ticker').style.display = 'block';
        document.getElementById('ticker-msg').innerText = "upcoming exam in 3 days: " + data.map(i => i.subject_name).join(', ');
    }
}

// ৬. অ্যাডমিন ফাংশন
function loginPrompt() {
    let p = prompt("Password:");
    if(p === "uttoron123") { // আপনার পাসওয়ার্ড
        document.getElementById('admin-panel').classList.remove('hidden');
        window.scrollTo(0, document.body.scrollHeight);
    }
}

async function apiAddCourse() {
    const name = document.getElementById('add-course-name').value;
    await supabase.from('courses').insert([{ name }]);
    alert("Added!"); loadCourses();
}

async function apiAddRoutine() {
    const course_id = document.getElementById('admin-course-select').value;
    const exam_date = document.getElementById('exam-date').value;
    const subject_name = document.getElementById('subject-name').value;
    const is_permitted = document.getElementById('is-permitted').checked;

    await supabase.from('routines').insert([{ course_id, exam_date, subject_name, is_permitted }]);
    alert("Routine Published!");
}

function showHome() {
    document.getElementById('routine-view').classList.add('hidden');
    document.getElementById('user-view').classList.remove('hidden');
}
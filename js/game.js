// 🚫 LAPIS 2: PENGAMAN ANTI-SWIPE REFRESH & PINCH ZOOM DI MOBILE APK
document.addEventListener('touchmove', function(e) {
    // Mencegah pull-to-refresh browser jika jari ditarik ke bawah secara tidak sengaja
    if (e.touches.length > 1) {
        e.preventDefault(); 
    }
}, { passive: false });

document.addEventListener('gesturestart', function(e) {
    e.preventDefault(); // Mencegah cubitan layar (zoom-in/out) bawaan webview
});

// 🎵 INSTANSI AUDIO (Sesuai Struktur Folder Baru)
const sndPop = new Audio('assets/audio/pop.mp3');
const sndSuccess = new Audio('assets/audio/success.mp3');
const sndWin = new Audio('assets/audio/winner.mp3');

// ⚙️ STATE / VARIABEL UTAMA GAME
let currentCards = [];
let hasFlippedCard = false;
let lockBoard = false;
let firstCard, secondCard;
let totalClicks = 0;
let matchedPairs = 0;

// 🚀 FUNGSI 1: MEMULAI GAME BERDASARKAN MODE
function startGame(mode) {
    // Sembunyikan menu utama, munculkan area game
    document.getElementById('main-menu').classList.add('hidden');
    document.getElementById('game-screen').classList.remove('hidden');
    
    // Reset data skor
    totalClicks = 0;
    matchedPairs = 0;
    document.getElementById('click-count').innerText = totalClicks;

    // Ambil data mode dari data.js, lalu di-clone dan diacak
    currentCards = [...gameData[mode]];
    shuffle(currentCards);
    
    // Rancang papan kartu
    createBoard();
}

// 🔀 FUNGSI 2: PENGACAK KARTU (Algoritma Fisher-Yates)
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

// 🃏 FUNGSI 3: MEMBUAT ELEMEN KARTU KE DALAM HTML
function createBoard() {
    const board = document.getElementById('game-board');
    board.innerHTML = ''; // Membersihkan papan lama jika ada
    
    currentCards.forEach(item => {
        const card = document.createElement('div');
        card.classList.add('memory-card');
        card.dataset.matchId = item.id; // Menyimpan ID rahasia buat dicocokin nanti
        
        // Memasukkan sisi depan (isi) dan sisi belakang (tanda tanya)
        card.innerHTML = `
            <div class="card-front">${item.text}</div>
            <div class="card-back">❓</div>
        `;
        
        // Daftarkan event klik pada setiap kartu
        card.addEventListener('click', flipCard);
        board.appendChild(card);
    });
}

// 🔄 FUNGSI 4: LOGIKA KETIKA KARTU DIKLIK (FLIP)
function flipCard() {
    if (lockBoard) return; // Kunci papan kalau sistem lagi nge-check kartu salah
    if (this === firstCard) return; // Mencegah kecurangan mengklik kartu yang sama 2x
    
    // Mainkan suara klik
    sndPop.play();
    this.classList.add('flip'); // Memicu animasi CSS 3D putar balik
    
    totalClicks++;
    document.getElementById('click-count').innerText = totalClicks;
    
    // Cek apakah ini kartu PERTAMA yang dibuka dalam satu giliran
    if (!hasFlippedCard) {
        hasFlippedCard = true;
        firstCard = this;
        return;
    }
    
    // Jika ini kartu KEDUA, jalankan pengecekan kecocokan
    secondCard = this;
    checkForMatch();
}

// 🔍 FUNGSI 5: CEK APAKAH KEDUA KARTU COCOK
function checkForMatch() {
    // Membandingkan data-match-id kedua kartu
    let isMatch = firstCard.dataset.matchId === secondCard.dataset.matchId;
    isMatch ? disableCards() : unflipCards();
}

// 💚 FUNGSI 6: JIKA KARTU COCOK (BENAR)
function disableCards() {
    // Kasih sedikit jeda biar sound efek pop selesai dulu
    setTimeout(() => { sndSuccess.play(); }, 150);
    
    // Matikan event klik agar kartu yang benar tidak bisa diklik lagi
    firstCard.removeEventListener('click', flipCard);
    secondCard.removeEventListener('click', flipCard);
    
    matchedPairs++;
    
    // Jika semua pasangan sudah ditemukan (total kartu / 2)
    if (matchedPairs === currentCards.length / 2) {
        setTimeout(showWinModal, 600);
    }
    
    resetBoardState();
}

// 💔 FUNGSI 7: JIKA KARTU TIDAK COCOK (SALAH)
function unflipCards() {
    lockBoard = true; // Kunci papan agar anak tidak bisa buru-buru ngeklik kartu lain
    
    setTimeout(() => {
        // Hilangkan class flip agar kartu berputar menutup kembali
        firstCard.classList.remove('flip');
        secondCard.classList.remove('flip');
        resetBoardState();
    }, 1000); // Jeda waktu kartu terbuka sebelum otomatis menutup kembali (1 detik)
}

// 🔄 FUNGSI 8: RESET VARIABEL STATUS
function resetBoardState() {
    [hasFlippedCard, lockBoard] = [false, false];
    [firstCard, secondCard] = [null, null];
}

// 🏆 FUNGSI 9: MEMUNCUKKAN POPUP MENANG
function showWinModal() {
    sndWin.play();
    document.getElementById('final-clicks').innerText = totalClicks;
    document.getElementById('win-modal').classList.remove('hidden');
}

// 🏠 FUNGSI 10: KEMBALI KE MENU UTAMA
function backToMenu() {
    document.getElementById('win-modal').classList.add('hidden');
    document.getElementById('game-screen').classList.add('hidden');
    document.getElementById('main-menu').classList.remove('hidden');
}
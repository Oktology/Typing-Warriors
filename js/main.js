
// Mengambil elemen HTML
const mainMenu = document.getElementById("mainMenu");
const languageMenu = document.getElementById("languageMenu");
const gameScreen = document.getElementById("gameScreen");

// Mengambil tombol
const playButton = document.getElementById("playButton");
const indonesiaButton = document.getElementById("indonesiaButton");
const englishButton = document.getElementById("englishButton");
const backButton = document.getElementById("backButton");

// Mengambil elemen arena
const letterContainer = document.getElementById("letterContainer");
const arenaMessage = document.getElementById("arenaMessage");
const timerText = document.getElementById("timerText");
const gameTitle = document.getElementById("gameTitle");

const enemyNameDisplay = document.getElementById("enemyName");
const enemySpriteDisplay = document.getElementById("enemySprite");

// Mengambil elemen HP
const playerHealth = document.getElementById("playerHealth");
const enemyHealth = document.getElementById("enemyHealth");

const playerHpText = document.getElementById("playerHpText");
const enemyHpText = document.getElementById("enemyHpText");

// Mengambil elemen penyusunan kata
const selectedWordDisplay = document.getElementById("selectedWord");
const deleteButton = document.getElementById("deleteButton");
const clearButton = document.getElementById("clearButton");
const attackButton = document.getElementById("attackButton");

// Menyimpan huruf yang dipilih pemain
let selectedLetters = [];

// Data permainan
let selectedGameLanguage = "Indonesia";
let currentLetters = [];
let testWord = "";

// Menyimpan kata yang sudah digunakan
let usedWords = [];

// Data HP pemain
let playerHp = 100;
const maxPlayerHp = 100;

// Data arena
let currentArena = 1;
let enemyHp = 100;
let maxEnemyHp = 100;
let currentEnemy = null;

// Pengaturan timer
let timeLeft = 20;
const attemptTime = 20;

// Pengaturan serangan musuh
const enemyAttackDamage = 10;

// Menyimpan interval timer
let timerInterval = null;

// Ketika tombol Play diklik
playButton.addEventListener("click", function() {
    mainMenu.classList.add("hidden");
    languageMenu.classList.remove("hidden");
});

// Memilih Bahasa Indonesia
indonesiaButton.addEventListener("click", function() {
    startGame("Indonesia");
});

// Memilih English
englishButton.addEventListener("click", function() {
    startGame("English");
});

// Tombol kembali
backButton.addEventListener("click", function() {
    languageMenu.classList.add("hidden");
    mainMenu.classList.remove("hidden");
});

// Fungsi memulai game
function startGame(language) {

    selectedGameLanguage = language;

    currentArena = 1;
    playerHp = maxPlayerHp;

    languageMenu.classList.add("hidden");
    gameScreen.classList.remove("hidden");

    updateHealthBars();

    loadArena();
}

// Berpindah ke arena berikutnya
function nextArena() {

    stopTimer();

    currentArena++;

    loadArena();
}


// Generator huruf acak
function generateLetters() {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const vowels = "AEIOU";

    // Menentukan jumlah huruf: 6 sampai 8
    const totalLetters = Math.floor(Math.random() * 3) + 6;

    // Mengambil kamus sesuai bahasa
    const dictionary = wordDictionary[selectedGameLanguage];

    // Memilih kata yang panjangnya tidak melebihi jumlah huruf
    const possibleWords = dictionary.filter(function(word) {
        return word.length <= totalLetters;
    });

    // Memilih satu kata secara acak
    const randomIndex = Math.floor(Math.random() * possibleWords.length);
    testWord = possibleWords[randomIndex];

    // Memasukkan huruf dari kata pilihan
    currentLetters = testWord.split("");

    // Menghitung jumlah huruf vokal
    let vowelCount = currentLetters.filter(function(letter) {
        return vowels.includes(letter);
    }).length;

    // Mengisi sisa huruf
    while (currentLetters.length < totalLetters) {
        let randomLetter;

        // Memastikan minimal ada dua huruf vokal
        if (vowelCount < 2) {
            randomLetter = vowels[
                Math.floor(Math.random() * vowels.length)
            ];
            vowelCount++;
        } else {
            randomLetter = alphabet[
                Math.floor(Math.random() * alphabet.length)
            ];

            if (vowels.includes(randomLetter)) {
                vowelCount++;
            }
        }

        currentLetters.push(randomLetter);
    }

    // Mengacak posisi huruf
    currentLetters.sort(function() {
        return Math.random() - 0.5;
    });

        displayLetters();

        testWordGenerator();}

// Menampilkan huruf di halaman
function displayLetters() {
    letterContainer.innerHTML = "";

    currentLetters.forEach(function(letter, index) {
        const tile = document.createElement("div");

        tile.classList.add("letter-tile");

        // Memeriksa apakah huruf sudah digunakan
        const isUsed = selectedLetters.some(function(item) {
            return item.index === index;
        });

        if (isUsed) {
            tile.classList.add("used");
        }

        tile.textContent = letter;

        // Ketika huruf diklik
        tile.addEventListener("click", function() {
            if (isUsed) {
                return;
            }

            selectedLetters.push({
                letter: letter,
                index: index
            });

            displaySelectedWord();
            displayLetters();
        });

        letterContainer.appendChild(tile);
    });
}

// Menampilkan kata yang sedang disusun
function displaySelectedWord() {
    const word = selectedLetters
        .map(function(item) {
            return item.letter;
        })
        .join("");

    selectedWordDisplay.textContent = word || "-";
}

// Menghapus huruf terakhir
deleteButton.addEventListener("click", function() {
    selectedLetters.pop();
    displaySelectedWord();
    displayLetters();
});

// Menghapus semua huruf pilihan
clearButton.addEventListener("click", function() {
    selectedLetters = [];
    displaySelectedWord();
    displayLetters();
});

// Tombol attack untuk sementara
attackButton.addEventListener("click", function() {

    // Cek apakah musuh masih hidup
    if (enemyHp <= 0) {
        arenaMessage.textContent = "Musuh sudah dikalahkan!";
        return;
    }

    // Menggabungkan huruf menjadi kata
    const word = selectedLetters
        .map(function(item) {
            return item.letter;
        })
        .join("");

    // Memvalidasi kata
    const result = validateWord(word);

    // Jika kata tidak valid
    if (result !== "VALID") {
        arenaMessage.textContent = result;
        return;
    }

    // Menghitung damage
    const damage = calculateDamage(word);

    // Mengurangi HP musuh
    enemyHp = Math.max(0, enemyHp - damage);

    // Menyimpan kata yang sudah digunakan
    usedWords.push(word);

    // Memperbarui tampilan HP
    updateHealthBars();

        // Mengatur ulang timer setelah serangan valid
    if (enemyHp > 0) {
        startTimer();
    } else {
        stopTimer();
    }

    // Menampilkan hasil serangan
  if (enemyHp <= 0) {

    stopTimer();

    arenaMessage.textContent =
        currentEnemy.name + " berhasil dikalahkan!";

    selectedLetters = [];

    displaySelectedWord();
    displayLetters();

    // Berpindah arena setelah jeda
    setTimeout(function() {
        nextArena();
    }, 2000);

    return;

} else {

    arenaMessage.textContent =
        "Serangan berhasil! " + word +
        " memberikan " + damage + " damage!";
}

    // Mengosongkan susunan kata
    selectedLetters = [];

    displaySelectedWord();
    displayLetters();
});

// Memeriksa apakah kata valid
function validateWord(word) {

    // Memeriksa panjang kata
    if (word.length < 3) {
        return "Kata minimal harus 3 huruf!";
    }

    // Memeriksa apakah kata sudah pernah digunakan
    if (usedWords.includes(word)) {
        return "Kata tersebut sudah pernah digunakan!";
    }

    // Mengambil kamus sesuai bahasa
    const dictionary = wordDictionary[selectedGameLanguage];

    // Memeriksa apakah kata tersedia di kamus
    if (!dictionary.includes(word)) {
        return "Kata tidak ditemukan dalam kamus!";
    }

    // Jika semua pemeriksaan lolos
    return "VALID";
}

// Menghitung damage berdasarkan panjang kata
function calculateDamage(word) {
    const damageTable = {
        3: 10,
        4: 20,
        5: 30,
        6: 40,
        7: 50,
        8: 60
    };

    return damageTable[word.length] || 0;
}

// Memperbarui tampilan HP
function updateHealthBars() {

    // Menghitung persentase HP
    const playerPercentage =
        (playerHp / maxPlayerHp) * 100;

    const enemyPercentage =
        (enemyHp / maxEnemyHp) * 100;

    // Memperbarui lebar bar HP
    playerHealth.style.width = playerPercentage + "%";
    enemyHealth.style.width = enemyPercentage + "%";

    // Memperbarui tulisan HP
    playerHpText.textContent =
        playerHp + " / " + maxPlayerHp + " HP";

    enemyHpText.textContent =
        enemyHp + " / " + maxEnemyHp + " HP";
}
// Memperbarui tampilan timer
function updateTimerDisplay() {
    timerText.textContent = "TIME: " + timeLeft;
}

// Menghentikan timer
function stopTimer() {
    if (timerInterval !== null) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

// Memulai timer
function startTimer() {
    stopTimer();

    timeLeft = attemptTime;
    updateTimerDisplay();

    timerInterval = setInterval(function() {

        timeLeft--;

        updateTimerDisplay();

        // Jika waktu habis
        if (timeLeft <= 0) {
            stopTimer();
            enemyAttack();
        }

    }, 1000);
}

// Musuh menyerang pemain
function enemyAttack() {

    // Jika musuh sudah kalah, jangan menyerang
    if (enemyHp <= 0) {
        return;
    }

    // Mengurangi HP pemain
    playerHp = Math.max(
        0,
        playerHp - enemyAttackDamage
    );

    // Memperbarui tampilan HP
    updateHealthBars();

    // Memeriksa apakah pemain kalah
    if (playerHp <= 0) {

        stopTimer();

        arenaMessage.textContent =
            "GAME OVER! HP kamu habis!";

        return;
    }

    // Jika pemain masih hidup
    arenaMessage.textContent =
        "Waktu habis! Musuh menyerang dan memberikan " +
        enemyAttackDamage + " damage!";

    // Memulai percobaan berikutnya
    startTimer();
}

// Memulai arena berdasarkan nomor arena
function loadArena() {

    // Mengambil data musuh
    const enemyIndex = (currentArena - 1) % enemyData.length;

    currentEnemy = enemyData[enemyIndex];

    // Mengatur HP musuh
    maxEnemyHp = currentEnemy.hp;
    enemyHp = maxEnemyHp;

    // Memperbarui informasi arena
    gameTitle.textContent = "ARENA " + currentArena;

    enemyNameDisplay.textContent = currentEnemy.name;
    enemySpriteDisplay.textContent = currentEnemy.sprite;

    // Memperbarui HP
    updateHealthBars();

    // Membuat kumpulan huruf baru
    selectedLetters = [];
    usedWords = [];

    generateLetters();
    displaySelectedWord();

    // Memulai timer
    startTimer();

    arenaMessage.textContent =
        "Kalahkan " + currentEnemy.name + "!";
}

// Menghitung jumlah kemunculan setiap huruf
function getLetterCounts(letters) {
    const counts = {};

    letters.forEach(function(letter) {
        counts[letter] = (counts[letter] || 0) + 1;
    });

    return counts;
}

// Memeriksa apakah sebuah kata bisa dibentuk
function canBuildWord(word, availableLetters) {

    const availableCounts = getLetterCounts(availableLetters);
    const wordCounts = getLetterCounts(word.split(""));

    for (const letter in wordCounts) {

        if (!availableCounts[letter]) {
            return false;
        }

        if (wordCounts[letter] > availableCounts[letter]) {
            return false;
        }
    }

    return true;
}

// Mencari semua kata yang bisa dibentuk
function findPossibleWords(letters) {

    const dictionary = wordDictionary[selectedGameLanguage];

    const possibleWords = dictionary.filter(function(word) {

        return canBuildWord(word, letters);

    });

    // Menghilangkan kata duplikat
    return [...new Set(possibleWords)];
}

// Pengujian pemeriksa kombinasi kata
function testWordGenerator() {

    const results = findPossibleWords(currentLetters);

    console.log("Huruf di arena:", currentLetters);

    console.log("Kata yang bisa dibentuk:", results);

    console.log("Jumlah kata:", results.length);
}

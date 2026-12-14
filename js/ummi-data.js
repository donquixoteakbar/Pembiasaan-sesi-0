// ==========================================
// BANK PRESET METODE UMMI LENGKAP (JUZ 1 - 30)
// ==========================================
const UMMI_JUZ_DATA = {
  30: [
    { name: "An-Naba'", ranges: ["1-5", "6-16", "17-20", "21-30", "31-36", "37-40"] },
    { name: "An-Nazi'at", ranges: ["1-7", "8-14", "15-26", "27-33", "34-41", "42-46"] },
    { name: "'Abasa", ranges: ["1-10", "11-16", "17-23", "24-32", "33-42"] },
    { name: "At-Takwir", ranges: ["1-6", "7-14", "15-21", "22-29"] },
    { name: "Al-Infitar", ranges: ["1-5", "6-12", "13-19"] },
    { name: "Al-Mutaffifin", ranges: ["1-6", "7-13", "14-17", "18-24", "25-30", "31-36"] },
    { name: "Al-Insyiqaq", ranges: ["1-5", "6-12", "13-19", "20-25"] },
    { name: "Al-Buruj", ranges: ["1-7", "8-11", "12-16", "17-22"] },
    { name: "At-Tariq", ranges: ["1-7", "8-12", "13-17"] },
    { name: "Al-A'la", ranges: ["1-5", "6-10", "11-15", "16-19"] },
    { name: "Al-Ghasyiyah", ranges: ["1-7", "8-16", "17-21", "22-26"] },
    { name: "Al-Fajr", ranges: ["1-5", "6-14", "15-20", "21-26", "27-30"] },
    { name: "Al-Balad", ranges: ["1-7", "8-13", "14-20"] },
    { name: "Asy-Syams", ranges: ["1-6", "7-10", "11-15"] },
    { name: "Al-Lail", ranges: ["1-7", "8-13", "14-21"] },
    { name: "Ad-Duha", ranges: ["1-5", "6-11"] },
    { name: "Asy-Syarh", ranges: ["1-4", "5-8"] },
    { name: "At-Tin", ranges: ["1-4", "5-8"] },
    { name: "Al-'Alaq", ranges: ["1-5", "6-13", "14-19"] },
    { name: "Al-Qadr", ranges: ["1-5"] },
    { name: "Al-Bayyinah", ranges: ["1-4", "5", "6-8"] },
    { name: "Az-Zalzalah", ranges: ["1-4", "5-8"] },
    { name: "Al-'Adiyat", ranges: ["1-5", "6-11"] },
    { name: "Al-Qari'ah", ranges: ["1-5", "6-11"] },
    { name: "At-Takasur", ranges: ["1-4", "5-8"] },
    { name: "Al-'Asr", ranges: ["1-3"] },
    { name: "Al-Humazah", ranges: ["1-4", "5-9"] },
    { name: "Al-Fil", ranges: ["1-5"] },
    { name: "Quraisy", ranges: ["1-4"] },
    { name: "Al-Ma'un", ranges: ["1-7"] },
    { name: "Al-Kausar", ranges: ["1-3"] },
    { name: "Al-Kafirun", ranges: ["1-6"] },
    { name: "An-Nasr", ranges: ["1-3"] },
    { name: "Al-Lahab", ranges: ["1-5"] },
    { name: "Al-Ikhlas", ranges: ["1-4"] },
    { name: "Al-Falaq", ranges: ["1-5"] },
    { name: "An-Nas", ranges: ["1-6"] }
  ],
  29: [
    { name: "Al-Mulk", ranges: ["1-5", "6-11", "12-15", "16-21", "22-26", "27-30"] },
    { name: "Al-Qalam", ranges: ["1-7", "8-16", "17-25", "26-33", "34-43", "44-52"] },
    { name: "Al-Haqqah", ranges: ["1-8", "9-17", "18-24", "25-37", "38-52"] },
    { name: "Al-Ma'arij", ranges: ["1-7", "8-18", "19-28", "29-35", "36-44"] },
    { name: "Nuh", ranges: ["1-4", "5-10", "11-15", "16-20", "21-24", "25-28"] },
    { name: "Al-Jinn", ranges: ["1-5", "6-10", "11-15", "16-20", "21-28"] },
    { name: "Al-Muzzammil", ranges: ["1-6", "7-14", "15-19", "20"] },
    { name: "Al-Muddassir", ranges: ["1-10", "11-25", "26-37", "38-48", "49-56"] },
    { name: "Al-Qiyamah", ranges: ["1-6", "7-15", "16-25", "26-35", "36-40"] },
    { name: "Al-Insan", ranges: ["1-5", "6-12", "13-18", "19-25", "26-31"] },
    { name: "Al-Mursalat", ranges: ["1-7", "8-15", "16-24", "25-33", "34-40", "41-50"] }
  ],
  28: [
    { name: "Al-Mujadilah", ranges: ["1-4", "5-7", "8-10", "11-13", "14-22"] },
    { name: "Al-Hasyr", ranges: ["1-5", "6-10", "11-17", "18-24"] },
    { name: "Al-Mumtahanah", ranges: ["1-4", "5-9", "10-13"] },
    { name: "As-Saff", ranges: ["1-4", "5-9", "10-14"] },
    { name: "Al-Jumu'ah", ranges: ["1-4", "5-8", "9-11"] },
    { name: "Al-Munafiqun", ranges: ["1-4", "5-8", "9-11"] },
    { name: "At-Taghabun", ranges: ["1-4", "5-10", "11-18"] },
    { name: "At-Talaq", ranges: ["1-3", "4-7", "8-12"] },
    { name: "At-Tahrim", ranges: ["1-5", "6-8", "9-12"] }
  ],
  27: [
    { name: "Az-Zariyat", ranges: ["31-46", "47-60"] },
    { name: "At-Tur", ranges: ["1-16", "17-28", "29-49"] },
    { name: "An-Najm", ranges: ["1-18", "19-32", "33-62"] },
    { name: "Al-Qamar", ranges: ["1-17", "18-32", "33-55"] },
    { name: "Ar-Rahman", ranges: ["1-16", "17-36", "37-55", "56-78"] },
    { name: "Al-Waqi'ah", ranges: ["1-26", "27-56", "57-74", "75-96"] },
    { name: "Al-Hadid", ranges: ["1-11", "12-19", "20-29"] }
  ],
  26: [
    { name: "Al-Ahqaf", ranges: ["1-14", "15-25", "26-35"] },
    { name: "Muhammad", ranges: ["1-11", "12-24", "25-38"] },
    { name: "Al-Fath", ranges: ["1-10", "11-17", "18-29"] },
    { name: "Al-Hujurat", ranges: ["1-5", "6-12", "13-18"] },
    { name: "Qaf", ranges: ["1-15", "16-30", "31-45"] },
    { name: "Az-Zariyat", ranges: ["1-14", "15-30"] }
  ],
  25: [
    { name: "Fussilat", ranges: ["47-54"] },
    { name: "Asy-Syura", ranges: ["1-15", "16-35", "36-53"] },
    { name: "Az-Zukhruf", ranges: ["1-25", "26-56", "57-89"] },
    { name: "Ad-Dukhan", ranges: ["1-29", "30-59"] },
    { name: "Al-Jasiyah", ranges: ["1-15", "16-37"] }
  ],
  24: [
    { name: "Az-Zumar", ranges: ["32-52", "53-75"] },
    { name: "Ghafir", ranges: ["1-20", "21-44", "45-68", "69-85"] },
    { name: "Fussilat", ranges: ["1-24", "25-46"] }
  ],
  23: [
    { name: "Yasin", ranges: ["28-50", "51-83"] },
    { name: "As-Saffat", ranges: ["1-34", "35-74", "75-138", "139-182"] },
    { name: "Sad", ranges: ["1-26", "27-61", "62-88"] },
    { name: "Az-Zumar", ranges: ["1-31"] }
  ],
  22: [
    { name: "Al-Ahzab", ranges: ["31-50", "51-73"] },
    { name: "Saba'", ranges: ["1-23", "24-54"] },
    { name: "Fatir", ranges: ["1-18", "19-45"] },
    { name: "Yasin", ranges: ["1-27"] }
  ],
  21: [
    { name: "Al-'Ankabut", ranges: ["46-69"] },
    { name: "Ar-Rum", ranges: ["1-30", "31-60"] },
    { name: "Luqman", ranges: ["1-19", "20-34"] },
    { name: "As-Sajdah", ranges: ["1-14", "15-30"] },
    { name: "Al-Ahzab", ranges: ["1-30"] }
  ],
  20: [
    { name: "An-Naml", ranges: ["56-93"] },
    { name: "Al-Qasas", ranges: ["1-28", "29-59", "60-88"] },
    { name: "Al-'Ankabut", ranges: ["1-22", "23-45"] }
  ],
  19: [
    { name: "Al-Furqan", ranges: ["21-52", "53-77"] },
    { name: "Asy-Syu'ara'", ranges: ["1-68", "69-159", "160-227"] },
    { name: "An-Naml", ranges: ["1-26", "27-55"] }
  ],
  18: [
    { name: "Al-Mu'minun", ranges: ["1-32", "33-77", "78-118"] },
    { name: "An-Nur", ranges: ["1-20", "21-40", "41-64"] },
    { name: "Al-Furqan", ranges: ["1-20"] }
  ],
  17: [
    { name: "Al-Anbiya'", ranges: ["1-35", "36-73", "74-112"] },
    { name: "Al-Hajj", ranges: ["1-24", "25-51", "52-78"] }
  ],
  16: [
    { name: "Al-Kahf", ranges: ["75-98", "99-110"] },
    { name: "Maryam", ranges: ["1-33", "34-65", "66-98"] },
    { name: "Taha", ranges: ["1-54", "55-98", "99-135"] }
  ],
  15: [
    { name: "Al-Isra'", ranges: ["1-38", "39-77", "78-111"] },
    { name: "Al-Kahf", ranges: ["1-31", "32-74"] }
  ],
  14: [
    { name: "Al-Hijr", ranges: ["1-51", "52-99"] },
    { name: "An-Nahl", ranges: ["1-40", "41-83", "84-128"] }
  ],
  13: [
    { name: "Yusuf", ranges: ["53-87", "88-111"] },
    { name: "Ar-Ra'd", ranges: ["1-18", "19-43"] },
    { name: "Ibrahim", ranges: ["1-27", "28-52"] }
  ],
  12: [
    { name: "Hud", ranges: ["6-49", "50-88", "89-123"] },
    { name: "Yusuf", ranges: ["1-29", "30-52"] }
  ],
  11: [
    { name: "At-Taubah", ranges: ["93-110", "111-129"] },
    { name: "Yunus", ranges: ["1-36", "37-70", "71-109"] },
    { name: "Hud", ranges: ["1-5"] }
  ],
  10: [
    { name: "Al-Anfal", ranges: ["41-75"] },
    { name: "At-Taubah", ranges: ["1-33", "34-60", "61-92"] }
  ],
  9: [
    { name: "Al-A'raf", ranges: ["88-141", "142-171", "172-206"] },
    { name: "Al-Anfal", ranges: ["1-40"] }
  ],
  8: [
    { name: "Al-An'am", ranges: ["111-140", "141-165"] },
    { name: "Al-A'raf", ranges: ["1-46", "47-87"] }
  ],
  7: [
    { name: "Al-Ma'idah", ranges: ["82-120"] },
    { name: "Al-An'am", ranges: ["1-35", "36-73", "74-110"] }
  ],
  6: [
    { name: "An-Nisa'", ranges: ["148-176"] },
    { name: "Al-Ma'idah", ranges: ["1-26", "27-50", "51-81"] }
  ],
  5: [
    { name: "An-Nisa'", ranges: ["24-57", "58-91", "92-126", "127-147"] }
  ],
  4: [
    { name: "Ali 'Imran", ranges: ["93-132", "133-171", "172-200"] },
    { name: "An-Nisa'", ranges: ["1-23"] }
  ],
  3: [
    { name: "Al-Baqarah", ranges: ["253-266", "267-281", "282-286"] },
    { name: "Ali 'Imran", ranges: ["1-32", "33-63", "64-92"] }
  ],
  2: [
    { name: "Al-Baqarah", ranges: ["142-176", "177-202", "203-232", "233-252"] }
  ],
  1: [
    { name: "Al-Fatihah", ranges: ["1-7"] },
    { name: "Al-Baqarah", ranges: ["1-29", "30-59", "60-86", "87-112", "113-141"] }
  ]
};

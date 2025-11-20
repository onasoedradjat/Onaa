
        //  Ini adalah Best Practice dalam JS DOM. Event DOMContentLoaded mastiin bahwa seluruh elemen HTML sudah selesai dimuat (dirender) oleh browser sebelum script JS dijalankan. Kalau tidak pakai ini, bisa jadi script jalan duluan sebelum tombolnya ada, yang menyebabkan 'error Cannot read property of null'. 
        document.addEventListener('DOMContentLoaded', function() {
            
            //  Di sini kita melakukan Variable Initialization dengan mengambil referensi elemen dari HTML. 'getElementById': Mengambil satu elemen unik (layar & gambar). 'querySelectorAll': Ngambil semua elemen tombol dan menyimpannya dalam bentuk NodeList (mirip array) supaya bisa kita looping nantinya. 
            const display = document.getElementById('display');
            const statusImage = document.getElementById('statusImage');
            const buttons = document.querySelectorAll('.btn-calc');

            //  Kita mendefinisikan Constants untuk resource gambar. Ini teknik yang bagus supaya kode lebih bersih (clean code). Kalau nanti link gambarnya mau diganti, kita cukup ubah di satu tempat ini saja, tidak perlu cari-cari ke dalam logika fungsi. 
            const imgNormal = 'https://placehold.co/400x100/1a0505/800000?text=Kalkulator';
			const imgSuccess = 'https://placehold.co/400x100/0f291e/16A34A?text=Sukses!';
			const imgError = 'https://placehold.co/400x100/2e0a0a/DC2626?text=Error!';

            /**
              Ini adalah fungsi Helper/Utility untuk manipulasi DOM gambar. Logikanya menggunakan Conditional Statement (If-Else). Fungsi ini menerima parameter state, lalu mengubah atribut src (sumber gambar) dan alt (teks alternatif) pada tag <img> HTML sesuai state yang dikirim. 
             */
            function changeImage(state) {
                if (state === 'success') {
                    statusImage.src = imgSuccess;
                    statusImage.alt = "Perhitungan Sukses";
                } else if (state === 'error') {
                    statusImage.src = imgError;
                    statusImage.alt = "Error Perhitungan";
                } else {
                    //  Ini adalah Default Fallback. Kalo state yang dikirim bukan 'success' atau 'error' (misalnya 'normal' atau typo), kode akan mengembalikan gambar ke tampilan default robot kalkulator. Ini menjaga agar UI tidak broken jika ada input state yang tidak dikenal. 
                    statusImage.src = imgNormal;
                    statusImage.alt = "Status Kalkulator";
                }
            }

            /**
              Fungsi untuk Reset State. Mengosongkan nilai pada input display (value = ''). Memanggil fungsi changeImage untuk mengembalikan gambar ke mode normal. 
             */
            function clearDisplay() {
                display.value = '';
                changeImage('normal'); // Memanggil function untuk merubah gambar
            }

            /**
              Fungsi untuk String Manipulation. Method .slice(0, -1) berguna untuk memotong string dari indeks 0 sampai 1 karakter sebelum terakhir. Efektif untuk fitur "Backspace". 
             */
            function deleteLastChar() {
                display.value = display.value.slice(0, -1);
            }

            /**
              Logika Concatenation (penggabungan string). Setiap tombol ditekan, nilainya tidak mengganti nilai lama, tapi "ditambahkan" di belakangnya (+=). 
             */
            function appendToDisplay(value) {
                display.value += value;
            }

            /**
              Ini adalah Core Logic atau otak dari program kalkulator ini. 
             */
            function calculateResult() {
                //  Input Validation. Sebelum menghitung, cek dulu apakah layarnya kosong. Kalau kosong, jangan hitung apa-apa, langsung tampilkan error visual. 
                if (display.value === '') {
                    changeImage('error');
                    display.value = 'Kosong!';
                    //  Asynchronous Timing. Fungsi setTimeout akan menunda eksekusi kode selama 1500ms (1.5 detik). Jadi setelah muncul pesan "Kosong!" atau "Error", layar akan otomatis bersih sendiri setelah 1.5 detik. UX (User Experience) jadi lebih halus. 
                    setTimeout(clearDisplay, 1500);
                    return;
                }

                try {
                    //  Logika eval dan Replace 
                    let result = eval(display.value
                        .replace(/%/g, '/100') //  replace(/%/g, '/100'): Ini menggunakan Regex. Dalam bahasa pemrograman, % itu biasanya modulus (sisa bagi), bukan persen matematika. Jadi kita ubah simbol % menjadi /100 agar 50% dibaca kode jadi 50/100. 
                    ); 
                    
                    //  Validation Result. isFinite mengecek apakah hasilnya angka yang valid. Ini mencegah error matematika seperti pembagian dengan nol (10 / 0) yang di JS hasilnya Infinity. Jika Infinity, kita lempar ke blok error. 
                    if (isFinite(result)) {
                        display.value = result;
                        changeImage('success'); //  Memberikan Visual Feedback ke user. Jika perhitungan berhasil, gambar jadi hijau 
                    } else {
                        throw new Error("Hasil tidak valid");
                    }

                } catch (error) {
                    console.error("Error kalkulasi:", error);
                    display.value = 'Error';
                    changeImage('error'); //  Memberikan Visual Feedback ke user. Jika gagal (masuk blok catch), gambar jadi merah 
                    setTimeout(clearDisplay, 1500);
                }
            }


            //  Efficient Event Binding. Daripada kita pasang onclick satu-satu di HTML, kita pakai looping forEach untuk memasang "telinga" (event listener) ke setiap tombol yang ada di class .btn-calc. 
            buttons.forEach(button => {
                button.addEventListener('click', () => {
                    const value = button.getAttribute('data-value');

                    //  Control Flow. Kita menggunakan switch untuk memilah logika berdasarkan tombol apa yang ditekan. 
                    switch(value) {
                        case 'C':
                            //  Panggil fungsi bersih-bersih. 
                            clearDisplay();
                            break;
                        case 'DEL':
                            //   Panggil fungsi hapus karakter. 
                            deleteLastChar();
                            break;
                        case '=':
                            //  Panggil fungsi hitung. 
                            calculateResult();
                            break;
                        default:
                            //  UX Improvement. Logika ini artinya: "Kalo user menekan tombol angka padahal status gambar masih 'Sukses' atau 'Error' (belum di-reset), otomatis bersihkan layar dulu baru tulis angka baru." Biar angka baru tidak nempel sama hasil hitungan lama atau pesan error.
                            if (statusImage.src === imgSuccess || statusImage.src === imgError) {
                                clearDisplay();
                            }
                            appendToDisplay(value);
                            break;
                    }
                });
            });

            //  Accessibility & UX. Ini fitur agar kalkulator bisa dipakai menggunakan Keyboard Fisik laptop/PC, bukan cuma diklik mouse. Kita mendeteksi tombol apa yang ditekan user (e.key) dan memetakan fungsinya (Enter jadi Hitung, Backspace jadi Hapus, Escape jadi Reset/C). 
            document.addEventListener('keydown', (e) => {
                const key = e.key;

                if (key >= '0' && key <= '9' || key === '.' || key === '+' || key === '-' || key === '*' || key === '/' || key === '%') {
                    if (statusImage.src === imgSuccess || statusImage.src === imgError) {
                        clearDisplay();
                    }
                    appendToDisplay(key);
                    e.preventDefault();
                } else if (key === 'Enter' || key === '=') {
                    calculateResult();
                    e.preventDefault();
                } else if (key === 'Backspace') {
                    deleteLastChar();
                    e.preventDefault();
                } else if (key === 'Escape' || key.toLowerCase() === 'c') {
                    clearDisplay();
                    e.preventDefault();
                }
            });

        });
 
let keranjang = [];
let totalHarga = 0;
let semuaPesanan = [];

// 1. TAMBAH KE KERANJANG
function tambahKeKeranjang(nama, harga, idElemen) {
    keranjang.push({ nama, harga });
    totalHarga += harga;
    document.getElementById('count').innerText = keranjang.length;
    animasiBola(idElemen);
}

// 2. ANIMASI BOLA
function animasiBola(idElemen) {
    const kartu = document.getElementById(idElemen);
    const target = document.getElementById('cart-icon');
    if (!kartu || !target) return;

    const rect = kartu.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    
    const bola = document.createElement('div');
    bola.className = 'bola-terbang';
    bola.style.left = `${rect.left + rect.width/2 - 15}px`;
    bola.style.top = `${rect.top + rect.height/2 - 15}px`;
    document.body.appendChild(bola);

    setTimeout(() => {
        bola.style.left = `${targetRect.left + 15}px`;
        bola.style.top = `${targetRect.top + 15}px`;
        bola.style.transform = 'scale(0.1)';
        bola.style.opacity = '0';
    }, 50);

    setTimeout(() => {
        bola.remove();
        target.style.transform = 'scale(1.2)';
        setTimeout(() => target.style.transform = 'scale(1)', 150);
    }, 700);
}

// 3. MODAL LOGIC
function bukaModal() {
    const list = document.getElementById('daftar-belanja');
    const totalDisplay = document.getElementById('total-harga');
    
    list.innerHTML = "";
    if(keranjang.length === 0) {
        list.innerHTML = "<p style='text-align:center; color:#999; margin-top:30px;'>Keranjang masih kosong</p>";
    } else {
        keranjang.forEach((item, index) => {
            list.innerHTML += `
                <div style="display:flex; justify-content:space-between; padding:10px 0; border-bottom:1px solid #f0f0f0;">
                    <span>${index+1}. ${item.nama}</span>
                    <strong>Rp ${item.harga.toLocaleString()}</strong>
                </div>`;
        });
    }
    
    totalDisplay.innerText = "Rp " + totalHarga.toLocaleString();
    
    // Reset view modal
    document.getElementById('view-checkout').style.display = 'grid';
    document.getElementById('view-success').style.display = 'none';
    document.getElementById('modal-bayar').style.display = 'flex';
}

function tutupModal() {
    document.getElementById('modal-bayar').style.display = 'none';
}

// 4. PROSES BAYAR (FIXED ERROR)
function prosesBayar(event) {
    event.preventDefault();
    if (keranjang.length === 0) {
        alert("Pilih produk dulu Bos!");
        return;
    }

    const nama = document.getElementById('input-nama').value;
    const wa = document.getElementById('input-telp').value;
    const alamat = document.getElementById('input-alamat').value;
    const daftarProduk = keranjang.map(i => i.nama).join(", ");
    
    const idTransaksi = "SS-" + Math.floor(1000 + Math.random() * 9000);

    // Simpan ke database lokal
    semuaPesanan.push({
        Waktu: new Date().toLocaleString('id-ID'),
        ID: idTransaksi,
        Nama: nama,
        WhatsApp: wa,
        Alamat: alamat,
        Produk: daftarProduk,
        Total: totalHarga
    });

    // Update Tampilan Sukses
    document.getElementById('res-id').innerText = idTransaksi;
    
    // SWITCH VIEW - Ini yang tadi bikin error kalau salah ID
    document.getElementById('view-checkout').style.display = 'none';
    document.getElementById('view-success').style.display = 'block';
}

// 5. SELESAI & RESET
function selesaiBelanja() {
    keranjang = [];
    totalHarga = 0;
    document.getElementById('count').innerText = "0";
    document.getElementById('form-pesanan').reset();
    tutupModal();
}

// 6. ADMIN PANEL
function bukaLoginAdmin() {
    document.getElementById('modal-admin').style.display = 'flex';
    document.getElementById('pass-admin').value = "";
    document.getElementById('error-pass').style.display = 'none';
}

function tutupLoginAdmin() {
    document.getElementById('modal-admin').style.display = 'none';
}

function cekPasswordAdmin() {
    const p = document.getElementById('pass-admin').value;
    if(p === "sembakojaya") {
        tutupLoginAdmin();
        downloadData();
    } else {
        document.getElementById('error-pass').style.display = 'block';
    }
}

function downloadData() {
    if(semuaPesanan.length === 0) return alert("Belum ada data pesanan.");
    
    let csv = "\uFEFFWaktu;ID;Nama;WhatsApp;Alamat;Produk;Total\n";
    semuaPesanan.forEach(row => {
        csv += `${row.Waktu};${row.ID};${row.Nama};${row.WhatsApp};${row.Alamat.replace(/;/g,' ')};${row.Produk.replace(/;/g,' ')};${row.Total}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', 'Laporan_Sembako.csv');
    a.click();
}

// Close on outside click
window.onclick = function(e) {
    if(e.target.id == 'modal-bayar') tutupModal();
    if(e.target.id == 'modal-admin') tutupLoginAdmin();
}
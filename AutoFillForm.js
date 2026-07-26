// Paste the answer of the questions here
const boDapAn = {
    
};

// Hàm chuẩn hóa
function sieuChuanHoa(text) {
    if (!text) return "";
    let t = text.toLowerCase();
    t = t.replace(/^\d+[\.\:\)]\s*/, ''); 
    t = t.replace(/[\s\n\r\t.,?/"'“”!@#$%^&*()_+={}\[\]:;<>\-]/g, '');
    t = t.replace(/bắtbuộc$/, ''); 
    return t;
}

function tuDongDienForm() {
    let soCauThanhCong = 0;
    let danhSachLoi = []; 
    
    const cacKhungCauHoi = document.querySelectorAll('[data-automation-id="questionItem"]');
    console.log(`Quét thấy ${cacKhungCauHoi.length} câu hỏi trên màn hình.`);

    cacKhungCauHoi.forEach(khung => {
        const theTieuDe = khung.querySelector('[data-automation-id="questionTitle"]') || khung.querySelector('span');
        if (!theTieuDe) return;

        let cauHoiDOM_goc = theTieuDe.textContent;
        let cauHoiDOM_chuan = sieuChuanHoa(cauHoiDOM_goc);
        let dapAnDung_Raw = null;

        // 1. Search the questions in JSON
        for (const key in boDapAn) {
            let cauHoiData_chuan = sieuChuanHoa(key);
            if (cauHoiDOM_chuan.length === 0 || cauHoiData_chuan.length === 0) continue;

            if (cauHoiDOM_chuan.includes(cauHoiData_chuan) || cauHoiData_chuan.includes(cauHoiDOM_chuan)) {
                dapAnDung_Raw = boDapAn[key];
                break;
            }
        }

        // 2. Handle the click answers
        if (dapAnDung_Raw) {
            let daClick = false;
            const cacLuaChon = khung.querySelectorAll('label, [role="radio"], [role="checkbox"]');

            // Handle overlap questions
            if (Array.isArray(dapAnDung_Raw)) {
                
                // Scanning the answers
                for (let i = 0; i < dapAnDung_Raw.length; i++) {
                    let dapAnKiemTra_HienTai = dapAnDung_Raw[i];
                    let mangCacLuaChonNho = dapAnKiemTra_HienTai.split(' / ');
                    
                    // Check the answer in the form
                    let tatCaDeuTonTai = mangCacLuaChonNho.every(motDapAn => {
                        let textCanTim = sieuChuanHoa(motDapAn);
                        return Array.from(cacLuaChon).some(label => {
                            let textTrenWeb = sieuChuanHoa(label.textContent);
                            return textTrenWeb.length > 0 && (textTrenWeb.includes(textCanTim) || textCanTim.includes(textTrenWeb));
                        });
                    });

                    // if true -> click
                    if (tatCaDeuTonTai) {
                        mangCacLuaChonNho.forEach(motDapAn => {
                            let textCanTim = sieuChuanHoa(motDapAn);
                            for (let label of cacLuaChon) {
                                let textTrenWeb = sieuChuanHoa(label.textContent);
                                if (textTrenWeb.length > 0 && (textTrenWeb.includes(textCanTim) || textCanTim.includes(textTrenWeb))) {
                                    const input = label.querySelector('input');
                                    if (input && !input.checked) input.click();
                                    else label.click();
                                    break;
                                }
                            }
                        });
                        
                        daClick = true;
                        // Delete the previous answer
                        dapAnDung_Raw.splice(i, 1); 
                        break;
                    }
                }

            } 
            
            else {
                let mangDapAn = dapAnDung_Raw.split(' / ');
                mangDapAn.forEach(motDapAn => {
                    let dapAnKiemTra = sieuChuanHoa(motDapAn);
                    for (let label of cacLuaChon) {
                        let textLuaChon = sieuChuanHoa(label.textContent);
                        if (textLuaChon.length === 0 || dapAnKiemTra.length === 0) continue;
                        
                        if (textLuaChon.includes(dapAnKiemTra) || dapAnKiemTra.includes(textLuaChon)) {
                            const input = label.querySelector('input');
                            if (input && !input.checked) input.click();
                            else label.click();
                            daClick = true;
                            break; 
                        }
                    }
                });
            }

            if (daClick) {
                soCauThanhCong++;
            } else {
                danhSachLoi.push(`Không thấy Option khớp đáp án: ${cauHoiDOM_goc.substring(0, 50)}...`);
            }
        } else {
            danhSachLoi.push(`Không thấy CÂU HỎI trong JSON: ${cauHoiDOM_goc.substring(0, 50)}...`);
        }
    });

    console.log(`ĐÃ XỬ LÝ XONG: Điền thành công ${soCauThanhCong}/${cacKhungCauHoi.length} câu.`);
    if (danhSachLoi.length > 0) {
        console.warn("CÁC CÂU CẦN KIỂM TRA LẠI");
        console.table(danhSachLoi);
    }
}

tuDongDienForm();
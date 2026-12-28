"""Editorial decisions only, never imported by the website."""
from phase6_report import *
questions={
 'cassette-khong':'Khi nào nên chọn cassette không nắp và cần đối chiếu loại nắp rời nào?',
 'sap-parafin':'Khi khảo sát sáp đúc mô cần đối chiếu đặc tính nào với trạm đúc?',
 'periodic-acid':'Phân biệt dung dịch Periodic Acid 1% với thành phần trong bộ PAS bằng cách nào?',
 'schiff':'Làm sao nhận biết đúng dòng thuốc thử Schiff khi đối chiếu catalogue?',
 'bo-be-nhuom':'Khi nào cần cả bộ 12 bể và khi nào chỉ cần thay một bể?',
 'ban-say':'Cách dự trù mặt bàn sấy PC800 theo số lam mỗi đợt?',
 'khuon-duc':'Kích thước lòng khuôn inox và kích thước cassette khác nhau ở đâu?',
 'be-nhuom':'Khi mua bể rời 300 ml cần kiểm tra nắp và giá lam thế nào?',
 'gia-nhuom':'Giá 25 lam đi cùng loại bể nào theo bảng của nhà sản xuất?',
 'ipi-pathomat':'Phòng xét nghiệm cần khảo sát gì trước khi chọn máy dán phim tự động?',
 'ipi-pathoslide':'Máy dán phim từng lam phù hợp với cách tổ chức công việc nào?',
 'vx504':'Khi đánh giá VX504 cần đối chiếu định dạng tệp với phần mềm đọc ảnh nào?',
 'ht540':'Khay nạp và quy cách lam ảnh hưởng thế nào đến lựa chọn HT540?',
 'uc-600':'UC-600 và UC-160 khác nhau thế nào về khay nạp và quy cách cassette?',
 'trimming-tech-150':'Cần đo những khoảng trống nào trước khi chọn bàn 150 hay 180?',
 'trimming-tech-180':'Bàn Trimming Tech 180 cần bố trí đường hút và lối bảo trì ra sao?',
 'wb100':'Khi nào nên chọn bể tròn WB100 thay cho bể chữ nhật?',
 'b-macro':'Cần đối chiếu giá đỡ và phần mềm nào khi chọn camera B-MACRO?',
 'dm4-b':'Tiêu chí chọn cấu hình Leica DM4 B và DM6 B khác nhau ở đâu?',
 'dm500':'Khi trang bị kính cho phòng thực hành cần so sánh DM500 và DM750 thế nào?',
 'dm750':'Khi nào phòng đào tạo cần cấu hình DM750 có camera?',
 'thunder':'Cách kiểm tra phần mềm xử lý ảnh đi kèm hệ THUNDER?',
 'dm-il-led':'Kích thước bình nuôi cấy ảnh hưởng thế nào đến cấu hình DM IL LED?',
 'dmi8':'Các cấu hình DMi8 khác nhau ở phần điều khiển nào?',
 'dm-ilm':'Khi khảo sát vật liệu, cần đối chiếu hệ chiếu sáng của DM ILM ra sao?',
 'dmi1':'Cần kiểm tra không gian đặt bình trên DMi1 như thế nào?',
 'ivesta':'Khi nào cần camera tích hợp trên Ivesta 3?',
 'lmd6':'Cách đối chiếu phần mềm và phụ kiện giữa LMD6 với LMD7?',
 'lmd7':'Khi lập cấu hình LMD7 cần xác minh lựa chọn laser nào với hãng?'}
reasons={
 'thong-bao':'Thông báo pháp lý. Không gắn lời mời mua hàng.',
 'he-phat-hien':'Hệ phát hiện là thuốc thử. Không suy khả năng tương thích với máy chỉ từ thương hiệu.',
 'khang-the':'Phù hợp trang nhóm kháng thể. Panel bệnh truyền nhiễm còn chờ duyệt.',
 'macrosection':'Không suy cassette tiêu chuẩn phù hợp với mẫu khổ lớn.',
 'aus240':'Chưa có trang chi tiết đúng AUS240 Plus hay CVR909 Plus. Không thay bằng IPI.',
 'lam-kinh-mo':'Chưa xác minh lam đóng gói 50 chiếc đúng dòng PCI.',
 'bo-nhuom':'Chưa có bộ kit trùng nội dung. Không thay bằng thuốc thử lẻ.',
 'ma-qr':'Tra cứu tài liệu theo mã trên nhãn là chủ đề chung của hãng.',
 'tu-luu-tru':'Tủ lưu trữ khác thiết bị tạo lam hoặc đúc mô.'}
def decisions():
    before=load('before')['pages'];after=load('after')['pages'];rows=[]
    for k,a in after.items():
        flag=history.get(k,{}).get('flags','')
        if not ('noPost' in flag or 'noProduct' in flag or (kind(a) in ['product','article'] and not before[k]['related'])):continue
        decision='Giữ nguyên';target=anchor=source=role=position=''
        if a['related']:
            decision='Gắn liên kết'
            other=a['related'][0]
            assert k in after[other]['related']
            target=where(other)
            anchor=' / '.join(clean(n) for n in doc('after',k).xpath('//main//a[@href=$url]',url=other))
            position='Bài viết liên quan' if a['primary'] else 'Sản phẩm liên quan'
            reason='Đúng máy in B-Print C' if 'b-print' in k else 'Lamen kính là vật tư được đề cập khi chọn môi trường gắn. Không suy tương thích hóa chất.'
        elif a['primary']:
            decision='Đề xuất bài mới'
            target=where(k)
            reason=next((q for fragment,q in questions.items() if fragment in k),'Cần đối chiếu hình dạng và vật liệu buồng '+a['model']+' với cấu hình nào trong hồ sơ đã duyệt?')
            source=' '.join(a['pdf'])
            role='Phụ trách sản phẩm và người duyệt chuyên môn Ecolink'
        else:
            reason=next((r for slug,r in reasons.items() if slug in k),'Chưa có hồ sơ sản phẩm khớp với chủ đề “'+title(a)+'”. Tránh ghép theo hãng.')
        rows.append(dict(url=where(k),scope='Phụ lục A' if k in history else 'Mới',group='noPost' if a['primary'] else 'noProduct',decision=decision,target=target,position=position,anchor=anchor,reason=reason,source=source,review=role))
    write('links',rows)
    print(Counter(i['decision'] for i in rows),[r['anchor'] for r in rows if r['decision']=='Gắn liên kết'])
    for k,v in after.items():
        for r in v['related']:assert k in after[r]['related']
if __name__=='__main__':decisions()

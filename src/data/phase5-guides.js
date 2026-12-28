// Reviewed text. References use stable catalog IDs, never inferred model names.
const product = (productId,label) => ({productId,label})
const article = (articleId,label) => ({articleId,label})
const contact = {href:'/lien-he',label:'Gửi yêu cầu tư vấn cấu hình và báo giá'}
const guide = (heading,intro,points,question,answer,links) => ({
  heading,intro,points,faqs:[{question,answer}],links:[...links,contact],
})
const casting=product('hteisb71v0nc','Trạm đúc BEC150 và bàn lạnh BCP170')
const bath=product('7jmcy66xtmse','Bể căng mô WB1770')
const dryer=product('6ee8xhiah749','Bàn sấy lam PC800')
const block=article('1bbaa83f-2886-469a-a109-ffed550ee117','Phân biệt BEC150, BCP170 và BCP230')
const pci=product('9n3eil6kr1hd','Lam kính tích điện dương PCI')
export const phase5Guides = {
  '/giai-phau-benh/trimmingtech':guide(
    'Bố trí bàn phẫu tích bệnh phẩm trong phòng đại thể',
    'Bàn phẫu tích tập trung mặt thao tác, bồn rửa và hệ thống hút tại vị trí tiếp nhận và quan sát bệnh phẩm. Khi khảo sát phòng, điểm cần xác định đầu tiên là người sử dụng sẽ đứng ở đâu, nhận mẫu từ phía nào và chuyển cassette đi theo hướng nào.',
    ['Với Trimming Tech 130, hãy phân biệt kích thước thân bàn với khoảng trống cần cho đường ống phía trên, tủ di động phía dưới và lối bảo trì. Bản vẽ nên thể hiện cả cửa ra vào và đường vận chuyển thiết bị.',
     'Bio-Optica có cấu hình bồn bên trái và bên phải. Đặt vị trí cấp thoát nước trên cùng bản vẽ với đường hút để bên phụ trách cơ điện đối chiếu phương án xả và các bộ lọc theo tài liệu hãng.',
     'Khi so báo giá, tách riêng phần bàn, tủ, giá đỡ dụng cụ và phụ kiện ghi hình. Một phụ kiện xuất hiện trong ảnh minh họa có thể nằm ngoài danh sách bàn giao.'],
    'Phòng đã có hệ thống hút trung tâm thì cần gửi thêm thông tin gì?',
    'Hãy gửi sơ đồ điểm đấu nối, chiều cao trần và thông tin hệ thống hút hiện hữu để đơn vị kỹ thuật kiểm tra sự phù hợp với cấu hình bàn dự kiến.',
    [product('mkkxn56lp8qp','Bàn Bio-Optica Trimming Tech 130'),article('0586b76e-7cfb-4665-8015-1aa262f1dcbc','Cách bố trí khu vực cắt đại thể')]),
  '/giai-phau-benh/tissue-processing':guide(
    'Chọn máy xử lý mô theo số cassette và lịch nhận mẫu',
    'Máy xử lý mô tự động đảm nhiệm giai đoạn chuẩn bị mô trước khi đúc block paraffin. Để chọn máy, phòng xét nghiệm nên thống kê số cassette theo từng khung giờ, nhất là đợt nhận mẫu đông nhất và thời điểm cần chuyển sang trạm đúc.',
    ['B-PRO450 có sức chứa tối đa khoảng 450 cassette tiêu chuẩn mỗi chu trình. Con số này mô tả một mẻ. Khả năng đáp ứng trong ngày còn phụ thuộc lịch chạy, loại giỏ, thời gian vệ sinh và khoảng nghỉ giữa các mẻ.',
     'Hai đơn vị nhận cùng số cassette mỗi ngày vẫn có thể cần cách bố trí máy khác nhau. Nếu mẫu tập trung cuối ca, sức chứa của mẻ lớn nhất đáng quan tâm hơn số trung bình theo giờ.',
     'Khi cần kết nối hệ thống thông tin xét nghiệm (LIS), hãy liệt kê trường dữ liệu cần trao đổi và bên phụ trách tích hợp. Việc nhận diện vật tư bằng RFID và việc truyền dữ liệu tới LIS cần được xác nhận riêng.'],
    'Cần chuẩn bị gì để đánh giá cấu hình B-PRO450?',
    'Một bảng số lượng cassette theo ca, thời điểm cần trả từng mẻ và danh sách vật tư đang dùng sẽ giúp đối chiếu giỏ, khoang thuốc thử, bồn paraffin và các tùy chọn kết nối.',
    [product('esa97g9i6in7','Máy xử lý mô B-PRO450'),article('33f331bf-1d40-4081-aacf-7004c001e13b','Hình ảnh lắp đặt B-PRO450'),article('7a43957e-bf81-48a0-ac9a-15d797908d55','Kết nối LIS và truy xuất dữ liệu'),article('7e16072f-2c69-4084-8252-01db0fea9865','Paraffin và nhận diện RFID')]),
  '/giai-phau-benh/casting':guide(
    'Cấu hình trạm đúc mô gồm những mô-đun nào?',
    'Tại trạm đúc, kỹ thuật viên cần vị trí cấp paraffin, mặt thao tác để định hướng mẫu trong khuôn và vùng làm lạnh để tiếp nhận các block vừa đúc. Mỗi phần có vai trò riêng khi tính diện tích bàn.',
    ['Trong cấu hình BEC150-170, BEC150 là bộ cấp paraffin, mã 40-200-002. BCP170 là bàn lạnh rời, mã 40-300-202. Khi xem báo giá, hãy kiểm tra từng dòng thiết bị và phụ kiện đi kèm.',
     'Điểm lạnh trên mặt trạm đúc phục vụ thao tác tại chỗ. Diện tích của bàn lạnh rời mới là căn cứ để ước lượng số khuôn có thể đặt cùng lúc. Nên thử bố trí theo cỡ khuôn hay dùng nhất.',
     'Nếu tài liệu giới thiệu thêm BCP230, cần yêu cầu bản vẽ và mã cấu hình tương ứng trước khi tính diện tích hoặc so sánh chi phí.'],
    'Đã có bàn lạnh thì có thể chỉ mua BEC150 không?',
    'Có thể gửi model, kích thước và vị trí bàn lạnh hiện có để đối chiếu phương án lắp đặt. Đề nghị nhà cung cấp ghi rõ phạm vi chào hàng và phần thiết bị tận dụng lại.',
    [casting,block,product('bl9oudmlze4w','Khuôn đúc inox tái sử dụng')]),
  '/giai-phau-benh/tissue-tension':guide(
    'Chọn bể căng mô cho khu vực cắt tiêu bản',
    'Bể căng mô tạo mặt nước có kiểm soát nhiệt độ để trải phẳng lát cắt trước khi chuyển lên lam kính. Khi đặt bể cạnh máy cắt, cần dành chỗ cho cả phần bể, khay lam và khoảng thao tác của người sử dụng.',
    ['Với WB1770, hãy đọc riêng thông số của bồn nước và mặt sấy lam. Kích thước toàn máy giúp bố trí bàn, còn diện tích mặt nước hữu dụng mới cho biết khoảng trống để quan sát lát cắt.',
     'Khi đối chiếu cấu hình, kiểm tra cách hiển thị nhiệt độ, độ tương phản của nền bể và khả năng tiếp cận lòng bồn. Phần vật liệu tiếp xúc với nước và chất vệ sinh được phép dùng cần căn cứ vào hướng dẫn của đúng phiên bản máy.'],
    'WB1770 có mặt sấy thì khi nào cần thêm bàn sấy riêng?',
    'Hãy so số lam thường chờ sấy trong cùng một thời điểm với diện tích sấy tích hợp. Nếu nhiều vị trí cắt cùng chuyển lam đến, có thể cân nhắc một bàn sấy dùng chung.',
    [bath,article('bd036d94-2037-4416-834e-8f849c646c8b','Bố trí WB1770 trong phòng mô học'),dryer]),
  '/giai-phau-benh/drying-table':guide(
    'Bàn sấy tiêu bản PC800 phù hợp với cách bố trí lam nào?',
    'Bàn sấy truyền nhiệt qua mặt phẳng tiếp xúc với lam kính. Bể căng mô dùng mặt nước để trải lát cắt, còn tủ sấy có khoang chứa và cách xếp mẫu riêng. Ba thiết bị đòi hỏi cách tính sức chứa khác nhau.',
    ['Bio-Optica công bố PC800 chứa tối đa 30 lam. Khi dự trù diện tích, phân biệt kích thước toàn máy với phần mặt gia nhiệt và tính thêm chỗ cho khay lam ở hai đầu bàn.',
     'Số lam cần sấy đồng thời thường tăng vào lúc nhiều kỹ thuật viên cùng kết thúc một đợt cắt. Hãy ghi nhận thời điểm này và kiểm tra nhu cầu điều khiển nhiệt độ độc lập giữa các vị trí.'],
    'Có thể so trực tiếp sức chứa của PC800 với số khay trong tủ sấy không?',
    'Nên quy đổi về số lam thực tế trong một đợt, kèm cách xếp lam và yêu cầu của quy trình đã phê duyệt. Số khay đơn thuần chưa cho biết số lam có thể tiếp nhận.',
    [dryer,bath]),
  '/vat-tu-tieu-hao/lam-kinh':guide(
    'Phân biệt lam kính thường và lam tích điện dương',
    'Lam kính là nền mang mẫu khi quan sát dưới kính hiển vi. Lam thường và lam tích điện dương khác nhau ở đặc tính bề mặt tiếp xúc với mẫu. Việc chọn loại lam cần phù hợp với yêu cầu bám dính đã được phòng xét nghiệm xác nhận.',
    ['Với dòng PCI của Citotest, đối chiếu mã trên hộp với tài liệu về lớp bề mặt, kích thước, độ dày và vùng ghi nhãn. Màu ở đầu lam chủ yếu giúp nhận diện, không đủ để xác định đặc tính của phần kính mang mẫu.',
     'Nếu in mã tự động, hãy gửi model máy in, kích thước vùng in và mẫu nhãn cần thể hiện. Khi so sánh chi phí, quy đổi số hộp và số lam trong mỗi hộp về cùng đơn vị.'],
    'Hai loại lam cùng kích thước có dùng chung máy in được không?',
    'Cần kiểm tra thêm độ dày, mép kính, phần phủ ở đầu lam và loại công nghệ in. Nên đối chiếu một hộp đúng mã với danh sách vật tư đã được xác nhận trên máy.',
    [pci,article('e330e441-1765-4339-8ba2-f3cf55b526b9','Đọc thông tin lam PCI của Citotest'),product('167ag83tli52','Máy in lam kính US-100')]),
  '/vat-tu-tieu-hao/lamen-phu-tieu-ban':guide(
    'Lamen kính và màng phim phủ tiêu bản khác nhau ra sao?',
    'Lamen là lá kính mỏng phủ lên vùng có mẫu trên lam kính. Một số thiết bị lại sử dụng màng phim dạng cuộn. Vì cơ cấu cấp vật tư khác nhau, tên gọi chung “máy dán lamen” chưa đủ để xác định loại vật tư cần mua.',
    ['Với lamen kính, xác định chiều rộng và chiều dài vùng cần phủ, cấp độ dày phù hợp với hệ quang học và quy cách đóng hộp. Hãy kiểm tra đơn vị bán theo số lá hay khối lượng.',
     'Khi dùng máy cấp lá kính tự động, đối chiếu khay chứa và giới hạn kích thước của máy. Các cấu hình dán phim IPI Pathomat và Pathoslide dùng màng phim, vì vậy cần tra đúng vật tư của hệ dán phim.'],
    'Chỉ ghi chiều dài và chiều rộng trên phiếu mua hàng đã đủ chưa?',
    'Nên ghi thêm độ dày hoặc cấp độ dày, mã vật tư, số lượng mỗi hộp và model máy nếu có. Hai hộp cùng kích thước mặt kính vẫn có thể khác độ dày.',
    [product('ptgc9syjril7','Lamen kính Citotest'),{href:'/giai-phau-benh/laminating-machine',label:'Phân biệt các máy dán phim IPI'}]),
  '/vat-tu-tieu-hao/nen-hat-tinh-khiet':guide(
    'Cách đọc quy cách sáp paraffin dạng hạt cho mô học',
    'Paraffin dạng hạt là vật tư dùng trong xử lý và đúc mô. Dạng hạt mô tả hình thức cung cấp. Để tìm lại đúng loại sáp đang dùng, thông tin hữu ích nhất là mã hàng và nhãn của bao nguyên gốc.',
    ['Đọc riêng tên dòng, dải nóng chảy do hãng công bố và khối lượng tịnh. Với dòng có bổ sung polymer, chỉ ghi nhận thành phần và đặc tính được nêu trong tài liệu của đúng mã.',
     'Khi lập dự toán, quy đổi từ số túi mỗi thùng sang khối lượng thực nhận. Nếu phòng dùng các mã khác nhau cho máy xử lý và trạm đúc, hãy tách nhu cầu theo từng thiết bị.'],
    'Có thể dựa vào tên “nến hạt tinh khiết” để đặt mã thay thế không?',
    'Tên nhóm hàng chưa cho biết công thức hay dải nóng chảy. Hãy gửi nhãn bao đang sử dụng và yêu cầu vật tư của thiết bị để đối chiếu tài liệu trước khi thay mã.',
    [product('ghcqeiar20qw','Sáp paraffin mô học Citotest'),casting]),
  '/vat-tu-tieu-hao/khuon-duc-inox':guide(
    'Cách đối chiếu khuôn đúc inox với cassette mô học',
    'Khuôn inox tạo hình phần nền của block paraffin. Khi chọn khuôn tái sử dụng, cần đối chiếu đồng thời lòng khuôn chứa mẫu, phần gờ tựa cassette và khoảng đặt khuôn trên trạm đúc.',
    ['Ghi riêng chiều dài, chiều rộng và độ sâu lòng khuôn. Kích thước phủ bì bao gồm cả vành nên không thể dùng thay cho kích thước phần tạo block.',
     'Đặt bản vẽ khuôn cạnh quy cách đáy cassette để kiểm tra độ vừa của gờ. Với khuôn tái sử dụng, hỏi thêm về loại inox, độ hoàn thiện mặt trong và hướng dẫn vệ sinh của hãng.'],
    'Một phòng xét nghiệm nên dự trù bao nhiêu cỡ khuôn?',
    'Có thể thống kê số khuôn đang dùng theo từng cỡ trong ca đông nhất, tính cả số khuôn còn ở bàn lạnh và chờ vệ sinh. Cách này giúp tránh đặt quá nhiều khuôn ít dùng.',
    [product('bl9oudmlze4w','Khuôn đúc nền inox'),product('u4apz8mzvuqd','Cassette có nắp'),casting]),
  '/vat-tu-tieu-hao/be-nhuom-tieu-ban':guide(
    'Chọn bộ bể, bể đơn hay giá nhuộm tiêu bản?',
    'Khi bổ sung vật tư cho dãy nhuộm thủ công, cần xác định phần còn thiếu là cả hệ thống, một bể đựng dung dịch hay giá giữ lam. Ba mã Bio-Optica dưới đây phục vụ ba nhu cầu khác nhau.',
    ['Bộ 10-10 gồm 12 bể đặt thành dãy. Khi bố trí trên bàn, hãy tính chiều dài của cả bộ và khoảng trống cần để lấy giá lam ra khỏi bể.',
     'Mã 10-30 là bể đơn dung tích 300 ml, còn 10-42 là giá giữ 25 lam. Dung tích tính theo từng bể và số vị trí tính theo từng giá, khác với số đơn vị giao trong một hộp.'],
    'Một giá 25 lam có vừa mọi bể 300 ml không?',
    'Dung tích không xác định hình dạng lòng bể. Hãy gửi mã bể, kích thước lọt lòng, chiều cao giá và kiểu tay cầm để kiểm tra độ vừa với nắp và miệng bể.',
    [product('rlxp45qtnhur','Bộ bể 10-10'),product('nadf5ia2f5eu','Bể đơn 10-30'),product('67k4r3zk9a23','Giá lam 10-42'),article('95609235-9251-4d52-abb9-e176a1e9d89a','Tổng quan bộ nhuộm đặc biệt')]),
  '/giam-dinh-hinh-su/giam-dinh-truyen-thong-co-hoc-sung-dan':guide(
    'Chọn kính hiển vi so sánh Leica FS C và FS M cho phòng giám định',
    'Kính hiển vi so sánh đưa hình ảnh từ hai mẫu vào cùng trường quan sát. Với các bề mặt có dấu vết cơ học, người mua cần xem xét khả năng giữ mẫu, thay đổi hướng chiếu sáng và ghi lại hình ảnh đối chiếu.',
    ['FS C sử dụng cơ cấu điều khiển cơ giới, còn FS M thiên về thao tác thủ công. Khi đánh giá hai cấu hình, hãy yêu cầu trình diễn cùng một cặp mẫu ở trường quan sát tương đương.',
     'Cần ghi riêng cặp vật kính, bộ chiếu sáng, giá giữ mẫu và phụ kiện camera trong bảng cấu hình. Nếu có nhu cầu lập hồ sơ ảnh, hãy xác nhận cách xuất hình, thước tỷ lệ và giấy phép phần mềm.'],
    'Vì sao cần xem ảnh từ cả hai nhánh quang học?',
    'Độ sáng và khả năng thể hiện chi tiết ở hai phía ảnh hưởng trực tiếp đến việc quan sát đường tiếp giáp. Có thể yêu cầu ảnh đối chiếu cùng tỷ lệ với loại bề mặt đại diện của đơn vị.',
    [product('7yje5e70ep7d','Cấu hình FS C và FS M'),article('15346560-d692-4094-a60d-055d247fc7e8','Bàn giao kính so sánh Leica FS C')]),
  '/hoi-suc-tich-cuc/duong-truyen-trung-tam':guide(
    'Đối chiếu mã buồng tiêm truyền dưới da HEALTHPORT',
    'Trong nhóm đường truyền trung tâm, Ecolink giới thiệu các dòng buồng tiêm truyền dưới da HEALTHPORT của Plan 1 Health. Khi lập hồ sơ mua sắm, cần phân biệt tên dòng buồng với mã đặt hàng của cả bộ.',
    ['Với MINIMAX, LP và PLP, hãy đối chiếu hình dạng, kích thước và vật liệu buồng trong tài liệu tương ứng. Với POWER TI và POWER LPT, cần tra riêng bảng cấu hình của từng dòng.',
     'Một hồ sơ đối chiếu nên ghi rõ mã REF, quy cách catheter, thành phần bộ dụng cụ và đơn vị đóng gói. Chỉ ghi nhận phụ kiện được liệt kê cho mã cụ thể trên tài liệu áp dụng tại thị trường cung cấp.'],
    'Có thể dùng tên dòng HEALTHPORT để xác nhận thành phần một bộ không?',
    'Tên dòng giúp tìm nhóm sản phẩm. Để xác nhận thành phần bộ, bộ phận mua sắm cần gửi mã REF và yêu cầu bản hướng dẫn sử dụng tương ứng. Việc lựa chọn cho người bệnh thuộc trách nhiệm của nhân viên y tế.',
    [product('i7cozpddj7xf','MINIMAX'),product('yulpuptwkc3g','LP'),product('sasxwg5q4mls','PLP'),product('3qse96487cxq','POWER TI'),product('i67szgdtbsqj','POWER LPT')]),
  '/kinh-hien-vi/light-microscopes/kinh-hien-vi-thang-dung':guide(
    'Chọn kính hiển vi thẳng đứng cho giảng dạy và đọc tiêu bản',
    'Kính thẳng đứng đặt vật kính phía trên mẫu. Với tiêu bản trên lam, câu hỏi đầu tiên là người dùng cần quan sát trực tiếp, trình chiếu cho lớp học hay ghi ảnh phục vụ trao đổi chuyên môn.',
    ['Ở phòng thực hành, có thể bắt đầu với DM500 và DM750, chú ý tư thế quan sát, cách lấy nét và khả năng chia sẻ hình ảnh. Với nhu cầu đọc nhiều lam, nên xem thêm bàn đặt mẫu và khả năng điều chỉnh của Visoria B.',
     'Khi xem DM4 B và DM6 B, hãy yêu cầu liệt kê phương pháp tương phản, hệ chiếu sáng, bộ vật kính và đường camera trong cấu hình chào bán. Tùy chọn trong brochure cần được xác nhận riêng trên báo giá.',
     'Hệ vi phẫu laser LMD phục vụ mục đích chuyên biệt. Để so sánh kính đọc lam thông thường, hãy chọn các máy có cùng ứng dụng và cùng phương pháp quan sát.'],
    'Có cần mua camera ngay khi chọn thân kính không?',
    'Nếu dự kiến nâng cấp sau, nên xác nhận trước loại đầu quan sát, cổng chụp ảnh, bộ nối và phần mềm hỗ trợ. Như vậy có thể dự toán riêng phần ghi ảnh.',
    [product('5t4hm1henq5d','DM500'),product('0ok72w94hi9r','DM750'),product('8b2hc2r3cgc8','DM4 B và DM6 B'),article('1af0ed70-d6f4-4269-b698-bde421db5dd5','Visoria B trong mô bệnh học')]),
  '/kinh-hien-vi/light-microscopes/kinh-hien-vi-dao-nguoc':guide(
    'Chọn kính hiển vi đảo ngược theo mẫu và phương pháp chiếu sáng',
    'Vật kính của kính đảo ngược nằm dưới bàn đặt mẫu. Khi quan sát qua đáy đĩa hoặc bình nuôi cấy, độ dày đáy, khoảng làm việc của vật kính và khả năng giữ vật chứa đều ảnh hưởng đến cấu hình cần chọn.',
    ['Mateo TL phục vụ quan sát bằng ánh sáng truyền qua. Mateo FL có thêm khả năng quan sát huỳnh quang. Khi cần chụp ảnh, nên gửi yêu cầu về kênh quan sát và loại tệp cần lưu để đối chiếu phiên bản phần mềm.',
     'Với Leica DMi1, cần xem tổ hợp vật kính và phương pháp tương phản cho công việc thường quy. Nếu mẫu là bề mặt vật liệu, hãy đối chiếu riêng hệ chiếu sáng phản xạ của dòng kính dành cho vật liệu như DM ILM.'],
    'Vì sao cần gửi thông tin về đáy bình khi hỏi mua kính?',
    'Đường quang đi qua đáy vật chứa trước khi tới mẫu. Mã bình, chiều dày đáy và kích thước ngoài giúp kiểm tra khoảng làm việc, vòng hiệu chỉnh nếu có và khung giữ phù hợp.',
    [product('jopto8gur3t4','Mateo FL và Mateo TL'),product('t9y0kvytexku','Leica DMi1'),product('ifrrmf8nzzx8','Leica DM ILM'),article('80870d70-5a96-4f57-8560-f3b08a424350','Quan sát tế bào với Mateo TL')]),
  '/kinh-hien-vi/digital-microscopes':guide(
    'Cách đánh giá kính hiển vi kỹ thuật số Leica DVM6 A',
    'Kính hiển vi kỹ thuật số hiển thị hình ảnh mẫu trên màn hình để người dùng cùng quan sát, ghi ảnh và trao đổi kết quả. Với chi tiết công nghiệp, nên bắt đầu từ kích thước vùng cần nhìn và đặc điểm nhỏ nhất phải phân biệt.',
    ['Khi so các cấu hình DVM6 A, hãy yêu cầu ảnh toàn cảnh và ảnh chi tiết của cùng một mẫu, có thước tỷ lệ. Độ phóng đại hiển thị thay đổi theo màn hình nên trường quan sát trên mẫu là thông tin hữu ích hơn.',
     'Với bề mặt có nhiều mức cao, cần xem độ sâu trường ảnh tại mức zoom dự kiến. Nếu cần ghép vùng nét, đo kích thước hoặc xuất báo cáo, hãy kiểm tra mô-đun phần mềm, phụ kiện chuẩn và phạm vi hiệu chuẩn đi kèm.'],
    'Nên gửi mẫu gì để đánh giá khả năng đo?',
    'Chọn một chi tiết đại diện có kích thước tham chiếu, vùng phản sáng và độ chênh cao gần với công việc thực tế. Nêu rõ đại lượng cần đo và định dạng báo cáo mong muốn.',
    [product('scc5k2eny7zc','Leica DVM6 A và tài liệu kỹ thuật')]),
  '/kinh-hien-vi/light-microscopes/kinh-hien-vi-soi-noi':guide(
    'Chọn kính hiển vi soi nổi khi cần thao tác trực tiếp dưới kính',
    'Kính soi nổi cho phép cảm nhận chiều sâu khi quan sát mẫu có bề mặt nổi. Với công việc kiểm tra hoặc lắp ráp, khoảng trống để đưa dụng cụ vào vùng quan sát quan trọng ngang với khả năng nhìn rõ chi tiết.',
    ['Khi xem Leica Ivesta 3, hãy đặt mẫu cao nhất cùng dụng cụ thường dùng lên đế. Đối chiếu khoảng làm việc của tổ hợp quang học đã chọn và trường nhìn ở hai đầu dải zoom.',
     'Với bề mặt bóng, nên xem thử ảnh dưới các hướng sáng khác nhau để đánh giá vùng lóa. Với mẫu lớn, cần kiểm tra tầm với của chân đế và độ ổn định khi di chuyển đầu kính.'],
    'Nếu cần vừa quan sát qua thị kính vừa lưu ảnh thì chọn thế nào?',
    'Hãy nêu nhu cầu hiển thị đồng thời, độ phân giải tệp và cách lưu ảnh. Phiên bản thân kính, camera, bộ nối và phần mềm cần được xác nhận theo cấu hình Ivesta 3 cụ thể.',
    [product('x0h36rlvfabz','Cấu hình Leica Ivesta 3')]),
}

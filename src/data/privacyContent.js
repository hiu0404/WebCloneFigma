import { createElement as h, Fragment } from 'react'

// Shared by the browser and the server's public content fingerprint.
export function PrivacySections() {
  return h(Fragment, null,
    h('section', null,
      h('h2', null, '1. Đơn vị xử lý thông tin'),
      h('p', null, 'Website eco-link.vn do Công ty Cổ phần Đầu tư và Phát triển ECOLINK (Ecolink) vận hành. Chính sách này giải thích cách chúng tôi xử lý thông tin khi bạn truy cập website hoặc gửi yêu cầu liên hệ, tư vấn và báo giá.'),
      h('p', null, 'Địa chỉ liên hệ: Số 67, Ngõ 281, Phố Đội Cấn, P. Ngọc Hà, TP. Hà Nội. Mã số thuế: 0109989039. Email: ', h('a', { href: 'mailto:info.ecolinkvn@gmail.com' }, 'info.ecolinkvn@gmail.com'), '. Điện thoại: ', h('a', { href: 'tel:+84812119668' }, '+84 812 119 668'), '.'),
    ),

    h('section', null,
      h('h2', null, '2. Thông tin được thu thập'),
      h('ul', null,
        h('li', null, h('strong', null, 'Thông tin bạn chủ động cung cấp:'), ' họ tên, số điện thoại, email nếu bạn nhập vào biểu mẫu báo giá hoặc hỏi đáp, tiêu đề, nội dung trao đổi và sản phẩm bạn quan tâm.'),
        h('li', null, h('strong', null, 'Thông tin truy cập:'), ' nếu bạn cho phép cookie phân tích, Google Analytics có thể ghi nhận lượt xem trang, nguồn truy cập và thông tin kỹ thuật về trình duyệt, thiết bị theo chính sách của Google.'),
        h('li', null, h('strong', null, 'Tùy chọn trên thiết bị:'), ' website lưu lựa chọn ngôn ngữ và lựa chọn cookie phân tích trong bộ nhớ trình duyệt để ghi nhớ tùy chọn của bạn.'),
      ),
      h('p', null, 'Bạn không cần cung cấp thông tin cá nhân để xem danh mục sản phẩm và tin tức. Vui lòng không gửi dữ liệu nhạy cảm hoặc thông tin bệnh nhân trong biểu mẫu liên hệ.'),
    ),

    h('section', null,
      h('h2', null, '3. Mục đích và phạm vi sử dụng'),
      h('p', null, 'Ecolink dùng thông tin liên hệ để tiếp nhận yêu cầu, tư vấn sản phẩm, gửi báo giá hoặc tài liệu theo yêu cầu và trao đổi về dịch vụ liên quan. Dữ liệu truy cập được dùng để đánh giá hiệu quả nội dung, cải thiện trải nghiệm và bảo đảm hoạt động website. Chúng tôi không dùng thông tin từ biểu mẫu cho mục đích tiếp thị không liên quan nếu chưa có cơ sở phù hợp hoặc sự đồng ý cần thiết.'),
    ),

    h('section', null,
      h('h2', null, '4. Chia sẻ thông tin'),
      h('p', null, 'Chỉ nhân sự được phân quyền của Ecolink và nhà cung cấp dịch vụ cần thiết cho việc vận hành website được tiếp cận thông tin trong phạm vi công việc. Nếu bạn cho phép cookie phân tích, dữ liệu sử dụng website có thể được Google xử lý qua Google Analytics, bao gồm tại hệ thống ngoài Việt Nam. Ecolink cũng có thể cung cấp dữ liệu khi có yêu cầu hợp pháp của cơ quan có thẩm quyền. Chúng tôi không bán thông tin liên hệ của khách hàng.'),
    ),

    h('section', null,
      h('h2', null, '5. Cookie và lựa chọn của bạn'),
      h('p', null, 'Cookie phân tích chỉ được kích hoạt sau khi bạn chọn “Cho phép”. Bạn có thể thay đổi lựa chọn bất kỳ lúc nào qua mục “Cài đặt cookie” ở footer; thay đổi có hiệu lực cho việc thu thập dữ liệu về sau. Bạn cũng có thể xóa hoặc chặn cookie trong cài đặt trình duyệt. Một số video nhúng từ YouTube có thể kết nối tới dịch vụ của Google khi bạn mở trang chứa video.'),
    ),

    h('section', null,
      h('h2', null, '6. Lưu giữ và bảo vệ thông tin'),
      h('p', null, 'Thông tin yêu cầu được lưu để xử lý và theo dõi trao đổi với khách hàng trong thời gian cần thiết cho mục đích đó hoặc nghĩa vụ pháp lý liên quan. Ecolink giới hạn quyền truy cập hệ thống quản trị và áp dụng các biện pháp kỹ thuật, tổ chức phù hợp để giảm nguy cơ truy cập, thay đổi hoặc tiết lộ trái phép. Không có phương thức truyền tải hay lưu trữ điện tử nào bảo đảm an toàn tuyệt đối.'),
    ),

    h('section', null,
      h('h2', null, '7. Quyền của bạn và cách gửi yêu cầu'),
      h('p', null, 'Bạn có thể liên hệ Ecolink để hỏi về dữ liệu của mình, yêu cầu xem, chỉnh sửa, hạn chế xử lý, rút lại sự đồng ý hoặc yêu cầu xóa dữ liệu theo quy định áp dụng. Gửi yêu cầu đến ', h('a', { href: 'mailto:info.ecolinkvn@gmail.com?subject=Y%C3%AAu%20c%E1%BA%A7u%20v%E1%BB%81%20d%E1%BB%AF%20li%E1%BB%87u%20c%C3%A1%20nh%C3%A2n' }, 'info.ecolinkvn@gmail.com'), ' và nêu thông tin liên hệ đã dùng để chúng tôi xác minh, phản hồi. Việc rút lại sự đồng ý không ảnh hưởng đến hoạt động xử lý đã thực hiện hợp pháp trước đó.'),
    ),

    h('section', null,
      h('h2', null, '8. Cập nhật chính sách'),
      h('p', null, 'Khi cách xử lý thông tin thay đổi, Ecolink sẽ cập nhật nội dung và ngày hiệu lực trên trang này. Bạn có thể xem lại chính sách trước khi gửi yêu cầu mới.'),
    ),
  )
}

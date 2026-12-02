export type SitePolicy = {
  slug: string
  title: string
  summary: string
  sections: { heading: string; paragraphs: string[]; points?: string[] }[]
}

export const sitePolicies: SitePolicy[] = [
  {
    slug: 'dieu-khoan-su-dung',
    title: 'Điều khoản sử dụng',
    summary: 'Phạm vi sử dụng website, thông tin sản phẩm và cách hình thành giao dịch với Ecolink.',
    sections: [
      { heading: 'Phạm vi áp dụng', paragraphs: ['Website eco-link.vn do Công ty Cổ phần Đầu tư và Phát triển ECOLINK vận hành để giới thiệu sản phẩm, giải pháp và tiếp nhận yêu cầu tư vấn. Các điều khoản này điều chỉnh việc sử dụng nội dung và chức năng trên website.'] },
      { heading: 'Thông tin sản phẩm và giao dịch', paragraphs: ['Hình ảnh, mô tả và thông số trên website có tính giới thiệu. Mã hàng, cấu hình, tình trạng cung cấp, giá, thuế, chi phí vận chuyển, lắp đặt và bảo hành sẽ được Ecolink xác nhận khi báo giá hoặc ký hợp đồng.', 'Việc gửi biểu mẫu tư vấn hoặc yêu cầu báo giá không tự động tạo đơn hàng hay nghĩa vụ mua bán. Giao dịch chỉ được xác lập khi các bên xác nhận nội dung cụ thể bằng báo giá được chấp thuận, đơn đặt hàng, hợp đồng hoặc hình thức phù hợp khác.'] },
      { heading: 'Sử dụng nội dung', paragraphs: ['Bạn được xem và tham khảo nội dung cho nhu cầu hợp pháp. Không sao chép, sửa đổi hoặc sử dụng trái phép hình ảnh, bài viết, tài liệu, nhãn hiệu của Ecolink hay bên thứ ba. Không gửi thông tin giả mạo, mã độc hoặc thực hiện hành vi gây gián đoạn website.'] },
      { heading: 'Thay đổi điều khoản', paragraphs: ['Ecolink có thể cập nhật điều khoản và công bố bản mới trên website. Các giao dịch đã được xác nhận vẫn thực hiện theo văn bản thỏa thuận của giao dịch đó và quy định pháp luật áp dụng.'] },
    ],
  },
  {
    slug: 'chinh-sach-noi-dung',
    title: 'Chính sách nội dung',
    summary: 'Nguồn nội dung, cách sử dụng hình ảnh và giới hạn của thông tin kỹ thuật trên website.',
    sections: [
      { heading: 'Nguồn và mục đích nội dung', paragraphs: ['Ecolink đăng thông tin doanh nghiệp, sản phẩm, tài liệu kỹ thuật và tin tức nhằm giúp khách hàng tìm hiểu, so sánh và gửi yêu cầu tư vấn. Nội dung có thể được biên soạn từ tài liệu của nhà sản xuất và được điều chỉnh để phù hợp với người đọc tại Việt Nam.'] },
      { heading: 'Độ chính xác và cập nhật', paragraphs: ['Thông số, ảnh minh họa, xuất xứ, tính năng và phạm vi ứng dụng có thể thay đổi theo model hoặc phiên bản nhà sản xuất. Trước khi mua sắm, lập cấu hình hay sử dụng, khách hàng cần đối chiếu tài liệu chính hãng và thông tin được xác nhận trong báo giá hoặc hợp đồng.', 'Bài viết trên website là thông tin tham khảo về sản phẩm và công nghệ, không thay thế hướng dẫn vận hành, chỉ định chuyên môn hoặc tài liệu pháp lý của thiết bị.'] },
      { heading: 'Bản quyền và góp ý', paragraphs: ['Quyền đối với ảnh, nhãn hiệu, video và tài liệu của đối tác thuộc về chủ sở hữu tương ứng. Nếu phát hiện thông tin chưa chính xác hoặc có vấn đề về quyền sử dụng nội dung, vui lòng gửi đường dẫn và mô tả tới email Ecolink để chúng tôi kiểm tra, chỉnh sửa hoặc gỡ bỏ khi cần.'] },
    ],
  },
  {
    slug: 'tiep-nhan-va-giai-quyet-khieu-nai',
    title: 'Tiếp nhận và giải quyết phản ánh, yêu cầu, khiếu nại',
    summary: 'Kênh liên hệ và các bước Ecolink xử lý phản ánh về sản phẩm, giao nhận hoặc dịch vụ.',
    sections: [
      { heading: 'Kênh tiếp nhận', paragraphs: ['Khách hàng có thể gửi phản ánh qua biểu mẫu Liên hệ trên website, email info.ecolinkvn@gmail.com hoặc số điện thoại +84 812 119 668. Ecolink tiếp nhận cả yêu cầu về thông tin sản phẩm, chất lượng, giao nhận, lắp đặt và bảo hành.'] },
      { heading: 'Thông tin nên cung cấp', paragraphs: ['Để thuận tiện kiểm tra, vui lòng cho biết họ tên và cách liên hệ, tên hoặc model sản phẩm, mã báo giá hoặc hợp đồng nếu có, nội dung sự việc, thời điểm phát sinh và ảnh, video hoặc tài liệu liên quan. Không gửi thông tin bệnh nhân hoặc dữ liệu nhạy cảm không cần thiết.'] },
      { heading: 'Quy trình xử lý', paragraphs: ['Ecolink ghi nhận yêu cầu, xác minh thông tin và phối hợp với bộ phận liên quan hoặc nhà sản xuất khi cần. Sau khi làm rõ, chúng tôi trao đổi phương án xử lý với khách hàng theo thỏa thuận giao dịch, chính sách bảo hành và quy định pháp luật áp dụng.', 'Nếu chưa thống nhất được phương án, các bên có thể tiếp tục thương lượng hoặc sử dụng cơ chế giải quyết tranh chấp theo hợp đồng và pháp luật.'] },
    ],
  },
  {
    slug: 'chinh-sach-gia',
    title: 'Chính sách giá và báo giá',
    summary: 'Cách Ecolink xác nhận giá, cấu hình và các chi phí liên quan trước khi khách hàng đặt mua.',
    sections: [
      { heading: 'Giá theo yêu cầu', paragraphs: ['Website hiện không có chức năng đặt hàng và thanh toán trực tuyến. Giá bán của thiết bị, vật tư và hóa chất được Ecolink xác nhận theo model, quy cách, số lượng, thời điểm và địa điểm giao hàng trong báo giá gửi riêng cho khách hàng.'] },
      { heading: 'Nội dung cần kiểm tra trong báo giá', paragraphs: ['Báo giá hoặc hợp đồng sẽ nêu rõ mã hàng, cấu hình, số lượng, đơn giá, thuế, chi phí vận chuyển hoặc lắp đặt nếu có, thời hạn hiệu lực, điều kiện bảo hành và các điều kiện giao dịch liên quan. Khách hàng vui lòng kiểm tra và yêu cầu làm rõ trước khi xác nhận.'] },
      { heading: 'Thay đổi giá', paragraphs: ['Thông tin trên website không thay thế báo giá chính thức. Nếu cần điều chỉnh giá hoặc cấu hình trước khi giao kết, Ecolink sẽ trao đổi và chỉ thực hiện khi các bên thống nhất. Giá của giao dịch đã xác nhận được thực hiện theo văn bản thỏa thuận và quy định pháp luật áp dụng.'] },
    ],
  },
  {
    slug: 'chinh-sach-thanh-toan',
    title: 'Chính sách thanh toán',
    summary: 'Thanh toán theo thông tin trong báo giá hoặc hợp đồng; website không thu tiền trực tuyến.',
    sections: [
      { heading: 'Phương thức thanh toán', paragraphs: ['Website eco-link.vn không thu tiền hoặc thông tin thẻ thanh toán trực tuyến. Phương thức, tài khoản nhận tiền, thời hạn và các đợt thanh toán được ghi trong báo giá, đơn đặt hàng, hợp đồng hoặc chứng từ do Ecolink cung cấp cho từng giao dịch.'] },
      { heading: 'Xác nhận thông tin', paragraphs: ['Khách hàng vui lòng đối chiếu tên đơn vị nhận tiền và thông tin thanh toán với văn bản chính thức của Ecolink. Nếu nhận yêu cầu đổi tài khoản hoặc chuyển tiền qua kênh không quen thuộc, hãy xác minh lại bằng số điện thoại hoặc email công bố trên website trước khi thực hiện.'] },
      { heading: 'Chứng từ và đối soát', paragraphs: ['Hóa đơn, chứng từ và việc đối soát được thực hiện theo thỏa thuận giao dịch và quy định hiện hành. Nếu có sai khác về số tiền hoặc nội dung thanh toán, vui lòng liên hệ Ecolink kèm mã báo giá hoặc hợp đồng để được kiểm tra.'] },
    ],
  },
  {
    slug: 'dieu-kien-cung-cap',
    title: 'Điều kiện và hạn chế cung cấp',
    summary: 'Thông tin về khả năng cung cấp, cấu hình, phạm vi giao hàng và điều kiện sử dụng.',
    sections: [
      { heading: 'Khả năng cung cấp', paragraphs: ['Sản phẩm hiển thị trên website không đồng nghĩa luôn có sẵn. Ecolink sẽ xác nhận model, mã hàng, số lượng, thời gian nhập hoặc giao, phạm vi lắp đặt và tài liệu kèm theo khi báo giá. Một số cấu hình hoặc phụ kiện cần đặt theo yêu cầu.'] },
      { heading: 'Điều kiện sử dụng và lắp đặt', paragraphs: ['Khách hàng cần chuẩn bị hạ tầng, nguồn điện, môi trường vận hành và nhân sự phù hợp với tài liệu của nhà sản xuất và thỏa thuận lắp đặt. Đối với sản phẩm có yêu cầu chuyên ngành, việc mua bán và sử dụng phải đáp ứng quy định pháp luật tương ứng.'] },
      { heading: 'Giới hạn thông tin trên website', paragraphs: ['Mô tả ứng dụng không phải cam kết rằng mọi sản phẩm phù hợp với mọi quy trình hoặc mẫu thử. Ecolink sẽ hỗ trợ xác định cấu hình phù hợp trên cơ sở nhu cầu cụ thể và thông số được nhà sản xuất công bố.'] },
    ],
  },
  {
    slug: 'giao-hang-doi-tra-hoan-tien',
    title: 'Giao hàng, kiểm hàng, đổi trả và hoàn tiền',
    summary: 'Cách xác nhận giao nhận, kiểm tra hàng và xử lý trường hợp sai lệch hoặc hư hỏng.',
    sections: [
      { heading: 'Giao hàng và lắp đặt', paragraphs: ['Địa điểm, thời gian dự kiến, phí vận chuyển, trách nhiệm lắp đặt và nghiệm thu được xác nhận trong báo giá hoặc hợp đồng. Thời gian thực tế có thể phụ thuộc tình trạng hàng, vận chuyển và điều kiện tiếp nhận tại địa điểm giao. Khi có thay đổi đáng kể, Ecolink sẽ trao đổi với khách hàng.'] },
      { heading: 'Kiểm hàng khi nhận', paragraphs: ['Khách hàng nên kiểm tra bao bì, số kiện, model, số lượng, tình trạng bên ngoài và chứng từ giao nhận trước khi ký xác nhận. Nếu phát hiện dấu hiệu hư hỏng hoặc thiếu, vui lòng ghi nhận trên biên bản giao nhận, chụp ảnh và thông báo cho Ecolink để cùng kiểm tra.'] },
      { heading: 'Đổi trả và hoàn tiền', paragraphs: ['Khi hàng giao sai model, thiếu số lượng, hư hỏng hoặc không phù hợp với nội dung đã xác nhận, khách hàng liên hệ Ecolink kèm chứng từ và bằng chứng liên quan. Ecolink sẽ kiểm tra tình trạng hàng, nguyên nhân và trao đổi phương án sửa chữa, đổi hàng, nhận lại hàng hoặc hoàn tiền theo thỏa thuận và quy định pháp luật áp dụng.', 'Điều kiện xử lý có thể khác nhau với thiết bị đã lắp đặt, vật tư đã sử dụng hoặc hàng cần bảo quản đặc biệt; Ecolink sẽ thông báo căn cứ cụ thể cho từng trường hợp. Phí vận chuyển phát sinh và cách hoàn tiền được xác định theo nguyên nhân, thỏa thuận giao dịch và pháp luật.'] },
    ],
  },
  {
    slug: 'ho-tro-truc-tuyen',
    title: 'Hình thức hỗ trợ trực tuyến',
    summary: 'Các kênh tư vấn sản phẩm, hướng dẫn sử dụng và tiếp nhận yêu cầu kỹ thuật.',
    sections: [
      { heading: 'Kênh hỗ trợ', paragraphs: ['Khách hàng có thể liên hệ Ecolink qua số +84 812 119 668, email info.ecolinkvn@gmail.com hoặc biểu mẫu trên trang Liên hệ và trang chi tiết sản phẩm. Vui lòng cung cấp model, số serial nếu phù hợp, mô tả nhu cầu hoặc lỗi và thông tin liên hệ để được hỗ trợ đúng bộ phận.'] },
      { heading: 'Nội dung hỗ trợ', paragraphs: ['Ecolink tiếp nhận yêu cầu về lựa chọn cấu hình, tài liệu sản phẩm, báo giá, giao nhận, lắp đặt, hướng dẫn sử dụng và bảo hành. Phạm vi và thời điểm hỗ trợ kỹ thuật trực tiếp tại cơ sở được xác nhận theo từng sản phẩm hoặc hợp đồng.'] },
      { heading: 'An toàn thông tin khi hỗ trợ', paragraphs: ['Nếu cần trao đổi hình ảnh hoặc kết nối từ xa, hai bên sẽ thống nhất cách thức phù hợp. Khách hàng không nên gửi mật khẩu, thông tin bệnh nhân hay dữ liệu nhạy cảm qua biểu mẫu công khai. Thông tin liên hệ được xử lý theo Chính sách bảo mật của Ecolink.'] },
    ],
  },
]

export function findSitePolicy(slug: string | undefined) {
  return sitePolicies.find((policy) => policy.slug === slug)
}

/*
 * The case study of Mandala Hotel Booking, Figma frame 1380:56, in both languages. Its form is that of lotusXpert.js, which see.
 * `title` is the name on the page, `breaks` the words of it that begin a new line; \n breaks a line of `lead`.
 */
const folder = '/work/mandala-booking/';
export const MEDIA = {
  cover: {src: `${folder}cover-1364.webp`, srcSet: `${folder}cover-960.webp 960w, ${folder}cover-1364.webp 1364w`, width: 1364, height: 736}
};

export const vi = {
  title: 'Hotel Booking', breaks: [1],
  lead: 'Tăng 20% doanh thu\nđặt phòng qua website\nmùa du lịch',
  cover: 'Trang chủ website Mandala trên màn hình máy tính',
  facts: [['Vai trò', 'Product Designer'], ['Nền tảng', 'Web, Mobile First'], ['Thời gian', '2 tuần'], ['Kỹ năng', 'Nghiên cứu, phân tích nghiệp vụ, thiết kế giao diện']],
  sections: [
    {group: 'Tổng quan', label: '(01) Tổng quan', blocks: [
      {id: 'context', link: 'Bối cảnh dự án', sub: 'Tăng doanh thu đặt phòng qua website chính thức'},
      {p: 'Mandala Hospitality là tập đoàn khách sạn tại Việt Nam, với sáu khách sạn ở Kim Bôi, Bắc Ninh, Bắc Giang, Hải Dương, Phú Yên và Mũi Né. Khách có thể đặt phòng Mandala qua Booking.com, Traveloka hay Agoda. Với mỗi lượt đặt qua bên thứ ba, khách sạn phải trả hoa hồng và khó giữ liên hệ trực tiếp với khách.'},
      {p: 'Vì vậy Mandala cần một kênh đặt phòng của chính mình. Ở đó, khách tìm hiểu giá trị văn hoá mà thương hiệu mang lại, chọn phòng và đặt ngay trên website. Dự án tập trung vào trang khách sạn và bước chọn phòng, nơi quyết định khách đặt tiếp hay quay lại ứng dụng cũ.'},
      {p: 'Thay vì phụ thuộc vào bên thứ ba, Mandala cần một **kênh đặt phòng của chính mình**, nơi khách tìm hiểu giá trị văn hoá mà thương hiệu Mandala Hospitality mang lại, chọn phòng và đặt ngay trên website.'}
    ]},
    {group: 'Thử thách', label: '(02) Thử thách', blocks: [
      {id: 'user-problem', link: 'Người dùng', h: 'Vấn đề của người dùng'},
      {p: 'Để chọn phòng, khách cần cân nhắc ngày lưu trú, số người, loại phòng, tổng chi phí và các điều kiện đi kèm. Họ cần xem và đối chiếu những thông tin này trước khi quyết định đặt.'},
      {p: 'Tôi chưa có dữ liệu hành vi hoặc phỏng vấn khách Mandala để xác định họ đang vướng ở bước nào. Vì vậy, tôi bắt đầu bằng việc audit luồng đặt phòng hiện tại và tìm hiểu cách các website khách sạn khác trình bày thông tin, lựa chọn phòng và chi phí.'},
      {id: 'business-problem', link: 'Doanh nghiệp', h: 'Vấn đề của doanh nghiệp'},
      {p: 'Mandala muốn tăng doanh thu từ các lượt đặt phòng trực tiếp trên website. Theo yêu cầu từ business và marketing, luồng đặt phòng cần tinh gọn nhưng vẫn cung cấp đủ thông tin về từng hạng phòng để khách cân nhắc trước khi lựa chọn.'},
      {small: 'Thách thức của dự án là giúp khách chọn và đặt phòng thuận tiện hơn, đồng thời giữ rõ những thông tin cần thiết để họ đưa ra quyết định.'}
    ]},
    {group: 'Vai trò', label: '(03) Vai trò', blocks: [
      {id: 'role', link: 'Thiết kế duy nhất trong dự án', p: 'Tôi là Product Designer duy nhất trong dự án, phụ trách thiết kế luồng đặt phòng từ bước phân tích đến khi hoàn thiện và bàn giao cho Developer. Tôi phối hợp với Marketing để thống nhất yêu cầu nghiệp vụ, phạm vi công việc trong thời gian 2 tuần và phương án triển khai.'},
      {p: 'Trong phạm vi thiết kế với thời gian là 2 tuần, tôi quyết định cách sắp xếp thông tin, cách trình bày các hạng phòng và vị trí hiển thị tổng chi phí, nhằm giúp khách dễ theo dõi các lựa chọn trong quá trình đặt phòng.'}
    ]},
    {group: 'Giải pháp', label: '(04) Giải pháp', rule: true, blocks: [
      {id: 'competitors', link: 'Đối thủ đang làm gì', h: 'Trước khi thiết kế, tôi xem ba website khách sạn khác đặt phòng ra sao'},
      {p: 'Vì chưa có số liệu hay phỏng vấn khách Mandala, tôi tự đặt thử cùng một chuyến đi trên ba website: Vinpearl, Mường Thanh và Wink Hotels, từ bước chọn phòng đến thanh toán. Mỗi nơi làm khách chậm lại một kiểu, như tổng tiền tăng giữa chừng hoặc hỏi số trẻ em quá muộn.'},
      {more: 'Xem toàn bộ phần phân tích ba website', href: '/research/hotel-booking'},
      {id: 'prototype', link: 'Prototype tương tác', p: 'Tôi thiết kế lại trang chi tiết khách sạn và bước chọn phòng xoay quanh những thông tin khách cần để đưa ra quyết định: tổng chi phí theo lựa chọn hiện tại, thông tin giúp so sánh các hạng phòng và số lượng khách. Các nội dung khác được sắp xếp theo ngữ cảnh, để khách tiếp cận thông tin cần thiết mà không phải xử lý mọi thứ cùng lúc.'},
      {p: 'Để mọi người có thể đánh giá luồng bằng thao tác thực tế, tôi dựng prototype tương tác bằng Claude Code, gồm các trạng thái: chưa chọn phòng, đã chọn phòng và thêm một trẻ em. Prototype được bàn giao cho Developer tham chiếu và gửi Mandala dùng thử, giúp các bên cùng xem xét một trải nghiệm có thể thao tác thay vì chỉ dựa vào ảnh tĩnh.'},
      {id: 'responsive', link: 'Responsive', h: 'Responsive'},
      {p: '**Trên điện thoại**, danh sách phòng hiển thị thành một cột để khách dễ đọc khi cuộn. Mỗi thẻ vẫn giữ các thông tin cần thiết. Sau khi chọn phòng, khách có thể mở bảng đặt phòng từ dưới màn hình để xem hoặc kiểm tra ngày lưu trú, số khách và tổng tiền.'},
      {p: '**Trên máy tính**, danh sách phòng và bảng đặt phòng được đặt cạnh nhau. Bảng “Đặt phòng của bạn” giữ vị trí khi khách cuộn danh sách, để tổng tiền luôn dễ nhìn. Khi khách thêm phòng, tổng tiền được cập nhật ngay.'},
      {p: 'Dù bố cục khác nhau, cả hai phiên bản đều giữ chung nguyên tắc: **thông tin phòng cần thiết luôn rõ ràng và tổng tiền luôn dễ theo dõi**.'}
    ]},
    {group: 'Quyết định thiết kế', label: '(05) Quyết định thiết kế', rule: true, blocks: [
      {label: 'Quyết định 01'},
      {id: 'decision-1', number: '01', link: 'Thông tin phòng và chi phí', h: 'Đưa thông tin phòng và chi phí vào cùng một luồng'},
      {p: 'Tôi sắp xếp bước chọn phòng để khách có thể vừa so sánh các lựa chọn, vừa theo dõi chi phí. Mỗi thẻ phòng đưa các thông tin cần thiết như loại giường, sức chứa, diện tích, bữa sáng, chính sách hủy, Wi‑Fi và chính sách trẻ em về cùng một vị trí; phần mô tả dài được đặt sau liên kết “Xem chi tiết phòng”. Giá hiển thị đã bao gồm thuế và phí, đồng thời được nhắc lại trong khung đặt phòng.'},
      {p: 'Khi chọn phòng hoặc thay đổi số lượng phòng, tổng tiền cập nhật ngay. Nếu đi cùng trẻ em, khách có thể nhập độ tuổi trong phần chi tiết của phòng để hệ thống tính lại chi phí trước khi tiếp tục. Khi chưa chọn phòng, nút đặt phòng được khóa và hướng dẫn khách chọn phòng trước. Cách tổ chức này giúp các thông tin ảnh hưởng đến quyết định và tổng chi phí xuất hiện xuyên suốt luồng chọn phòng, thay vì chỉ được biết ở bước cuối.'}
    ]}
  ]
};

export const en = {
  title: 'Hotel Booking', breaks: [1],
  lead: 'A 20% increase\nin website booking revenue\nin the travel season',
  cover: 'The home page of the Mandala website on a desktop screen',
  facts: [['Role', 'Product Designer'], ['Platform', 'Web, Mobile First'], ['Time', '2 weeks'], ['Skills', 'Research, workflow analysis, interface design']],
  sections: [
    {group: 'Overview', label: '(01) Overview', blocks: [
      {id: 'context', link: 'Project context', sub: 'Growing booking revenue through the official website'},
      {p: 'Mandala Hospitality is a hotel group in Vietnam, with six hotels in Kim Boi, Bac Ninh, Bac Giang, Hai Duong, Phu Yen and Mui Ne. Guests can book Mandala through Booking.com, Traveloka or Agoda. Each booking through a third party costs the hotel a commission and makes it harder to stay in direct contact with the guest.'},
      {p: 'That is why Mandala needs a booking channel of its own, where guests discover the cultural values the brand offers, choose a room and book right on the website. The project focuses on the hotel page and room selection, where guests decide whether to go on or return to the app they used before.'},
      {p: 'Instead of depending on third parties, Mandala needs **a booking channel of its own**, where guests discover the cultural values the Mandala Hospitality brand offers, choose a room and book right on the website.'}
    ]},
    {group: 'Challenge', label: '(02) Challenge', blocks: [
      {id: 'user-problem', link: 'Users', h: 'The user problem'},
      {p: 'To choose a room, guests have to weigh their dates, the number of people, the room type, the total cost and the conditions that come with it. They need to see and compare all of this before they decide to book.'},
      {p: 'I had no behavioural data or interviews with Mandala guests to tell me at which step they were getting stuck. So I started by auditing the existing booking flow and studying how other hotel websites present information, room choices and costs.'},
      {id: 'business-problem', link: 'Business', h: 'The business problem'},
      {p: 'Mandala wanted to grow revenue from direct bookings on its website. The business and marketing teams asked for a booking flow that was lean but still gave enough information about each room type for guests to weigh their options.'},
      {small: 'The challenge was to make choosing and booking a room easier, while keeping the information guests need to decide clear.'}
    ]},
    {group: 'Role', label: '(03) Role', blocks: [
      {id: 'role', link: 'The only designer on the project', p: 'I was the only Product Designer on the project, responsible for the booking flow from analysis to the finished design and handoff to the developer. I worked with Marketing to agree on the business requirements, the scope of work for the 2 weeks and how it would be rolled out.'},
      {p: 'Within those 2 weeks, I decided how to organise the information, how to present the room types and where to show the total cost, so that guests could easily keep track of their choices while booking.'}
    ]},
    {group: 'Solution', label: '(04) Solution', rule: true, blocks: [
      {id: 'competitors', link: 'What competitors do', h: 'Before designing, I looked at how three other hotel websites handle booking'},
      {p: 'With no data or interviews with Mandala guests, I tried booking the same trip myself on three websites: Vinpearl, Mường Thanh and Wink Hotels, from choosing a room to payment. Each one slowed guests down in its own way, such as a total that rose partway through, or asking a child’s age too late.'},
      {more: 'See the full analysis of all three websites', href: '/research/hotel-booking'},
      {id: 'prototype', link: 'Interactive prototype', p: 'I redesigned the hotel detail page and room selection around the information guests need to decide: the total cost of their current choice, the details that help them compare room types, and the number of guests. Everything else is arranged by context, so guests reach what they need without having to process it all at once.'},
      {p: 'So that everyone could judge the flow by actually using it, I built an interactive prototype with Claude Code, covering these states: no room selected, a room selected and one child added. The prototype was handed to the developer as a reference and sent to Mandala to try, so that all sides could review an experience they could interact with instead of relying on static images.'},
      {id: 'responsive', link: 'Responsive', h: 'Responsive'},
      {p: '**On a phone**, the rooms are listed in a single column that is easy to read while scrolling. Each card still holds the essential information. After choosing a room, guests can open the booking panel from the bottom of the screen to check their dates, number of guests and total.'},
      {p: '**On a computer**, the room list and the booking panel sit side by side. The “Your booking” panel stays in place while guests scroll the list, so the total is always easy to see. When they add a room, the total updates right away.'},
      {p: 'Although the layouts differ, both versions follow the same principle: **the essential room information is always clear and the total is always easy to follow**.'}
    ]},
    {group: 'Design decisions', label: '(05) Design decisions', rule: true, blocks: [
      {label: 'Decision 01'},
      {id: 'decision-1', number: '01', link: 'Room details and cost', h: 'Bringing room details and cost into one flow'},
      {p: 'I arranged room selection so that guests can compare their options and follow the cost at the same time. Each room card keeps the essentials, such as bed type, capacity, size, breakfast, cancellation policy, Wi‑Fi and child policy, in the same place; the long description sits behind a “View room details” link. The price shown already includes taxes and fees, and is repeated in the booking panel.'},
      {p: 'When guests choose a room or change the number of rooms, the total updates right away. If they are travelling with children, they can enter their ages in the details of the room, and the system recalculates the cost before they go on. While no room is selected, the booking button is locked and guests are told to choose a room first. This way, the information that affects the decision and the total cost is present throughout room selection, instead of appearing only at the last step.'}
    ]}
  ]
};

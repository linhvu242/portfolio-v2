/*
 * The case study of Mandala Hotel Booking, Figma frame 1380:56, in both languages. Its form is that of lotusXpert.js, which see.
 * `title` is the name on the page, `breaks` the words of it that begin a new line; \n breaks a line of `lead`.
 */
const folder = '/work/mandala-booking/';
/* A recording of the prototype. It plays in place of its first picture, and has a smaller copy for phones. */
const film = name => ({
  src: `${folder}${name}-1920.webp`, small: `${folder}${name}-1080.webp`, width: 1920, height: 1200, framed: true,
  video: `${folder}${name}.mp4`, smallVideo: `${folder}${name}-small.mp4`
});
export const MEDIA = {
  cover: {src: `${folder}cover-1364.webp`, srcSet: `${folder}cover-960.webp 960w, ${folder}cover-1364.webp 1364w`, width: 1364, height: 736},
  ...Object.fromEntries([1, 2, 3, 4, 5].map(n => [`decision${n}`, film(`decision-${n}`)]))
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
      {id: 'decision-1', number: '01', link: 'Tổng tiền luôn trong tầm mắt', h: 'Khách cần biết tổng tiền trước khi đến bước cuối'},
      {list: [
        'Giá trên mỗi thẻ phòng **đã gồm thuế và phí**, và được nhắc lại trong khung “Đặt phòng của bạn”. Khung này **đứng yên khi khách cuộn danh sách**.',
        'Khi khách thêm phòng hoặc đổi ngày, **tổng tiền cập nhật ngay**. Khi chưa chọn phòng, nút Đặt phòng được khóa và khung hướng dẫn khách chọn phòng trước.'
      ]},
      {media: 'decision1', alt: 'Khung đặt phòng đứng yên khi cuộn, tổng tiền đổi khi thêm phòng và đổi ngày'},
      {label: 'Quyết định 02'},
      {id: 'decision-2', number: '02', link: 'So sánh phòng trên cùng một kiểu thẻ', h: 'Mười một hạng phòng có tên gần giống nhau, khách khó thấy khác nhau ở đâu'},
      {list: [
        'Mỗi thẻ đặt **loại giường, sức chứa, diện tích và giá ở cùng một vị trí**, để khách lướt qua là so sánh được. Phần mô tả thêm nằm sau liên kết “Xem chi tiết phòng”.',
        'Khách có thể **lọc theo hạng phòng và sắp xếp theo giá** để chỉ còn vài lựa chọn, rồi chọn phòng ngay trên thẻ.'
      ]},
      {media: 'decision2', alt: 'Lọc còn ba hạng phòng, sắp xếp theo giá rồi chọn phòng trên thẻ'},
      {label: 'Quyết định 03'},
      {id: 'decision-3', number: '03', link: 'Chia khách theo từng phòng', h: 'Gia đình đặt nhiều phòng cần biết ai ở phòng nào'},
      {list: [
        'Số khách nhập ở ô tìm kiếm **được điền sẵn khi chọn phòng**. Nếu đặt thêm phòng cho ông bà, khách chỉnh số người lớn và trẻ em riêng cho phòng đó.',
        'Khi phòng đã đủ người, **nút thêm khách được khóa**, để khách biết ngay phòng có vừa với gia đình hay không.'
      ]},
      {media: 'decision3', alt: 'Chỉnh số người lớn và trẻ em riêng cho từng phòng trong khung đặt phòng'},
      {label: 'Quyết định 04'},
      {id: 'decision-4', number: '04', link: 'Xem lại trước khi trả tiền', h: 'Giá không hoàn hủy, nên khách cần xem lại trước khi trả tiền'},
      {list: [
        'Tôi tách riêng **bước Xác nhận trước bước Thanh toán**. Khi khách bấm Sửa để quay lại, **thông tin đã điền vẫn còn nguyên**.',
        'Chính sách hủy nằm ngay trong bước này, và khách cần đồng ý trước khi tiếp tục. Nếu bỏ sót mục bắt buộc, **lỗi hiện ngay tại mục đó**.'
      ]},
      {media: 'decision4', alt: 'Khách xem lại thông tin, sửa yêu cầu đặc biệt rồi đồng ý với chính sách hủy'},
      {label: 'Quyết định 05'},
      {id: 'decision-5', number: '05', link: 'Giữ phòng trong lúc thanh toán', h: 'Khi thanh toán lỗi, khách cần biết phòng có còn được giữ không'},
      {list: [
        'Bước thanh toán có **đồng hồ giữ phòng 15 phút**, để khách biết mình còn bao nhiêu thời gian.',
        'Nếu thanh toán không thành công, màn hình **báo rõ phòng vẫn được giữ** và cho khách thử lại hoặc đổi phương thức. Khi hoàn tất, khách thấy mã đặt chỗ cùng thông tin đã đặt.'
      ]},
      {media: 'decision5', alt: 'Thanh toán lỗi, khách thử lại trong thời gian giữ phòng rồi nhận mã đặt chỗ'}
    ]},
    {group: 'Kết quả', label: '(06) Kết quả', rule: true, blocks: [
      {id: 'changes', link: 'Các thay đổi đã thực hiện', h: 'Các thay đổi đã được thực hiện'},
      {p: 'Website mới của Mandala thay đổi **cách khách nhìn thấy chi phí và so sánh phòng**. Giá trên thẻ đã gồm thuế và phí, tổng tiền luôn nằm cạnh danh sách phòng, và mỗi hạng phòng dùng chung một kiểu thẻ.'},
      {p: 'Khách chia người theo từng phòng ngay khi chọn. Trước khi trả tiền, họ có một bước để xem lại thông tin và chính sách hủy, rồi thanh toán trong lúc phòng được giữ. **Phần việc của tôi là cách trình bày và thứ tự các bước**, không phải giá phòng hay chương trình ưu đãi.'},
      {id: 'result', link: 'Từ khi website ra mắt', h: 'Doanh thu đặt phòng qua website tăng 20%'},
      {p: 'Từ khi website mới ra mắt vào tháng 8/2026, doanh thu đặt phòng qua website trong mùa du lịch **tăng 20%**. Đây là chỉ số chính của dự án, vì mục tiêu ban đầu là để khách đặt thẳng với Mandala thay vì qua bên thứ ba.'},
      {numbers: [['+20%', 'Doanh thu đặt phòng qua website trong mùa du lịch']],
        note: 'Số liệu do bộ phận Marketing của Mandala cung cấp. [Chờ bổ sung: so tháng nào với tháng nào]'},
      {p: 'Mùa du lịch vốn đã đông khách hơn, và con số này chưa tách riêng ảnh hưởng đó. Vì vậy, tôi xem thiết kế mới là **một phần của mức tăng**, không phải nguyên nhân duy nhất.'},
      {id: 'conclusion', link: 'Kết luận', h: 'Khách dễ quyết định hơn khi thấy đủ thông tin'},
      {p: 'Dự án không thêm tính năng lớn nào. Tôi đưa những điều khách cần cân nhắc, như **tổng tiền, sức chứa và chính sách hủy, lên trước lúc họ phải quyết định**.'},
      {p: 'Bước tiếp theo tôi muốn đo là tỷ lệ khách đi từ chọn phòng đến thanh toán xong, để biết thay đổi nào thực sự giúp khách đặt phòng.'}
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
      {id: 'decision-1', number: '01', link: 'The total always in sight', h: 'Guests need to know the total before the last step'},
      {list: [
        'The price on each room card **already includes taxes and fees**, and is repeated in the “Your booking” panel, which **stays in place while guests scroll the list**.',
        'When guests add a room or change their dates, **the total updates right away**. While no room is selected, the booking button is locked and the panel tells guests to choose a room first.'
      ]},
      {media: 'decision1', alt: 'The booking panel stays in place, and the total changes with the rooms and the dates'},
      {label: 'Decision 02'},
      {id: 'decision-2', number: '02', link: 'Comparing rooms on one kind of card', h: 'Eleven room types with similar names make the differences hard to see'},
      {list: [
        'Each card keeps **bed type, capacity, size and price in the same position**, so guests can compare at a glance. Further description sits behind a “View room details” link.',
        'Guests can **filter by room type and sort by price** to narrow the list to a few options, then choose a room right on its card.'
      ]},
      {media: 'decision2', alt: 'Filtering down to three room types, sorting by price and choosing a room on its card'},
      {label: 'Decision 03'},
      {id: 'decision-3', number: '03', link: 'Guests split by room', h: 'Families booking several rooms need to know who stays where'},
      {list: [
        'The number of guests entered in the search bar **is filled in when a room is chosen**. If they add a room for the grandparents, guests set the adults and children for that room alone.',
        'Once a room is full, **the button to add guests is locked**, so guests know right away whether it fits the family.'
      ]},
      {media: 'decision3', alt: 'Setting the number of adults and children for each room in the booking panel'},
      {label: 'Decision 04'},
      {id: 'decision-4', number: '04', link: 'Reviewing before paying', h: 'The rate is non-refundable, so guests need to review before they pay'},
      {list: [
        'I made **Confirmation a separate step before Payment**. When guests go back to edit, **everything they entered is still there**.',
        'The cancellation policy sits in this step, and guests have to agree to it before going on. If they miss a required item, **the error appears right at that item**.'
      ]},
      {media: 'decision4', alt: 'A guest reviews the details, edits a special request and agrees to the cancellation policy'},
      {label: 'Decision 05'},
      {id: 'decision-5', number: '05', link: 'Holding the room during payment', h: 'When a payment fails, guests need to know if the room is still held'},
      {list: [
        'The payment step has **a 15-minute countdown for the room hold**, so guests know how much time they have left.',
        'If the payment fails, the screen **says clearly that the room is still held** and lets guests try again or change the method. Once it is done, they see a booking code with the details of their stay.'
      ]},
      {media: 'decision5', alt: 'A payment fails, the guest tries again while the room is held and gets a booking code'}
    ]},
    {group: 'Results', label: '(06) Results', rule: true, blocks: [
      {id: 'changes', link: 'Changes implemented', h: 'Changes implemented'},
      {p: 'Mandala’s new website changes **how guests see the cost and compare rooms**. The price on each card already includes taxes and fees, the total always sits next to the room list, and every room type uses the same kind of card.'},
      {p: 'Guests split their group by room as they choose. Before paying, they have a step to review their details and the cancellation policy, then pay while the room is held. **My part was the presentation and the order of the steps**, not the room rates or promotions.'},
      {id: 'result', link: 'Since the launch', h: 'Website booking revenue rose by 20%'},
      {p: 'Since the new website launched in August 2026, booking revenue through the website in the travel season has **risen by 20%**. This is the main measure of the project, because the goal was for guests to book directly with Mandala instead of through a third party.'},
      {numbers: [['+20%', 'Website booking revenue in the travel season']],
        note: 'Figure provided by Mandala’s Marketing team. [To be added: which months are compared]'},
      {p: 'The travel season brings more guests anyway, and this figure does not separate out that effect. So I see the new design as **part of the increase**, not its only cause.'},
      {id: 'conclusion', link: 'Conclusion', h: 'Guests decide more easily when they see everything they need'},
      {p: 'The project added no major feature. I moved what guests weigh up, such as **the total, the capacity and the cancellation policy, ahead of the moment they have to decide**.'},
      {p: 'Next, I want to measure how many guests go from choosing a room to completing payment, to learn which changes really help them book.'}
    ]}
  ]
};

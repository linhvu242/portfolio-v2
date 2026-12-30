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
/* The same on a phone, drawn around the recording by CasePhone.jsx with this address in its browser. */
const phoneFilm = name => ({...film(name), src: `${folder}${name}-880.webp`, small: `${folder}${name}-540.webp`, width: 880, height: 1912, phone: 'mandalahotels.com.vn'});
export const MEDIA = {
  /* The picture of the project among the works. `position`: which part of its height the wide frame shows. */
  cover: {src: '/work/covers/mandala-booking-2880.webp', srcSet: [1280, 1920, 2880].map(width => `/work/covers/mandala-booking-${width}.webp ${width}w`).join(', '), width: 2880, height: 2157, position: '50% 20%'},
  ...Object.fromEntries([1, 2, 3, 4, 5].map(n => [`decision${n}`, film(`decision-${n}`)])),
  ...Object.fromEntries([1, 2, 3, 4].map(n => [`mobile${n}`, phoneFilm(`mobile-${n}`)]))
};

export const vi = {
  title: 'Hotel Booking', breaks: [1],
  lead: 'Tăng 20% doanh thu\nđặt phòng qua website',
  cover: 'Trang chủ website Mandala trên máy tính xách tay',
  facts: [['Vai trò', 'Product Designer'], ['Nền tảng', 'Web, Mobile First'], ['Thời gian', '2 tuần'], ['Kỹ năng', 'Nghiên cứu, phân tích nghiệp vụ, thiết kế giao diện']],
  summary: [
    'Khách thường đặt phòng Mandala qua Booking.com, Traveloka hay Agoda, và mỗi lượt đặt như vậy khách sạn phải **trả hoa hồng**. Dự án làm lại bước đặt phòng để Mandala có **kênh đặt phòng của chính mình**.',
    'Trước khi đặt, khách phải cân nhắc ngày ở, số người, loại phòng, tổng chi phí và điều kiện đi kèm. Mandala thì cần luồng đặt phòng **tinh gọn nhưng vẫn đủ thông tin** để khách quyết định.',
    'Tôi là **Product Designer duy nhất** trong dự án, làm từ bước phân tích đến khi bàn giao cho Developer trong **2 tuần**, và phối hợp với Marketing để thống nhất yêu cầu.',
    'Vì chưa có số liệu hay phỏng vấn khách, tôi **tự đặt thử cùng một chuyến đi** trên website của Vinpearl, Mường Thanh và Wink Hotels. Sau đó tôi dựng **prototype bấm được** để Developer tham chiếu và Mandala dùng thử.',
    [
      '**Tổng tiền luôn trong tầm mắt**: Giá đã gồm thuế và phí, tổng tiền đổi ngay khi khách thêm phòng hoặc đổi ngày.',
      '**So sánh phòng trên cùng một kiểu thẻ**: Loại giường, sức chứa, diện tích và giá luôn ở cùng một vị trí.',
      '**Chia khách theo từng phòng**: Khách chỉnh số người lớn và trẻ em cho mỗi phòng, phòng đủ người thì nút thêm được khóa.',
      '**Xem lại trước khi trả tiền**: Bước Xác nhận tách riêng, có chính sách hủy, và khách quay lại sửa mà không mất thông tin.',
      '**Giữ phòng trong lúc thanh toán**: Phòng được giữ 15 phút, thanh toán lỗi thì khách vẫn thử lại được.',
      '**Đủ thông tin trên điện thoại**: Mỗi bước nằm gọn trong một màn hình, khi chọn phòng thì tổng tiền luôn ở cuối màn hình.'
    ],
    'Doanh thu đặt phòng qua website **tăng 20%** từ khi ra mắt vào tháng 8/2026, so với các tháng trước đó trong năm. Doanh thu còn thay đổi theo mùa, nên tôi xem thiết kế mới là **một phần của mức tăng**.'
  ],
  sections: [
    {group: 'Tổng quan', label: '(01) Tổng quan', blocks: [
      {id: 'context', link: 'Bối cảnh dự án', sub: 'Tăng doanh thu đặt phòng qua website chính thức'},
      {p: '**[Mandala Hospitality](https://mandalahotels.com.vn/vi)** là tập đoàn khách sạn tại Việt Nam, với **sáu khách sạn** ở Kim Bôi, Bắc Ninh, Bắc Giang, Hải Dương, Phú Yên và Mũi Né. Khách có thể đặt phòng Mandala qua **Booking.com, Traveloka hay Agoda**. Với mỗi lượt đặt qua bên thứ ba, khách sạn phải **trả hoa hồng** và **khó giữ liên hệ trực tiếp** với khách.'},
      {p: 'Vì vậy Mandala cần một **kênh đặt phòng của chính mình**. Ở đó, khách tìm hiểu giá trị văn hoá mà thương hiệu mang lại, chọn phòng và đặt ngay trên website. Dự án tập trung vào **trang khách sạn và bước chọn phòng**, nơi quyết định khách đặt tiếp hay quay lại ứng dụng cũ.'},
      {p: 'Thay vì phụ thuộc vào bên thứ ba, Mandala cần một **kênh đặt phòng của chính mình**, nơi khách tìm hiểu giá trị văn hoá mà thương hiệu Mandala Hospitality mang lại, chọn phòng và đặt ngay trên website.'}
    ]},
    {group: 'Thử thách', label: '(02) Thử thách', blocks: [
      {id: 'user-problem', link: 'Người dùng', h: 'Vấn đề của người dùng'},
      {p: 'Để chọn phòng, khách cần cân nhắc **ngày lưu trú, số người, loại phòng, tổng chi phí và các điều kiện đi kèm**. Họ cần **xem và đối chiếu** những thông tin này trước khi quyết định đặt.'},
      {p: 'Tôi **chưa có dữ liệu hành vi hoặc phỏng vấn** khách Mandala để xác định họ đang vướng ở bước nào. Vì vậy, tôi bắt đầu bằng việc **audit luồng đặt phòng hiện tại** và **tìm hiểu cách các website khách sạn khác** trình bày thông tin, lựa chọn phòng và chi phí.'},
      {id: 'business-problem', link: 'Doanh nghiệp', h: 'Vấn đề của doanh nghiệp'},
      {p: 'Mandala muốn **tăng doanh thu từ các lượt đặt phòng trực tiếp** trên website. Theo yêu cầu từ business và marketing, luồng đặt phòng cần **tinh gọn nhưng vẫn cung cấp đủ thông tin** về từng hạng phòng để khách cân nhắc trước khi lựa chọn.'},
      {small: 'Thách thức của dự án là giúp khách chọn và đặt phòng thuận tiện hơn, đồng thời giữ rõ những thông tin cần thiết để họ đưa ra quyết định.'}
    ]},
    {group: 'Vai trò', label: '(03) Vai trò', blocks: [
      {id: 'role', link: 'Thiết kế duy nhất trong dự án', p: 'Tôi là **Product Designer duy nhất** trong dự án, phụ trách thiết kế luồng đặt phòng **từ bước phân tích đến khi hoàn thiện và bàn giao** cho Developer. Tôi phối hợp với **Marketing** để thống nhất yêu cầu nghiệp vụ, phạm vi công việc trong thời gian **2 tuần** và phương án triển khai.'},
      {p: 'Trong phạm vi thiết kế với thời gian là 2 tuần, tôi quyết định **cách sắp xếp thông tin, cách trình bày các hạng phòng và vị trí hiển thị tổng chi phí**, nhằm giúp khách dễ theo dõi các lựa chọn trong quá trình đặt phòng.'}
    ]},
    {group: 'Giải pháp', label: '(04) Giải pháp', rule: true, blocks: [
      {id: 'competitors', link: 'Đối thủ đang làm gì', h: 'Trước khi thiết kế, tôi xem ba website khách sạn khác đặt phòng ra sao'},
      {p: 'Vì chưa có số liệu hay phỏng vấn khách Mandala, tôi **tự đặt thử cùng một chuyến đi** trên ba website: **Vinpearl, Mường Thanh và Wink Hotels**, từ bước chọn phòng đến thanh toán. Mỗi nơi làm khách chậm lại một kiểu, như **tổng tiền tăng giữa chừng** hoặc **hỏi số trẻ em quá muộn**.'},
      {more: 'Xem toàn bộ phần phân tích ba website', href: '/research/hotel-booking'},
      {id: 'prototype', link: 'Prototype tương tác', p: 'Tôi thiết kế lại trang chi tiết khách sạn và bước chọn phòng xoay quanh những thông tin khách cần để đưa ra quyết định: **tổng chi phí** theo lựa chọn hiện tại, thông tin giúp **so sánh các hạng phòng** và **số lượng khách**. Các nội dung khác được **sắp xếp theo ngữ cảnh**, để khách tiếp cận thông tin cần thiết mà không phải xử lý mọi thứ cùng lúc.'},
      {p: 'Để mọi người có thể đánh giá luồng bằng thao tác thực tế, tôi dựng **prototype tương tác bằng Claude Code**, gồm các trạng thái: **chưa chọn phòng, đã chọn phòng và thêm một trẻ em**. Prototype được **bàn giao cho Developer tham chiếu** và **gửi Mandala dùng thử**, giúp các bên cùng xem xét một trải nghiệm có thể thao tác thay vì chỉ dựa vào ảnh tĩnh.'},
      {id: 'responsive', link: 'Responsive', h: 'Responsive'},
      {p: '**Trên điện thoại**, danh sách phòng hiển thị thành **một cột** để khách dễ đọc khi cuộn. Mỗi thẻ vẫn **giữ các thông tin cần thiết**. Sau khi chọn phòng, khách có thể **mở bảng đặt phòng từ dưới màn hình** để xem hoặc kiểm tra ngày lưu trú, số khách và tổng tiền.'},
      {p: '**Trên máy tính**, danh sách phòng và bảng đặt phòng được **đặt cạnh nhau**. Bảng “Đặt phòng của bạn” **giữ vị trí khi khách cuộn** danh sách, để tổng tiền luôn dễ nhìn. Khi khách thêm phòng, tổng tiền được **cập nhật ngay**.'},
      {p: 'Dù bố cục khác nhau, cả hai phiên bản đều giữ chung nguyên tắc: **thông tin phòng cần thiết luôn rõ ràng và tổng tiền luôn dễ theo dõi**.'}
    ]},
    {group: 'Quyết định thiết kế', label: '(05) Quyết định thiết kế', rule: true, blocks: [
      {label: 'Quyết định 01'},
      {id: 'decision-1', number: '01', link: 'Tổng tiền luôn trong tầm mắt', h: 'Khách cần biết tổng tiền trước khi đến bước cuối'},
      {list: [
        'Giá trên mỗi thẻ phòng **đã gồm thuế và phí**, và được nhắc lại trong khung “Đặt phòng của bạn”. Khung này **đứng yên khi khách cuộn danh sách**.',
        'Khi khách thêm phòng hoặc đổi ngày, **tổng tiền cập nhật ngay**. Khi chưa chọn phòng, nút Đặt phòng **được khóa** và khung hướng dẫn khách chọn phòng trước.'
      ]},
      {media: 'decision1', alt: 'Khung đặt phòng đứng yên khi cuộn, tổng tiền đổi khi thêm phòng và đổi ngày'},
      {label: 'Quyết định 02'},
      {id: 'decision-2', number: '02', link: 'So sánh phòng trên cùng một kiểu thẻ', h: 'Mười một hạng phòng có tên gần giống nhau, khách khó thấy khác nhau ở đâu'},
      {list: [
        'Mỗi thẻ đặt **loại giường, sức chứa, diện tích và giá ở cùng một vị trí**, để khách lướt qua là so sánh được. Phần mô tả thêm **nằm sau liên kết** “Xem chi tiết phòng”.',
        'Khách có thể **lọc theo hạng phòng và sắp xếp theo giá** để chỉ còn vài lựa chọn, rồi chọn phòng ngay trên thẻ.'
      ]},
      {media: 'decision2', alt: 'Lọc còn ba hạng phòng, sắp xếp theo giá rồi chọn phòng trên thẻ'},
      {label: 'Quyết định 03'},
      {id: 'decision-3', number: '03', link: 'Chia khách theo từng phòng', h: 'Gia đình đặt nhiều phòng cần biết ai ở phòng nào'},
      {list: [
        'Số khách nhập ở ô tìm kiếm **được điền sẵn khi chọn phòng**. Nếu đặt thêm phòng cho ông bà, khách chỉnh số người lớn và trẻ em **riêng cho phòng đó**.',
        'Khi phòng đã đủ người, **nút thêm khách được khóa**, để khách biết ngay phòng có vừa với gia đình hay không.'
      ]},
      {media: 'decision3', alt: 'Chỉnh số người lớn và trẻ em riêng cho từng phòng trong khung đặt phòng'},
      {label: 'Quyết định 04'},
      {id: 'decision-4', number: '04', link: 'Xem lại trước khi trả tiền', h: 'Giá không hoàn hủy, nên khách cần xem lại trước khi trả tiền'},
      {list: [
        'Tôi tách riêng **bước Xác nhận trước bước Thanh toán**. Khi khách bấm Sửa để quay lại, **thông tin đã điền vẫn còn nguyên**.',
        'Chính sách hủy nằm ngay trong bước này, và khách **cần đồng ý trước khi tiếp tục**. Nếu bỏ sót mục bắt buộc, **lỗi hiện ngay tại mục đó**.'
      ]},
      {media: 'decision4', alt: 'Khách xem lại thông tin, sửa yêu cầu đặc biệt rồi đồng ý với chính sách hủy'},
      {label: 'Quyết định 05'},
      {id: 'decision-5', number: '05', link: 'Giữ phòng trong lúc thanh toán', h: 'Khi thanh toán lỗi, khách cần biết phòng có còn được giữ không'},
      {list: [
        'Bước thanh toán có **đồng hồ giữ phòng 15 phút**, để khách biết mình còn bao nhiêu thời gian.',
        'Nếu thanh toán không thành công, màn hình **báo rõ phòng vẫn được giữ** và cho khách thử lại hoặc đổi phương thức. Khi hoàn tất, khách thấy **mã đặt chỗ** cùng thông tin đã đặt.'
      ]},
      {media: 'decision5', alt: 'Thanh toán lỗi, khách thử lại trong thời gian giữ phòng rồi nhận mã đặt chỗ'},
      {label: 'Quyết định 06'},
      {id: 'decision-6', number: '06', link: 'Đủ thông tin trên màn hình điện thoại', h: 'Trên điện thoại, mỗi màn hình vẫn đủ thông tin để quyết định'},
      {p: 'Màn hình nhỏ hơn, nhưng khách vẫn **cần cân nhắc từng ấy điều**. Tôi không cắt bớt thông tin mà **sắp xếp lại để mỗi bước nằm gọn trong một màn hình**.'},
      {tabs: [
        {name: 'Thẻ phòng', media: 'mobile1', alt: 'Lướt danh sách phòng trên điện thoại, mỗi thẻ nằm gọn trong một màn hình', notes: [
          ['Một thẻ, một màn hình', 'Ảnh, loại giường, sức chứa, diện tích và giá **đều thấy được** mà không cần mở thêm trang.'],
          ['Một cột', 'Các thẻ xếp dọc và giữ **cùng thứ tự thông tin**, nên khách vẫn so sánh được khi cuộn.'],
          ['Chọn ngay trên thẻ', 'Nút thêm phòng **nằm cạnh giá**, trong cùng màn hình với thông tin phòng.']
        ]},
        {name: 'Tổng tiền', media: 'mobile2', alt: 'Thêm hai phòng, tổng tiền ở cuối màn hình đổi theo, rồi mở bảng đặt phòng', notes: [
          ['Luôn ở cuối màn hình', 'Khung đặt phòng thu lại thành một thanh có **số phòng, số đêm và tổng tiền**.'],
          ['Đổi ngay khi thêm phòng', 'Khách thấy tổng tiền mới mà **không phải rời danh sách**.'],
          ['Chạm để xem chi tiết', 'Bảng mở từ dưới lên, có **ngày ở, từng phòng, số khách và tổng tiền**.']
        ]},
        {name: 'Ngày, khách và bộ lọc', media: 'mobile3', alt: 'Chọn ngày, thêm một trẻ em và lọc hạng phòng trên điện thoại', notes: [
          ['Mở từ dưới lên', 'Lịch, số khách và bộ lọc dùng **chung một kiểu bảng**, nằm trong tầm ngón tay.'],
          ['Thấy hết lựa chọn', 'Lịch hiện **đủ hai tháng**, bộ lọc hiện **đủ 11 hạng phòng** trong một màn hình.'],
          ['Vẫn biết mình đang chọn gì', 'Ngày ở và số khách được **giữ trên đầu trang** khi cuộn.']
        ]},
        {name: 'Thanh toán', media: 'mobile4', alt: 'Xem lại đơn, thanh toán bằng mã QR và nhận mã đặt chỗ trên điện thoại', notes: [
          ['Tổng tiền ở đầu mỗi bước', 'Phần tóm tắt **thu gọn thành một dòng**, chạm vào để xem chi tiết đơn.'],
          ['Thông tin quan trọng lên trước', 'Thời gian giữ phòng và cách thanh toán nằm ngay trên **màn hình đầu tiên**.'],
          ['Biết đang ở bước nào', 'Thanh tiến trình chỉ hiện **tên bước hiện tại** để vừa chiều ngang.']
        ]}
      ], title: 'Các màn hình trên điện thoại'}
    ]},
    {group: 'Kết quả', label: '(06) Kết quả', rule: true, blocks: [
      {id: 'result', link: 'Doanh thu qua website tăng 20%', h: 'Doanh thu đặt phòng qua website tăng 20%'},
      {p: 'Đây là mức tăng từ khi website mới ra mắt vào **tháng 8/2026**, so với **các tháng trước đó trong năm**.'},
      {numbers: [['+20%', 'Doanh thu từ khách đặt phòng qua website']],
        note: 'Số liệu do bộ phận Marketing của Mandala cung cấp.'},
      {id: 'changes', link: 'Điều gì đã thay đổi', h: 'Điều gì đã thay đổi'},
      {list: [
        '**Thấy tổng tiền từ đầu**: Giá đã gồm thuế và phí, tổng tiền luôn nằm cạnh danh sách phòng.',
        '**Dễ chọn đúng phòng**: Các hạng phòng dùng chung một kiểu thẻ, khách chia người theo từng phòng ngay khi chọn.',
        '**Yên tâm khi trả tiền**: Khách xem lại thông tin và chính sách hủy trước, rồi thanh toán trong lúc phòng được giữ.'
      ]},
      {p: 'Doanh thu 20% là từ các đơn **đã thanh toán xong**, và mùa du lịch cũng góp một phần. Nếu có thêm thời gian, tôi sẽ làm tiếp:'},
      {list: [
        '**Đo từng bước từ chọn phòng đến thanh toán**, để biết khách bỏ ở bước nào nhiều nhất và sửa đúng bước đó.',
        '**Nhắc khách quay lại hoàn tất đơn**, vì nhiều gia đình đặt dần trong vài ngày, giúp giữ lại những đơn đang dở.',
        '**A/B test cách hiện giá và chính sách hủy**, để biết cách nào khiến khách thanh toán nhiều hơn.'
      ]},
      {before: 'Có thể đặt phòng tại: ', more: 'mandalahotels.com.vn/vi', href: 'https://mandalahotels.com.vn/vi'}
    ]}
  ]
};

export const en = {
  title: 'Hotel Booking', breaks: [1],
  lead: 'A 20% increase\nin website booking revenue',
  cover: 'The home page of the Mandala website on a laptop',
  facts: [['Role', 'Product Designer'], ['Platform', 'Web, Mobile First'], ['Time', '2 weeks'], ['Skills', 'Research, workflow analysis, interface design']],
  summary: [
    'Guests often book Mandala through Booking.com, Traveloka or Agoda, and each of those bookings **costs the hotel a commission**. This project reworked the booking flow to give Mandala **a booking channel of its own**.',
    'Before booking, guests weigh their dates, the number of people, the room type, the total cost and the conditions. Mandala needed a flow that was **lean but still gave enough information** to decide.',
    'I was **the only Product Designer** on the project, from analysis to handoff to the developer in **2 weeks**, and worked with Marketing to agree on the requirements.',
    'With no data or guest interviews, I **tried booking the same trip myself** on the websites of Vinpearl, Mường Thanh and Wink Hotels. Then I built a **clickable prototype** for the developer to refer to and for Mandala to try.',
    [
      '**The total always in sight**: Prices include taxes and fees, and the total changes as soon as guests add a room or change dates.',
      '**Comparing rooms on one kind of card**: Bed type, capacity, size and price are always in the same position.',
      '**Guests split by room**: Guests set the adults and children for each room, and the add button locks once a room is full.',
      '**Reviewing before paying**: Confirmation is a separate step with the cancellation policy, and going back to edit loses nothing.',
      '**Holding the room during payment**: The room is held for 15 minutes, so guests can try again if a payment fails.',
      '**Everything on a phone screen**: Each step fits on one screen, and the total stays at the bottom while guests choose rooms.'
    ],
    'Website booking revenue is **up 20%** since the launch in August 2026, compared with the earlier months of the year. Revenue also changes with the season, so I see the new design as **part of the increase**.'
  ],
  sections: [
    {group: 'Overview', label: '(01) Overview', blocks: [
      {id: 'context', link: 'Project context', sub: 'Growing booking revenue through the official website'},
      {p: '**[Mandala Hospitality](https://mandalahotels.com.vn/en)** is a hotel group in Vietnam, with **six hotels** in Kim Boi, Bac Ninh, Bac Giang, Hai Duong, Phu Yen and Mui Ne. Guests can book Mandala through **Booking.com, Traveloka or Agoda**. Each booking through a third party costs the hotel **a commission** and makes it **harder to stay in direct contact** with the guest.'},
      {p: 'That is why Mandala needs **a booking channel of its own**, where guests discover the cultural values the brand offers, choose a room and book right on the website. The project focuses on **the hotel page and room selection**, where guests decide whether to go on or return to the app they used before.'},
      {p: 'Instead of depending on third parties, Mandala needs **a booking channel of its own**, where guests discover the cultural values the Mandala Hospitality brand offers, choose a room and book right on the website.'}
    ]},
    {group: 'Challenge', label: '(02) Challenge', blocks: [
      {id: 'user-problem', link: 'Users', h: 'The user problem'},
      {p: 'To choose a room, guests have to weigh **their dates, the number of people, the room type, the total cost and the conditions** that come with it. They need to **see and compare** all of this before they decide to book.'},
      {p: 'I had **no behavioural data or interviews** with Mandala guests to tell me at which step they were getting stuck. So I started by **auditing the existing booking flow** and **studying how other hotel websites** present information, room choices and costs.'},
      {id: 'business-problem', link: 'Business', h: 'The business problem'},
      {p: 'Mandala wanted to **grow revenue from direct bookings** on its website. The business and marketing teams asked for a booking flow that was **lean but still gave enough information** about each room type for guests to weigh their options.'},
      {small: 'The challenge was to make choosing and booking a room easier, while keeping the information guests need to decide clear.'}
    ]},
    {group: 'Role', label: '(03) Role', blocks: [
      {id: 'role', link: 'The only designer on the project', p: 'I was **the only Product Designer** on the project, responsible for the booking flow **from analysis to the finished design and handoff** to the developer. I worked with **Marketing** to agree on the business requirements, the scope of work for the **2 weeks** and how it would be rolled out.'},
      {p: 'Within those 2 weeks, I decided **how to organise the information, how to present the room types and where to show the total cost**, so that guests could easily keep track of their choices while booking.'}
    ]},
    {group: 'Solution', label: '(04) Solution', rule: true, blocks: [
      {id: 'competitors', link: 'What competitors do', h: 'Before designing, I looked at how three other hotel websites handle booking'},
      {p: 'With no data or interviews with Mandala guests, I tried **booking the same trip myself** on three websites: **Vinpearl, Mường Thanh and Wink Hotels**, from choosing a room to payment. Each one slowed guests down in its own way, such as **a total that rose partway through**, or **asking a child’s age too late**.'},
      {more: 'See the full analysis of all three websites', href: '/research/hotel-booking'},
      {id: 'prototype', link: 'Interactive prototype', p: 'I redesigned the hotel detail page and room selection around the information guests need to decide: **the total cost** of their current choice, the details that help them **compare room types**, and **the number of guests**. Everything else is **arranged by context**, so guests reach what they need without having to process it all at once.'},
      {p: 'So that everyone could judge the flow by actually using it, I built **an interactive prototype with Claude Code**, covering these states: **no room selected, a room selected and one child added**. The prototype was **handed to the developer as a reference** and **sent to Mandala to try**, so that all sides could review an experience they could interact with instead of relying on static images.'},
      {id: 'responsive', link: 'Responsive', h: 'Responsive'},
      {p: '**On a phone**, the rooms are listed in **a single column** that is easy to read while scrolling. Each card still **holds the essential information**. After choosing a room, guests can **open the booking panel from the bottom of the screen** to check their dates, number of guests and total.'},
      {p: '**On a computer**, the room list and the booking panel sit **side by side**. The “Your booking” panel **stays in place while guests scroll** the list, so the total is always easy to see. When they add a room, the total **updates right away**.'},
      {p: 'Although the layouts differ, both versions follow the same principle: **the essential room information is always clear and the total is always easy to follow**.'}
    ]},
    {group: 'Design decisions', label: '(05) Design decisions', rule: true, blocks: [
      {label: 'Decision 01'},
      {id: 'decision-1', number: '01', link: 'The total always in sight', h: 'Guests need to know the total before the last step'},
      {list: [
        'The price on each room card **already includes taxes and fees**, and is repeated in the “Your booking” panel, which **stays in place while guests scroll the list**.',
        'When guests add a room or change their dates, **the total updates right away**. While no room is selected, the booking button **is locked** and the panel tells guests to choose a room first.'
      ]},
      {media: 'decision1', alt: 'The booking panel stays in place, and the total changes with the rooms and the dates'},
      {label: 'Decision 02'},
      {id: 'decision-2', number: '02', link: 'Comparing rooms on one kind of card', h: 'Eleven room types with similar names make the differences hard to see'},
      {list: [
        'Each card keeps **bed type, capacity, size and price in the same position**, so guests can compare at a glance. Further description **sits behind** a “View room details” link.',
        'Guests can **filter by room type and sort by price** to narrow the list to a few options, then choose a room right on its card.'
      ]},
      {media: 'decision2', alt: 'Filtering down to three room types, sorting by price and choosing a room on its card'},
      {label: 'Decision 03'},
      {id: 'decision-3', number: '03', link: 'Guests split by room', h: 'Families booking several rooms need to know who stays where'},
      {list: [
        'The number of guests entered in the search bar **is filled in when a room is chosen**. If they add a room for the grandparents, guests set the adults and children **for that room alone**.',
        'Once a room is full, **the button to add guests is locked**, so guests know right away whether it fits the family.'
      ]},
      {media: 'decision3', alt: 'Setting the number of adults and children for each room in the booking panel'},
      {label: 'Decision 04'},
      {id: 'decision-4', number: '04', link: 'Reviewing before paying', h: 'The rate is non-refundable, so guests need to review before they pay'},
      {list: [
        'I made **Confirmation a separate step before Payment**. When guests go back to edit, **everything they entered is still there**.',
        'The cancellation policy sits in this step, and guests **have to agree to it before going on**. If they miss a required item, **the error appears right at that item**.'
      ]},
      {media: 'decision4', alt: 'A guest reviews the details, edits a special request and agrees to the cancellation policy'},
      {label: 'Decision 05'},
      {id: 'decision-5', number: '05', link: 'Holding the room during payment', h: 'When a payment fails, guests need to know if the room is still held'},
      {list: [
        'The payment step has **a 15-minute countdown for the room hold**, so guests know how much time they have left.',
        'If the payment fails, the screen **says clearly that the room is still held** and lets guests try again or change the method. Once it is done, they see **a booking code** with the details of their stay.'
      ]},
      {media: 'decision5', alt: 'A payment fails, the guest tries again while the room is held and gets a booking code'},
      {label: 'Decision 06'},
      {id: 'decision-6', number: '06', link: 'Everything on a phone screen', h: 'On a phone, each screen still holds enough to decide'},
      {p: 'The screen is smaller, but guests **weigh up just as much**. I did not cut information, I **rearranged it so that each step fits on one screen**.'},
      {tabs: [
        {name: 'Room card', media: 'mobile1', alt: 'Scrolling the room list on a phone, each card fits on one screen', notes: [
          ['One card, one screen', 'Photo, bed type, capacity, size and price are **all visible** without opening another page.'],
          ['One column', 'Cards stack in **the same order of information**, so guests can still compare as they scroll.'],
          ['Choose on the card', 'The button to add a room **sits by the price**, on the same screen as the room details.']
        ]},
        {name: 'Total', media: 'mobile2', alt: 'Adding two rooms changes the total at the bottom of the screen, then the booking panel opens', notes: [
          ['Always at the bottom', 'The booking panel shrinks to a bar with **the number of rooms, the nights and the total**.'],
          ['Updates with each room', 'Guests see the new total **without leaving the list**.'],
          ['Tap for details', 'The panel opens from the bottom with **the dates, each room, the guests and the total**.']
        ]},
        {name: 'Dates, guests, filters', media: 'mobile3', alt: 'Choosing dates, adding a child and filtering room types on a phone', notes: [
          ['Opens from the bottom', 'The calendar, guests and filters share **one kind of panel**, within reach of the thumb.'],
          ['Every option in view', 'The calendar shows **two full months** and the filter **all 11 room types** on one screen.'],
          ['The choice stays visible', 'The dates and number of guests **stay at the top** while scrolling.']
        ]},
        {name: 'Payment', media: 'mobile4', alt: 'Reviewing the booking, paying by QR code and getting a booking code on a phone', notes: [
          ['The total on top of each step', 'The summary **folds into one line**. A tap shows the details of the booking.'],
          ['What matters comes first', 'The time the room is held and the ways to pay are **on the first screen**.'],
          ['Always know the step', 'The progress bar names **only the current step**, to fit the width.']
        ]}
      ], title: 'The screens on a phone'}
    ]},
    {group: 'Results', label: '(06) Results', rule: true, blocks: [
      {id: 'result', link: 'Website revenue up 20%', h: 'Website booking revenue rose by 20%'},
      {p: 'This is the increase since the new website launched in **August 2026**, compared with **the earlier months of the year**.'},
      {numbers: [['+20%', 'Revenue from guests booking on the website']],
        note: 'Figure provided by Mandala’s Marketing team.'},
      {id: 'changes', link: 'What changed', h: 'What changed'},
      {list: [
        '**The total from the start**: Prices include taxes and fees, and the total always sits next to the room list.',
        '**The right room, more easily**: Every room type uses the same kind of card, and guests split their group by room as they choose.',
        '**Confidence when paying**: Guests review their details and the cancellation policy first, then pay while the room is held.'
      ]},
      {p: 'The 20% comes from bookings that were **paid for**, and the travel season played a part too. With more time, I would go on to:'},
      {list: [
        '**Measure each step from choosing a room to payment**, to see where most guests leave and fix that very step.',
        '**Remind guests to come back and finish their booking**, since many families book over several days, to keep the bookings left halfway.',
        '**A/B test how prices and the cancellation policy are shown**, to learn which version gets more guests to pay.'
      ]},
      {before: 'Rooms can be booked at: ', more: 'mandalahotels.com.vn/en', href: 'https://mandalahotels.com.vn/en'}
    ]}
  ]
};

/*
 * The case study of Lotus Xpert, Figma frame 1323:56, in both languages. **bold** works in every text.
 * The summary opens from the button that stays on the screen; it says again, in short, what the text says:
 * a few sentences for each section, in the order of the sections, or a list of points in place of one text.
 *
 * A section: `group` is its name in the contents, `label` the line above it, `rule` a line over it.
 * Its blocks: {h} title, {sub} small title, {p}, {list}, {quote}, {small} a quote in the size of a small title, {label},
 * {media, caption} one of MEDIA, {wireframe}, {numbers, note}. A block with `id` and `link` stands in the contents.
 */
const folder = '/work/lotus-xpert/';

/* Each picture is there in the widths of `widths`, of which the browser takes the one that fits the screen; the largest is that of
   the original. A video plays in place of its picture, and has a smaller copy for phones. */
const picture = (name, widths, height, more) => ({
  src: `${folder}${name}-${widths.at(-1)}.webp`, srcSet: widths.map(width => `${folder}${name}-${width}.webp ${width}w`).join(', '),
  small: `${folder}${name}-${widths[0]}.webp`, width: widths.at(-1), height, ...more
});
const film = (name, width, height) => picture(name, [1080, width], height, {video: `${folder}${name}.mp4`, smallVideo: `${folder}${name}-small.mp4`, framed: true});
export const MEDIA = {
  cover: picture('cover', [1280, 1920, 2880], 1424),
  smartHotel: film('smart-hotel', 1920, 1172),
  feedback: picture('feedback', [1080, 2302], 1457, {framed: true}),
  feedbackEn: picture('feedback-en', [1080, 2302], 1457, {framed: true}),   // the same sheet, translated cell by cell
  frontDesk: picture('front-desk', [1080, 1920], 1173),
  decision1: film('decision-1', 1922, 1200),
  decision2: film('decision-2', 1922, 1200),
  decision3: film('decision-3', 1922, 1200),
  decision4: film('decision-4', 1922, 1200)
};

export const vi = {
  lead: 'Thiết kế lại danh sách đặt phòng cho nhân viên vận hành khách sạn',
  cover: 'Danh sách đặt phòng của Lotus Xpert trên màn hình máy tính',
  facts: [['Vai trò', 'Product Designer'], ['Nền tảng', 'Web Dashboard'], ['Thời gian', '6 tháng'], ['Kỹ năng', 'Nghiên cứu, phân tích nghiệp vụ, thiết kế giao diện']],
  summary: [
    'Smart Hotel được nâng cấp thành Lotus Xpert, và tôi thiết kế lại màn hình danh sách đặt phòng. Màn hình cũ dồn nhiều bộ lọc và nút bấm cùng lúc, nên lễ tân phải **dò từng dòng** trong khi khách đứng chờ.',
    'Để nhận phòng cho khách, lễ tân phải **mở nhiều cửa sổ** mới đối chiếu đủ thông tin. Người mới thường cần **ít nhất bốn tháng** để dùng thạo, khách sạn vì thế tốn thêm công đào tạo và kèm việc.',
    'Cả sản phẩm chỉ có **mình tôi làm thiết kế**. Tôi **đến tận quầy** xem nhân viên làm việc, và cùng BA, đội phát triển rà lại cách họ dùng danh sách trong ca.',
    'Trước khi làm giao diện hoàn chỉnh, tôi dùng Claude dựng một **wireframe bấm được** để đội phát triển thử từng tình huống. Đó chỉ là bản nháp. Luồng thao tác được chốt từ **những gì tôi thấy ở quầy** và trao đổi với đội.',
    [
      '**Dễ đọc và đối chiếu**: Mã đặt phòng và tên khách đứng yên khi cuộn ngang. Thao tác chung nằm trên thanh công cụ, thao tác của từng lượt đặt nằm ở cuối dòng.',
      '**Tìm đúng khách trùng tên**: Ô tìm kiếm nằm ngay trên bảng và là bước đầu tiên. Nếu nhiều khách trùng tên, lễ tân lọc thêm theo ngày đến, ngày đi.',
      '**Biết ai sắp đến, ai sắp trả phòng**: Bộ lọc trạng thái nằm ngay trên bảng, lễ tân chỉ xem nhóm khách cần xử lý trong ca, không phải đọc từng dòng.',
      '**Mỗi bộ phận tự chọn cột**: Bảng có sẵn chín cột chung cho dễ đọc, bộ phận nào cần thêm thông tin gì thì tự thêm cột đó.'
    ],
    'Sự hài lòng của nhân viên đạt **90%**, và **4/5** khách sạn đã triển khai. Chi phí đào tạo ước tính tiết kiệm được **500 triệu đồng** mỗi năm.',
    'Phải xem đội vận hành làm việc, tôi mới hiểu vì sao **một số bước cần giữ lại**. Còn khi muốn sửa một thành phần, tôi nói rõ vấn đề mình thấy rồi **cùng cả đội xem lại** tình huống sử dụng.'
  ],
  sections: [
    {group: 'Tổng quan', label: '(01) Tổng quan', blocks: [
      {id: 'context', link: 'Bối cảnh dự án', sub: 'Lễ tân phải dò từng dòng để biết bước tiếp theo'},
      {p: 'Trên Smart Hotel, **nhiều bộ lọc xuất hiện cùng lúc và các nút thao tác nổi bật ngang nhau**. Khi khách đang chờ ở quầy, lễ tân phải tự chọn tiêu chí, dò trạng thái từng dòng rồi mới tìm được nút cần bấm.'},
      {p: 'Theo phản hồi tôi nhận được, 80% nhân viên được đào tạo trong hai tuần hoặc ít hơn. Quản lý cho biết **lễ tân mới thường cần ít nhất bốn tháng để dùng phần mềm thành thạo**. Trong thời gian đó, họ đã trực quầy và vẫn cần đồng nghiệp hỗ trợ khi gặp tình huống chưa quen.'},
      {p: 'Khi nâng cấp Smart Hotel thành Lotus Xpert, tôi cùng BA rà soát các tác vụ trong ca để xác định phần nào của Reservation List cần làm lại trước.'},
      {id: 'users', link: 'Ai dùng sản phẩm', sub: 'Ai dùng danh sách đặt phòng?'},
      {p: '**Lễ tân** dùng danh sách để tra cứu và xử lý lượt đặt. **Thu ngân, buồng phòng, kế toán và nhà hàng** cũng xem thông tin tại đây, tùy theo công việc của từng bộ phận.'},
      {media: 'smartHotel', caption: 'Màn hình Reservation List trên Smart Hotel'}
    ]},
    {group: 'Thử thách', label: '(02) Thử thách', blocks: [
      {id: 'user-problem', link: 'Người dùng', h: 'Vấn đề người dùng'},
      {p: 'Khi khách đến nhận phòng, lễ tân phải đối chiếu thông tin khách và kiểm tra trạng thái phòng. Vì **thông tin cần thiết nằm ở nhiều màn hình và cửa sổ**, họ phải mở từng chỗ để kiểm tra rồi quay lại danh sách mới tiếp tục được.'},
      {p: 'Với nhân viên mới, khó khăn nằm ở việc vừa học quy trình nghiệp vụ, vừa **phải nhớ xem thông tin ở đâu và thao tác theo thứ tự nào** trên phần mềm. Chẳng hạn, nếu tên người đến nhận phòng khác với tên người đặt, họ cần biết tìm thông tin ở đâu để đối chiếu và xác định bước tiếp theo trong khi khách đang chờ tại quầy.'},
      {small: 'Khi bắt đầu dự án, tôi đọc các phản hồi mà đội phát triển đã tập hợp trong Google Sheets.'},
      {list: [
        'Nhân viên **khó biết họ đang ở đâu** khi chuyển qua lại giữa các màn hình.',
        'Giao diện **thiếu nhất quán**, khiến cách thao tác giữa các màn hình khó đoán.',
        '**Bảng tải chậm, khó lọc và khó đọc** khi có nhiều dữ liệu.'
      ]},
      {media: 'feedback', alt: 'Bảng tính Google Sheets tập hợp phản hồi của nhân viên về phần mềm'},
      {id: 'business-problem', link: 'Kinh doanh', h: 'Vấn đề kinh doanh'},
      {p: 'Lễ tân mới thường cần **ít nhất bốn tháng để dùng phần mềm thành thạo**, dù phần lớn chỉ được đào tạo trong hai tuần hoặc ít hơn. Trong thời gian đó họ vẫn trực quầy và cần đồng nghiệp hỗ trợ, nên khách sạn tốn thêm công đào tạo và kèm việc. Mục tiêu của tôi là làm màn hình dễ hiểu hơn để **rút ngắn thời gian làm quen**.'}
    ]},
    {group: 'Vai trò', label: '(03) Vai trò', blocks: [
      {id: 'role', link: 'Là thiết kế duy nhất trong phòng', quote: 'Tôi là nhà thiết kế duy nhất của sản phẩm, phụ trách các quyết định thiết kế từ phân tích nghiệp vụ đến bàn giao.'},
      {p: 'Tôi cùng BA và đội phát triển rà soát cách nhân viên dùng Reservation List trong ca. Hai việc tôi ưu tiên trên wireframe là **tìm đúng một lượt đặt và xem nhóm lượt đặt cần xử lý**.'},
      {p: 'Tôi trực tiếp đến khách sạn để quan sát những khó khăn nhân viên gặp phải khi sử dụng phần mềm tại quầy.'},
      {media: 'frontDesk', caption: 'Ảnh: lễ tân thao tác tại quầy'},
      {h: 'Khó khăn của đội vận hành tại quầy'},
      {list: [
        '**Tìm đúng lượt đặt phòng**: Lễ tân thường bắt đầu bằng tên hoặc mã đặt phòng. Nhiều bộ lọc cùng xuất hiện khiến họ phải chọn tiêu chí trước khi có thể tìm.',
        '**Rà soát khách sắp đến hoặc sắp trả phòng**: Trạng thái thiếu điểm nhấn trên bảng nên lễ tân phải đọc từng dòng để xác định lượt nào cần xử lý.',
        '**Kiểm tra thông tin trước khi nhận phòng**: Sau khi tìm đúng lượt đặt, lễ tân vẫn phải mở thêm cửa sổ để kiểm tra thông tin rồi quay lại bảng.'
      ]}
    ]},
    {group: 'Giải pháp', label: '(04) Giải pháp', rule: true, blocks: [
      {id: 'wireframe', link: 'Thao tác trên wireframe', h: 'Thiết kế lại Reservation List theo nhu cầu vận hành trong ca'},
      {p: 'Tôi dùng Claude để dựng wireframe tương tác cho hai tác vụ: **tra cứu một lượt đặt và lọc danh sách theo trạng thái**. Nhờ vậy, đội phát triển có thể bấm thử từng tình huống trước khi tôi làm giao diện hoàn chỉnh. Tôi xem bản AI dựng là bản nháp để thảo luận, còn **quyết định về luồng dựa trên những gì tôi quan sát tại quầy** và trao đổi với đội phát triển.'},
      {p: 'Tôi cùng đội phát triển đi qua từng tình huống trên wireframe để thống nhất cách xử lý. Từ đó, tôi xác định **thông tin nào cần hiện trước, bộ lọc nào cần dễ tìm và thao tác nào cần đặt ngay trên bảng**.'},
      {p: 'Khi đã chốt luồng, tôi dùng màu sắc, kiểu chữ và các thành phần của Lotus Xpert để hoàn thiện giao diện.'},
      {wireframe: {
        title: 'Wireframe của danh sách đặt phòng', why: 'Vì sao đặt ở đây', again: 'Làm lại', step: 'Bước',
        notes: [
          ['Ô tìm kiếm', 'Lễ tân thường bắt đầu bằng tên hoặc mã đặt phòng, nên tìm kiếm là bước đầu tiên.'],
          ['Bộ lọc trạng thái', 'Nằm ngay trên bảng để lễ tân xem đúng nhóm khách cần xử lý, không phải đọc từng dòng.'],
          ['Cột ghim', 'Mã đặt phòng và tên khách đứng yên khi cuộn ngang, để lễ tân giữ đúng dòng đang đối chiếu.'],
          ['Nút thao tác', 'Thao tác chung nằm trên thanh công cụ, thao tác của từng lượt đặt nằm ở cuối dòng.']
        ],
        tries: [
          {name: 'Tìm khách trùng tên', steps: [
            'Khách tên Trần Hải Yến đến quầy trả phòng. Bấm vào ô tìm kiếm để gõ tên khách.',
            'Có ba lượt đặt trùng tên. Mở Advanced Search để lọc thêm theo ngày.',
            'Khách trả phòng hôm nay. Chọn ngày đi 18/09/2025.',
            'Chỉ còn một lượt đặt. Đối chiếu mã đặt phòng với khách rồi chọn dòng này.',
            'Đã chọn đúng lượt đặt. Bấm Check Out để xác nhận trả phòng.',
            'Xong. Lượt đặt chuyển sang Checked Out.'
          ]},
          {name: 'Xem khách sắp đến', steps: [
            'Lễ tân chuẩn bị đón khách trong ca. Bấm Due In trên bảng.',
            'Bảng chỉ còn khách sắp đến. Khách Lê Quốc Dũng vừa tới quầy, chọn dòng của khách.',
            'Số phòng và trạng thái buồng phòng nằm cạnh nhau, phòng 305 đã được kiểm tra. Bấm Check In.',
            'Xong. Lượt đặt chuyển sang In House, danh sách còn bốn khách sắp đến.'
          ]}
        ]
      }}
    ]},
    {group: 'Quyết định thiết kế', label: '(05) Quyết định thiết kế', rule: true, blocks: [
      {label: 'Quyết định 01'},
      {id: 'decision-1', number: '01', link: 'Dễ đọc và đối chiếu trên bảng', h: 'Làm mới giao diện để thông tin rõ ràng hơn và thao tác dễ tìm hơn'},
      {list: [
        '**Ô Checkbox, mã đặt phòng và tên khách được ghim khi cuộn ngang** để lễ tân giữ đúng dòng đang đối chiếu.',
        '**Số phòng và trạng thái buồng phòng hiển thị cạnh nhau**. Tên khách, tên công ty và ghi chú dài được rút gọn trong bảng và hiện đầy đủ khi rê chuột. Cột #Guest có chú giải số người lớn và trẻ em.',
        'Các thao tác thường dùng như Add, Check In và Check Out nằm trên thanh công cụ. Các thao tác dành cho từng lượt đặt, như Change Room, **nằm trong menu Action của dòng tương ứng**.',
        'Trên Smart Hotel, các nút thao tác nổi bật ngang nhau nên lễ tân khó biết cần bấm nút nào. Vì vậy, tôi **tách thao tác chung và thao tác của từng lượt đặt** thành hai chỗ riêng.'
      ]},
      {media: 'decision1', alt: 'Danh sách đặt phòng mới, với các cột được ghim và thanh công cụ trên bảng'},
      {label: 'Quyết định 02'},
      {id: 'decision-2', number: '02', link: 'Tìm đúng lượt đặt khi khách trùng tên', h: 'Khách trùng tên khiến lễ tân khó xác định đúng lượt đặt'},
      {list: [
        'Đặt **Search ngay trên bảng** để lễ tân bắt đầu bằng tên khách. Khi nhiều lượt đặt trùng tên, họ có thể **lọc theo ngày đến và ngày đi** trong Advanced Search, rồi đối chiếu mã đặt phòng trước khi xác nhận trả phòng.',
        'Thay vì để lễ tân chọn tiêu chí giữa nhiều bộ lọc như Smart Hotel, tôi **đặt ô tìm kiếm làm bước đầu tiên**, vì họ thường bắt đầu bằng tên hoặc mã đặt phòng.'
      ]},
      {media: 'decision2', alt: 'Ô tìm kiếm nằm ngay trên bảng'},
      {label: 'Quyết định 03'},
      {id: 'decision-3', number: '03', link: 'Lọc khách sắp đến và sắp trả phòng', h: 'Trong ca, lễ tân cần biết khách nào sắp đến hoặc sắp trả phòng'},
      {list: [
        'Tôi **đặt bộ lọc trạng thái ngay trên bảng** để lễ tân xem ngay nhóm khách cần xử lý trong ca. Họ chọn Due In khi chuẩn bị đón khách hoặc Due Out khi rà soát khách sắp trả phòng. Sau khi xác nhận, lượt đặt chuyển sang In House hoặc Checked Out.',
        'Trên Smart Hotel, trạng thái thiếu điểm nhấn nên lễ tân phải đọc từng dòng. Tôi chọn lọc theo trạng thái để họ **chỉ cần xem đúng nhóm khách đang cần xử lý**.'
      ]},
      {media: 'decision3', alt: 'Thanh công cụ của bảng với Check In và Check Out'},
      {label: 'Quyết định 04'},
      {id: 'decision-4', number: '04', link: 'Tùy chỉnh cột theo công việc', h: 'Mỗi bộ phận cần xem những thông tin khác nhau trên cùng bảng'},
      {list: [
        'Tôi **giữ chín cột mặc định** để mọi bộ phận có sẵn thông tin chung khi mở danh sách.',
        'Với **Customise Columns**, họ có thể **tìm và thêm cột theo việc cần làm**. Chẳng hạn, lễ tân thêm Package khi đối chiếu gói dịch vụ hoặc Status khi cần xem trạng thái của từng lượt đặt.',
        'Nhân viên từng phản hồi bảng khó đọc khi có nhiều dữ liệu, nên tôi không hiện sẵn mọi cột mà **để mỗi bộ phận tự thêm cột họ cần**.'
      ]},
      {media: 'decision4', alt: 'Nút Customise Columns ở góc dưới bảng'}
    ]},
    {group: 'Kết quả', label: '(06) Kết quả', rule: true, blocks: [
      {id: 'result', link: 'Số liệu của dự án', h: 'Từ dò từng dòng đến thấy ngay việc cần làm'},
      {numbers: [['90%', 'Sự hài lòng nhân viên'], ['4/5', 'Khách sạn đã triển khai'], ['500 tr', 'Tiết kiệm chi phí đào tạo mỗi năm (ước tính)']],
        note: 'Số liệu nội bộ tôi nhận được trong dự án.'}
    ]},
    {group: 'Bài học', label: '(07) Bài học', rule: true, blocks: [
      {id: 'lessons', link: 'Những điều tôi đã học được', h: 'Những điều tôi đã học được'},
      {sub: 'Hiểu nghiệp vụ hệ thống trước khi thay đổi'},
      {p: 'Đội vận hành đã dùng phần mềm cũ nhiều năm và quen với thứ tự thao tác trong ca. Khi quan sát họ làm việc, tôi hiểu vì sao một số bước vẫn cần thiết, chẳng hạn như đối chiếu thông tin khách trước khi nhận phòng. Từ đó, tôi xác định được **thông tin nào cần ưu tiên trên giao diện và bước kiểm tra nào cần giữ lại**.'},
      {sub: 'Xây dựng lòng tin với đội nhóm'},
      {p: 'Khi đề xuất chỉnh sửa một thành phần, tôi **giải thích vấn đề mình quan sát được và cùng BA, đội phát triển xem lại các tình huống sử dụng** mà thiết kế hiện tại đang phục vụ. Việc này giúp chúng tôi hiểu vì sao thiết kế cũ được xây dựng như vậy và thống nhất phần nào cần thay đổi.'}
    ]}
  ]
};

export const en = {
  lead: 'Redesigning the reservation list for hotel operations staff',
  cover: 'The reservation list of Lotus Xpert on a desktop screen',
  facts: [['Role', 'Product Designer'], ['Platform', 'Web Dashboard'], ['Time', '6 months'], ['Skills', 'Research, workflow analysis, interface design']],
  summary: [
    'Smart Hotel was being upgraded to Lotus Xpert, and I redesigned its reservation list. The old screen showed so many filters and buttons at once that receptionists had to **scan row by row** while a guest stood waiting.',
    'Checking in one guest meant **opening several windows** to compare the details. New receptionists usually needed **at least four months** to get fluent, and the hotel spent extra effort training and supervising them.',
    'I was the **only designer** on the product. I **went to the front desk** to watch people work, and went over how they used the list during a shift with the BA and the development team.',
    'Before designing the full interface, I used Claude to build a **clickable wireframe** so the development team could try each situation. It was only a draft. The flow itself was settled by **what I saw at the desk** and by talking it through with the team.',
    [
      '**Easy to read and cross-check**: The reservation number and guest name stay in place when you scroll sideways. General actions sit on the toolbar, those of a single reservation at the end of its row.',
      '**The right guest when names match**: Search sits right on the table and is the first step. When several guests share a name, receptionists narrow them down by arrival and departure date.',
      '**Who is arriving, who is leaving**: Status filters sit right on the table, so receptionists see only the guests to handle in their shift instead of reading every row.',
      '**Columns for each department**: The table starts with nine shared columns to stay readable, and each department adds the ones it needs.'
    ],
    'Staff satisfaction reached **90%**, and **4 of 5** hotels have rolled it out. The estimated saving on training is **500 million VND** a year.',
    'I had to watch the operations team at work to understand why **some steps needed to stay**. And when I want to change a component, I explain the problem I saw and go back over how it is used **with the whole team**.'
  ],
  sections: [
    {group: 'Overview', label: '(01) Overview', blocks: [
      {id: 'context', link: 'Project context', sub: 'Receptionists had to scan row by row to find their next step'},
      {p: 'On Smart Hotel, **many filters appeared at once and every action button stood out equally**. With a guest waiting at the desk, receptionists had to pick a criterion, scan the status of each row and only then find the button they needed.'},
      {p: 'According to the feedback I received, 80% of staff were trained for two weeks or less. Managers said that **new receptionists usually needed at least four months to become fluent in the software**. During that time they were already on desk duty and still needed colleagues’ help with unfamiliar situations.'},
      {p: 'When Smart Hotel was upgraded to Lotus Xpert, the BA and I reviewed the tasks of a shift to decide which parts of the Reservation List to rework first.'},
      {id: 'users', link: 'Who uses it', sub: 'Who uses the reservation list?'},
      {p: '**Receptionists** use the list to look up and process reservations. **Cashiers, housekeeping, accounting and the restaurant** also check information here, depending on the work of each department.'},
      {media: 'smartHotel', caption: 'The Reservation List screen on Smart Hotel'}
    ]},
    {group: 'Challenge', label: '(02) Challenge', blocks: [
      {id: 'user-problem', link: 'Users', h: 'The user problem'},
      {p: 'When a guest arrives to check in, the receptionist has to verify the guest’s details and check the room status. Because **the information they need sits on several screens and windows**, they had to open each one to check, then return to the list before they could go on.'},
      {p: 'For new staff, the difficulty was learning the hotel’s procedures while also **having to remember where to look and in which order to act** in the software. For example, if the name of the arriving guest differs from the name on the booking, they need to know where to find the details to compare and what to do next, all while the guest is waiting at the desk.'},
      {small: 'At the start of the project, I read the feedback the development team had collected in Google Sheets.'},
      {list: [
        'Staff **found it hard to tell where they were** when moving between screens.',
        'The interface was **inconsistent**, so how to act from one screen to the next was hard to predict.',
        '**Tables loaded slowly and were hard to filter and read** when there was a lot of data.'
      ]},
      {media: 'feedbackEn', alt: 'A Google Sheets file with staff feedback on the software', caption: 'Staff feedback, translated from Vietnamese'},
      {id: 'business-problem', link: 'Business', h: 'The business problem'},
      {p: 'New receptionists usually needed **at least four months to become fluent in the software**, although most were trained for two weeks or less. During that time they were still on desk duty and needed colleagues’ help, so the hotel spent more effort on training and supervision. My goal was to make the screen easier to understand and **shorten the time it takes to get used to it**.'}
    ]},
    {group: 'Role', label: '(03) Role', blocks: [
      {id: 'role', link: 'The only designer in the room', quote: 'I was the product’s only designer, responsible for design decisions from workflow analysis to handoff.'},
      {p: 'With the BA and the development team, I reviewed how staff used the Reservation List during a shift. The two tasks I prioritised in the wireframe were **finding the right reservation and seeing the group of reservations that need handling**.'},
      {p: 'I went to the hotel in person to observe the difficulties staff ran into when using the software at the desk.'},
      {media: 'frontDesk', caption: 'Photo: receptionists at work at the front desk'},
      {h: 'What the operations team struggled with at the desk'},
      {list: [
        '**Finding the right reservation**: Receptionists usually start with a name or a reservation number. With many filters shown at once, they had to choose a criterion before they could search.',
        '**Reviewing guests about to arrive or check out**: Statuses did not stand out on the table, so receptionists had to read each row to see which ones needed handling.',
        '**Checking details before check-in**: Once they had found the right reservation, receptionists still had to open more windows to check details, then return to the table.'
      ]}
    ]},
    {group: 'Solution', label: '(04) Solution', rule: true, blocks: [
      {id: 'wireframe', link: 'Trying it as a wireframe', h: 'Redesigning the Reservation List around the needs of a shift'},
      {p: 'I used Claude to build an interactive wireframe for two tasks: **looking up a reservation and filtering the list by status**. This let the development team click through each situation before I designed the full interface. I treated what the AI built as a draft for discussion, while **decisions about the flow were based on what I observed at the desk** and on discussions with the development team.'},
      {p: 'The development team and I went through each situation on the wireframe to agree on how to handle it. From there, I determined **which information should come first, which filters should be easy to find and which actions belong right on the table**.'},
      {p: 'Once the flow was settled, I used the colours, typography and components of Lotus Xpert to complete the interface.'},
      {wireframe: {
        title: 'Wireframe of the reservation list', why: 'Why it sits here', again: 'Start over', step: 'Step',
        notes: [
          ['Search box', 'Receptionists usually start with a name or a reservation number, so search is the first step.'],
          ['Status filters', 'Right on the table, so receptionists see the guests that need handling without reading every row.'],
          ['Pinned columns', 'Reservation number and guest name stay in place when scrolling sideways, to keep to the row being checked.'],
          ['Action buttons', 'General actions sit on the toolbar, those of a single reservation at the end of its row.']
        ],
        tries: [
          {name: 'Find the right guest by name', steps: [
            'A guest named Trần Hải Yến is at the desk to check out. Press the search box to type the name.',
            'Three reservations share the name. Open Advanced Search to narrow them down by date.',
            'The guest is leaving today. Choose the departure date 18/09/2025.',
            'One reservation is left. Check its number with the guest, then select the row.',
            'The right reservation is selected. Press Check Out to confirm.',
            'Done. The reservation moves to Checked Out.'
          ]},
          {name: 'See who is arriving', steps: [
            'The receptionist is preparing for arrivals. Press Due In above the table.',
            'Only guests due to arrive are left. Lê Quốc Dũng has just reached the desk, so select that row.',
            'Room number and housekeeping status sit side by side, and room 305 has been inspected. Press Check In.',
            'Done. The reservation moves to In House, and four guests are still due to arrive.'
          ]}
        ]
      }}
    ]},
    {group: 'Design decisions', label: '(05) Design decisions', rule: true, blocks: [
      {label: 'Decision 01'},
      {id: 'decision-1', number: '01', link: 'Easy to read and cross-check', h: 'A refreshed interface with clearer information and actions that are easier to find'},
      {list: [
        '**The checkbox, reservation number and guest name stay pinned when scrolling sideways**, so receptionists keep to the row they are checking.',
        '**Room number and housekeeping status are shown side by side**. Long guest names, company names and notes are shortened in the table and shown in full on hover. The #Guest column has a legend for the number of adults and children.',
        'Common actions such as Add, Check In and Check Out sit on the toolbar. Actions for a single reservation, such as Change Room, **sit in the Action menu of its row**.',
        'On Smart Hotel, all action buttons stood out equally, so receptionists found it hard to know which one to press. That is why I **separated general actions from those of a single reservation** into two places.'
      ]},
      {media: 'decision1', alt: 'The new reservation list, with pinned columns and a toolbar on the table'},
      {label: 'Decision 02'},
      {id: 'decision-2', number: '02', link: 'The right guest when names match', h: 'Guests with the same name made it hard to identify the right reservation'},
      {list: [
        'I put **Search right on the table** so receptionists can start with the guest’s name. When several reservations share a name, they can **filter by arrival and departure date** in Advanced Search, then check the reservation number before confirming check-out.',
        'Instead of making receptionists choose among many filters as Smart Hotel did, I **made the search box the first step**, because they usually start with a name or a reservation number.'
      ]},
      {media: 'decision2', alt: 'The search box right above the table'},
      {label: 'Decision 03'},
      {id: 'decision-3', number: '03', link: 'Guests due in and due out', h: 'During a shift, receptionists need to know who is about to arrive or check out'},
      {list: [
        'I **put the status filters right on the table** so receptionists can immediately see the guests to handle in their shift. They choose Due In when preparing for arrivals, or Due Out when reviewing guests about to check out. Once confirmed, the reservation moves to In House or Checked Out.',
        'On Smart Hotel, statuses did not stand out, so receptionists had to read each row. I chose filtering by status so that they **only need to look at the group of guests that needs handling**.'
      ]},
      {media: 'decision3', alt: 'The toolbar of the table with Check In and Check Out'},
      {label: 'Decision 04'},
      {id: 'decision-4', number: '04', link: 'Columns that fit the work', h: 'Each department needs different information from the same table'},
      {list: [
        'I **kept nine default columns** so every department has the shared information when opening the list.',
        'With **Customise Columns**, they can **find and add columns for the task at hand**. For example, receptionists add Package when checking a service package, or Status when they need the status of each reservation.',
        'Staff had said that the table was hard to read with a lot of data, so rather than showing every column I **let each department add the ones it needs**.'
      ]},
      {media: 'decision4', alt: 'The Customise Columns button at the bottom of the table'}
    ]},
    {group: 'Result', label: '(06) Result', rule: true, blocks: [
      {id: 'result', link: 'Project numbers', h: 'From scanning row by row to seeing at once what needs doing'},
      {numbers: [['90%', 'Staff satisfaction'], ['4/5', 'Hotels rolled out'], ['500M', 'VND saved on training each year (estimate)']],
        note: 'Internal figures I was given during the project.'}
    ]},
    {group: 'Lessons', label: '(07) Lessons', rule: true, blocks: [
      {id: 'lessons', link: 'What I learned', h: 'What I learned'},
      {sub: 'Understand how the system is used before changing it'},
      {p: 'The operations team had used the old software for years and was used to the order of actions in a shift. Watching them work, I understood why some steps were still necessary, such as verifying guest details before check-in. From there, I could determine **which information the interface should prioritise and which checks had to stay**.'},
      {sub: 'Build trust with the team'},
      {p: 'When I proposed changing a component, I **explained the problem I had observed and, with the BA and the development team, went back over the situations** the current design was serving. This helped us understand why the old design was built that way and agree on what needed to change.'}
    ]}
  ]
};

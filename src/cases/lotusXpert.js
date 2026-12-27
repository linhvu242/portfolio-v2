/*
 * The case study of Lotus Xpert, Figma frame 1323:56, in both languages. **bold** works in every text.
 * The summary opens from the button that stays on the screen; it says again, in short, what the text says:
 * for each section its main points, which open under the name of the section.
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
    ['Trên Smart Hotel, bộ lọc và nút bấm dồn dập nên lễ tân **phải dò từng dòng** mới biết bước tiếp theo.', 'Danh sách đặt phòng phục vụ **lễ tân, thu ngân, buồng phòng, kế toán và nhà hàng**.'],
    ['Thông tin **nằm rải ở nhiều màn hình và cửa sổ**, phải mở từng chỗ để đối chiếu.', 'Nhân viên khó biết đang ở đâu, giao diện thiếu nhất quán, **bảng tải chậm và khó đọc**.', 'Lễ tân mới cần **ít nhất bốn tháng** để dùng thành thạo, khách sạn tốn thêm công đào tạo.'],
    ['Tôi là **nhà thiết kế duy nhất** của sản phẩm, từ phân tích nghiệp vụ đến bàn giao.', 'Tôi **đến khách sạn quan sát** nhân viên làm việc tại quầy và rà soát nghiệp vụ cùng BA.'],
    ['Dùng Claude dựng **wireframe tương tác** để đội phát triển bấm thử trước khi làm giao diện hoàn chỉnh.', 'Bản AI dựng chỉ là bản nháp. **Quyết định về luồng** dựa trên những gì tôi quan sát tại quầy.'],
    ['**Dễ đối chiếu:** ghim mã đặt phòng và tên khách khi cuộn ngang, tách thao tác chung khỏi thao tác của từng lượt đặt.', '**Dễ tìm:** đặt ô tìm kiếm ngay trên bảng, lọc thêm theo ngày khi khách trùng tên.', '**Dễ lọc:** bộ lọc trạng thái nằm trên bảng để thấy ngay khách sắp đến hoặc sắp trả phòng.', '**Dễ tùy chỉnh:** giữ chín cột mặc định, mỗi bộ phận tự thêm cột họ cần.'],
    ['**90%** sự hài lòng nhân viên.', '**4/5** khách sạn đã triển khai.', 'Ước tính tiết kiệm **500 triệu đồng** chi phí đào tạo mỗi năm.'],
    ['**Hiểu nghiệp vụ trước khi thay đổi**, để biết bước kiểm tra nào cần giữ lại.', '**Xây dựng lòng tin với đội nhóm** bằng cách giải thích vấn đề và cùng xem lại tình huống sử dụng.']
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
        page: 'wireframe.html', title: 'Wireframe tương tác của danh sách đặt phòng', close: 'Đóng hướng dẫn',
        guides: [
          ['Tra cứu đặt phòng', 'Tìm đúng lượt đặt bằng thông tin sẵn có, chẳng hạn tên khách hoặc mã đặt phòng.'],
          ['Lọc loại khách và trạng thái đặt phòng', 'Lọc theo Walk in, Group hoặc trạng thái đặt phòng để nhanh chóng thu hẹp danh sách.'],
          ['Thao tác nhanh', 'Sử dụng nhóm công cụ để thêm mới, in, sao chép hoặc xử lý đặt phòng đang chọn.'],
          ['Thao tác theo từng dòng', 'Mở menu Action để xem và thực hiện các thao tác dành riêng cho từng lượt đặt.'],
          ['Tuỳ chỉnh bảng', 'Bật, ẩn hoặc sắp xếp lại các cột để danh sách phù hợp với công việc của bạn.']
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
    ['On Smart Hotel, filters and buttons all competed for attention, so receptionists **had to scan row by row** to find their next step.', 'The reservation list serves **reception, cashiers, housekeeping, accounting and the restaurant**.'],
    ['Information **sat on several screens and windows**, each opened in turn to cross-check.', 'Staff found it hard to tell where they were, the interface was inconsistent, and **tables were slow and hard to read**.', 'New receptionists needed **at least four months** to become fluent, which cost the hotel more training.'],
    ['I was the product’s **only designer**, from workflow analysis to handoff.', 'I **went to the hotel to observe** staff at the desk and reviewed the workflows with the BA.'],
    ['I used Claude to build an **interactive wireframe** the development team could click through before I designed the full interface.', 'What the AI built was only a draft. **Decisions about the flow** came from what I observed at the desk.'],
    ['**Easy to cross-check:** the reservation number and guest name stay pinned when scrolling sideways, and general actions are separate from those of a single reservation.', '**Easy to find:** search sits right on the table, with dates to narrow it down when names match.', '**Easy to filter:** status filters on the table show at once who is about to arrive or check out.', '**Easy to adapt:** nine default columns, and each department adds the ones it needs.'],
    ['**90%** staff satisfaction.', '**4 of 5** hotels rolled out.', 'An estimated **500 million VND** saved on training each year.'],
    ['**Understand how the system is used before changing it**, to know which checks have to stay.', '**Build trust with the team** by explaining the problem and going back over the situations together.']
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
        page: 'wireframe-en.html', title: 'Interactive wireframe of the reservation list', close: 'Close the guide',
        guides: [
          ['Look up a reservation', 'Find the right reservation with the information at hand, such as the guest’s name or the reservation number.'],
          ['Filter by guest type and status', 'Filter by Walk in, Group or reservation status to narrow the list down quickly.'],
          ['Quick actions', 'Use the tools to add, print, copy or process the selected reservation.'],
          ['Actions for each row', 'Open the Action menu to see and carry out the actions for a single reservation.'],
          ['Customise the table', 'Show, hide or reorder columns so that the list fits your work.']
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

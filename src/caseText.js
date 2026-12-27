/* The words around every case study, and what a part that is not written yet says in its place (`ask`). */
export const CASE_TEXT = {
  en: {
    back: 'All works',
    summary: 'Summary',
    summarize: 'Quick summary',
    contents: 'Contents',
    next: 'Next project',
    sample: 'Sample',
    facts: {role: 'Role', time: 'Time', platform: 'Platform', team: 'Team'},
    points: {problem: 'Problem', role: 'What I did', solution: 'Solution', result: 'Result'},
    sections: {context: 'Context', research: 'Research', direction: 'Direction', design: 'Design', result: 'Result', lessons: 'What I learned'},
    ask: {
      facts: {role: 'Your role', time: 'Month, year', platform: 'Web, mobile', team: 'Who was on it'},
      points: {
        problem: 'Who struggled with what, and why it mattered to the business. One or two sentences.',
        role: 'What you owned in this project, and who you worked with.',
        solution: 'The one design decision that changed the most.',
        result: 'What changed after release, with a number if there is one.'
      },
      sections: {
        context: 'What the product is, who uses it, and what was going wrong before the project began.',
        research: 'How you found out what users needed, and the two or three findings that shaped the design.',
        direction: 'The options you weighed, the one you chose, and why.',
        design: 'The main flows and screens, each with the problem it solves.',
        result: 'What was measured, how it compares with before, and what users said.',
        lessons: 'What you would do differently, and what comes next.'
      }
    }
  },
  vi: {
    back: 'Tất cả dự án',
    summary: 'Tóm tắt',
    summarize: 'Tóm tắt nhanh bài này',
    contents: 'Mục lục',
    next: 'Dự án tiếp theo',
    sample: 'Mẫu',
    facts: {role: 'Vai trò', time: 'Thời gian', platform: 'Nền tảng', team: 'Đội ngũ'},
    points: {problem: 'Vấn đề', role: 'Việc tôi làm', solution: 'Giải pháp', result: 'Kết quả'},
    sections: {context: 'Bối cảnh', research: 'Nghiên cứu', direction: 'Hướng giải quyết', design: 'Thiết kế', result: 'Kết quả', lessons: 'Bài học'},
    ask: {
      facts: {role: 'Vai trò của bạn', time: 'Tháng, năm', platform: 'Web, mobile', team: 'Gồm những ai'},
      points: {
        problem: 'Ai gặp khó ở đâu, vì sao điều đó quan trọng với doanh nghiệp. Một đến hai câu.',
        role: 'Bạn phụ trách phần nào, làm cùng những ai.',
        solution: 'Quyết định thiết kế tạo ra thay đổi lớn nhất.',
        result: 'Điều gì thay đổi sau khi ra mắt, kèm số liệu nếu có.'
      },
      sections: {
        context: 'Sản phẩm là gì, ai dùng, trước dự án đang vướng ở đâu.',
        research: 'Bạn tìm hiểu nhu cầu người dùng bằng cách nào, hai đến ba phát hiện đã định hình thiết kế.',
        direction: 'Các phương án đã cân nhắc, phương án được chọn và lý do.',
        design: 'Các luồng và màn hình chính, mỗi màn giải quyết vấn đề gì.',
        result: 'Đã đo những gì, so với trước đây ra sao, người dùng nói gì.',
        lessons: 'Điều bạn sẽ làm khác đi, và bước tiếp theo.'
      }
    }
  }
};

/** The page of a case study that is not written yet, in the form of those under cases/. */
export function sampleOf(language) {
  const {facts, points, sections, ask} = CASE_TEXT[language];
  return {
    sample: true,
    facts: Object.keys(facts).map(id => [facts[id], ask.facts[id]]),
    summary: Object.keys(points).map(id => [points[id], ask.points[id]]),
    sections: Object.keys(sections).map((id, i) => ({
      group: sections[id], label: `(0${i + 1})`, rule: i > 0, blocks: [{id, h: sections[id]}, {p: ask.sections[id]}]
    }))
  };
}

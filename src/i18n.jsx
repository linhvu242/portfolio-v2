/*
 * The words of the page in English and Vietnamese. The choice is made in the EN/VN dialog and kept in the
 * browser. The panels that tune the effects are tools for the owner and are not translated.
 */
import React, {createContext, useContext, useEffect, useState} from 'react';
import {usePage} from './pageTransition';
import {CASES, STUDIES, caseAt, studyAt} from './caseStudies';

const STORAGE_KEY = 'portfolio-language';

/* When the work as a designer began: the years on the About page count up by themselves each time this month comes round.
   The CV has its own number, in cv/content.js. */
const WORK_SINCE = {year: 2021, month: 12};
const fullYears = ({year, month}, now = new Date()) => now.getFullYear() - year - (now.getMonth() + 1 < month ? 1 : 0);
const YEARS = fullYears(WORK_SINCE);

const TEXT = {
  en: {
    pageTitle: 'Lingg Vu — Product Designer',
    pageDescription: 'Lingg Vu — Product Designer. Selected work and design process.',
    hero: {   // the others as in figma-text.json; the lines of this one hold from the width of the design up, see hero.css
      '789:1227': {text: 'Product designer with 5 years of\nexperience. I turn complex workflows into clear,\nintuitive digital experiences.'}
    },
    portrait: 'Portrait of Lingg Vu',
    sections: {top: 'Hero', work: 'Selected works', process: 'Process', contact: 'Contact', footer: 'Footer'},
    works: 'Works',
    openProject: name => `Open ${name} project`,
    openSite: name => `Open ${name} in a new tab`,
    tags: {},
    projects: [
      {short: 'A web dashboard designed to organize complex information into a clear, accessible workspace for everyday'},
      {short: 'Hotel booking website, designed for phones first.'},
      {short: 'Website.'},
      {short: 'Personal finance app.'},
      {short: 'Mobile experience for vehicle rental.'}
    ],
    processName: ['Design', 'Process'],
    headline: ['From problem to working', 'product, I\u00a0own the outcome,', 'not just the screens.'],
    steps: ['Frame', 'Explore', 'Build', 'Optimize'],
    stepAbout: [
      'Define the outcome first: who it helps, why it matters and how we’ll know it works.',
      'Go wide, challenge every idea, then commit to one clear direction.',
      'Design in code, on a solid system, so ideas can be used and tested early.',
      'Test with users, measure against the goal and iterate on what the evidence shows.'],
    contactLabel: '(Contact)',
    slogan: ['Work for money', 'Design for love'],
    sloganSpoken: 'Work for money, design for love',
    touch: 'Get in touch',
    footerNav: {about: 'About', work: 'Work', process: 'Process', top: 'Back to top'},
    credit: 'Design by Linggvu',
    rights: 'All rights reserved 2026',
    close: 'Close',
    language: 'Language',
    sound: 'Sound',
    soundWaits: 'Click for sound',
    nav: {menu: 'Menu', label: 'Main', home: 'Home', about: 'About', work: 'Work', process: 'Process', contact: 'Contact'},
    about: {
      pageTitle: 'About — Lingg Vu',
      // in phrases, between which a line may best end, see EvenLines.jsx
      intro: ['I’m Linh Vu,', 'born in 1999', 'and based', 'in Hanoi, Vietnam.', 'A product designer', `with ${YEARS} years`, 'in e-commerce, fintech', 'and B2B operations software,', 'I make complex workflows simple', 'and use AI', 'to optimize how I work.'],
      cv: 'Download CV',
      experience: 'Experience',
      jobs: [
        {name: 'APEC Group', role: 'Product Designer', years: '2024 – 2026',
         detail: 'Sole designer for the group’s digital products, from B2B hotel operations software to personal investing and stock trading apps. Built the design system from scratch, cutting UI design time by 60%.'},
        {name: 'MCBooks', role: 'UI/UX Designer', years: '2021 – 2024',
         detail: 'Publishing and education company. Designed the mcbooks.vn online store, lifting conversion by 20%, and the Biboo reading and audiobook app.'}
      ],
      skills: 'Skills & tools',
      skillLines: ['End-to-end product design / Design systems / UX audit / User research / Usability testing',
        'Figma / Adobe / Jira / GitHub / Claude / ChatGPT',
        'I use vibe coding to get design work done faster.'],
      education: 'Education',
      schools: [
        {name: 'UX Foundation', years: '2025', detail: 'UX research, wireframing, prototyping and usability testing'},
        {name: 'Arena Multimedia', years: '2018 – 2020', detail: 'Graphic Design'},
        {name: 'University of Labour and Social Affairs', years: '2017 – 2021', detail: 'Bachelor’s degree in Psychology'}
      ],
      collage: 'Linh Vu at work, with a photo of the Ho Chi Minh Mausoleum in Hanoi, a laptop and a mouse'
    },
    linkedin: 'Contact me at'
  },
  vi: {
    pageTitle: 'Lingg Vu — Nhà thiết kế sản phẩm',
    pageDescription: 'Lingg Vu — Nhà thiết kế sản phẩm. Dự án chọn lọc và quy trình thiết kế.',
    // By layer of figma-text.json.
    hero: {
      '789:1229': {text: 'Giới thiệu'},
      '789:1230': {text: 'Dự án'},
      '789:1231': {text: 'Quy trình'},
      '789:1219': {text: 'Liên hệ'},
      '789:1227': {text: 'Nhà thiết kế sản phẩm với 5\u00a0năm\nkinh nghiệm. Tôi biến quy trình phức\u00a0tạp\nthành trải nghiệm số rõ ràng, trực quan.'},
      '789:1250': {text: 'Sẵn sàng nhận việc'},
      '789:1246': {text: 'Cuộn'}
    },
    portrait: 'Chân dung Lingg Vu',
    sections: {top: 'Mở đầu', work: 'Dự án chọn lọc', process: 'Quy trình', contact: 'Liên hệ', footer: 'Chân trang'},
    works: 'Dự án',
    openProject: name => `Mở dự án ${name}`,
    openSite: name => `Mở ${name} trong thẻ mới`,
    tags: {'Coming soon': 'Sắp ra mắt', 'Case Study': 'Nghiên cứu tình huống', 'Web Dashboard': 'Trang quản trị web', 'Mobile First': 'Ưu tiên di động', 'Personal Finance': 'Tài chính cá nhân', 'Car Rental': 'Thuê xe', 'Mobile': 'Di động'},
    projects: [
      {short: 'Trang quản trị web giúp sắp xếp thông tin phức tạp thành một không gian làm việc rõ ràng, dễ dùng mỗi ngày.'},
      {short: 'Website đặt phòng khách sạn, ưu tiên thiết kế cho điện thoại.'},
      {short: 'Website.'},
      {short: 'Ứng dụng tài chính cá nhân.'},
      {short: 'Trải nghiệm thuê xe trên di động.'}
    ],
    processName: ['Quy trình', 'thiết kế'],
    headline: ['Từ vấn đề tới sản\u00a0phẩm chạy\u00a0được,', 'tôi chịu trách\u00a0nhiệm về kết\u00a0quả,', 'không\u00a0chỉ màn\u00a0hình.'],
    steps: ['Xác định', 'Khám phá', 'Xây dựng', 'Tối ưu'],
    stepAbout: [
      'Xác định kết quả trước: giúp ai, vì sao quan trọng và làm sao biết là hiệu quả.',
      'Thử nhiều hướng, chất vấn từng ý tưởng, rồi chốt một hướng rõ ràng.',
      'Thiết kế ngay trên mã nguồn, dựa trên hệ thống chắc chắn, để dùng thử được sớm.',
      'Kiểm thử với người dùng, đối chiếu với mục tiêu và cải tiến dựa trên kết quả thực tế.'],
    contactLabel: '(Liên hệ)',
    slogan: ['Đi làm vì tiền', 'Thiết kế', 'vì đam mê'],
    sloganSpoken: 'Đi làm vì tiền, thiết kế vì đam mê',
    touch: 'Liên hệ ngay',
    footerNav: {about: 'Giới thiệu', work: 'Dự án', process: 'Quy trình', top: 'Về đầu trang'},
    credit: 'Thiết kế bởi Linggvu',
    rights: 'Bảo lưu mọi quyền 2026',
    close: 'Đóng',
    language: 'Ngôn ngữ',
    sound: 'Âm thanh',
    soundWaits: 'Bấm để nghe',
    nav: {menu: 'Menu', label: 'Chính', home: 'Trang chủ', about: 'Giới thiệu', work: 'Dự án', process: 'Quy trình', contact: 'Liên hệ'},
    about: {
      pageTitle: 'Giới thiệu — Lingg Vu',
      intro: ['Tôi là Linh Vũ,', 'sinh năm 1999,', 'sống tại Hà\u00a0Nội, Việt\u00a0Nam.', 'Là nhà thiết kế sản phẩm', `với ${YEARS} năm`, 'kinh nghiệm', 'trong thương mại điện tử,', 'fintech', 'và phần mềm vận hành B2B,', 'tôi đơn giản hóa', 'quy trình phức tạp', 'và ứng dụng AI', 'để tối ưu', 'cách làm việc.'],
      cv: 'Tải CV',
      experience: 'Kinh nghiệm',
      jobs: [
        {name: 'APEC Group', role: 'Product Designer', years: '2024 – 2026',
         detail: 'Designer duy nhất phụ trách các sản phẩm số của tập đoàn, từ phần mềm vận hành khách sạn (B2B) đến ứng dụng đầu tư tài chính cá nhân và chứng khoán. Xây dựng design system từ đầu, rút ngắn 60% thời gian thiết kế UI.'},
        {name: 'MCBooks', role: 'UI/UX Designer', years: '2021 – 2024',
         detail: 'Đơn vị xuất bản sách và giáo dục. Thiết kế website bán sách mcbooks.vn, giúp tăng 20% tỷ lệ chuyển đổi, và ứng dụng đọc, nghe sách Biboo.'}
      ],
      skills: 'Kỹ năng & công cụ',
      skillLines: ['Thiết kế sản phẩm end-to-end / Design system / UX audit / User research / Usability testing',
        'Figma / Adobe / Jira / GitHub / Claude / ChatGPT',
        'Tôi dùng vibe coding để hoàn thành công việc thiết kế nhanh hơn.'],
      education: 'Học vấn',
      schools: [
        {name: 'UX Foundation', years: '2025', detail: 'Nghiên cứu UX, wireframe, prototype và usability testing'},
        {name: 'Arena Multimedia', years: '2018 – 2020', detail: 'Thiết kế đồ họa'},
        {name: 'Đại học Lao động – Xã hội', years: '2017 – 2021', detail: 'Cử nhân Tâm lý học'}
      ],
      collage: 'Linh Vũ đang làm việc, cùng ảnh Lăng Chủ tịch Hồ Chí Minh ở Hà Nội, laptop và chuột'
    },
    linkedin: 'Liên hệ với tôi qua'
  }
};

/** Sent on window once the page shows another language: the glass of the Hero then repaints what lies under it. */
export const TEXT_CHANGED = 'portfolio:text-changed';

const LanguageContext = createContext({language: 'en', text: TEXT.en, setLanguage: () => {}});

/** {language, text, setLanguage} */
export const useLanguage = () => useContext(LanguageContext);

function savedLanguage() {
  try { return localStorage.getItem(STORAGE_KEY) === 'vi' ? 'vi' : 'en'; } catch (error) { return 'en'; }
}

export function LanguageProvider({children}) {
  const [language, setLanguage] = useState(savedLanguage);
  const text = TEXT[language];
  const page = usePage();
  useEffect(() => { document.title = page === 'about' ? text.about.pageTitle : caseAt(page) >= 0 ? `${CASES[caseAt(page)].name} — Lingg Vu`
    : studyAt(page) >= 0 ? `${STUDIES[studyAt(page)].content[language].title} — Lingg Vu` : text.pageTitle; }, [page, text]);
  useEffect(() => {
    document.documentElement.lang = language;
    document.querySelector('meta[name="description"]')?.setAttribute('content', text.pageDescription);
    try { localStorage.setItem(STORAGE_KEY, language); } catch (error) { /* storage unavailable */ }
    document.body.getBoundingClientRect();   // lays the new words out, so the fonts they need are already loading
    window.dispatchEvent(new Event(TEXT_CHANGED));
  }, [language, text]);
  return <LanguageContext.Provider value={{language, text, setLanguage}}>{children}</LanguageContext.Provider>;
}

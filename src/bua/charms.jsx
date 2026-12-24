import React from 'react';
import GLYPHS from './glyphs';

/* The twelve drawings, each on a square of 200. Lines take the colour of the ink; .ink is filled with it and .paper is
   cut out of it again. */
const Glyph = ({char, x, y, size, className = 'ink'}) =>
  <path className={className} transform={`translate(${x} ${y}) scale(${size / 100})`} d={GLYPHS[char]}/>;
const Coin = ({x, y, r}) => <g transform={`translate(${x} ${y})`}>
  <circle className="paper" r={r}/><circle r={r * .78} strokeWidth="2"/><rect x={-r * .28} y={-r * .28} width={r * .56} height={r * .56}/>
</g>;
const Ingot = ({x, y, size = 1}) => <g transform={`translate(${x} ${y}) scale(${size})`}>
  <path className="paper" d="M-42-14C-34-4-22-2-16-2-14-22 14-22 16-2 22-2 34-4 42-14 42 10 28 22 0 22S-42 10-42-14Z"/><path d="M-16-2C-8 5 8 5 16-2"/>
</g>;

const thanTai = <>
  <path className="ink" d="M62 62C62 34 78 24 100 24S138 34 138 62Z"/>
  <path className="ink" d="M62 54C44 44 28 46 18 56 32 66 48 68 62 64ZM138 54C156 44 172 46 182 56 168 66 152 68 138 64Z"/>
  <circle className="paper" cx="100" cy="44" r="8"/>
  <path className="paper" d="M64 62H136V88C136 112 120 124 100 124S64 112 64 88Z"/>
  <path d="M76 80Q83 73 90 80M110 80Q117 73 124 80M100 82V92Q96 96 100 97"/>
  <path className="ink" d="M100 100C92 94 78 98 72 108 84 110 94 108 100 104 106 108 116 110 128 108 122 98 108 94 100 100Z"/>
  <path d="M88 112Q100 122 112 112"/>
  <path className="ink" d="M84 121C86 140 92 152 100 160 108 152 114 140 116 121 106 127 94 127 84 121Z"/>
  <path d="M66 112C40 120 28 146 26 180H174C172 146 160 120 134 112"/>
  <path d="M40 148Q58 142 66 158M160 148Q142 142 134 158"/>
  <Ingot x={100} y={166} size={.86}/>
</>;

const meo = <>
  <path className="paper" d="M58 104C40 122 36 178 58 182H138C158 176 156 126 138 104Z"/>
  <path className="paper" d="M132 116C150 110 154 86 152 62 150 42 176 40 178 62 180 100 168 130 144 140"/>
  <path d="M158 52V64M168 51V64"/>
  <path className="paper" d="M50 72 46 26 76 42Q98 36 120 42L148 26 146 72C148 100 124 114 98 114S48 100 50 72Z"/>
  <path className="ink" d="M55 38 57 58 69 45ZM140 38 138 58 126 45Z"/>
  <path d="M68 74Q76 64 84 74M112 74Q120 64 128 74"/>
  <path className="ink" d="M92 82H104L98 89Z"/>
  <path d="M98 89Q92 99 84 93M98 89Q104 99 112 93M58 84 36 80M58 92 38 96M138 84 156 82M138 92 152 97"/>
  <path className="ink" d="M62 108Q98 124 136 108L138 117Q98 134 60 117Z"/>
  <circle className="paper" cx="98" cy="125" r="8"/><path d="M98 125V131"/>
  <ellipse className="paper" cx="92" cy="158" rx="25" ry="19"/><Glyph char="福" x={76} y={142} size={32}/>
  <path className="paper" d="M56 130C48 142 52 156 66 156 74 154 72 144 66 142"/>
</>;

const caChep = <>
  <path className="paper" d="M58 156C34 118 48 62 98 42 128 32 152 44 156 66 160 94 140 108 122 116 98 126 84 138 78 160Z"/>
  <path className="ink" d="M58 154C40 152 24 162 18 182 34 176 46 178 54 186 56 176 62 172 68 172 78 176 86 184 100 182 98 166 88 156 78 158Z"/>
  <path className="ink" d="M72 60C58 44 66 24 88 18 86 28 92 36 106 40ZM110 120C116 138 132 142 146 134 136 130 134 120 136 109Z"/>
  <path d="M118 42C104 58 104 92 126 113"/>
  <circle className="ink" cx="136" cy="62" r="6"/>
  <path d="M156 70C172 66 180 74 176 86M150 88C162 92 164 104 156 110M130 38C136 24 150 22 156 12M144 42C152 32 164 32 172 24"/>
  <path d="M88 58Q82 70 92 78 82 86 92 98M72 74Q66 86 76 94 68 102 78 112M60 96Q56 108 66 114 60 124 70 134M92 78Q82 80 76 94M92 98Q84 100 78 112M76 94Q66 98 66 114"/>
  <path d="M112 178Q124 164 136 178T160 178 184 178M126 160Q136 150 146 160T166 160"/>
</>;

const chieuTai = <>
  <circle cx="100" cy="100" r="86"/><circle cx="100" cy="100" r="78" strokeWidth="2"/>
  <Glyph char="招" x={30} y={30} size={68}/><Glyph char="財" x={102} y={30} size={68}/>
  <Glyph char="進" x={30} y={102} size={68}/><Glyph char="寶" x={102} y={102} size={68}/>
</>;

const coc = <>
  <Coin x={52} y={172} r={16}/><Coin x={88} y={176} r={16}/><Coin x={126} y={176} r={16}/><Coin x={160} y={171} r={16}/>
  <path className="paper" d="M34 158C14 130 30 98 58 88 62 66 84 60 100 66 116 60 138 66 142 88 170 98 186 130 166 158Z"/>
  <circle className="paper" cx="74" cy="66" r="17"/><circle className="ink" cx="76" cy="66" r="7"/>
  <circle className="paper" cx="126" cy="66" r="17"/><circle className="ink" cx="124" cy="66" r="7"/>
  <path d="M56 98Q100 126 144 98"/>
  <Coin x={100} y={116} r={20}/>
  <path d="M34 158C30 134 48 124 62 138 70 148 64 158 56 160M166 158C170 134 152 124 138 138 130 148 136 158 144 160"/>
  <path className="ink" d="M46 112a4 4 0 1 0 .1 0M154 112a4 4 0 1 0 .1 0M38 126a3 3 0 1 0 .1 0M162 126a3 3 0 1 0 .1 0"/>
  <path d="M100 48V30M80 42 72 26M120 42 128 26"/>
</>;

const tyHuu = <>
  <path className="paper" d="M150 96C176 92 186 70 172 58 164 52 154 60 160 68M150 104C160 124 158 144 164 166H138L132 140H96L92 166H64C68 140 62 122 60 104"/>
  <path className="paper" d="M98 98C118 86 142 86 154 100L148 122 96 128Z"/>
  <path className="ink" d="M106 100C112 74 134 62 158 64 146 70 148 76 154 80 142 80 142 86 146 90 132 90 124 98 122 108Z"/>
  <path className="paper" d="M34 96C24 86 28 70 42 66 44 50 62 42 80 46 104 48 114 70 108 92 104 116 82 122 66 114 60 118 46 118 38 110L52 100Z"/>
  <path className="ink" d="M78 46C78 30 90 18 108 18 100 28 102 38 98 52Z"/>
  <path className="ink" d="M58 68a6 6 0 1 0 .1 0"/>
  <path d="M46 62Q58 54 70 62M34 80H40M38 96Q56 100 70 92M46 98V104M56 98V104"/>
  <path d="M88 60C100 62 98 74 88 72M94 78C106 80 102 92 92 90M88 96C98 100 92 110 84 106"/>
  <path d="M72 166V158M80 166V158M146 166V158M154 166V158"/>
  <Ingot x={36} y={156} size={.6}/><path d="M20 180H180"/>
</>;

const nguDe = <>
  <path d="M100 8C88 18 88 28 100 34 112 28 112 18 100 8M100 34V166"/>
  {[48, 74, 100, 126, 152].map((y, i) => <Coin key={y} x={i % 2 ? 114 : 86} y={y} r={19}/>)}
  <path d="M92 166H108L104 176H96Z" className="ink"/><path d="M94 176 90 196M100 176V198M106 176 110 196"/>
  <path d="M52 60Q34 52 28 66M48 100Q30 92 24 106M52 140Q34 132 28 146M148 60Q166 52 172 66M152 100Q170 92 176 106M148 140Q166 132 172 146"/>
</>;

const hoLo = <>
  <path className="paper" d="M92 30H108C108 40 128 44 128 66 128 82 116 86 116 94 148 100 158 124 156 146 152 174 128 184 100 184S48 174 44 146C42 124 52 100 84 94 84 86 72 82 72 66 72 44 92 40 92 30Z"/>
  <path className="ink" d="M88 14H112L108 31H92ZM82 88H118L122 98H78Z"/>
  <path d="M118 94C136 86 146 96 138 104 130 108 124 100 118 96 136 108 144 120 140 134M116 98C128 112 128 124 122 134"/>
  <Glyph char="祿" x={66} y={106} size={68}/>
  <path d="M86 58Q80 66 86 76M34 40C20 44 20 60 32 60 42 58 38 48 32 52M166 40C180 44 180 60 168 60 158 58 162 48 168 52M50 24Q42 18 34 24M150 24Q158 18 166 24"/>
</>;

const dau = <>
  <path d="M74 60C62 48 84 40 74 24M100 54C88 42 110 34 100 16M126 60C114 48 136 40 126 24"/>
  {[[70, 92], [90, 82], [110, 82], [130, 92], [58, 108], [80, 106], [100, 100], [120, 106], [142, 108]].map(([x, y], i) => <g key={i} transform={`rotate(${i * 37} ${x} ${y})`}>
    <ellipse className="ink bean" cx={x} cy={y} rx="13" ry="10"/><path className="cut" d={`M${x - 5} ${y - 4}Q${x} ${y - 7} ${x + 5} ${y - 4}`}/></g>)}
  <path className="paper" d="M26 114H174C172 146 146 166 126 168H74C54 166 28 146 26 114Z"/>
  <path d="M72 168 68 182H132L128 168M36 126H164"/>
  <path d="M52 142C58 134 68 136 66 144 64 150 56 148 58 144M100 138C106 130 116 132 114 140 112 146 104 144 106 140M142 142C136 134 126 136 128 144" strokeWidth="2.5"/>
</>;

const daruma = <>
  <path className="ink" d="M100 14C152 14 178 58 176 108 174 156 144 184 100 184S26 156 24 108C22 58 48 14 100 14Z"/>
  <path className="paper bare" d="M100 44C116 34 150 42 152 74 154 104 130 120 100 120S46 104 48 74C50 42 84 34 100 44Z"/>
  <circle cx="76" cy="78" r="15"/><circle cx="124" cy="78" r="15"/><circle className="ink" cx="76" cy="78" r="6"/><circle className="ink late" cx="124" cy="78" r="6"/>
  <path d="M58 60Q74 48 92 60M108 60Q126 48 142 60" strokeWidth="7"/>
  <path d="M100 86V94M88 108Q100 102 112 108M66 104Q74 108 82 104M118 104Q126 108 134 104"/>
  <Glyph char="福" className="paper bare" x={78} y={128} size={44}/>
  <path className="cut" d="M44 130C38 146 52 160 64 160M156 130C162 146 148 160 136 160"/>
</>;

const kimTien = <>
  <path className="ink" d="M58 142H142L132 184H68Z"/><path className="paper bare" d="M94 158H106V170H94Z"/><path d="M50 142H150"/>
  <path d="M100 140C98 104 100 70 100 30M92 140C84 112 66 90 42 74M108 140C116 112 134 90 158 74"/>
  <path className="ink" d="M100 34C92 24 94 14 100 8 106 14 108 24 100 34ZM98 60C82 58 78 48 78 40 90 42 98 48 98 60ZM102 60C118 58 122 48 122 40 110 42 102 48 102 60ZM98 90C82 88 78 78 78 70 90 72 98 78 98 90ZM102 90C118 88 122 78 122 70 110 72 102 78 102 90ZM44 76C32 76 24 68 22 60 34 60 44 64 44 76ZM156 76C168 76 176 68 178 60 166 60 156 64 156 76ZM62 88C58 76 62 68 68 62 74 72 72 82 62 88ZM138 88C142 76 138 68 132 62 126 72 128 82 138 88ZM72 100C60 106 48 102 42 96 52 90 64 90 72 100ZM128 100C140 106 152 102 158 96 148 90 136 90 128 100Z"/>
  <Coin x={36} y={122} r={13}/><Coin x={164} y={122} r={13}/><Coin x={30} y={172} r={13}/><Coin x={170} y={172} r={13}/>
</>;

const liXi = <>
  <g transform="rotate(-9 100 100)"><path className="paper" d="M66 22H146V160H66Z"/><path d="M66 52H146"/></g>
  <g transform="rotate(7 100 104)">
    <path className="ink" d="M56 36H140V182H56Z"/><path className="cut" d="M56 72Q98 98 140 72"/>
    <circle className="paper bare" cx="98" cy="122" r="30"/><Glyph char="財" x={76} y={100} size={44}/>
    <path className="cut" d="M66 46H80M66 46V58M130 46H116M130 46V58M66 172H80M66 172V160M130 172H116M130 172V160"/>
  </g>
  <path d="M28 60V76M20 68H36M172 28V44M164 36H180M22 140V152M16 146H28M178 130V146M170 138H186"/>
</>;

/* What each one is for, in the voice of a fortune teller who has sat through a few interviews. */
export default [
  {art: thanTai, name: 'Thần Tài gõ cửa', wish: 'Mở mail ra đã thấy lời mời, khỏi rải đơn mỏi tay.'},
  {art: meo, name: 'Mèo vẫy khách', wish: 'Vẫy một cái, người đang cần designer tự ghé xem.'},
  {art: caChep, name: 'Cá chép hoá rồng', wish: 'Vượt vũ môn, lên level, lên cả bậc lương.'},
  {art: chieuTai, name: 'Chiêu Tài Tiến Bảo', wish: 'Gọi tài lộc tới, mời của quý vào nhà.'},
  {art: coc, name: 'Cóc ngậm tiền', wish: 'Offer đã ngậm là không nhả.'},
  {art: tyHuu, name: 'Tỳ hưu giữ của', wish: 'Lương vào thì nhiều, đường ra thì hẹp.'},
  {art: nguDe, name: 'Ngũ đế tiền', wish: 'Năm đồng một dây, lương về đều như nhịp trống.'},
  {art: hoLo, name: 'Hồ lô hút lộc', wish: 'Hút việc hay, hút luôn deadline gấp rồi đậy nắp.'},
  {art: dau, name: 'Bát đậu đỏ', wish: 'Phỏng vấn đâu, đậu đó.'},
  {art: daruma, name: 'Daruma chờ mắt', wish: 'Dán xong thì mở mắt thứ hai, vì điều ước sắp thành.'},
  {art: kimTien, name: 'Cây kim tiền', wish: 'Mỗi dự án ra một lá, mỗi năm thêm một nhánh.'},
  {art: liXi, name: 'Lì xì đầu quý', wish: 'Thưởng tới bất ngờ, phong bì nào cũng dày.'}
];

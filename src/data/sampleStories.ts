import type { Story } from '../types/story';

const now = Date.now();

export const SAMPLE_STORIES: Story[] = [
  {
    id: 'ben-song-mu',
    title: 'Bến Sông Mù Sương',
    author: 'Minh An',
    genre: 'Kỳ ảo',
    tags: ['Kỳ ảo', 'Trữ tình', 'Hoàn thành', 'Miền Bắc'],
    synopsis:
      'Mỗi khi sương sớm phủ kín bến đò cổ, một chiếc thuyền giấy mang đèn lồng vàng lại ghé ngang chờ những bức thư chưa kịp gửi.',
    coverUrl: '/src/assets/images/cover_ben_song_mu_1798532349475.jpg',
    coverTone: 'from-[#1F4E5F] to-[#3A6B7A]',
    isSample: true,
    isFavorite: true,
    updatedAt: now - 1000 * 60 * 60 * 2,
    chapters: [
      {
        id: 'bsm-1',
        title: 'Chương 1: Chiếc đèn lồng lúc bình minh',
        content: `Ở cuối con đường đất chạy dọc triền đê, nơi rặng lau sậy cao ngang vai người lớn, có một bến đò cũ mang tên bến Mù. Người trong làng bảo từ thuở ông nội còn nhỏ, cứ vào những sáng mùa thu đặc sương, mặt sông lại lặng phắc như tấm gương mờ chưa ai lau.

Lâm thường dậy sớm hơn tiếng gà gáy đầu tiên. Cậu mang theo chiếc hộp gỗ nhỏ đựng những lá thư mà bà ngoại để lại trước khi đi xa, cột chặt bằng sợi chỉ đỏ phai màu. Chẳng lá nào có địa chỉ rõ ràng, chỉ vỏn vẹn vài dòng nắn nót: "Gửi người ở bờ bên kia sương".

Hôm ấy, làn gió lạnh thổi qua khiến mặt nước gợn lên những vòng tròn mảnh. Từ phía xa, một đốm sáng màu hổ phách chậm rãi trôi lại gần. Không nghe tiếng máy nổ, cũng chẳng có tiếng mái chèo khua ồn ã; chỉ có thân thuyền gỗ mỏng manh rẽ nước thật êm như đang lướt trên lớp mây dày.

Người lái đò đội chiếc nón lá sẫm màu, ngồi lặng lẽ nơi mũi thuyền. Ánh đèn lồng soi rõ bàn tay gầy guộc cầm sào tre và chiếc áo nâu vá vai gọn gàng.

"Cháu có thư muốn gửi phải không?" Giọng ông khàn nhẹ, hòa vào tiếng lau sậy xào xạc.

Lâm khẽ gật đầu, đôi bàn tay ấm dần lên dù hơi sương vẫn còn bám trên gấu áo.`,
      },
      {
        id: 'bsm-2',
        title: 'Chương 2: Nhịp chèo qua miền ký ức',
        content: `Chiếc đò rời bến khi vệt sáng xám vừa ló dạng sau dãy núi đá vôi. Ngồi trên khoang gỗ, Lâm nhận ra càng đi xa bờ, tiếng chó sủa và tiếng xe đạp lạch cạch nơi đầu làng càng lùi lại rất khẽ, thay vào đó là mùi bùn ẩm quyện với hương hoa bèo thoang thoảng.

"Mỗi lá thư trôi qua sông đều giữ lại một mùa cũ," người lái đò nói mà không ngoảnh lại. "Có người gửi lời xin lỗi muộn, có người chỉ viết vài dòng kể rằng hàng cau trước ngõ đã ra buồng."

Lâm mở hé nắp hộp gỗ. Một phong bì giấy dó hơi cong mép khẽ rung theo làn gió. Trong thư chỉ viết về buổi chiều mưa rào năm xưa, khi bà và ông cùng ngồi dưới hiên nhà đợi trời tạnh bên ấm trà nóng.

Phía trước, màn sương bỗng loãng ra thành từng dải mỏng như lụa. Một bờ cát trắng hiện lên lờ mờ, trên đó có cây đa cổ thụ rủ rễ xuống sát mặt nước. Không có phố xá ồn ào, chỉ có một chiếc hòm thư bằng gỗ thông đặt ngay ngắn cạnh gốc cây.

"Xuống đặt thư đi cháu," ông lái đò ghìm sào cho mũi thuyền chạm nhẹ bãi cát. "Gió sắp đổi chiều rồi."`,
      },
      {
        id: 'bsm-3',
        title: 'Chương 3: Lời hồi âm không mực',
        content: `Khi Lâm thả lá thư cuối cùng vào khe gỗ, một tiếng chuông rất khẽ vang lên từ tán lá đa phía trên. Cậu đứng lặng vài nhịp thở, lắng nghe hơi ấm lan ra từ lòng bàn tay vừa rời khỏi phong bì.

Quay trở lại thuyền, Lâm chợt thấy trên băng gỗ nơi cậu ngồi có đặt một chiếc lá đa còn đọng sương. Giữa phiến lá, những đường gân mảnh xếp lại trông hệt như một nụ cười dịu dàng mà cậu từng thấy trên tấm ảnh cũ treo nơi gian giữa.

Lúc đò cập lại bến Mù, mặt trời đã lên khỏi rặng núi, xua tan lớp sương mù còn vương trên ngọn lau. Tiếng học trò gọi nhau í ới từ con đường đất quen thuộc vọng lại thật rõ.

Lâm ngoảnh đầu nhìn ra giữa dòng. Chiếc thuyền gỗ đã biến mất sau khúc quanh, chỉ còn mặt nước lấp lánh ánh vàng buổi sớm. Cậu cất chiếc lá vào trong hộp gỗ, lòng nhẹ bẫng như vừa hoàn thành một lời hứa dài qua nhiều mùa thu.`,
      },
    ],
  },
  {
    id: 'tiem-sach-cu-pho-dong',
    title: 'Tiệm Sách Cũ Góc Phố Đông',
    author: 'Hà Phương',
    genre: 'Đời thường',
    tags: ['Đời thường', 'Chữa lành', 'Nhẹ nhàng', 'Tản văn'],
    synopsis:
      'Một góc phố yên tĩnh với những kệ sách gỗ chạm trần, tách trà chiều ấm và những mảnh giấy đánh dấu trang còn giữ nguyên nét chữ người xưa.',
    coverUrl: '/src/assets/images/cover_tiem_sach_cu_1798532350431.jpg',
    coverTone: 'from-[#5B6859] to-[#7B8472]',
    isSample: true,
    updatedAt: now - 1000 * 60 * 60 * 24,
    chapters: [
      {
        id: 'tsc-1',
        title: 'Chương 1: Ô cửa chớp xanh buổi xế chiều',
        content: `Tiệm sách nằm lọt thỏm giữa một hàng sửa đồng hồ và quán chè đỗ đen nhỏ. Không có biển hiệu đèn sáng, chỉ có tấm gỗ thông sơn chữ trắng treo nghiêng trên cánh cửa chớp xanh đã tróc đôi chỗ: "Sách cũ — mở cửa khi có nắng".

An ghé vào tiệm vào một chiều thứ Năm oi ả. Vừa bước qua bậc thềm gỗ hơi lõm ở giữa, cái nóng hầm hập ngoài đường lập tức nhường chỗ cho mùi giấy ngả vàng và gỗ thông khô dễ chịu.

Ông chủ tiệm là một người đàn ông tóc bạc búi gọn, ngồi bên chiếc bàn sát cửa sổ. Trước mặt ông có một tách gốm men rạn còn bốc khói nhẹ và một quyển từ điển dày đang mở dở.

"Cháu tìm sách gì?" ông ngước lên qua cặp kính gọng tròn.

"Dạ, cháu chỉ muốn tìm một cuốn sách nhỏ đọc lúc rảnh, càng ít người biết đến càng tốt ạ."

Ông khẽ mỉm cười, chỉ tay về phía kệ gỗ thứ ba sát vách tường bên trái. "Mọi cuốn sách nằm ở đó đều tự tìm người đọc của riêng nó."`,
      },
      {
        id: 'tsc-2',
        title: 'Chương 2: Mảnh giấy ghi chú trong trang 42',
        content: `An rút ra một tập tản văn bìa xanh rêu, gáy sách đã được khâu lại bằng chỉ bố rất khéo. Khi lật đến trang bốn mươi hai, một mảnh giấy kẻ ngang gấp đôi nhẹ nhàng rơi xuống lòng bàn tay cô.

Trên đó là nét chữ nghiêng thanh mảnh viết bằng mực xanh tím: "Đọc đoạn này khi trời vừa tạnh mưa. Nếu thấy lòng chộn rộn, hãy uống một ngụm nước ấm và nhìn ra ngoài cửa sổ mười phút."

An bật cười thành tiếng, không hiểu sao lời dặn ngẫu nhiên của một người xa lạ từ nhiều năm trước lại khiến tâm trạng cô dịu xuống đến thế. Buổi chiều hôm ấy, đúng khi cô vừa đi bộ về đến căn gác nhỏ, trời đổ một cơn mưa rào ngắn.

Mưa ngớt, cô đặt cuốn sách lên bậu cửa, pha một ấm trà hoa cúc rồi lặng lẽ nghe tiếng giọt nước nhỏ từng nhịp từ mái tôn xuống chậu cây húng quế. Thành phố ngoài kia vẫn đông đúc, nhưng khoảng lặng trong căn phòng đủ rộng để cô đọc chậm lại từng câu chữ.`,
      },
    ],
  },
  {
    id: 'thanh-pho-thuy-tinh',
    title: 'Thành Phố Thủy Tinh',
    author: 'Quốc Khánh',
    genre: 'Viễn tưởng',
    tags: ['Viễn tưởng', 'Công nghệ', 'Tĩnh lặng', 'Truyện ngắn'],
    synopsis:
      'Giữa những cây cầu kính mờ sương của đô thị ven biển năm 2094, một kỹ sư bảo trì mạng ngoại tuyến tình cờ tìm thấy kho lưu trữ truyện viết tay của thế kỷ trước.',
    coverUrl: '/src/assets/images/cover_thanh_pho_thuy_tinh_1798532349914.jpg',
    coverTone: 'from-[#2C4752] to-[#51727E]',
    isSample: true,
    updatedAt: now - 1000 * 60 * 60 * 48,
    chapters: [
      {
        id: 'tptt-1',
        title: 'Chương 1: Ngày mạng trung tâm ngủ yên',
        content: `Năm 2094, người dân thành phố Hải Kính quen sống trong ánh sáng dịu của những tòa tháp cong phủ rêu xanh. Mọi bản tin, thực đơn và giáo trình đều truyền thẳng qua sóng không gian mà không cần chạm tay vào trang giấy.

Duy là một trong số ít kỹ sư làm nhiệm vụ kiểm tra các hộp lưu trữ cục bộ đặt dưới hầm chắn sóng. Công việc nhàm chán nhưng yên bình: cứ mỗi thứ Bảy, anh lại đeo chiếc túi vải chống ẩm, đi bộ qua cây cầu kính nối đảo Bắc để đọc thông số pin mặt trời dự phòng.

Một buổi tối mưa phùn dày đặc, lưới sóng toàn khu tạm ngắt để nâng cấp trạm khí tượng. Những bức tường màn hình bỗng tắt phụt, trả lại cho thành phố sự tĩnh lặng hiếm hoi của tiếng sóng vỗ bờ kè.

Ngay trong căn phòng bảo trì tầng bốn, đèn báo của một chiếc ổ đĩa cổ bỗng sáng vàng dịu. Khi cắm vào thiết bị đọc cầm tay, Duy ngạc nhiên khi thấy hơn bốn nghìn tệp văn bản thuần túy mang đuôi .txt, được sắp xếp cẩn thận theo từng năm.`,
      },
      {
        id: 'tptt-2',
        title: 'Chương 2: Thư viện không cần sóng',
        content: `Suốt đêm ấy, Duy ngồi bên ban công nhìn những dải sương bạc trôi ngang tầng kính. Anh mở thử tệp đầu tiên — một tập truyện ngắn cũ về mùa hoa sữa và những chuyến xe buýt cuối ngày.

Điều khiến anh bất ngờ không chỉ là cốt truyện giản dị, mà là dòng chú thích nhỏ cuối tệp: "Nếu một ngày kết nối bị gián đoạn, bạn vẫn còn những câu chuyện này nằm gọn trong bộ nhớ máy."

Sáng hôm sau, khi sương biển chưa kịp tan, Duy chia sẻ bản sao thư viện ngoại tuyến ấy qua cáp ngắn cho năm người hàng xóm cùng tầng. Tối hôm đó, dù lưới sóng đã hoạt động trở lại, ánh đèn vàng dịu trong từng căn hộ vẫn sáng muộn hơn thường lệ — bởi ai nấy đều đang lặng lẽ đọc tiếp chương hai.`,
      },
    ],
  },
  {
    id: 'kiem-vu-son',
    title: 'Đêm Tĩnh Kiếm Vũ Sơn',
    author: 'Lê Hoàng',
    genre: 'Kiếm hiệp',
    tags: ['Kiếm hiệp', 'Cổ phong', 'Triết lý', 'Ngắn'],
    synopsis:
      'Trên đỉnh núi đá mây phủ, người giữ đình gỗ không dùng kiếm để phân thắng bại mà dùng từng chén trà nóng để hóa giải ân oán cũ.',
    coverUrl: '/src/assets/images/cover_kiem_vu_son_1798532351282.jpg',
    coverTone: 'from-[#222B30] to-[#495B61]',
    isSample: true,
    updatedAt: now - 1000 * 60 * 60 * 72,
    chapters: [
      {
        id: 'kvs-1',
        title: 'Chương 1: Vị khách không mang kiếm',
        content: `Đường lên Kiếm Vũ Sơn quanh co ba mươi sáu khúc cua, hai bên toàn thông già rễ bám chặt vào vách đá xám. Gần đến đỉnh có một ngôi đình gỗ mái cong dựng cheo leo bên bờ vực, nơi làn mây chiều thường tràn qua hiên như nước lũ.

Chủ nhân ngôi đình là Lục Trần, một lão nhân ít nói sống bằng việc hái chè núi và quét lá rụng. Hai mươi năm qua, giới giang hồ không còn nghe nhắc đến kiếm pháp của ông nữa, chỉ biết rằng ai đi lạc trong sương đều có thể ghé xin một bát nước nóng.

Hoàng hôn hôm ấy, tiếng bước chân khoan thai vang lên từ bậc đá cuối cùng. Một chàng trai trẻ khoác áo xám, tay không cầm binh khí, chậm rãi dừng lại dưới tán thông.

"Tại hạ nghe nói trên núi có người từng viết bảy thế kiếm trong gió, nay muốn lên thỉnh giáo."

Lục Trần đặt chiếc chổi tre dựa vào cột đình, khẽ cười. "Cậu leo đến đây không thở gấp đã là khá. Vào uống chén trà đã, chuyện gió mây để sau."`,
      },
      {
        id: 'kvs-2',
        title: 'Chương 2: Lưỡi kiếm đặt trong tĩnh lặng',
        content: `Ấm nước sôi reo nhỏ trên bếp than hồng. Qua khe mái cong, từng dải mây trắng trôi lững lờ qua những đỉnh núi nhọn xa tít.

"Kiếm sắc đến đâu, vung mãi cũng có lúc mỏi tay," Lục Trần rót trà vào hai chén sành mộc. "Người tìm kiếm chiêu thức mới thường quên mất thứ khó giữ nhất chính là sự bình tĩnh trong lòng."

Chàng trai nâng chén trà, cảm nhận hơi ấm lan dọc ngón tay lạnh cóng sau chặng đường dài. Cậu nhìn mặt nước trong xanh phản chiếu tán thông đung đưa, bất giác nhận ra mình đã quên mất lý do ban đầu khiến mình nóng lòng tìm kiếm danh tiếng.

Sáng hôm sau, khi sương sớm còn vương trên vách đá, vị khách trẻ cáo từ xuống núi. Trước lúc đi, cậu đặt lại lên bậc thềm gỗ một nhánh thông non còn nguyên giọt sương mai.`,
      },
    ],
  },
];

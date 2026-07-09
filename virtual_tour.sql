-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Máy chủ: localhost:3307
-- Thời gian đã tạo: Th7 06, 2026 lúc 02:33 AM
-- Phiên bản máy phục vụ: 8.0.30
-- Phiên bản PHP: 7.4.33

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Cơ sở dữ liệu: `virtual_tour`
--

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `authority`
--

CREATE TABLE `authority` (
  `name` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Đang đổ dữ liệu cho bảng `authority`
--

INSERT INTO `authority` (`name`) VALUES
('ROLE_ADMIN'),
('ROLE_USER');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `cloud_key`
--

CREATE TABLE `cloud_key` (
  `id` bigint NOT NULL,
  `api_key` varchar(255) DEFAULT NULL,
  `api_secret` varchar(255) DEFAULT NULL,
  `cloud_name` varchar(255) DEFAULT NULL,
  `created_date` datetime DEFAULT NULL,
  `gmail` varchar(255) DEFAULT NULL,
  `is_primary` bit(1) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Đang đổ dữ liệu cho bảng `cloud_key`
--

INSERT INTO `cloud_key` (`id`, `api_key`, `api_secret`, `cloud_name`, `created_date`, `gmail`, `is_primary`) VALUES
(1, '581955968495489', '-lur8OOHLRy5LqnCYeJWooTWcwg', 'deanrupnc', '2026-06-27 15:15:46', 'edustar@gmail.com', b'1');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `comment`
--

CREATE TABLE `comment` (
  `id` bigint NOT NULL,
  `content` varchar(255) DEFAULT NULL,
  `created_date` datetime DEFAULT NULL,
  `location_id` bigint DEFAULT NULL,
  `rating` float DEFAULT NULL,
  `user_id` bigint DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Đang đổ dữ liệu cho bảng `comment`
--

INSERT INTO `comment` (`id`, `content`, `created_date`, `location_id`, `rating`, `user_id`) VALUES
(1, 'sân trường đẹp đấy', '2026-06-29 16:05:37', 1, 5, 4),
(2, 'SÂN TRƯỜNG HƠI BẨN', '2026-06-29 16:07:02', 1, 3, 2),
(3, 'cổng trường to đẹp', '2026-07-01 12:45:52', 1, 5, 2),
(4, 'đây là đánh giá sảnh f', '2026-07-01 12:46:14', 4, 5, 2),
(5, 'các', '2026-07-01 16:07:26', 1, 5, 2),
(6, 'các', '2026-07-01 16:07:41', 1, 5, 2),
(7, 'fwèwèt', '2026-07-01 16:12:21', 1, 5, 2);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `contact`
--

CREATE TABLE `contact` (
  `id` bigint NOT NULL,
  `content` text,
  `created_date` datetime DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `full_name` varchar(255) DEFAULT NULL,
  `ip_address` varchar(255) DEFAULT NULL,
  `phone` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Đang đổ dữ liệu cho bảng `contact`
--

INSERT INTO `contact` (`id`, `content`, `created_date`, `email`, `full_name`, `ip_address`, `phone`) VALUES
(1, 'csc', '2026-07-01 16:07:20', 'hieutran02102804@gmail.com', 'Trần văn hiếu', NULL, '0434372423'),
(2, 'cá', '2026-07-01 16:07:45', 'hieutran02102804@gmail.com', 'Trần văn hiếu', NULL, '0434372423'),
(3, 'cưè', '2026-07-01 16:09:34', 'hieutran02102804@gmail.com', 'Trần văn hiếu', NULL, '0434372423'),
(4, 'gửi liên hệ nè', '2026-07-01 16:12:17', 'hieutran02102804@gmail.com', 'Trần văn hiếu', NULL, '0434372423');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `direction_location`
--

CREATE TABLE `direction_location` (
  `id` bigint NOT NULL,
  `pitch` float DEFAULT NULL,
  `title` varchar(255) DEFAULT NULL,
  `yaw` float DEFAULT NULL,
  `from_location_id` bigint DEFAULT NULL,
  `to_location_id` bigint DEFAULT NULL,
  `type` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Đang đổ dữ liệu cho bảng `direction_location`
--

INSERT INTO `direction_location` (`id`, `pitch`, `title`, `yaw`, `from_location_id`, `to_location_id`, `type`) VALUES
(4, -4.61, 'Sảnh F', 6.32, 1, 4, 'MUI_TEN'),
(5, -2.51, 'Dãy nhà E', 35.02, 1, 2, 'MUI_TEN'),
(6, -8.12, 'sảnh khoa công nghệ thông tin', 75.81, 1, 5, 'MUI_TEN'),
(9, -7.08, 'Sảnh F', 103.53, 2, 4, 'MUI_TEN'),
(10, -5.57, 'sảnh khoa công nghệ thông tin', 119.72, 2, 5, 'MUI_TEN'),
(13, -5.11, 'sân phụ', 13.17, 2, 6, 'MUI_TEN'),
(17, -4.51, 'Cổng trường', 169.5, 2, 1, 'MUI_TEN'),
(18, -3.44, 'Sân trường', 68.36, 2, 3, 'MUI_TEN'),
(19, -21.55, 'Cổng trường', 165.27, 4, 1, 'MUI_TEN'),
(22, -50.92, 'sảnh khoa công nghệ thông tin', 121.04, 4, 5, 'MUI_TEN'),
(25, -35.86, 'sân phụ', 162.59, 4, 6, 'MUI_TEN'),
(26, -52.61, 'Cổng trường', 149.6, 7, 1, 'MUI_TEN'),
(28, -4.3, 'sân phụ', -7.76001, 1, 6, 'CANH_CUA'),
(36, -7.64, 'Cổng trường', 18.61, 3, 1, 'MUI_TEN'),
(37, -9.4, 'Dãy nhà E', 257.35, 3, 2, 'MUI_TEN'),
(38, -11.09, 'Sảnh F', 114.68, 3, 4, 'MUI_TEN');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `facility`
--

CREATE TABLE `facility` (
  `id` bigint NOT NULL,
  `address` varchar(255) DEFAULT NULL,
  `created_date` datetime DEFAULT NULL,
  `description` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `google_map` varchar(5000) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `map` varchar(255) DEFAULT NULL,
  `name` varchar(255) DEFAULT NULL,
  `num_view` int DEFAULT NULL,
  `video` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Đang đổ dữ liệu cho bảng `facility`
--

INSERT INTO `facility` (`id`, `address`, `created_date`, `description`, `google_map`, `map`, `name`, `num_view`, `video`) VALUES
(1, '65 Huỳnh Thúc Kháng, Sài Gòn, Hồ Chí Minh', '2026-06-27 15:42:37', '<p>&nbsp;&nbsp; &nbsp;Trường Cao đẳng Kỹ thuật Cao Thắng ban đầu c&oacute; t&ecirc;n l&agrave; Trường Cơ kh&iacute; &Aacute; Ch&acirc;u (L&rsquo;&eacute;cole des M&eacute;caniciens Asiatiques), t&ecirc;n thường gọi l&agrave; Trường B&aacute; Nghệ. Trường được th&agrave;nh lập theo Nghị định của to&agrave;n quyền Đ&ocirc;ng Dương ng&agrave;y 20/2/1906 nhằm&nbsp;<em>&ldquo;đ&agrave;o tạo cho nhu cầu h&agrave;ng hải thương thuyền cho nền cai trị thuộc địa v&agrave; kỹ nghệ địa phương, một đội ngũ thợ cơ kh&iacute; vững tay nghề về m&aacute;y m&oacute;c sử dụng tr&ecirc;n t&agrave;u v&agrave; tr&ecirc;n đất liền&rdquo;&nbsp;</em>. Đ&acirc;y l&agrave; một trong những trường dạy nghề đầu ti&ecirc;n ở Nam Bộ. Trường vinh dự l&agrave; nơi B&aacute;c Hồ (năm 1911) v&agrave; B&aacute;c T&ocirc;n (năm 1915-1917) đ&atilde; từng theo học, v&agrave; cũng từ ng&ocirc;i trường n&agrave;y, nhiều thế hệ cựu học sinh đ&atilde; trở th&agrave;nh những c&aacute;n bộ l&atilde;nh đạo, quản l&yacute; giỏi, những chuy&ecirc;n vi&ecirc;n kỹ thuật h&agrave;ng đầu, những người thợ c&oacute; tay nghề xuất sắc, một số được Nh&agrave; nước phong tặng danh hiệu &ldquo;Anh h&ugrave;ng lao động&rdquo;.</p>\n<p>&nbsp; &nbsp; &nbsp;Từ ng&agrave;y th&agrave;nh lập đến nay, trải qua hơn một thế kỷ tồn tại v&agrave; kh&ocirc;ng ngừng ph&aacute;t triển, Trường đ&atilde; đ&agrave;o tạo nhiều thế hệ học sinh, sinh vi&ecirc;n c&oacute; kiến thức chuy&ecirc;n m&ocirc;n s&acirc;u, c&oacute; tư duy giải quyết vấn đề trong thực tế sản xuất, c&oacute; kỹ năng nghề nghiệp th&agrave;nh thạo, c&oacute; t&aacute;c phong c&ocirc;ng nghiệp, được nhiều cơ quan, doanh nghiệp đ&aacute;nh gi&aacute; cao, đ&oacute;ng g&oacute;p nguồn nh&acirc;n lực cho sự nghiệp c&ocirc;ng nghiệp h&oacute;a, hiện đại h&oacute;a đất nước.&nbsp;<br>Trường đ&atilde; được Nh&agrave; nước trao tặng:</p>\n<p>- Hu&acirc;n chương Lao động hạng nhất (năm 2016).</p>\n<p>- Hu&acirc;n chương Độc lập hạng nhất (năm 2011).</p>\n<p>- Hu&acirc;n chương Độc lập hạng nhất (năm 2006).</p>\n<p>- Hu&acirc;n chương Độc lập hạng ba (năm 2001).</p>\n<p>- Hu&acirc;n chương Lao động hạng nhất (năm 1996).</p>\n<p>- Hu&acirc;n chương Chiến c&ocirc;ng hạng nh&igrave; (năm 1990).</p>\n<p>- Hu&acirc;n chương Lao động hạng ba (năm 1985).</p>\n<p>- Tập thể Trường đạt danh hiệu &ldquo;Trường ti&ecirc;n tiến xuất sắc&rdquo;. Nhiều giảng vi&ecirc;n đạt danh hiệu &ldquo;Nh&agrave; gi&aacute;o ưu t&uacute;&rdquo;, &ldquo;Nh&agrave; gi&aacute;o nh&acirc;n d&acirc;n&rdquo;.</p>\n<p><strong><img src=\"https://caothang.edu.vn/uploads/images/gioi_thieu/Cong_truong_Cao_Thang.jpg\" alt=\"\"></strong></p>\n<p><em>Cổng Trường (đường Huỳnh Th&uacute;c Kh&aacute;ng)</em></p>\n<p><img src=\"https://caothang.edu.vn/uploads/images/gioi_thieu/Nha_lop_hoc_Cao_Thang.jpg\" alt=\"\"><br><em>Nh&agrave; lớp học khang trang</em></p>\n<p><img src=\"https://caothang.edu.vn/uploads/images/gioi_thieu/San_Truong_Cao_Thang.jpg\" alt=\"\"><br><em>S&acirc;n trường&nbsp;</em></p>\n<p>&nbsp; &nbsp; &nbsp;Hiện nay, Trường Cao đẳng kỹ thuật Cao Thắng l&agrave; trường c&ocirc;ng lập, đ&agrave;o tạo tr&igrave;nh độ cao đẳng c&aacute;c ng&agrave;nh, nghề Kỹ thuật c&ocirc;ng nghệ cơ kh&iacute;, điện, điện tử, nhiệt-lạnh, &ocirc;t&ocirc;, c&ocirc;ng nghệ th&ocirc;ng tin v&agrave; kinh tế. Trường c&oacute; đội ngũ giảng vi&ecirc;n đạt chuẩn với tr&igrave;nh độ chuy&ecirc;n m&ocirc;n tốt, được đ&agrave;o tạo ch&iacute;nh quy trong nước, một số được bồi dưỡng nghiệp vụ ở nước ngo&agrave;i. Chương tr&igrave;nh đ&agrave;o tạo tiếp cận với nền gi&aacute;o dục nghề nghiệp ti&ecirc;n tiến của c&aacute;c nước c&ocirc;ng nghiệp ph&aacute;t triển. Một số chương tr&igrave;nh đạt chuẩn kiểm định quốc tế. Cơ sở vật chất của Trường khang trang, sạch sẽ với nhiều thiết bị học tập, thực tập hiện đại. Điều kiện v&agrave; c&aacute;c dịch vụ phục vụ người học đầy đủ v&agrave; thuận lợi.</p>\n<p>&nbsp; &nbsp; &nbsp;Chiến lược ph&aacute;t triển của Trường Cao đẳng Kỹ thuật Cao Thắng l&agrave; trở th&agrave;nh một cơ sở gi&aacute;o dục nghề nghiệp chất lượng cao theo hướng chuẩn h&oacute;a, hiện đại h&oacute;a, x&atilde; hội h&oacute;a v&agrave; hội nhập quốc tế, g&oacute;p phần đ&aacute;p ứng y&ecirc;u cầu cung cấp nguồn nh&acirc;n lực chất lượng cao cho sự nghiệp c&ocirc;ng nghiệp h&oacute;a, hiện đại h&oacute;a v&ugrave;ng, địa phương v&agrave; cả nước.&nbsp;</p>\n<p>&nbsp; &nbsp; &nbsp;Trường bảo đảm mang lại cho đội ngũ giảng vi&ecirc;n, vi&ecirc;n chức một m&ocirc;i trường l&agrave;m việc thuận lợi để c&oacute; thể ph&aacute;t huy năng lực v&agrave; tr&iacute; tuệ của m&igrave;nh gắn với sự nghiệp đ&agrave;o tạo v&agrave; ph&aacute;t triển nguồn nh&acirc;n lực; tạo cho người học m&ocirc;i trường học tập khang trang, hiện đại, được trang bị những kiến thức ti&ecirc;n tiến v&agrave; c&aacute;c kỹ năng cần thiết để lập th&acirc;n, lập nghiệp.</p>', '<iframe src=\"https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3919.5138654116963!2d106.69866941136758!3d10.771899359231297!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752f40a3b49e59%3A0xa1bd14e483a602db!2zVHLGsOG7nW5nIENhbyDEkeG6s25nIEvhu7kgdGh14bqtdCBDYW8gVGjhuq9uZw!5e0!3m2!1svi!2s!4v1782550780877!5m2!1svi!2s\" width=\"600\" height=\"450\" style=\"border:0;\" allowfullscreen=\"\" loading=\"lazy\" referrerpolicy=\"strict-origin-when-cross-origin\"></iframe>', 'http://res.cloudinary.com/deanrupnc/image/upload/v1782550899/v1x6dhmccnflkdtkj8uo.jpg', 'Cở sở chính', 0, 'https://www.youtube.com/watch?v=L3JmHpA2PfQ');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `location`
--

CREATE TABLE `location` (
  `id` bigint NOT NULL,
  `axis_facilityx` float DEFAULT NULL,
  `axis_facilityy` float DEFAULT NULL,
  `description` varchar(255) DEFAULT NULL,
  `image360` varchar(255) DEFAULT NULL,
  `is_initial` bit(1) DEFAULT NULL,
  `name` varchar(255) DEFAULT NULL,
  `rating` float DEFAULT NULL,
  `view_in2dmap` bit(1) DEFAULT NULL,
  `facility_id` bigint DEFAULT NULL,
  `audio` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Đang đổ dữ liệu cho bảng `location`
--

INSERT INTO `location` (`id`, `axis_facilityx`, `axis_facilityy`, `description`, `image360`, `is_initial`, `name`, `rating`, `view_in2dmap`, `facility_id`, `audio`) VALUES
(1, 54.012, 58.2619, 'chi phí xây dựng 12 tỉ', 'http://res.cloudinary.com/deanrupnc/image/upload/v1782555509/yqhrstznecvm5pgwyp4h.jpg', b'1', 'Cổng trường', 4.66667, b'1', 1, 'http://res.cloudinary.com/deanrupnc/video/upload/v1782892899/owfxfykcwfesprrwa0jd.mp3'),
(2, 59.5185, 55.6651, '', 'http://res.cloudinary.com/deanrupnc/image/upload/v1782555583/t8oclcxmuo3foozn4ho6.jpg', b'0', 'Dãy nhà E', NULL, b'1', 1, 'http://res.cloudinary.com/deanrupnc/video/upload/v1782892922/wyjgaaapw8tcbldiertp.mp3'),
(3, 0, 0, 'sân trường rộng 2000m2', 'http://res.cloudinary.com/deanrupnc/image/upload/v1782694526/b67kpc0rnhom0lsisght.jpg', b'0', 'Sân trường', NULL, b'1', 1, 'http://res.cloudinary.com/deanrupnc/video/upload/v1782892939/cgjbtfmpcqn7zc5qudxe.mp3'),
(4, 24.134, 65.4414, 'sảnh rộng rãi', 'http://res.cloudinary.com/deanrupnc/image/upload/v1782694543/kts9qaqzqh7ttz9sqm3g.jpg', b'0', 'Sảnh F', 5, b'1', 1, 'http://res.cloudinary.com/deanrupnc/video/upload/v1782892988/qgisnwftuvden6jkgrmp.mp3'),
(5, 0, 0, 'sảnh chính của khoa công nghệ thông tin', 'http://res.cloudinary.com/deanrupnc/image/upload/v1782694574/jn2jqvet2soan7jzgpu3.jpg', b'0', 'sảnh khoa công nghệ thông tin', NULL, b'1', 1, NULL),
(6, 0, 0, 'sân phụ vui chơi', 'http://res.cloudinary.com/deanrupnc/image/upload/v1782694616/l0oojzjwc8ccrnqydtza.jpg', b'0', 'sân phụ', NULL, b'1', 1, NULL),
(7, 0, 0, 'đây là ảnh test', 'http://res.cloudinary.com/deanrupnc/image/upload/v1782698055/mnpqqwy8dwck9uiawkng.jpg', b'0', 'ảnh test', NULL, b'1', 1, NULL),
(8, 0, 0, 'fewề', 'http://res.cloudinary.com/deanrupnc/image/upload/v1782884502/kpb6jmy7ws6cfzqrpiih.jpg', b'0', 'lầu 5 - dãy nhà C', NULL, b'0', 1, NULL);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `users`
--

CREATE TABLE `users` (
  `id` bigint NOT NULL,
  `activation_key` varchar(255) DEFAULT NULL,
  `actived` bit(1) DEFAULT NULL,
  `avatar` varchar(255) DEFAULT NULL,
  `created_date` date DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `fullname` varchar(255) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  `phone` varchar(255) DEFAULT NULL,
  `remember_key` varchar(255) DEFAULT NULL,
  `token_fcm` varchar(255) DEFAULT NULL,
  `authority_name` varchar(255) DEFAULT NULL,
  `user_type` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Đang đổ dữ liệu cho bảng `users`
--

INSERT INTO `users` (`id`, `activation_key`, `actived`, `avatar`, `created_date`, `email`, `fullname`, `password`, `phone`, `remember_key`, `token_fcm`, `authority_name`, `user_type`) VALUES
(1, NULL, b'1', NULL, '2026-06-27', 'admin@gmail.com', 'ADMIN', '$2a$10$Ntek0UvfJPiDgdnuWeIQt.RtqkT5I11K9dRvUJylEUx7zsYEHRTLK', '0332414144', NULL, NULL, 'ROLE_ADMIN', 'EMAIL'),
(2, NULL, b'1', 'http://res.cloudinary.com/deanrupnc/image/upload/v1782548182/scqh0mcsathswjspyr1h.jpg', '2026-06-27', 'hieutran02102804@gmail.com', 'Trần văn hiếu', '$2a$10$nYvWxlSPZgHRl2D9mHApOu7IngozaPLnG8y017yo/2nO5APFJpkMe', '0434372423', NULL, NULL, 'ROLE_USER', 'EMAIL'),
(4, NULL, b'1', NULL, '2026-06-29', 'edustar343@gmail.com', 'edustar', NULL, NULL, NULL, NULL, 'ROLE_USER', 'GOOGLE');

--
-- Chỉ mục cho các bảng đã đổ
--

--
-- Chỉ mục cho bảng `authority`
--
ALTER TABLE `authority`
  ADD PRIMARY KEY (`name`);

--
-- Chỉ mục cho bảng `cloud_key`
--
ALTER TABLE `cloud_key`
  ADD PRIMARY KEY (`id`);

--
-- Chỉ mục cho bảng `comment`
--
ALTER TABLE `comment`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FKqm52p1v3o13hy268he0wcngr5` (`user_id`);

--
-- Chỉ mục cho bảng `contact`
--
ALTER TABLE `contact`
  ADD PRIMARY KEY (`id`);

--
-- Chỉ mục cho bảng `direction_location`
--
ALTER TABLE `direction_location`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FKe6ngyqghb1g4nt1vpe29doi3h` (`from_location_id`),
  ADD KEY `FKgcirl6r7uks5u9x4cx5k5k8xm` (`to_location_id`);

--
-- Chỉ mục cho bảng `facility`
--
ALTER TABLE `facility`
  ADD PRIMARY KEY (`id`);

--
-- Chỉ mục cho bảng `location`
--
ALTER TABLE `location`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FK5ln0fj4yfbhjm3i7lnjiytc41` (`facility_id`);

--
-- Chỉ mục cho bảng `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FKq6r7e19l5xjmty0j0w6i2inlv` (`authority_name`);

--
-- AUTO_INCREMENT cho các bảng đã đổ
--

--
-- AUTO_INCREMENT cho bảng `cloud_key`
--
ALTER TABLE `cloud_key`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT cho bảng `comment`
--
ALTER TABLE `comment`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT cho bảng `contact`
--
ALTER TABLE `contact`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT cho bảng `direction_location`
--
ALTER TABLE `direction_location`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=40;

--
-- AUTO_INCREMENT cho bảng `facility`
--
ALTER TABLE `facility`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT cho bảng `location`
--
ALTER TABLE `location`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT cho bảng `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Các ràng buộc cho các bảng đã đổ
--

--
-- Các ràng buộc cho bảng `comment`
--
ALTER TABLE `comment`
  ADD CONSTRAINT `FKqm52p1v3o13hy268he0wcngr5` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Các ràng buộc cho bảng `direction_location`
--
ALTER TABLE `direction_location`
  ADD CONSTRAINT `FKe6ngyqghb1g4nt1vpe29doi3h` FOREIGN KEY (`from_location_id`) REFERENCES `location` (`id`),
  ADD CONSTRAINT `FKgcirl6r7uks5u9x4cx5k5k8xm` FOREIGN KEY (`to_location_id`) REFERENCES `location` (`id`);

--
-- Các ràng buộc cho bảng `location`
--
ALTER TABLE `location`
  ADD CONSTRAINT `FK5ln0fj4yfbhjm3i7lnjiytc41` FOREIGN KEY (`facility_id`) REFERENCES `facility` (`id`);

--
-- Các ràng buộc cho bảng `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `FKq6r7e19l5xjmty0j0w6i2inlv` FOREIGN KEY (`authority_name`) REFERENCES `authority` (`name`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;

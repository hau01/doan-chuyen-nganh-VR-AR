import React, { useState } from 'react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { postMethod } from '../../services/request';
import Swal from 'sweetalert2';

function DatLaiMatKhauPage() {
    // Sử dụng State để quản lý mật khẩu thay vì lấy từ form submit (chuẩn React hơn)
    const [password, setPassword] = useState('');
    const [repassword, setRepassword] = useState('');

    // Hàm xử lý logic Đặt lại mật khẩu
    async function handleResetPassword(event) {
        event.preventDefault();

        // Lấy thông tin email và key từ URL Query Parameters
        const urlParams = new URLSearchParams(window.location.search);
        const email = urlParams.get("email");
        const key = urlParams.get("key");

        // Kiểm tra mật khẩu khớp nhau hay không
        if (password !== repassword) {
            toast.warning("Mật khẩu xác nhận không trùng khớp!");
            return;
        }

        if (!email || !key) {
            toast.error("Đường dẫn không hợp lệ hoặc thiếu thông tin xác thực!");
            return;
        }

        try {
            // Gọi API khôi phục mật khẩu từ backend
            const res = await postMethod(`/api/user/public/finish-reset-pass?email=${email}&key=${key}&password=${password}`);
            
            if (res.status < 300) {
                Swal.fire({
                    title: "Thông báo",
                    text: "Đặt lại mật khẩu thành công",
                    icon: "success",
                    preConfirm: () => {
                        window.location.replace("/login"); // Điều hướng về trang đăng nhập
                    }
                });
            } else if (res.status === 417) {
                const result = await res.json();
                toast.warning(result.defaultMessage || "Có lỗi xảy ra!");
            } else {
                toast.error("Yêu cầu thất bại. Vui lòng thử lại sau!");
            }
        } catch (error) {
            console.error("Lỗi đặt lại mật khẩu:", error);
            toast.error("Không thể kết nối tới hệ thống!");
        }
    }

    return (
        <div className="login-section">
            <div className="block-img-login">
                {/* Sử dụng đường dẫn tương đối từ thư mục public đã cấu hình trước đó */}
                <img src="/image/logo.jpg" alt="Logo" className="img-logo-login" />
            </div>

            <form onSubmit={handleResetPassword} method="post" className="content-modal-login">
                <div className="divider">
                    <span>Đặt Lại Mật Khẩu</span>
                </div>

                <input 
                    name="password" 
                    id="newPassword" 
                    required 
                    type="password" 
                    className="form-control input-login" 
                    placeholder="Nhập mật khẩu mới" 
                    autoComplete="off"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                <input 
                    name="repassword" 
                    id="confirmPassword" 
                    required 
                    type="password" 
                    className="form-control input-login" 
                    placeholder="Xác nhận mật khẩu mới" 
                    autoComplete="off"
                    value={repassword}
                    onChange={(e) => setRepassword(e.target.value)}
                />

                <button type="submit" className="w-100 btn btn-primary btn-login-main form-control">
                    Xác Nhận
                </button>

                <div className="center-block">
                    <a className="text-center" href="/login">← Quay lại đăng nhập</a>
                </div>
            </form>
        </div>
    );
}

export default DatLaiMatKhauPage;
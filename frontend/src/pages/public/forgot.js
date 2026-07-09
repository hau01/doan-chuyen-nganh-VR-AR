import React, { useState } from 'react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import logologin from '../../assest/images/logologin.jpg'; // Bạn có thể sử dụng ảnh này nếu cần chèn vào giao diện
import { postMethod } from '../../services/request';
import Swal from 'sweetalert2';

function ForgotPage() {
    // 1. Quản lý giá trị email bằng State của React
    const [email, setEmail] = useState('');

    // 2. Đưa hàm xử lý logic vào trong Component để dễ dàng truy cập State
    async function handleForgotPassword(event) {
        event.preventDefault();

        // Kiểm tra xem đã nhập email chưa (phòng hờ)
        if (!email) {
            toast.warning("Vui lòng nhập email!");
            return;
        }

        try {
            // Gọi API gửi mã/link quên mật khẩu
            const res = await postMethod('/api/user/public/init-forgotpasss?email=' + email);
            
            if (res.status < 300) {
                Swal.fire({
                    title: "Thông báo",
                    text: "Kiểm tra email của bạn",
                    icon: "success",
                    preConfirm: () => {
                        window.location.replace("/login"); // Thêm dấu / để điều hướng chuẩn xác hơn
                    }
                });
            } else if (res.status === 417) {
                const result = await res.json();
                toast.warning(result.defaultMessage || "Có lỗi xảy ra, vui lòng thử lại!");
            } else {
                toast.error("Hệ thống gặp sự cố. Vui lòng thử lại sau!");
            }
        } catch (error) {
            console.error("Lỗi gửi yêu cầu quên mật khẩu:", error);
            toast.error("Không thể kết nối đến máy chủ!");
        }
    }

    return (
        <div className="contentweb">
            <div className="container">
                <div className="dangnhapform">
                    <div className="divctlogin">
                        <p className="labeldangnhap">Quên mật khẩu</p>
                        
                        {/* 3. Sửa autocomplete thành dạng camelCase (autoComplete) */}
                        <form onSubmit={handleForgotPassword} autoComplete="off">
                            <label className="lbform">Nhập email của bạn</label>
                            
                            {/* 4. Ràng buộc input với state của React */}
                            <input 
                                required 
                                id="email" 
                                type="email" // Chuyển thành type="email" để trình duyệt tự động check định dạng
                                className="inputlogin" 
                                value={email}
                                onChange={(e) => setEmail(e.target.value)} 
                            />
                            
                            <button type="submit" className="btndangnhap">XÁC NHẬN</button>
                            
                            <button 
                                type="button"  
                                onClick={() => { window.location.href = '/login' }} 
                                className="btndangky"
                            >
                                ĐĂNG NHẬP
                            </button>
                        </form>
                        <br /><br /><br />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ForgotPage;
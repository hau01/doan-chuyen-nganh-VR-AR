import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { getMethod, uploadSingleFile, postMethodPayload } from '../../services/request';
import Swal from 'sweetalert2';
import React from 'react';
import { useNavigate } from 'react-router-dom';

const AdminAddAccount = () => {
    const navigate = useNavigate();
    const [departments, setDepartments] = useState([]);
    const [showPassword, setShowPassword] = useState(false); // Quản lý ẩn/hiện mật khẩu
    
    // 1. Khởi tạo State account với đầy đủ cấu trúc trường mặc định để tránh lỗi undefined
    const [account, setAccount] = useState({
        id: null,
        fullname: '',
        email: '',
        phone: '',
        password: '',
        actived: true,
        avatar: '',
        authorities: { name: 'ROLE_USER' },
    });

    // 2. Hook useEffect tải danh sách phòng ban và chi tiết tài khoản (nếu có id trên URL)
    useEffect(() => {
        const getAccount = async () => {
            const uls = new URL(document.URL);
            const id = uls.searchParams.get("id");
            if (id != null) {
                const response = await getMethod('/api/user/admin/' + id);
                const result = await response.json();
                
                setAccount({
                    id: result.id || null,
                    fullname: result.fullname || '',
                    email: result.email || '',
                    phone: result.phone || '',
                    password: '', // Khi update thường để trống mật khẩu, trừ khi muốn đổi
                    actived: result.actived !== undefined ? result.actived : true,
                    avatar: result.avatar || '',
                    authorities: {
                        name: result.authorities?.name || result.authorities?.[0]?.authority || 'ROLE_USER'
                    }
                });
            }
        };
        getAccount();
    }, []);

    // 3. Hàm xử lý thay đổi dữ liệu đồng loạt cho các ô nhập thông thường
    const handleInputChange = (e) => {
        const { id, value } = e.target;
        setAccount(prev => ({
            ...prev,
            [id]: value
        }));
    };

    // 4. Hàm xử lý tải ảnh đại diện lên Server thông qua API uploadSingleFile
    const handleAvatarChange = async (e) => {
        // e.target chính là filePath (thẻ input) mà hàm uploadSingleFile của bạn cần
        const inputElement = e.target; 
        if (!inputElement.files || inputElement.files.length === 0) return;

        // 1. Khóa nút Submit và đổi text thông báo trực quan
        const btnSubmit = document.getElementById("btn-submit");
        let originalText = "";
        if (btnSubmit) {
            btnSubmit.disabled = true;
            originalText = btnSubmit.innerHTML;
            btnSubmit.innerHTML = `<i class="fas fa-spinner fa-spin me-2"></i>Đang tải ảnh...`;
        }

        try {
            // 2. Gọi hàm uploadSingleFile có sẵn của bạn và truyền e.target vào
            const linkImage = await uploadSingleFile(inputElement);

            if (linkImage != null) {
                // 3. Cập nhật link ảnh trả về vào State để hiển thị lên giao diện
                setAccount(prev => ({ 
                    ...prev, 
                    avatar: linkImage 
                }));
                toast.success("Tải ảnh đại diện lên thành công!");
            } else {
                toast.error("Không thể tải ảnh lên hệ thống.");
            }
        } catch (error) {
            console.error("Lỗi upload file:", error);
            toast.error("Quá trình tải ảnh lên gặp lỗi!");
        } finally {
            // 4. Trả lại trạng thái ban đầu cho nút Submit
            if (btnSubmit) {
                btnSubmit.disabled = false;
                btnSubmit.innerHTML = originalText;
            }
        }
    };

    // 5. Hàm lưu hoặc cập nhật thông tin tài khoản
    async function saveAccount(event) {
        event.preventDefault(); // Ngăn hành động tải lại trang của form

        // Kiểm tra ràng buộc bắt buộc cho các Object lồng nhau trước khi gửi đi

        try {
            const res = await postMethodPayload('http://localhost:8080/api/user/admin/create-update', account);
            if (res.status < 300) {
                Swal.fire({
                    title: "Thông báo",
                    text: account.id == null ? "Thêm người dùng thành công!" : "Cập nhật người dùng thành công!",
                    icon: "success",
                    confirmButtonColor: "#3b82f6",
                    confirmButtonText: "OK"
                }).then(() => {
                    navigate('/admin/account'); // Điều hướng an toàn về trang danh sách bằng React Router
                });
            } else {
                toast.error("Lưu thông tin thất bại, vui lòng kiểm tra lại dữ liệu!");
            }
        } catch (error) {
            console.error("Lỗi khi lưu tài khoản:", error);
            toast.error("Mất kết nối với máy chủ!");
        }
    }

    return (
        <div className="p-4 fade-in-up">
            {/* Breadcrumb điều hướng */}
            <div className="admin-add-breadcrumb mb-4">
                <nav aria-label="breadcrumb">
                    <ol className="breadcrumb mb-0">
                        <li className="breadcrumb-item"><a href="/admin/dashboard" style={{ color: '#3b82f6', textDecoration: 'none' }}>Dashboard</a></li>
                        <li className="breadcrumb-item"><a href="/admin/account" style={{ color: '#3b82f6', textDecoration: 'none' }}>Quản lý tài khoản</a></li>
                        <li className="breadcrumb-item active" style={{ color: '#64748b' }}>
                            {account.id == null ? 'Thêm tài khoản' : 'Cập nhật tài khoản'}
                        </li>
                    </ol>
                </nav>
            </div>

            {/* Thẻ chứa Khung Form lớn */}
            <div className="admin-add-card">
                <div className="admin-add-card-header">
                    <div className="d-flex align-items-center gap-3">
                        <div className="admin-add-icon-wrapper">
                            <i className={account.id == null ? "fas fa-user-plus" : "fas fa-user-edit"}></i>
                        </div>
                        <div>
                            <h3 className="admin-add-title">{account.id == null ? 'Thêm tài khoản mới' : 'Cập nhật tài khoản'}</h3>
                            <p className="admin-add-subtitle">Nhập thông tin chi tiết để quản lý tài khoản</p>
                        </div>
                    </div>
                </div>

                <div className="admin-add-card-body">
                    <form onSubmit={saveAccount}>
                        <div className="row">
                            
                            {/* CỘT BÊN TRÁI: ẢNH ĐẠI DIỆN VÀ TRẠNG THÁI */}
                            <div className="col-lg-3">
                                <div className="admin-add-avatar-wrapper">
                                    <div className="admin-add-avatar-container">
                                        <img 
                                            id="imgpreview" 
                                            className="admin-add-avatar-preview"
                                            src={account.avatar || `https://ui-avatars.com/api/?background=3b82f6&color=fff&name=${encodeURIComponent(account.fullname || 'Cat')}&size=200`}
                                            alt="Avatar Preview"
                                        />
                                        <div className="admin-add-avatar-overlay">
                                            <label htmlFor="fileanhdaidientl" className="admin-add-avatar-btn" style={{ cursor: 'pointer' }}>
                                                <i className="fas fa-camera"></i>
                                                <span>Chọn ảnh</span>
                                            </label>
                                        </div>
                                    </div>
                                    <input 
                                        type="file" 
                                        id="fileanhdaidientl" 
                                        className="admin-add-avatar-input" 
                                        accept="image/*" 
                                        style={{ display: 'none' }}
                                        onChange={handleAvatarChange}
                                    />
                                    <p className="admin-add-avatar-hint mt-2">Hỗ trợ: JPG, PNG, GIF. Tối đa 5MB</p>

                                    {/* Nhập URL ảnh thủ công */}
                                    <div className="admin-add-avatar-url mt-3">
                                        <div className="form-floating">
                                            <input 
                                                type="text" 
                                                className="form-control admin-add-floating-input" 
                                                id="image"
                                                value={account.avatar}
                                                onChange={(e) => setAccount(prev => ({ ...prev, avatar: e.target.value }))}
                                                placeholder="URL ảnh"
                                            />
                                            <label><i className="fas fa-link me-2"></i>Hoặc nhập URL ảnh</label>
                                        </div>
                                    </div>
                                </div>


                            </div>

                            {/* CỘT BÊN PHẢI: KHU VỰC NHẬP THÔNG TIN CHI TIẾT FORM */}
                            <div className="col-lg-9">
                                <div className="row g-4">
                                    {/* Họ tên */}
                                    <div className="col-md-6">
                                        <div className="form-floating admin-add-floating-group">
                                            <input 
                                                type="text" 
                                                className="form-control admin-add-floating-input" 
                                                id="fullname"
                                                placeholder="Họ và tên" 
                                                required
                                                value={account.fullname}
                                                onChange={handleInputChange}
                                            />
                                            <label><i className="fas fa-user me-2"></i>Họ và tên <span className="text-danger">*</span></label>
                                        </div>
                                    </div>

                                    {/* Email */}
                                    <div className="col-md-6">
                                        <div className="form-floating admin-add-floating-group">
                                            <input 
                                                type="email" 
                                                className="form-control admin-add-floating-input" 
                                                id="email"
                                                placeholder="Email" 
                                                required
                                                value={account.email}
                                                onChange={handleInputChange}
                                            />
                                            <label><i className="fas fa-envelope me-2"></i>Email <span className="text-danger">*</span></label>
                                        </div>
                                    </div>

                                    {/* Số điện thoại */}
                                    <div className="col-md-6">
                                        <div className="form-floating admin-add-floating-group">
                                            <input 
                                                type="tel" 
                                                className="form-control admin-add-floating-input" 
                                                id="phone"
                                                placeholder="Số điện thoại"
                                                value={account.phone}
                                                onChange={handleInputChange}
                                            />
                                            <label><i className="fas fa-phone me-2"></i>Số điện thoại</label>
                                        </div>
                                    </div>

                                    {/* Mật khẩu */}
                                    <div className="col-md-6">
                                        <div className="form-floating admin-add-floating-group">
                                            <input 
                                                type={showPassword ? "text" : "password"} 
                                                className="form-control admin-add-floating-input" 
                                                id="password"
                                                placeholder="Mật khẩu" 
                                                required={account.id == null} // Chỉ bắt buộc nhập mật khẩu khi thêm mới
                                                value={account.password}
                                                onChange={handleInputChange}
                                            />
                                            <label><i className="fas fa-lock me-2"></i>Mật khẩu {account.id == null && <span className="text-danger">*</span>}</label>
                                            <button 
                                                type="button" 
                                                className="admin-add-password-toggle" 
                                                onClick={() => setShowPassword(!showPassword)}
                                                style={{ background: 'none', border: 'none', position: 'absolute', right: '15px', top: '18px', zIndex: 5 }}
                                            >
                                                <i className={showPassword ? "fas fa-eye-slash" : "fas fa-eye"}></i>
                                            </button>
                                        </div>
                                    </div>

                                    {/* Vai trò */}
                                    <div className="col-md-6">
                                        <div className="form-floating admin-add-floating-group">
                                            <select 
                                                className="form-select admin-add-floating-input" 
                                                id="role" 
                                                required
                                                value={account.authorities.name}
                                                onChange={(e) => setAccount(prev => ({ ...prev, authorities: { name: e.target.value } }))}
                                            >
                                                <option value="ROLE_ADMIN">Quản trị viên (ADMIN)</option>
                                                <option value="ROLE_USER">Người dùng</option>
                                            </select>
                                            <label><i className="fas fa-shield-alt me-2"></i>Vai trò <span className="text-danger">*</span></label>
                                        </div>
                                    </div>
                                    {/* Khóa / Kích hoạt tài khoản */}
                                    <div className="col-md-6">
                                        <div className="form-check form-switch admin-add-toggle-container">
                                            <input 
                                                className="form-check-input" 
                                                type="checkbox" 
                                                role="switch" 
                                                id="actived"
                                                checked={account.actived}
                                                onChange={(e) => setAccount(prev => ({ ...prev, actived: e.target.checked }))}
                                                style={{ width: '3rem', height: '1.5rem', cursor: 'pointer' }}
                                            />
                                            <label className="form-check-label ms-3" htmlFor="actived">
                                                <span id="statusLabel" className={`badge ${account.actived ? 'bg-success' : 'bg-danger'}`}>
                                                    {account.actived ? 'Đang hoạt động' : 'Đang bị khóa'}
                                                </span>
                                            </label>
                                        </div>
                                    </div>



                                </div>
                            </div>

                        </div>

                        {/* THANH THAO TÁC NÚT BẤM (Dưới cùng form) */}
                        <div className="admin-add-actions">
                            <button 
                                type="button" 
                                className="admin-add-btn-cancel" 
                                onClick={() => navigate('/admin/account')}
                            >
                                <i className="fas fa-times me-2"></i>Hủy bỏ
                            </button>
                            <button 
                                type="submit" 
                                id="btn-submit" 
                                className="admin-add-btn-submit"
                            >
                                <i className="fas fa-save me-2"></i>
                                {account.id == null ? 'Thêm tài khoản' : 'Cập nhật tài khoản'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AdminAddAccount;
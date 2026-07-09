import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { getMethod, postMethodPayload } from '../../services/request';
import Swal from 'sweetalert2';
import React from 'react';
import { useNavigate } from 'react-router-dom';

const AdminAddCloudKey = () => {
    const navigate = useNavigate();
    
    // 1. Khởi tạo State với cấu trúc dữ liệu của CloudKey Entity
    const [cloudKey, setCloudKey] = useState({
        id: null,
        cloudName: '',
        apiKey: '',
        apiSecret: '',
        gmail: '',
        isPrimary: false
    });

    // 2. Kiểm tra URL Params để lấy thông tin chi tiết Cloud Key nếu ở trạng thái Cập nhật (Update)
    useEffect(() => {
        const getCloudKeyDetails = async () => {
            const uls = new URL(document.URL);
            const id = uls.searchParams.get("id");
            if (id != null) {
                try {
                    // Gọi đúng endpoint findById của CloudinaryApi
                    const response = await getMethod('/api/cloudinary/admin/findById?id=' + id);
                    if (response.status < 300) {
                        const result = await response.json();
                        setCloudKey({
                            id: result.id || null,
                            cloudName: result.cloudName || '',
                            apiKey: result.apiKey || '',
                            apiSecret: result.apiSecret || '',
                            gmail: result.gmail || '',
                            isPrimary: result.isPrimary ?? false
                        });
                    }
                } catch (error) {
                    console.error("Lỗi lấy thông tin cấu hình Cloud:", error);
                    toast.error("Không thể tải thông tin cấu hình Cloud này!");
                }
            }
        };
        getCloudKeyDetails();
    }, []);

    // 3. Hàm xử lý thay đổi dữ liệu của các trường nhập liệu thông thường
    const handleInputChange = (e) => {
        const { id, value } = e.target;
        setCloudKey(prev => ({ ...prev, [id]: value }));
    };

    // Hàm xử lý riêng cho checkbox / switch trạng thái Mặc định
    const handleCheckboxChange = (e) => {
        setCloudKey(prev => ({ ...prev, isPrimary: e.target.checked }));
    };

    // 4. Hàm xử lý lưu hoặc cập nhật dữ liệu cấu hình Cloud
    async function saveCloudKey(event) {
        event.preventDefault(); // Ngăn hành động reload trang của thẻ form

        // Validation cơ bản dữ liệu đầu vào
        if (!cloudKey.cloudName.trim()) {
            toast.warning("Vui lòng nhập Tên Cloud (Cloud Name)!");
            return;
        }
        if (!cloudKey.apiKey.trim()) {
            toast.warning("Vui lòng nhập API Key!");
            return;
        }
        if (!cloudKey.apiSecret.trim()) {
            toast.warning("Vui lòng nhập API Secret!");
            return;
        }

        const btnSubmit = document.getElementById("btn-submit");
        if (btnSubmit) btnSubmit.disabled = true;

        try {
            // Gọi đúng endpoint save của CloudinaryApi
            const response = await postMethodPayload(`/api/cloudinary/admin/save`, cloudKey);
            if (response != null && (response.status === 200 || response.status === 201)) {
                Swal.fire({
                    title: "Thông báo",
                    text: cloudKey.id == null ? "Thêm cấu hình Cloud thành công!" : "Cập nhật cấu hình Cloud thành công!",
                    icon: "success",
                    confirmButtonColor: "#3b82f6",
                    confirmButtonText: "OK"
                }).then(() => {
                    navigate('/admin/cloud'); // Điều hướng an toàn về trang quản lý cloud
                });
            } else {
                toast.error("Lưu thông tin thất bại, kiểm tra lại dữ liệu!");
            }
        } catch (error) {
            console.error("Lỗi khi gửi dữ liệu cấu hình Cloud:", error);
            toast.error("Mất kết nối với máy chủ!");
        } finally {
            if (btnSubmit) btnSubmit.disabled = false;
        }
    }

    return (
        <div className="p-4 fade-in-up">
            {/* Breadcrumb điều hướng */}
            <div className="admin-add-breadcrumb mb-4">
                <nav aria-label="breadcrumb">
                    <ol className="breadcrumb mb-0">
                        <li className="breadcrumb-item"><a href="/admin/dashboard" style={{ color: '#3b82f6', textDecoration: 'none' }}>Dashboard</a></li>
                        <li className="breadcrumb-item"><a href="/admin/cloud" style={{ color: '#3b82f6', textDecoration: 'none' }}>Quản lý Cloud</a></li>
                        <li className="breadcrumb-item active" style={{ color: '#64748b' }}>
                            {cloudKey.id == null ? 'Thêm cấu hình' : 'Cập nhật cấu hình'}
                        </li>
                    </ol>
                </nav>
            </div>

            {/* Khung Thẻ Card chính */}
            <div className="admin-add-card">
                <div className="admin-add-card-header">
                    <div className="d-flex align-items-center gap-3">
                        <div className="admin-add-icon-wrapper" style={{ backgroundColor: '#eff6ff', color: '#3b82f6' }}>
                            <i className="fas fa-cloud"></i>
                        </div>
                        <div>
                            <h3 className="admin-add-title">
                                {cloudKey.id == null ? 'Thêm cấu hình Cloud mới' : 'Cập nhật cấu hình Cloud'}
                            </h3>
                            <p className="admin-add-subtitle">Nhập thông tin kết nối API để định cấu hình lưu trữ Cloudinary hệ thống</p>
                        </div>
                    </div>
                </div>

                <div className="admin-add-card-body">
                    <form onSubmit={saveCloudKey}>
                        <div className="row g-4">
                            
                            {/* Tên Cloud (Cloud Name) */}
                            <div className="col-md-6">
                                <div className="form-floating admin-add-floating-group">
                                    <input 
                                        type="text" 
                                        className="form-control admin-add-floating-input" 
                                        id="cloudName"
                                        placeholder="Tên Cloud (Cloud Name)" 
                                        required
                                        value={cloudKey.cloudName}
                                        onChange={handleInputChange}
                                    />
                                    <label><i className="fas fa-server me-2"></i>Tên Cloud (Cloud Name) <span className="text-danger">*</span></label>
                                    {cloudKey.cloudName.trim() && (
                                        <div className="admin-add-input-icon">
                                            <i className="fas fa-check-circle text-success"></i>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Địa chỉ Gmail quản lý tài khoản */}
                            <div className="col-md-6">
                                <div className="form-floating admin-add-floating-group">
                                    <input 
                                        type="email" 
                                        className="form-control admin-add-floating-input" 
                                        id="gmail"
                                        placeholder="Gmail quản trị" 
                                        value={cloudKey.gmail}
                                        onChange={handleInputChange}
                                    />
                                    <label><i className="fas fa-envelope me-2"></i>Gmail liên kết / quản lý</label>
                                </div>
                            </div>

                            {/* API Key */}
                            <div className="col-md-6">
                                <div className="form-floating admin-add-floating-group">
                                    <input 
                                        type="text" 
                                        className="form-control admin-add-floating-input" 
                                        id="apiKey"
                                        placeholder="API Key" 
                                        required
                                        value={cloudKey.apiKey}
                                        onChange={handleInputChange}
                                    />
                                    <label><i className="fas fa-key me-2"></i>API Key <span className="text-danger">*</span></label>
                                </div>
                            </div>

                            {/* API Secret */}
                            <div className="col-md-6">
                                <div className="form-floating admin-add-floating-group">
                                    <input 
                                        className="form-control admin-add-floating-input" 
                                        id="apiSecret"
                                        placeholder="API Secret" 
                                        required
                                        value={cloudKey.apiSecret}
                                        onChange={handleInputChange}
                                    />
                                    <label><i className="fas fa-lock me-2"></i>API Secret <span className="text-danger">*</span></label>
                                </div>
                            </div>

                            {/* Trạng thái đặt làm mặc định (isPrimary) */}
                            <div className="col-12">
                                <div className="form-check form-switch admin-add-toggle-container">
                                    <input 
                                        className="form-check-input" 
                                        type="checkbox" 
                                        role="switch" 
                                        id="isPrimary"
                                        style={{ width: '2.5em', height: '1.25em', cursor: 'pointer' }}
                                        checked={cloudKey.isPrimary}
                                        onChange={handleCheckboxChange}
                                    />
                                    <label className="form-check-label fw-bold text-dark mb-0" htmlFor="isPrimary" style={{ cursor: 'pointer' }}>
                                        Đặt làm tài khoản cấu hình mặc định (Primary)
                                    </label>
                                </div>
                            </div>

                            {/* Khung Thông báo / Lưu ý bảo mật */}
                            <div className="col-12">
                                <div className="alert alert-warning border-0 shadow-sm mb-0">
                                    <i className="fas fa-exclamation-triangle me-2"></i>
                                    <strong>Chú ý bảo mật:</strong> Tuyệt đối không chia sẻ chuỗi <em>API Secret</em> cho bất kỳ ai. Hệ thống tự động mã hóa đầu cuối thông tin cấu hình này.
                                </div>
                            </div>
                            
                        </div>

                        {/* KHU VỰC CÁC NÚT THAO TÁC HÀNH ĐỘNG */}
                        <div className="admin-add-actions mt-4">
                            <button 
                                type="button" 
                                className="admin-add-btn-cancel" 
                                onClick={() => navigate('/admin/cloud')}
                            >
                                <i className="fas fa-times me-2"></i>Hủy bỏ
                            </button>
                            <button 
                                id="btn-submit" 
                                type="submit" 
                                className="admin-add-btn-submit"
                            >
                                <i className="fas fa-save me-2"></i>Lưu cấu hình Cloud
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AdminAddCloudKey;
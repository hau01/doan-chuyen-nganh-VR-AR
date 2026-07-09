import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { getMethod, uploadSingleFile, postMethodPayload } from '../../services/request';
import Swal from 'sweetalert2';
import { Editor } from '@tinymce/tinymce-react';
import React, { useRef } from 'react';

const AdminAddFacility = () => {
    const editorRef = useRef(null);

    // 1. Khởi tạo State facility tương tự như addAccount để kiểm soát dữ liệu chặt chẽ[cite: 1]
    const [facility, setFacility] = useState({
        id: null,
        name: '',
        address: '',
        googleMap: '',
        video: '',
        description: '',
        map: '', // Đường dẫn ảnh sơ đồ cơ sở
        numView: 0
    });

    // 2. Tải dữ liệu cũ nếu ở chế độ cập nhật (có ID trên URL)[cite: 1]
    useEffect(() => {
        const getFacilityDetails = async () => {
            const uls = new URL(document.URL);
            const id = uls.searchParams.get("id");
            if (id != null) {
                try {
                    const response = await getMethod('/api/facility/public/' + id);
                    if (response.status < 300) {
                        const result = await response.json();
                        setFacility({
                            id: result.id || null,
                            name: result.name || '',
                            address: result.address || '',
                            googleMap: result.googleMap || '',
                            video: result.video || '',
                            description: result.description || '',
                            map: result.map || '',
                            numView: result.numView || 0
                        });
                    }
                } catch (error) {
                    console.error("Lỗi lấy thông tin cơ sở:", error);
                    toast.error("Không thể tải thông tin chi tiết cơ sở vật chất này!");
                }
            }
        };
        getFacilityDetails();
    }, []);

    // 3. Hàm xử lý thay đổi dữ liệu cho các ô input thông thường[cite: 1]
    const handleInputChange = (e) => {
        const { id, value } = e.target;
        setFacility(prev => ({
            ...prev,
            [id]: value
        }));
    };

    // Hàm riêng cho trình soạn thảo TinyMCE
    const handleEditorChange = (content) => {
        setFacility(prev => ({
            ...prev,
            description: content
        }));
    };

    // 4. Kế thừa logic xử lý file từ addAccount: Hiển thị preview ngay lập tức & điền link tự động[cite: 1]
    const handleMapImageChange = async (e) => {
        const inputElement = e.target;
        if (!inputElement.files || inputElement.files.length === 0) return;

        // Tạo URL ảo local để hiển thị lên khung preview ngay tắp lự[cite: 1]
        const localImageUrl = URL.createObjectURL(inputElement.files[0]);
        setFacility(prev => ({
            ...prev,
            map: localImageUrl
        }));

        // Khóa nút submit tạm thời[cite: 1]
        const btnSubmit = document.getElementById("btn-submit");
        let originalText = "";
        if (btnSubmit) {
            btnSubmit.disabled = true;
            originalText = btnSubmit.innerHTML;
            btnSubmit.innerHTML = `<i class="fas fa-spinner fa-spin me-2"></i>Đang tải sơ đồ...`;
        }

        try {
            // Đẩy file lên server[cite: 1]
            const linkImage = await uploadSingleFile(inputElement);

            if (linkImage != null) {
                // Đè link thật của server vào state. Ô input URL có value={facility.map} sẽ tự động cập nhật[cite: 1]
                setFacility(prev => ({
                    ...prev,
                    map: linkImage
                }));
                toast.success("Tải sơ đồ mặt bằng lên thành công!");
            } else {
                toast.error("Không thể tải sơ đồ lên hệ thống.");
            }
        } catch (error) {
            console.error("Lỗi upload file sơ đồ:", error);
            toast.error("Quá trình tải sơ đồ lên gặp lỗi!");
        } finally {
            // Thu hồi bộ nhớ URL ảo[cite: 1]
            URL.revokeObjectURL(localImageUrl);
            if (btnSubmit) {
                btnSubmit.disabled = false;
                btnSubmit.innerHTML = originalText;
            }
        }
    };

    // 5. Hàm lưu hoặc cập nhật cơ sở vật chất[cite: 1]
    async function saveFacility(event) {
        event.preventDefault(); // Chặn tải lại trang[cite: 1]

        try {
            const response = await postMethodPayload('/api/facility/admin/save', facility);
            if (response.status < 300) {
                Swal.fire({
                    title: "Thông báo",
                    text: facility.id == null ? "Thêm cơ sở vật chất thành công!" : "Cập nhật cơ sở vật chất thành công!",
                    icon: "success",
                    confirmButtonColor: "#3b82f6",
                    confirmButtonText: "OK"
                }).then(() => {
                    window.location.href = 'facility';
                });
            } else {
                toast.error("Lưu thông tin thất bại, hãy kiểm tra lại dữ liệu!");
            }
        } catch (error) {
            console.error("Lỗi khi lưu dữ liệu cơ sở vật chất:", error);
            toast.error("Mất kết nối với máy chủ!");
        }
    }

    return (
        <div className="p-4 fade-in-up">
            {/* Breadcrumb điều hướng */}
            <div className="admin-add-breadcrumb mb-4">
                <nav aria-label="breadcrumb">
                    <ol className="breadcrumb mb-0">
                        <li className="breadcrumb-item">
                            <a href="#" onClick={() => window.location.href='dashboard'} style={{ color: '#3b82f6', textDecoration: 'none' }}>Dashboard</a>
                        </li>
                        <li className="breadcrumb-item">
                            <a href="/admin/facility" style={{ color: '#3b82f6', textDecoration: 'none' }}>Quản lý cơ sở</a>
                        </li>
                        <li className="breadcrumb-item active" style={{ color: '#64748b' }}>
                            {facility.id == null ? 'Thêm cơ sở mới' : 'Cập nhật cơ sở'}
                        </li>
                    </ol>
                </nav>
            </div>

            {/* Khung Thẻ chính */}
            <div className="admin-add-card">
                <div className="admin-add-card-header">
                    <div className="d-flex align-items-center gap-3">
                        <div className="admin-add-icon-wrapper" style={{ backgroundColor: '#eff6ff', color: '#3b82f6' }}>
                            <i className="fas fa-building"></i>
                        </div>
                        <div>
                            <h3 className="admin-add-title">
                                {facility.id == null ? 'Thêm cơ sở vật chất mới' : 'Cập nhật cơ sở vật chất'}
                            </h3>
                            <p className="admin-add-subtitle">Nhập thông tin chi tiết và bản đồ trực quan của cơ sở</p>
                        </div>
                    </div>
                </div>

                <div className="admin-add-card-body">
                    <form onSubmit={saveFacility}>
                        <div className="row">
                            
                            {/* CỘT TRÁI (col-lg-4): Sơ đồ 2D (Map) */}
                            <div className="col-lg-4 col-md-12 col-sm-12 col-12">
                                <div className="card shadow-sm border-0 mb-4">
                                    <div className="card-body">
                                        <label className="form-label fw-bold"><i className="fas fa-map me-2"></i>Bản đồ 2D / Sơ đồ cơ sở</label>
                                        <div className="admin-add-avatar-wrapper mt-2">
                                            <div className="admin-add-avatar-container w-100" style={{ height: '220px', borderRadius: '8px' }}>
                                                <img 
                                                    id="imgpreview" 
                                                    className="admin-add-avatar-preview imgadmin"
                                                    src={facility.map || "https://ui-avatars.com/api/?background=e2e8f0&color=64748b&name=2D+Map&size=300"}
                                                    alt="Facility 2D Map Preview"
                                                    style={{ objectFit: 'contain', backgroundColor: '#f8fafc' }}
                                                />
                                                <div className="admin-add-avatar-overlay">
                                                    <label htmlFor="file-upload-map" className="admin-add-avatar-btn" style={{ cursor: 'pointer' }}>
                                                        <i className="fas fa-upload"></i>
                                                        <span>Chọn ảnh sơ đồ</span>
                                                    </label>
                                                </div>
                                            </div>
                                            <input 
                                                type="file" 
                                                id="file-upload-map" 
                                                className="admin-add-avatar-input" 
                                                accept="image/*" 
                                                style={{ display: 'none' }}
                                                onChange={handleMapImageChange}
                                            />
                                        </div>

                                        {/* Ô nhập URL ảnh tự động đồng bộ link[cite: 1] */}
                                        <div className="admin-add-avatar-url mt-3">
                                            <div className="form-floating">
                                                <input 
                                                    type="text" 
                                                    className="form-control" 
                                                    id="map"
                                                    value={facility.map}
                                                    onChange={handleInputChange}
                                                    placeholder="URL sơ đồ cơ sở"
                                                />
                                                <label><i className="fas fa-link me-2"></i>Link URL sơ đồ mặt bằng</label>
                                            </div>
                                        </div>
                                        <small className="text-muted d-block mt-2">Hỗ trợ tải lên ảnh sơ đồ mặt bằng hoặc nhập link trực tiếp.</small>
                                    </div>
                                </div>
                            </div>

                            {/* CỘT PHẢI (col-lg-8): Các trường thông tin & Editor */}
                            <div className="col-lg-8 col-md-12 col-sm-12 col-12">
                                <div className="card shadow-sm border-0">
                                    <div className="card-body">
                                        
                                        {/* Tên cơ sở */}
                                        <div className="mb-4">
                                            <label className="form-label fw-bold">Tên cơ sở vật chất <span className="text-danger">*</span></label>
                                            <input 
                                                value={facility.name} 
                                                id="name"
                                                type="text" 
                                                className="form-control"
                                                placeholder="Ví dụ: Tòa nhà A, Sân vận động trung tâm..."
                                                onChange={handleInputChange}
                                                required
                                            />
                                        </div>

                                        {/* Địa chỉ chỉ dẫn */}
                                        <div className="mb-4">
                                            <label className="form-label fw-bold">Địa chỉ chi tiết <span className="text-danger">*</span></label>
                                            <input 
                                                value={facility.address} 
                                                id="address"
                                                type="text" 
                                                className="form-control"
                                                placeholder="Nhập vị trí, số nhà, tầng, khu vực..."
                                                onChange={handleInputChange}
                                                required
                                            />
                                        </div>

                                        <div className="row">
                                            {/* Link nhúng Google Map */}
                                            <div className="col-md-6 mb-4">
                                                <label className="form-label fw-bold">Liên kết Google Map</label>
                                                <input 
                                                    value={facility.googleMap} 
                                                    id="googleMap"
                                                    className="form-control"
                                                    placeholder="https://maps.google.com/..."
                                                    onChange={handleInputChange}
                                                />
                                            </div>

                                            {/* Link Video liên quan */}
                                            <div className="col-md-6 mb-4">
                                                <label className="form-label fw-bold">Liên kết Video (Youtube/Drive)</label>
                                                <input 
                                                    value={facility.video} 
                                                    id="video"
                                                    type="url" 
                                                    className="form-control"
                                                    placeholder="https://youtube.com/watch?v=..."
                                                    onChange={handleInputChange}
                                                />
                                            </div>
                                        </div>

                                        {/* Trình soạn thảo mô tả chi tiết */}
                                        <div className="mb-4">
                                            <label className="form-label fw-bold">Mô tả giới thiệu chi tiết cơ sở</label>
                                            <Editor 
                                                name='editor' 
                                                tinymceScriptSrc={'https://cdn.tiny.cloud/1/xqhz0tu1vx2a47ob4qdhwpyz39c09mrs2mfilfeahlm42vwa/tinymce/6/tinymce.min.js'}
                                                onInit={(evt, editor) => editorRef.current = editor} 
                                                value={facility.description}
                                                onEditorChange={handleEditorChange}
                                            />
                                        </div>

                                    </div>
                                </div>
                            </div>

                        </div>

                        {/* Khu vực các nút hành động */}
                        <div className="admin-add-actions mt-4">
                            <button type="button" className="admin-add-btn-cancel" onClick={() => window.location.href='/admin/facility'}>
                                <i className="fas fa-times me-2"></i>Hủy bỏ
                            </button>
                            <button id="btn-submit" type="submit" className="admin-add-btn-submit">
                                <i className="fas fa-save me-2"></i>Lưu thông tin cơ sở
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default AdminAddFacility;
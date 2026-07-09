import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { getMethod, uploadSingleFile, postMethodPayload, uploadSingleFileByFile } from '../../services/request';
import Swal from 'sweetalert2';
import React from 'react';
import Select from 'react-select';

const AdminAddLocation = () => {
    // 1. Khởi tạo State lưu trữ đối tượng Location theo đúng các trường bạn yêu cầu
    const [location, setLocation] = useState({
        id: null,
        name: '',
        description: '',
        image360: '',
        facility: null,    // Object { id, name, ... }
        isInitial: false,
        // Gán giá trị mặc định cho các trường backend yêu cầu nhưng giao diện không nhập
        rating: 5.0,
        audio: '',
        axisFacilityX: 0.0,
        axisFacilityY: 0.0,
        viewIn2DMap: false
    });

    const [facilities, setFacilities] = useState([]);      // Danh sách tất cả cơ sở vật chất
    const [parentOptions, setParentOptions] = useState([]);  // Danh sách địa điểm cha (lọc động theo Facility)

    // 2. Tải danh sách cơ sở vật chất và nạp dữ liệu cũ (nếu sửa) khi tải trang
    useEffect(() => {
        const initData = async () => {
            const uls = new URL(document.URL);
            const id = uls.searchParams.get("id");
            const urlFacilityId = uls.searchParams.get("facilityId"); // Lấy mã cơ sở từ trang quản lý chuyển sang nếu có

            // Tải tất cả cơ sở vật chất trước
            let activeFacilities = [];
            try {
                const resFacility = await getMethod('/api/facility/public/all');
                if (resFacility.status < 300) {
                    activeFacilities = await resFacility.json();
                    setFacilities(activeFacilities);
                }
            } catch (error) {
                console.error("Lỗi lấy danh sách Facility: ", error);
            }

            // Nếu có ID trên URL -> Chế độ cập nhật (Sửa)
            if (id != null) {
                try {
                    const response = await getMethod('/api/location/public/' + id);
                    if (response.status < 300) {
                        const result = await response.json();
                        setLocation({
                            id: result.id || null,
                            name: result.name || '',
                            description: result.description || '',
                            image360: result.image360 || '',
                            facility: result.facility || null,
                            isInitial: result.isInitial || false,
                            rating: result.rating || 5.0,
                            audio: result.audio || '',
                            axisFacilityX: result.axisFacilityX || 0.0,
                            axisFacilityY: result.axisFacilityY || 0.0,
                            viewIn2DMap: result.viewIn2DMap !== undefined ? result.viewIn2DMap : false
                        });
                    }
                } catch (error) {
                    console.error("Lỗi lấy chi tiết địa điểm:", error);
                    toast.error("Không thể tải thông tin chi tiết địa điểm!");
                }
            } else if (urlFacilityId && activeFacilities.length > 0) {
                // Nếu là thêm mới và có truyền sẵn facilityId từ trang quản lý qua URL
                const matchedFacility = activeFacilities.find(f => f.id === Number(urlFacilityId));
                if (matchedFacility) {
                    setLocation(prev => ({ ...prev, facility: matchedFacility }));
                }
            }
        };

        initData();
    }, []);

    // 3. Tự động load danh sách Địa điểm cha bất cứ khi nào Cơ sở vật chất (facility) thay đổi
    useEffect(() => {
        const loadParentLocations = async () => {
            if (!location.facility || !location.facility.id) {
                setParentOptions([]);
                return;
            }

            try {
                // Gọi API lấy toàn bộ địa điểm hiện tại thuộc cơ sở vật chất này
                const response = await getMethod(`/api/location/public/facility/${location.facility.id}/all`);
                if (response.status < 300) {
                    let result = await response.json();
                    
                    // Nếu đang ở chế độ SỬA, loại bỏ chính địa điểm hiện tại ra khỏi danh sách chọn cha để tránh đệ quy vô hạn
                    if (location.id) {
                        result = result.filter(loc => loc.id !== location.id);
                    }
                    
                    setParentOptions(result);
                }
            } catch (error) {
                console.error("Lỗi lấy danh sách địa điểm cha:", error);
            }
        };

        loadParentLocations();
    }, [location.facility, location.id]);

    // 4. Hàm thay đổi dữ liệu cho các ô nhập văn bản thông thường
    const handleInputChange = (e) => {
        const { id, value } = e.target;
        setLocation(prev => ({
            ...prev,
            [id]: value
        }));
    };

    // 5. Logic Tải ảnh 360 độ lên Server: Hiển thị preview lập tức & gán link tự động vào Input
    const handleImage360Change = async (e) => {
        const inputElement = e.target;
        if (!inputElement.files || inputElement.files.length === 0) return;

        // Tạo link blob local tạm thời phục vụ xem trước ảnh
        const localImageUrl = URL.createObjectURL(inputElement.files[0]);
        setLocation(prev => ({ ...prev, image360: localImageUrl }));

        // Hiệu ứng nút bấm chờ tải
        const btnSubmit = document.getElementById("btn-submit");
        let originalText = "";
        if (btnSubmit) {
            btnSubmit.disabled = true;
            originalText = btnSubmit.innerHTML;
            btnSubmit.innerHTML = `<i class="fas fa-spinner fa-spin me-2"></i>Đang tải ảnh 360...`;
        }

        try {
            const linkImage = await uploadSingleFile(inputElement);
            if (linkImage != null) {
                setLocation(prev => ({ ...prev, image360: linkImage }));
                toast.success("Tải hình ảnh VR 360 lên thành công!");
            } else {
                toast.error("Không thể tải ảnh lên hệ thống.");
            }
        } catch (error) {
            console.error("Lỗi upload file ảnh 360:", error);
            toast.error("Quá trình tải ảnh lên hệ thống thất bại!");
        } finally {
            URL.revokeObjectURL(localImageUrl);
            if (btnSubmit) {
                btnSubmit.disabled = false;
                btnSubmit.innerHTML = originalText;
            }
        }
    };

    const handleAudioFileChange = async (e) => {
        const btnSubmit = document.getElementById("btn-submit");
        let originalText = "";
        if (btnSubmit) {
            btnSubmit.disabled = true;
            originalText = btnSubmit.innerHTML;
            btnSubmit.innerHTML = `<i class="fas fa-spinner fa-spin me-2"></i>Đang tải file audio...`;
        }
        const inputElement = e.target;
        if (!inputElement.files || inputElement.files.length === 0) return; 
        try {
            var linkAudio = await uploadSingleFile(inputElement);
            if (linkAudio != null) {
                setLocation(prev => ({ ...prev, audio: linkAudio }));
                toast.success("Tải file audio lên thành công!");
            } 
            else {
                toast.error("Không thể tải file audio lên hệ thống.");
            }
        } catch (error) {
            console.error("Lỗi upload file audio:", error);
            toast.error("Quá trình tải file audio lên hệ thống thất bại!");
        } finally {
            if (btnSubmit) {
                btnSubmit.disabled = false;
                btnSubmit.innerHTML = originalText;
            }
        }
    }

    // 6. Gửi dữ liệu lưu trữ lên Backend
    const saveLocation = async (event) => {
        event.preventDefault();

        if (!location.facility) {
            toast.error("Vui lòng chọn Cơ sở vật chất!");
            return;
        }

        try {
            const response = await postMethodPayload('/api/location/admin/save', location);
            if (response.status < 300) {
                Swal.fire({
                    title: "Thông báo",
                    text: location.id == null ? "Thêm địa điểm thành công!" : "Cập nhật địa điểm thành công!",
                    icon: "success",
                    confirmButtonColor: "#3b82f6",
                }).then(() => {
                    window.location.href = 'location'; // Chuyển hướng về trang danh sách quản lý địa điểm
                });
            } else {
                toast.error("Lưu thông tin thất bại, hãy kiểm tra lại dữ liệu!");
            }
        } catch (error) {
            console.error("Lỗi khi lưu vị trí:", error);
            toast.error("Mất kết nối máy chủ!");
        }
    };

    return (
        <div className="p-4 fade-in-up">
            {/* Breadcrumb điều hướng */}
            <div className="admin-add-breadcrumb mb-4">
                <nav aria-label="breadcrumb">
                    <ol className="breadcrumb mb-0">
                        <li className="breadcrumb-item"><a href="/admin/dashboard" style={{ color: '#3b82f6', textDecoration: 'none' }}>Dashboard</a></li>
                        <li className="breadcrumb-item"><a href="/admin/location" style={{ color: '#3b82f6', textDecoration: 'none' }}>Quản lý địa điểm</a></li>
                        <li className="breadcrumb-item active" style={{ color: '#64748b' }}>
                            {location.id == null ? 'Thêm địa điểm' : 'Cập nhật địa điểm'}
                        </li>
                    </ol>
                </nav>
            </div>

            {/* Khung form chính */}
            <div className="admin-add-card">
                <div className="admin-add-card-header">
                    <div className="d-flex align-items-center gap-3">
                        <div className="admin-add-icon-wrapper" style={{ backgroundColor: '#eff6ff', color: '#3b82f6' }}>
                            <i className="fas fa-vr-cardboard"></i>
                        </div>
                        <div>
                            <h3 className="admin-add-title">{location.id == null ? 'Thêm địa điểm VR 360 mới' : 'Cập nhật địa điểm'}</h3>
                            <p className="admin-add-subtitle">Thiết lập thông tin không gian, cơ sở và vị trí phân cấp</p>
                        </div>
                    </div>
                </div>

                <div className="admin-add-card-body">
                    <form onSubmit={saveLocation}>
                        <div className="row">
                            
                            {/* CỘT TRÁI: Ảnh VR 360 & Checkbox cấu hình */}
                            <div className="col-lg-4 col-md-12">
                                <div className="card shadow-sm border-0 mb-4">
                                    <div className="card-body">
                                        <label className="form-label fw-bold"><i className="fas fa-image me-2 text-primary"></i>Hình ảnh Panorama / 360°</label>
                                        
                                        <div className="admin-add-avatar-wrapper mt-2">
                                            <div className="admin-add-avatar-container w-100" style={{ height: '200px', borderRadius: '8px' }}>
                                                <img 
                                                    id="imgpreview" 
                                                    className="admin-add-avatar-preview imgadmin"
                                                    src={location.image360 || "https://ui-avatars.com/api/?background=e2e8f0&color=64748b&name=360+View&size=300"}
                                                    alt="VR 360 Preview"
                                                    style={{ objectFit: 'cover' }}
                                                />
                                                <div className="admin-add-avatar-overlay">
                                                    <label htmlFor="file-image360" className="admin-add-avatar-btn" style={{ cursor: 'pointer' }}>
                                                        <i className="fas fa-camera"></i>
                                                        <span>Chọn ảnh 360°</span>
                                                    </label>
                                                </div>
                                            </div>
                                            <input 
                                                type="file" 
                                                id="file-image360" 
                                                className="admin-add-avatar-input" 
                                                accept="image/*" 
                                                style={{ display: 'none' }}
                                                onChange={handleImage360Change}
                                            />
                                        </div>

                                        {/* Ô nhập URL ảnh tự động đồng bộ link */}
                                        <div className="admin-add-avatar-url mt-3">
                                            <div className="form-floating">
                                                <input 
                                                    type="text" 
                                                    className="form-control" 
                                                    id="image360"
                                                    value={location.image360}
                                                    onChange={handleInputChange}
                                                    placeholder="Đường dẫn URL hình ảnh"
                                                />
                                                <label><i className="fas fa-link me-2"></i>Đường dẫn URL ảnh 360</label>
                                            </div>
                                        </div>

                                        <hr className="my-4 text-muted" />

                                        {/* Cấu hình địa điểm bắt đầu (isInitial) */}
                                        <div className="form-check form-switch p-0 ms-1 d-flex align-items-center justify-content-between">
                                            <div>
                                                <label className="form-check-label fw-bold d-block" htmlFor="isInitial">Địa điểm mặc định vào đầu tiên</label>
                                                <small className="text-muted">Đặt làm điểm đứng đầu tiên khi xem cơ sở vật chất này.</small>
                                            </div>
                                            <input 
                                                className="form-check-input" 
                                                type="checkbox" 
                                                role="switch" 
                                                id="isInitial"
                                                checked={location.isInitial}
                                                onChange={(e) => setLocation(prev => ({ ...prev, isInitial: e.target.checked }))}
                                                style={{ width: '2.8rem', height: '1.4rem', cursor: 'pointer', margin: 0 }}
                                            />
                                        </div>

                                    </div>
                                </div>
                            </div>

                            {/* CỘT PHẢI: Các thông tin bằng chữ và bộ chọn phân cấp */}
                            <div className="col-lg-8 col-md-12">
                                <div className="card shadow-sm border-0 p-2">
                                    <div className="card-body">
                                        
                                        {/* Tên địa điểm */}
                                        <div className="mb-4">
                                            <label className="form-label fw-bold">Tên địa điểm / Tên phòng <span className="text-danger">*</span></label>
                                            <input 
                                                type="text"
                                                className="form-control form-control-lg"
                                                id="name"
                                                value={location.name}
                                                onChange={handleInputChange}
                                                placeholder="Ví dụ: Phòng Truyền Thống, Sảnh Tầng 1, Phòng Hội Thảo..."
                                                required
                                            />
                                        </div>

                                        <div className="row g-4 mb-4">
                                            {/* Chọn Cơ sở vật chất sở thuộc */}
                                            <div className="col-md-6">
                                                <label className="form-label fw-bold">Thuộc cơ sở vật chất <span className="text-danger">*</span></label>
                                                <Select
                                                    options={facilities}
                                                    value={location.facility}
                                                    onChange={(option) => setLocation(prev => ({ 
                                                        ...prev, 
                                                        facility: option, 
                                                        parent: null // Reset địa điểm cha khi đổi cơ sở
                                                    }))}
                                                    getOptionLabel={(option) => option.name}
                                                    getOptionValue={(option) => option.id}
                                                    placeholder="--- Chọn cơ sở vật chất ---"
                                                    isClearable={false}
                                                />
                                            </div>

                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label fw-bold">Chọn file audio</label>
                                            <div class="row">
                                                <div class="col-md-4">
                                                    <input 
                                                        type="file" 
                                                        className="form-control" 
                                                        id="audioFile" 
                                                        onChange={handleAudioFileChange}
                                                    />
                                                </div>
                                                <div class="col-md-8">
                                                    <input className="form-control" id="audio" value={location.audio}/>
                                                </div>
                                            </div>
                                        </div>
                                        {/* Mô tả ngắn về địa điểm */}
                                        <div className="mb-3">
                                            <label className="form-label fw-bold">Mô tả tóm tắt địa điểm</label>
                                            <textarea 
                                                className="form-control" 
                                                id="description" 
                                                rows="4"
                                                value={location.description}
                                                onChange={handleInputChange}
                                                placeholder="Nhập thông tin giới thiệu ngắn gọn về vị trí, chức năng của phòng ban này..."
                                            ></textarea>
                                        </div>

                                    </div>
                                </div>
                            </div>

                        </div>

                        {/* THANH THAO TÁC NÚT BẤM XUẤT BẢN */}
                        <div className="admin-add-actions mt-4">
                            <button type="button" className="admin-add-btn-cancel" onClick={() => window.location.href='/admin/location'}>
                                <i className="fas fa-times me-2"></i>Hủy bỏ
                            </button>
                            <button id="btn-submit" type="submit" className="admin-add-btn-submit">
                                <i className="fas fa-paper-plane me-2"></i>Lưu thông tin địa điểm
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AdminAddLocation;
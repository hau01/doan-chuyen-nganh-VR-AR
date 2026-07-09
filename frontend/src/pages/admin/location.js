import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { getMethod, postMethodPayload, deleteMethod } from '../../services/request';
import Swal from 'sweetalert2';
import React from 'react';
import Select from 'react-select';

const AdminLocationManager = () => {
    const [facilities, setFacilities] = useState([]); // Danh sách các cơ sở vật chất phục vụ Select lọc
    const [selectedFacility, setSelectedFacility] = useState(null); // Cơ sở vật chất đang được chọn lọc
    const [locations, setLocations] = useState([]); // Danh sách địa điểm hiển thị lên bảng
    const [loading, setLoading] = useState(false);

    // --- CÁC STATE QUẢN LÝ PHÂN TRANG ---
    const [page, setPage] = useState(0); // Trang hiện tại (Spring Boot bắt đầu từ 0)
    const [size, setSize] = useState(10); // Số lượng bản ghi trên một trang
    const [totalPages, setTotalPages] = useState(0); // Tổng số trang trả về từ Backend

    // 1. Tải danh sách Facility khi component render lần đầu tiên
    useEffect(() => {
        const loadFacilities = async () => {
            try {
                const response = await getMethod('/api/facility/public/all');
                if (response.status < 300) {
                    const result = await response.json();
                    setFacilities(result);
                    
                    // Mặc định chọn phần tử Facility đầu tiên nếu danh sách có dữ liệu
                    if (result && result.length > 0) {
                        setSelectedFacility(result[0]);
                    }
                } else {
                    toast.error("Không thể tải danh sách cơ sở vật chất!");
                }
            } catch (error) {
                console.error("Lỗi lấy danh sách Facility: ", error);
                toast.error("Mất kết nối dữ liệu cơ sở vật chất!");
            }
        };
        loadFacilities();
    }, []);

    // 2. Tự động tải lại danh sách Location khi selectedFacility hoặc trang hiện tại (page) thay đổi
    useEffect(() => {
        const loadLocationsByFacility = async () => {
            if (!selectedFacility) {
                setLocations([]);
                return;
            }

            setLoading(true);
            try {
                // Truyền thêm param page và size lên URL để khớp với đối tượng Pageable của Spring Boot
                const response = await getMethod(`/api/location/public/facility/${selectedFacility.id}/all?page=${page}&size=${size}`);
                if (response.status < 300) {
                    const result = await response.json();
                    
                    // Đối với API trả về Page<T> của Spring, mảng dữ liệu nằm trong trường .content
                    setLocations(result.content || []); 
                    setTotalPages(result.totalPages || 0); // Lấy tổng số trang để render UI
                } else {
                    toast.error("Không thể tải danh sách địa điểm!");
                }
            } catch (error) {
                console.error("Lỗi lấy danh sách Location: ", error);
                toast.error("Mất kết nối dữ liệu địa điểm!");
            } finally {
                setLoading(false);
            }
        };
        loadLocationsByFacility();
    }, [selectedFacility, page, size]); // <--- Chạy lại khi đổi Facility, đổi trang, hoặc đổi kích thước trang

    // 3. Hàm xử lý khi người dùng chọn cơ sở vật chất khác (Reset trang về 0)
    const handleFacilityChange = (option) => {
        setSelectedFacility(option);
        setPage(0); // Reset về trang đầu tiên tránh lỗi nếu facility mới có ít trang hơn
    };

    // 4. Hàm xử lý cài đặt địa điểm này làm điểm bắt đầu (Set Initial Location)
    const handleSetInitial = async (id) => {
        try {
            const response = await postMethodPayload(`/api/location/admin/set-initial/${id}`, {}, 'PUT'); 
            if (response.status < 300) {
                toast.success("Đặt làm địa điểm khởi đầu thành công!");
                
                // Cập nhật lại giao diện ngay tại local
                setLocations(prevLocations => 
                    prevLocations.map(loc => ({
                        ...loc,
                        isInitial: loc.id === id ? true : false
                    }))
                );
            } else {
                toast.error("Cài đặt địa điểm khởi đầu thất bại!");
            }
        } catch (error) {
            console.error("Lỗi khi set initial:", error);
            toast.error("Đã xảy ra sự cố kết nối!");
        }
    };

    // 5. Hàm xử lý Xóa địa điểm (Delete Location)
    const handleDeleteLocation = async (id) => {
        Swal.fire({
            title: 'Bạn chắc chắn chứ?',
            text: "Xóa địa điểm này sẽ xóa toàn bộ phòng con đệ quy bên trong nó!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Xóa ngay',
            cancelButtonText: 'Hủy bỏ'
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    const response = await deleteMethod(`/api/location/admin/delete/${id}`);
                    if (response.status < 300) {
                        Swal.fire('Đã xóa!', 'Địa điểm đã được gỡ khỏi hệ thống.', 'success');
                        setLocations(prev => prev.filter(item => item.id !== id));
                    } else {
                        toast.error("Xóa địa điểm không thành công!");
                    }
                } catch (error) {
                    console.error("Lỗi khi xóa location:", error);
                    toast.error("Lỗi kết nối máy chủ!");
                }
            }
        });
    };

    return (
        <div className="p-4 fade-in-up">
            {/* Breadcrumb điều hướng */}
            <div className="admin-add-breadcrumb mb-4">
                <nav aria-label="breadcrumb">
                    <ol className="breadcrumb mb-0">
                        <li className="breadcrumb-item">
                            <a href="#" onClick={() => window.location.href='dashboard'} style={{ color: '#3b82f6', textDecoration: 'none' }}>Dashboard</a>
                        </li>
                        <li className="breadcrumb-item active" style={{ color: '#64748b' }}>
                            Quản lý địa điểm VR 360
                        </li>
                    </ol>
                </nav>
            </div>

            {/* Khung bộ lọc và nút thêm mới */}
            <div className="card shadow-sm border-0 mb-4 p-3">
                <div className="row align-items-center g-3">
                    {/* Select chọn Lọc theo Facility */}
                    <div className="col-lg-5 col-md-6 col-sm-12">
                        <label className="form-label fw-bold"><i className="fas fa-filter me-2 text-primary"></i>Lọc theo cơ sở vật chất</label>
                        <Select
                            className="select-container"
                            options={facilities}
                            value={selectedFacility}
                            onChange={handleFacilityChange}
                            getOptionLabel={(option) => option.name}
                            getOptionValue={(option) => option.id}
                            placeholder="--- Chọn cơ sở vật chất ---"
                            isClearable={false}
                        />
                    </div>
                    
                    {/* Nút hành động thêm mới */}
                    <div className="col-lg-7 col-md-6 col-sm-12 text-md-end text-start align-self-end">
                        <button 
                            className="btn btn-primary px-4 py-2" 
                            style={{ backgroundColor: '#3b82f6', border: 'none', borderRadius: '6px' }}
                            onClick={() => window.location.href = `/admin/add-location?facilityId=${selectedFacility?.id || ''}`}
                        >
                            <i className="fas fa-plus me-2"></i>Thêm địa điểm mới
                        </button>
                    </div>
                </div>
            </div>

            {/* Bảng danh sách hiển thị Location */}
            <div className="card shadow-sm border-0">
                <div className="card-header bg-white py-3 border-0">
                    <h5 className="mb-0 fw-bold text-dark">
                        <i className="fas fa-map-marked-alt me-2 text-primary"></i>
                        Danh sách địa điểm của: <span className="text-primary">{selectedFacility ? selectedFacility.name : "Chưa chọn"}</span>
                    </h5>
                </div>
                
                <div className="card-body p-0">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0 text-nowrap">
                            <thead className="table-light" style={{ color: '#64748b' }}>
                                <tr>
                                    <th className="ps-4">ID</th>
                                    <th>Ảnh</th>
                                    <th>Tên địa điểm</th>
                                    <th>Tọa độ 2D (X / Y)</th>
                                    <th>Hiển thị Bản đồ 2D</th>
                                    <th>Đánh giá (Rating)</th>
                                    <th>Khởi đầu</th>
                                    <th className="text-center pe-4">Hành động</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan="8" className="text-center py-5">
                                            <div className="spinner-border text-primary" role="status">
                                                <span className="visually-hidden">Loading...</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : locations.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="text-center py-5 text-muted">
                                            <i className="fas fa-folder-open d-block fs-2 mb-2"></i>
                                            Chưa có địa điểm nào được cấu hình cho cơ sở này.
                                        </td>
                                    </tr>
                                ) : (
                                    locations.map((loc) => (
                                        <tr key={loc.id}>
                                            <td className="ps-4 fw-bold">#{loc.id}</td>
                                            <td><img src={loc.image360} width={150}/></td>
                                            <td>
                                                <div className="d-flex align-items-center gap-2">
                                                    {loc.image360 ? (
                                                        <span className="badge bg-info-subtle text-info rounded-circle p-2" title="Có ảnh 360">
                                                            <i className="fas fa-vr-cardboard"></i>
                                                        </span>
                                                    ) : (
                                                        <span className="badge bg-secondary-subtle text-secondary rounded-circle p-2" title="Chưa có ảnh 360">
                                                            <i className="fas fa-image"></i>
                                                        </span>
                                                    )}
                                                    <div>
                                                        <span className="fw-semibold text-dark">{loc.name}</span>
                                                        <small className="text-muted d-block text-truncate" style={{ maxWidth: '200px' }}>{loc.description || "Không có mô tả"}</small>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                {loc.axisFacilityX != null && loc.axisFacilityY != null ? (
                                                    <span className="text-monospace text-secondary fs-7">
                                                        X: {loc.axisFacilityX.toFixed(1)}% | Y: {loc.axisFacilityY.toFixed(1)}%
                                                    </span>
                                                ) : (
                                                    <span className="text-muted fs-7">Chưa chấm điểm</span>
                                                )}
                                            </td>
                                            <td>
                                                {loc.viewIn2DMap ? (
                                                    <span className="badge bg-success-subtle text-success"><i className="fas fa-eye me-1"></i>Có</span>
                                                ) : (
                                                    <span className="badge bg-danger-subtle text-danger"><i className="fas fa-eye-slash me-1"></i>Ẩn</span>
                                                )}
                                            </td>
                                            <td>
                                                <span className="text-warning fw-semibold">
                                                    <i className="fas fa-star me-1"></i>{loc.rating != null ? loc.rating.toFixed(1) : "0.0"}
                                                </span>
                                            </td>
                                            <td>
                                                {loc.isInitial ? (
                                                    <span className="badge bg-success d-inline-flex align-items-center gap-1" style={{ fontSize: '0.75rem' }}>
                                                        <i className="fas fa-home"></i> Mặc định vào
                                                    </span>
                                                ) : (
                                                    <button 
                                                        className="btn btn-outline-secondary btn-sm fs-7 py-1 px-2"
                                                        onClick={() => handleSetInitial(loc.id)}
                                                    >
                                                        Đặt mặc định
                                                    </button>
                                                )}
                                            </td>
                                            <td className="text-center pe-4">
                                                <div className="d-flex justify-content-center gap-2">
                                                    <button 
                                                        className="btn btn-sm btn-light border" 
                                                        title="Sửa địa điểm"
                                                        onClick={() => window.location.href = `/admin/add-location?id=${loc.id}`}
                                                    >
                                                        <i className="fas fa-edit text-warning"></i>
                                                    </button>
                                                    <button 
                                                        className="btn btn-sm btn-light border" 
                                                        title="Xóa địa điểm"
                                                        onClick={() => handleDeleteLocation(loc.id)}
                                                    >
                                                        <i className="fas fa-trash text-danger"></i>
                                                    </button>
                                                    <a href={'/admin/direction-location?id='+loc.id} className='btn btn-sm btn-light border'><i className="fas fa-map-marker-alt text-primary"></i></a>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* --- FOOTER CARD: HIỂN THỊ THANH PHÂN TRANG (PAGINATION) --- */}
                {totalPages > 1 && (
                    <div className="card-footer bg-white d-flex justify-content-center border-top py-3">
                        <nav aria-label="Page navigation">
                            <ul className="pagination mb-0 gap-1">
                                {/* Nút về trang trước */}
                                <li className={`page-item ${page === 0 ? 'disabled' : ''}`}>
                                    <button className="page-link border-0 rounded" onClick={() => setPage(page - 1)} aria-label="Previous">
                                        <i className="fas fa-chevron-left fs-7"></i>
                                    </button>
                                </li>

                                {/* Vòng lặp hiển thị các số trang */}
                                {[...Array(totalPages).keys()].map((index) => (
                                    <li key={index} className={`page-item ${page === index ? 'active' : ''}`}>
                                        <button 
                                            className="page-link border-0 rounded px-3 fw-semibold" 
                                            style={page === index ? { backgroundColor: '#3b82f6', color: '#fff' } : { color: '#64748b' }}
                                            onClick={() => setPage(index)}
                                        >
                                            {index + 1}
                                        </button>
                                    </li>
                                ))}

                                {/* Nút sang trang sau */}
                                <li className={`page-item ${page === totalPages - 1 ? 'disabled' : ''}`}>
                                    <button className="page-link border-0 rounded" onClick={() => setPage(page + 1)} aria-label="Next">
                                        <i className="fas fa-chevron-right fs-7"></i>
                                    </button>
                                </li>
                            </ul>
                        </nav>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminLocationManager;
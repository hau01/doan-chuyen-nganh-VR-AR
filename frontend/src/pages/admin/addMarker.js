import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { getMethod, postMethodPayload } from '../../services/request';
import Swal from 'sweetalert2';
import React from 'react';
import { useNavigate } from 'react-router-dom';

const AdminAddMarker = () => {
    const navigate = useNavigate();
    
    const [locations, setLocations] = useState([]);
    const [facility, setFacility] = useState(null);
    
    // Các state bổ sung phục vụ tính năng tìm kiếm, sắp xếp và chấm điểm
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedLocationId, setSelectedLocationId] = useState(null);

    // 1. Lấy dữ liệu từ URL Params
    useEffect(() => {
        const getData = async () => {
            const uls = new URL(document.URL);
            const facilityId = uls.searchParams.get("id");
            if (facilityId != null) {
                try {
                    // API lấy danh sách Location cũ của bạn
                    const response = await getMethod(`/api/location/public/facility/${facilityId}/list`);
                    const list = await response.json();
                    setLocations(list);

                    const res = await getMethod(`/api/facility/public/${facilityId}`);
                    const result = await res.json();
                    setFacility(result);
                } catch (error) {
                    console.error("Lỗi tải dữ liệu gán marker:", error);
                    toast.error("Không thể tải thông tin cơ sở vật chất!");
                }
            }
        };
        getData();
    }, []);

    // 2. Logic xử lý Click chuột lên tấm ảnh 2D Map để lấy tọa độ %
    const handleMapClick = (e) => {
        if (!selectedLocationId) {
            toast.warning("Vui lòng chọn một địa điểm ở danh sách bên trái trước khi chấm điểm lên bản đồ!");
            return;
        }

        // Lấy khung chứa ảnh (bounding rect) để tính toán vị trí click chính xác
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left; // Tọa độ X pixel tính từ lề trái ảnh
        const y = e.clientY - rect.top;  // Tọa độ Y pixel tính từ lề trên ảnh

        // Quy đổi ra tỷ lệ % dựa trên kích thước thật tại thời điểm hiển thị của ảnh
        const percentX = (x / rect.width) * 100;
        const percentY = (y / rect.height) * 100;

        // Cập nhật tọa độ vào danh sách locations local
        setLocations(prevLocations =>
            prevLocations.map(loc => {
                if (loc.id === selectedLocationId) {
                    return {
                        ...loc,
                        axisFacilityX: percentX,
                        axisFacilityY: percentY,
                        viewIn2DMap: true // Tự động kích hoạt hiển thị trên bản đồ
                    };
                }
                return loc;
            })
        );
        toast.success("Đã chấm vị trí thành công! Bạn có thể click vị trí khác để thay đổi.");
    };

    // 3. Xử lý gỡ một địa điểm ra khỏi bản đồ 2D (Reset tọa độ và đặt viewIn2DMap = false)
    const handleRemoveMarker = (id, e) => {
        e.stopPropagation(); // Ngăn chặn sự kiện click lan ra thẻ cha
        setLocations(prevLocations =>
            prevLocations.map(loc => {
                if (loc.id === id) {
                    return {
                        ...loc,
                        axisFacilityX: null,
                        axisFacilityY: null,
                        viewIn2DMap: false
                    };
                }
                return loc;
            })
        );
    };

    // 4. Xử lý tìm kiếm bằng JS & Sắp xếp A-Z theo tên địa điểm
    const filteredAndSortedLocations = locations
        .filter(loc => loc.name.toLowerCase().includes(searchTerm.toLowerCase()))
        .sort((a, b) => a.name.localeCompare(b.name, 'vi', { sensitivity: 'base' }));

    // 5. Submit lưu toàn bộ dữ liệu marker xuống cơ sở dữ liệu
    const handleSaveMarkers = async () => {
        // Gom danh sách các địa điểm đã có sự thay đổi tọa độ để gửi lên API lưu (hoặc gửi cả danh sách tùy backend)
        try {
            // Duyệt gửi từng phần tử hoặc gửi cả cục tùy thuộc vào thiết kế API của bạn.
            // Ở đây gộp chung gửi lưu thông qua API save của Location bạn đã tạo ở turn trước
            let successCount = 0;
            var arr = [];
            for (const loc of locations) {
                var obj = {
                    id: loc.id,
                    axisFacilityX: loc.axisFacilityX,
                    axisFacilityY: loc.axisFacilityY
                }
                arr.push(obj)
            }

            const res = await postMethodPayload('/api/location/admin/update-list', arr);
            if (res.status < 300) {
                Swal.fire({
                    title: "Thành công",
                    text: "Đã lưu toàn bộ tọa độ các điểm chấm lên sơ đồ 2D!",
                    icon: "success",
                    confirmButtonColor: "#3b82f6"
                }).then(() => {
                    navigate('/admin/facility');
                });
            }

        } catch (error) {
            console.error("Lỗi khi lưu tọa độ bản đồ:", error);
            toast.error("Mất kết nối máy chủ khi lưu dữ liệu!");
        }
    };

    return (
        <div className="p-4">
            {/* Header thông tin */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h3 className="fw-bold text-dark mb-1">Thiết lập vị trí Location trên Sơ đồ 2D</h3>
                    <p className="text-muted mb-0">
                        Cơ sở: <span className="text-primary fw-semibold">{facility?.name || 'Đang tải...'}</span> | Địa chỉ: {facility?.address}
                    </p>
                </div>
                <div>
                    <button className="btn btn-outline-secondary me-2" onClick={() => navigate('/admin/location')}>
                        <i className="fas fa-arrow-left me-2"></i>Quay lại
                    </button>
                    <button className="btn btn-primary px-4" onClick={handleSaveMarkers} style={{ backgroundColor: '#3b82f6', border: 'none' }}>
                        <i className="fas fa-save me-2"></i>Lưu cấu hình bản đồ
                    </button>
                </div>
            </div>

            {/* Bố cục chia đôi hai khối */}
            <div className="row g-4">
                
                {/* KHỐI BÊN TRÁI (col-lg-4): Danh sách các địa điểm & Tìm kiếm */}
                <div className="col-lg-4 col-md-5">
                    <div className="card shadow-sm border-0 h-100" style={{ minHeight: '550px' }}>
                        <div className="card-header bg-white pt-3 border-0">
                            <label className="form-label fw-bold text-secondary"><i className="fas fa-search me-2"></i>Tìm kiếm nhanh địa điểm</label>
                            <input 
                                type="text"
                                className="form-control"
                                placeholder="Nhập tên phòng, sảnh để tìm kiếm..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            <div className="text-muted fs-7 mt-2 d-flex justify-content-between">
                                <span>Thứ tự sắp xếp: <strong className="text-dark">A - Z</strong></span>
                                <span>Tổng số: <strong>{filteredAndSortedLocations.length}</strong> phòng</span>
                            </div>
                        </div>

                        <div className="card-body p-2" style={{ overflowY: 'auto', maxHeight: '500px' }}>
                            <div className="list-group list-group-flush">
                                {filteredAndSortedLocations.length === 0 ? (
                                    <div className="text-center py-4 text-muted fs-7">Không tìm thấy địa điểm phù hợp</div>
                                ) : (
                                    filteredAndSortedLocations.map((loc) => {
                                        const isSelected = selectedLocationId === loc.id;
                                        const hasMarker = loc.viewIn2DMap && loc.axisFacilityX != null;

                                        return (
                                            <button
                                                key={loc.id}
                                                type="button"
                                                className={`list-group-item list-group-item-action rounded mb-2 border p-3 d-flex align-items-center justify-content-between ${isSelected ? 'border-primary bg-primary-subtle' : ''}`}
                                                onClick={() => setSelectedLocationId(loc.id)}
                                                style={{ transition: 'all 0.2s' }}
                                            >
                                                <div className="d-flex align-items-center gap-2">
                                                    {/* Biểu tượng trạng thái active viewIn2DMap */}
                                                    <span className={`p-2 rounded-circle d-inline-flex ${hasMarker ? 'bg-success text-white' : 'bg-light text-muted'}`}>
                                                        <i className="fas fa-map-marker-alt"></i>
                                                    </span>
                                                    <div className="text-start">
                                                        <span className="fw-semibold text-dark d-block">{loc.name}</span>
                                                        {hasMarker ? (
                                                            <small className="text-success fw-medium fs-7">
                                                                Đã chấm (X:{loc.axisFacilityX.toFixed(1)}% - Y:{loc.axisFacilityY.toFixed(1)}%)
                                                            </small>
                                                        ) : (
                                                            <small className="text-muted fs-7">Chưa cấu hình tọa độ</small>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Hành động gỡ nhanh nếu đã chấm điểm */}
                                                {hasMarker && (
                                                    <span 
                                                        className="badge bg-danger-subtle text-danger p-2 rounded"
                                                        title="Gỡ điểm chấm khỏi sơ đồ"
                                                        onClick={(e) => handleRemoveMarker(loc.id, e)}
                                                        style={{ cursor: 'pointer' }}
                                                    >
                                                        <i className="fas fa-times"></i>
                                                    </span>
                                                )}
                                            </button>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* KHỐI BÊN PHẢI (col-lg-8): Hiển thị Ảnh 2D Map và phân lớp các Marker điểm chấm */}
                <div className="col-lg-8 col-md-7">
                    <div className="card shadow-sm border-0">
                        <div className="card-header bg-white py-3 border-0 d-flex justify-content-between align-items-center">
                            <h5 className="mb-0 fw-bold text-dark">
                                <i className="fas fa-layer-group text-primary me-2"></i>Bản đồ tương tác trực quan
                            </h5>
                            {selectedLocationId && (
                                <span className="badge bg-primary px-3 py-2">
                                    Đang chọn chấm cho: {locations.find(l => l.id === selectedLocationId)?.name}
                                </span>
                            )}
                        </div>
                        
                        <div className="card-body p-3 d-flex justify-content-center align-items-center bg-light rounded" style={{ minHeight: '500px' }}>
                            {facility && facility.map ? (
                                /* Khung bao tương đối (Relative container) để định vị tuyệt đối các marker con bên trong */
                                <div 
                                    className="position-relative shadow-sm rounded border overflow-hidden"
                                    onClick={handleMapClick}
                                    style={{ cursor: selectedLocationId ? 'crosshair' : 'not-allowed', maxWidth: '100%', width: 'fit-content' }}
                                >
                                    {/* Ảnh sơ đồ mặt bằng */}
                                    <img 
                                        src={facility.map} 
                                        alt="Sơ đồ 2D mặt bằng cơ sở vật chất"
                                        className="d-block img-fluid"
                                        style={{ pointerEvents: 'none', maxHeight: '70vh', objectFit: 'contain' }}
                                    />

                                    {/* VÒNG LẶP RENDER CÁC ĐIỂM MARKER ĐÃ CHẤM TRÊN BẢN ĐỒ */}
                                    {locations.map((loc) => {
                                        // Chỉ render ra màn hình nếu địa điểm đó có thuộc tính kích hoạt hiển thị 2D và đã có tọa độ
                                        if (!loc.viewIn2DMap || loc.axisFacilityX == null || loc.axisFacilityY == null) return null;

                                        const isBeingSelected = selectedLocationId === loc.id;

                                        return (
                                            <div
                                                key={loc.id}
                                                className="position-absolute translate-middle d-flex flex-column align-items-center"
                                                style={{
                                                    left: `${loc.axisFacilityX}%`,
                                                    top: `${loc.axisFacilityY}%`,
                                                    zIndex: isBeingSelected ? 10 : 5,
                                                    transition: 'all 0.15s ease'
                                                }}
                                            >
                                                {/* Nhãn tên phòng lơ lửng phía trên ghim */}
                                                <div 
                                                    className={`px-2 py-1 rounded shadow-sm text-nowrap fw-bold fs-7 mb-1 ${isBeingSelected ? 'bg-primary text-white' : 'bg-white text-dark border'}`}
                                                    style={{ fontSize: '11px' }}
                                                >
                                                    {loc.name}
                                                </div>
                                                
                                                {/* Ghim định vị */}
                                                <i 
                                                    className={`fas fa-map-marker-alt fs-4 ${isBeingSelected ? 'text-primary animate-bounce' : 'text-danger'}`}
                                                    style={{ textShadow: '0px 2px 4px rgba(0,0,0,0.3)' }}
                                                ></i>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="text-center text-muted p-5">
                                    <i className="fas fa-map-marked d-block fs-1 mb-3"></i>
                                    Cơ sở vật chất này chưa được thiết lập ảnh sơ đồ 2D mặt bằng.<br />
                                    Vui lòng cập nhật trường ảnh sơ đồ (Map) trong mục quản lý cơ sở trước.
                                </div>
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default AdminAddMarker;
import { useState, useEffect, useRef, useCallback } from 'react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { getMethod, postMethodPayload, deleteMethod } from '../../services/request';
import Swal from 'sweetalert2';
import React from 'react';
import { useNavigate } from 'react-router-dom';

import { Viewer } from '@photo-sphere-viewer/core';
import { MarkersPlugin } from '@photo-sphere-viewer/markers-plugin';
import '@photo-sphere-viewer/core/index.css';
import '@photo-sphere-viewer/markers-plugin/index.css';

const toRad = (deg) => (deg * Math.PI) / 180;
const toDeg = (rad) => (rad * 180) / Math.PI;

const AdminDirectionLocation = () => {
    const navigate = useNavigate();

    const [location, setLocation] = useState(null);
    const [otherLocations, setOtherLocations] = useState([]);
    const [directionTypes, setDirectionTypes] = useState([]);
    const [directions, setDirections] = useState([]);
    const [isViewerReady, setIsViewerReady] = useState(false);

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedLocationId, setSelectedLocationId] = useState(null);

    const locationId = useRef(null);

    const viewerContainerRef = useRef(null);
    const viewerRef = useRef(null);
    const markersPluginRef = useRef(null);

    // Refs để tránh stale closure trong event listener của viewer
    const selectedLocationIdRef = useRef(null);
    const otherLocationsRef = useRef([]);
    const directionTypesRef = useRef([]);
    const directionsRef = useRef([]);
    const isViewerReadyRef = useRef(false);
    const isPlacingRef = useRef(false);

    useEffect(() => { selectedLocationIdRef.current = selectedLocationId; }, [selectedLocationId]);
    useEffect(() => { otherLocationsRef.current = otherLocations; }, [otherLocations]);
    useEffect(() => { directionTypesRef.current = directionTypes; }, [directionTypes]);
    useEffect(() => { directionsRef.current = directions; }, [directions]);
    useEffect(() => { isViewerReadyRef.current = isViewerReady; }, [isViewerReady]);

    // 1. Lấy dữ liệu khởi tạo
    useEffect(() => {
        const getData = async () => {
            const uls = new URL(document.URL);
            const id = uls.searchParams.get("id");
            if (id == null) return;
            locationId.current = id;

            try {
                const response = await getMethod(`/api/location/public/${id}`);
                const result = await response.json();
                setLocation(result);

                const res = await getMethod(`/api/direction-location/public/from/${id}`);
                const list = await res.json();
                setDirections(list);

                const resType = await getMethod(`/api/location/public/all-type`);
                const types = await resType.json();
                setDirectionTypes(types);

                if (result?.facility?.id) {
                    const resAll = await getMethod(`/api/location/public/facility/${result.facility.id}/list`);
                    const listAll = await resAll.json();
                    setOtherLocations(listAll.filter(l => l.id !== Number(id)));
                }
            } catch (error) {
                console.error("Lỗi tải dữ liệu chấm điểm chỉ hướng:", error);
                toast.error("Không thể tải dữ liệu!");
            }
        };
        getData();
    }, []);

    // 4. Khi click lên ảnh: tạo 1 điểm mới (lưu DB ngay) và thêm vào bảng
   const handlePlacePoint = useCallback(async (yawRad, pitchRad, toLocationId) => {
    if (isPlacingRef.current) {
        console.log('⚠️ Đang bị chặn bởi isPlacingRef');
        return;
    }
    isPlacingRef.current = true;
    console.log('🔒 Đã lock isPlacingRef');

    try {
        const yaw = Math.round(toDeg(yawRad) * 100) / 100;
        const pitch = Math.round(toDeg(pitchRad) * 100) / 100;
        

        if (Number.isNaN(yaw) || Number.isNaN(pitch)) {
            toast.error("Không xác định được toạ độ điểm click, vui lòng thử lại!");
            return;
        }

        const toLoc = otherLocationsRef.current.find(l => l.id === toLocationId);
        if (!toLoc) {
            toast.error("Không tìm thấy địa điểm đích!");
            return;
        }

        const defaultType = directionTypesRef.current[0]?.name || 'MUI_TEN';

        const payload = {
            fromLocation: { id: Number(locationId.current) },
            toLocation: { id: toLocationId },
            title: toLoc?.name || '',
            yaw,
            pitch,
            type: defaultType,
        };

        const res = await postMethodPayload('/api/direction-location/admin/save', payload);

        if (!res.ok) {
            const errorText = await res.text();
            throw new Error(`API Error: ${res.status} - ${errorText}`);
        }

        const saved = await res.json();
        if (!saved || saved.yaw == null || saved.pitch == null) {
            throw new Error('Server trả về dữ liệu không hợp lệ');
        }

        setDirections(prev => [...prev, { ...saved, toLocation: toLoc }]);
        toast.success(`Đã chấm điểm đi đến "${toLoc?.name}"!`);
    } catch (error) {
        console.error(error);
        toast.error("Lưu điểm chỉ hướng thất bại!");
    } finally {
        isPlacingRef.current = false; // luôn được gọi vì giờ return chỉ xảy ra TRONG try
    }
}, []);

    // 2. Khởi tạo Photo Sphere Viewer
    useEffect(() => {
        if (!location || !viewerContainerRef.current) return;

        if (viewerRef.current) {
            viewerRef.current.destroy();
            viewerRef.current = null;
        }
        setIsViewerReady(false);

        const viewer = new Viewer({
            container: viewerContainerRef.current,
            panorama: location.image360,
            plugins: [[MarkersPlugin, { markers: [] }]],
            navbar: ['zoom', 'fullscreen'],
            defaultZoomLvl: 0,
            mousewheel: true,
            moveSpeed: 1,
            clickEventOnMarker: false, // QUAN TRỌNG: nếu click trúng marker mà bạn KHÔNG xử lý gì đặc biệt, để PSV vẫn bắn click event với toạ độ thật ra ngoài, không bị marker "nuốt" mất event
        });

        viewerRef.current = viewer;
        markersPluginRef.current = viewer.getPlugin(MarkersPlugin);

        // Chỉ cho phép click sau khi viewer đã render hoàn toàn (fix lỗi click không ăn toạ độ)
        viewer.addEventListener('ready', () => {
            setIsViewerReady(true);
            // ép viewer tính lại đúng kích thước canvas theo container thực tế
            viewer.autoSize();
        });

        // Click chuột TRÁI để chấm điểm
        viewer.addEventListener('click', ({ data }) => {
            if (data.rightclick) return;

            if (!isViewerReadyRef.current) {
                toast.info("Ảnh 360 đang tải, vui lòng chờ vài giây rồi thử lại!");
                return;
            }

            // Guard: bỏ qua nếu PSV trả góc không hợp lệ (vd click trúng marker/tooltip, hoặc raycasting lỗi)
            if (typeof data.yaw !== 'number' || typeof data.pitch !== 'number' ||
                Number.isNaN(data.yaw) || Number.isNaN(data.pitch)) {
                toast.warning("Không lấy được toạ độ tại vị trí này, vui lòng click lại vào vùng khác!");
                return;
            }

            const selId = selectedLocationIdRef.current;
            if (!selId) {
                toast.warning("Vui lòng chọn một địa điểm đích ở danh sách bên trái trước khi chấm điểm lên ảnh!");
                return;
            }
             console.log('🔵 CLICK EVENT FIRED!', {
                yaw: data.yaw,
                pitch: data.pitch,
                rightclick: data.rightclick,
                marker: data.marker,
                position: data.position
            });
            handlePlacePoint(data.yaw, data.pitch, selId);
        });

        // Click marker đã có -> scroll xuống bảng tương ứng để sửa
        markersPluginRef.current.addEventListener('select-marker', ({ marker }) => {
            const row = document.getElementById(`direction-row-${marker.id}`);
            if (row) {
                row.scrollIntoView({ behavior: 'smooth', block: 'center' });
                row.classList.add('table-row-highlight');
                setTimeout(() => row.classList.remove('table-row-highlight'), 1200);
            }
        });

        return () => {
            viewer.destroy();
            viewerRef.current = null;
            markersPluginRef.current = null;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location, handlePlacePoint]);

    // 3. Vẽ lại marker khi directions thay đổi (chỉ vẽ khi viewer đã ready)
    useEffect(() => {
        if (!markersPluginRef.current || !isViewerReady) return;
        markersPluginRef.current.clearMarkers();

        directions.forEach(d => {
            const yawNum = Number(d.yaw);
            const pitchNum = Number(d.pitch);

            if (!d.id || Number.isNaN(yawNum) || Number.isNaN(pitchNum)) {
                console.warn('Bỏ qua marker không hợp lệ:', d);
                return;
            }

            const typeInfo = directionTypes.find(t => t.name === d.type.name);
            
            const className = typeInfo?.className || 'arrow-top-location';
            const icon = typeInfo?.icon || 'fa-solid fa-angles-up';

            markersPluginRef.current.addMarker({
                id: String(d.id),
                position: { 
                    yaw: toRad(yawNum), 
                    pitch: toRad(pitchNum) 
                },
                html: `<div class="direction-marker ${className}"><i class="${icon}"></i></div>`,
                anchor: 'center center',
                tooltip: d.title || d.toLocation?.name || '',
            });
        });
    }, [directions, directionTypes, isViewerReady]);

    // 5. Cập nhật field của 1 dòng trong bảng (local state trước)
    const handleChangeField = (id, field, value) => {
        setDirections(prev => prev.map(d => d.id === id ? { ...d, [field]: value } : d));
    };

    // 6. Lưu lại 1 dòng
    const handleSaveRow = async (direction) => {
        const payload = {
            ...direction,
            toLocation: { id: direction.toLocation?.id },
            fromLocation: { id: Number(locationId.current) },
        };
        try {
            console.log(payload);
            const res = await postMethodPayload('/api/direction-location/admin/update', payload);
            const saved = await res.json();
            setDirections(prev => prev.map(d => d.id === saved.id ? { ...saved, toLocation: direction.toLocation } : d));
            toast.success("Đã cập nhật điểm chỉ hướng!");
        } catch (error) {
            console.error(error);
            toast.error("Cập nhật thất bại!");
        }
    };

    // 7. Xoá 1 dòng
    const handleDeleteRow = async (direction) => {
        const confirm = await Swal.fire({
            title: 'Xoá điểm chỉ hướng này?',
            text: direction.title || '',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Xoá',
            cancelButtonText: 'Huỷ',
            confirmButtonColor: '#dc3545',
        });
        if (!confirm.isConfirmed) return;

        try {
            await deleteMethod(`/api/direction-location/admin/delete/${direction.id}`);
            setDirections(prev => prev.filter(d => d.id !== direction.id));
            toast.success("Đã xoá!");
        } catch (error) {
            console.error(error);
            toast.error("Xoá thất bại!");
        }
    };

    // 8. Tìm kiếm + sắp xếp danh sách location bên trái
    const filteredAndSortedLocations = otherLocations
        .filter(loc => loc.name.toLowerCase().includes(searchTerm.toLowerCase()))
        .sort((a, b) => a.name.localeCompare(b.name, 'vi', { sensitivity: 'base' }));

    return (
        <div className="p-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h3 className="fw-bold text-dark mb-1">Chấm điểm chỉ hướng trên ảnh 360</h3>
                    <p className="text-muted mb-0">
                        Địa điểm: <span className="text-primary fw-semibold">{location?.name || 'Đang tải...'}</span>
                    </p>
                </div>
                <div>
                    <button className="btn btn-outline-secondary" onClick={() => navigate('/admin/location')}>
                        <i className="fas fa-arrow-left me-2"></i>Quay lại
                    </button>
                </div>
            </div>

            <div className="row g-4">
                {/* KHỐI TRÁI: danh sách location khác */}
                <div className="col-lg-4 col-md-5">
                    <div className="card shadow-sm border-0 h-100" style={{ minHeight: '550px' }}>
                        <div className="card-header bg-white pt-3 border-0">
                            <label className="form-label fw-bold text-secondary">
                                <i className="fas fa-search me-2"></i>Tìm kiếm địa điểm đích
                            </label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Nhập tên phòng, sảnh để tìm kiếm..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            <div className="text-muted fs-7 mt-2">
                                Chọn 1 địa điểm rồi click lên ảnh 360 bên phải để chấm điểm dẫn đến đó.
                            </div>
                        </div>

                        <div className="card-body p-2" style={{ overflowY: 'auto', maxHeight: '500px' }}>
                            <div className="list-group list-group-flush">
                                {filteredAndSortedLocations.length === 0 ? (
                                    <div className="text-center py-4 text-muted fs-7">Không tìm thấy địa điểm phù hợp</div>
                                ) : (
                                    filteredAndSortedLocations.map((loc) => {
                                        const isSelected = selectedLocationId === loc.id;
                                        const countLinked = directions.filter(d => d.toLocation?.id === loc.id).length;

                                        return (
                                            <button
                                                key={loc.id}
                                                type="button"
                                                className={`list-group-item list-group-item-action rounded mb-2 border p-3 d-flex align-items-center justify-content-between ${isSelected ? 'border-primary bg-primary-subtle' : ''}`}
                                                onClick={() => setSelectedLocationId(loc.id)}
                                            >
                                                <div className="d-flex align-items-center gap-2">
                                                    <span className={`p-2 rounded-circle d-inline-flex ${countLinked > 0 ? 'bg-success text-white' : 'bg-light text-muted'}`}>
                                                        <i className="fas fa-location-arrow"></i>
                                                    </span>
                                                    <div className="text-start">
                                                        <span className="fw-semibold text-dark d-block">{loc.name}</span>
                                                        <small className="text-muted fs-7">
                                                            {countLinked > 0 ? `${countLinked} điểm đã trỏ đến` : 'Chưa có điểm trỏ đến'}
                                                        </small>
                                                    </div>
                                                </div>
                                            </button>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* KHỐI PHẢI: ảnh 360 */}
                <div className="col-lg-8 col-md-7">
                    <div className="card shadow-sm border-0">
                        <div className="card-header bg-white py-3 border-0 d-flex justify-content-between align-items-center">
                            <h5 className="mb-0 fw-bold text-dark">
                                <i className="fas fa-vr-cardboard text-primary me-2"></i>Ảnh 360 — {location?.name}
                            </h5>
                            {selectedLocationId && (
                                <span className="badge bg-primary px-3 py-2">
                                    Đang chọn đích: {otherLocations.find(l => l.id === selectedLocationId)?.name}
                                </span>
                            )}
                        </div>
                        <div className="card-body p-3 position-relative">
                            <div
                                ref={viewerContainerRef}
                                style={{
                                    width: '100%',
                                    height: '500px',
                                    background: '#000',
                                    cursor: selectedLocationId ? 'crosshair' : 'not-allowed',
                                }}
                            />
                            {!isViewerReady && (
                                <div
                                    className="position-absolute d-flex align-items-center justify-content-center"
                                    style={{
                                        top: '1rem', left: '1rem', right: '1rem', bottom: '1rem',
                                        background: 'rgba(0,0,0,0.5)', color: '#fff', borderRadius: '4px',
                                    }}
                                >
                                    <i className="fas fa-spinner fa-spin me-2"></i> Đang tải ảnh 360...
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* KHỐI DƯỚI: bảng danh sách các điểm đã chấm */}
            <div className="card shadow-sm border-0 mt-4">
                <div className="card-header bg-white py-3 border-0">
                    <h5 className="mb-0 fw-bold text-dark">
                        <i className="fas fa-table text-primary me-2"></i>Danh sách điểm chỉ hướng đã chấm ({directions.length})
                    </h5>
                </div>
                <div className="card-body p-0">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th style={{ width: '5%' }}>#</th>
                                    <th style={{ width: '20%' }}>Đi đến</th>
                                    <th style={{ width: '20%' }}>Tiêu đề</th>
                                    <th style={{ width: '15%' }}>Loại điểm</th>
                                    <th style={{ width: '15%' }}>Toạ độ (Yaw / Pitch)</th>
                                    <th style={{ width: '10%' }} className="text-center">Hành động</th>
                                </tr>
                            </thead>
                            <tbody>
                                {directions.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="text-center text-muted py-4">
                                            Chưa có điểm chỉ hướng nào. Hãy chọn địa điểm đích bên trái rồi click lên ảnh 360.
                                        </td>
                                    </tr>
                                ) : (
                                    directions.map((d, idx) => (
                                        <tr key={d.id ?? d._tempId} id={`direction-row-${d.id}`}>
                                            <td>{idx + 1}</td>
                                            <td>
                                                <span className="fw-semibold">{d.toLocation?.name || '—'}</span>
                                            </td>
                                            <td>
                                                <input
                                                    type="text"
                                                    className="form-control form-control-sm"
                                                    value={d.title || ''}
                                                    onChange={(e) => handleChangeField(d.id, 'title', e.target.value)}
                                                    placeholder="Nhập tiêu đề..."
                                                />
                                            </td>
                                            <td>
                                                <select
                                                    className="form-select form-select-sm"
                                                    value={d.type.name || ''}
                                                    onChange={(e) => handleChangeField(d.id, 'type', e.target.value)}
                                                >
                                                    {directionTypes.map(t => (
                                                        <option key={t.name} value={t.name}>{t.name}</option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td>
                                                <small className="text-muted">
                                                    Yaw: <strong>{Number(d.yaw).toFixed(2)}°</strong><br />
                                                    Pitch: <strong>{Number(d.pitch).toFixed(2)}°</strong>
                                                </small>
                                            </td>
                                            <td className="text-center">
                                                <button
                                                    className="btn btn-sm btn-outline-primary me-1"
                                                    title="Lưu thay đổi"
                                                    onClick={() => handleSaveRow(d)}
                                                >
                                                    <i className="fas fa-save"></i>
                                                </button>
                                                <button
                                                    className="btn btn-sm btn-outline-danger"
                                                    title="Xoá"
                                                    onClick={() => handleDeleteRow(d)}
                                                >
                                                    <i className="fas fa-trash"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDirectionLocation;
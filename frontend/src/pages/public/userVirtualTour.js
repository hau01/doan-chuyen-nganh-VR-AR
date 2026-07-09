import { useState, useEffect, useRef } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { getMethod, postMethod } from '../../services/request';
import React from 'react';
import LoginModal from './LoginModal';
import ContactModal from './ContactModal'; // chỉnh đường dẫn cho đúng
import { Viewer } from '@photo-sphere-viewer/core';
import { MarkersPlugin } from '@photo-sphere-viewer/markers-plugin';
import '@photo-sphere-viewer/core/index.css';
import '@photo-sphere-viewer/markers-plugin/index.css';
import styles from '../../layout/public/style-main.css';
import LocationRatingButton  from "./comment";
const toRad = (deg) => (deg * Math.PI) / 180;

// Chèn transformation Cloudinary để giảm dung lượng ảnh tải về (f_auto + q_auto + giới hạn width)
const optimizeCloudinaryUrl = (url, width = 4000) => {
    if (!url || typeof url !== 'string' || !url.includes('/upload/')) return url;
    if (url.includes('f_auto')) return url; // đã optimize rồi thì bỏ qua
    return url.replace('/upload/', `/upload/f_auto,q_auto,w_${width}/`);
};

// Preload ảnh vào cache trình duyệt, không chặn UI
const preloadImage = (url) => {
    if (!url) return;
    const img = new Image();
    img.src = url;
};

const UserVirtualTour = () => {
    // State quản lý dữ liệu
    const [facilities, setFacilities] = useState([]);
    const [expandedFacilityId, setExpandedFacilityId] = useState(null);
    const [currentLocation, setCurrentLocation] = useState(null);
    const [hotspots, setHotspots] = useState([]);
    const [isViewerReady, setIsViewerReady] = useState(false);
    const [loading, setLoading] = useState(true);

    // State phục vụ tìm kiếm
    const [searchQuery, setSearchQuery] = useState('');

    // State user
    const [currentUser, setCurrentUser] = useState(null);
    const [showDevModal, setShowDevModal] = useState(false);
    const [showMapModal, setShowMapModal] = useState(false);
    const [showFacilityModal, setShowFacilityModal] = useState(false);

    // Refs
    const viewerContainerRef = useRef(null);
    const viewerRef = useRef(null);
    const markersPluginRef = useRef(null);
    const facilitiesRef = useRef(facilities);

    const [showLocationPopup, setShowLocationPopup] = useState(false);
    const [isAudioPlaying, setIsAudioPlaying] = useState(false);
    const audioRef = useRef(null);
    const [audioCurrentTime, setAudioCurrentTime] = useState(0);
    const [audioDuration, setAudioDuration] = useState(0);

    const [showLoginModal, setShowLoginModal] = useState(false);
    const [showContactModal, setShowContactModal] = useState(false);

    // Giữ facilitiesRef luôn mới nhất để dùng trong callback marker mà không re-init viewer
    useEffect(() => {
        facilitiesRef.current = facilities;
    }, [facilities]);

    // Kiểm tra session user
    useEffect(() => {
        const checkUserSession = async () => {
            try {
                const token = localStorage.getItem("token");
                if (token) {
                    const res = await postMethod("/api/user/all/user-logged");
                    if (res.status < 300) {
                        const data = await res.json();
                        setCurrentUser(data);
                    }
                }
            } catch (e) {
                console.log("Chưa đăng nhập");
            }
        };
        checkUserSession();
    }, []);

    // Tải dữ liệu facilities và locations
    useEffect(() => {
        const loadTourData = async () => {
            try {
                setLoading(true);
                console.log('🔄 Bắt đầu tải dữ liệu tour');
                
                const resFac = await getMethod("/api/facility/public/all");
                const listFac = await resFac.json();
                console.log('🏢 Danh sách facility từ API:', listFac);
                
                const validFacilities = listFac
                    .map(fac => {
                        const filteredLocations = (fac.locationses || []).filter(loc => loc.viewIn2DMap === true);
                        return {
                            ...fac,
                            locations: fac.locationses || [],
                            totalLocations: filteredLocations.length
                        };
                    })
                    .filter(fac => fac.locations.length > 0);

                console.log('✅ Facilities hợp lệ:', validFacilities);
                setFacilities(validFacilities);

                if (validFacilities.length > 0) {
                    const firstFac = validFacilities[0];
                    setExpandedFacilityId(firstFac.id);
                    const initialLoc = firstFac.locations.find(loc => loc.isInitial === true);
                    if (initialLoc) {
                        await handleSwitchLocation(initialLoc);
                    } 
                    else if (firstFac.locations.length > 0) {
                        await handleSwitchLocation(firstFac.locations[0]);
                    }
                }
            } catch (error) {
                console.error("❌ Lỗi tải dữ liệu:", error);
                toast.error("Không thể tải dữ liệu Virtual Tour!");
            } 
            finally {
                setLoading(false);
            }
        };
        loadTourData();
    }, []);

    // Hàm chuyển đổi location
    const handleSwitchLocation = async (location) => {
        console.log('🔄 Chuyển đến location:', location);
        setCurrentLocation(location);
        
        try {
            const res = await getMethod(`/api/direction-location/public/from/${location.id}`);
            const listDirections = await res.json();
            console.log('📦 Direction nhận được:', listDirections);
            setHotspots(listDirections);
        } catch (error) {
            setHotspots([]);
        }
    };

    // Click vào facility
    const handleSelectFacility = (facility) => {
        setExpandedFacilityId(expandedFacilityId === facility.id ? null : facility.id);
        const initialLoc = facility.locations.find(loc => loc.isInitial === true) || facility.locations[0];
        if (initialLoc) {
            handleSwitchLocation(initialLoc);
        }
    };

    // Click vào location trong menu
    const handleSelectLocation = (location) => {
        console.log('📍 Click location:', location);
        if (currentLocation?.id !== location.id) {
            handleSwitchLocation(location);
        }
    };

    // Xử lý Lọc Tìm Kiếm dữ liệu khu vực & địa điểm
    const getFilteredFacilities = () => {
        if (!searchQuery.trim()) return facilities;

        const query = searchQuery.toLowerCase().trim();

        return facilities
            .map(fac => {
                // Lọc những địa điểm có tên khớp với ô tìm kiếm
                const filteredLocs = fac.locations.filter(loc => 
                    loc.name.toLowerCase().includes(query)
                );

                // Khớp nếu tên khu vực chứa từ khóa HOẶC có địa điểm bên trong chứa từ khóa
                const isFacilityMatch = fac.name.toLowerCase().includes(query);

                if (isFacilityMatch || filteredLocs.length > 0) {
                    return {
                        ...fac,
                        // Nếu tên khu vực khớp, hiển thị hết locations. Nếu không, chỉ hiển thị locations khớp
                        locations: isFacilityMatch ? fac.locations : filteredLocs,
                        isSearchExpanded: filteredLocs.length > 0 // Đánh dấu để tự động mở rộng menu
                    };
                }
                return null;
            })
            .filter(fac => fac !== null);
    };

    const filteredFacilities = getFilteredFacilities();

    // Tự động mở rộng (Expand) các Khu vực chứa Địa điểm được tìm thấy khi gõ tìm kiếm
    useEffect(() => {
        if (searchQuery.trim() !== '') {
            const firstMatch = filteredFacilities.find(fac => fac.isSearchExpanded);
            if (firstMatch) {
                setExpandedFacilityId(firstMatch.id);
            }
        }
    }, [searchQuery]);

     // ====== THÊM 2 DÒNG NÀY ======
    // Tìm facility chứa currentLocation để lấy ảnh map + danh sách location có viewIn2DMap
    const currentFacility = facilities.find(fac =>
        fac.locations.some(loc => loc.id === currentLocation?.id)
    );

    // Danh sách location được phép hiển thị trên bản đồ 2D
    const mapLocations = currentFacility?.locations.filter(loc => loc.viewIn2DMap === true) || [];
    // ====== HẾT PHẦN THÊM ======

    // Khởi tạo Viewer — CHỈ TẠO 1 LẦN DUY NHẤT khi có currentLocation đầu tiên
    useEffect(() => {
        if (loading || !currentLocation || !viewerContainerRef.current || viewerRef.current) {
            return;
        }

        try {
            const viewer = new Viewer({
                container: viewerContainerRef.current,
                panorama: optimizeCloudinaryUrl(currentLocation.image360),

                plugins: [[MarkersPlugin, { markers: [] }]],
                navbar: ['zoom', 'move', 'caption', 'description', 'fullscreen'],
                caption: `📍 ${currentLocation.name}`,
                description: currentLocation.description || 'Không có mô tả',
                defaultZoomLvl: 0,
                mousewheel: true,
                moveSpeed: 1.0,
                // Tắt hiệu ứng chuyển cảnh để tăng tốc độ
                transition: false,
            });

            viewerRef.current = viewer;
            markersPluginRef.current = viewer.getPlugin(MarkersPlugin);

            viewer.addEventListener('ready', () => {
                console.log('✅ Viewer ready!');
                setIsViewerReady(true);
                viewer.autoSize();
            });

            viewer.addEventListener('error', (error) => {
                console.error('❌ Viewer error:', error);
                toast.error('Lỗi tải ảnh 360!');
            });

            markersPluginRef.current.addEventListener('select-marker', ({ marker }) => {
                const locationId = Number(marker.id);

                if (isNaN(locationId)) {
                    toast.warning('Marker không hợp lệ!');
                    return;
                }

                let targetLocation = null;
                for (const fac of facilitiesRef.current) {
                    const found = fac.locationses?.find(loc => loc.id === locationId);
                    if (found) {
                        targetLocation = found;
                        break;
                    }
                }

                if (targetLocation) {
                    toast.info(`🚶 Đang di chuyển đến: ${targetLocation.name}`);
                    handleSwitchLocation(targetLocation);
                } else {
                    toast.warning('Không tìm thấy địa điểm đích!');
                }
            });
        } catch (error) {
            console.error('❌ Lỗi tạo viewer:', error);
            toast.error('Không thể tạo trình xem 360!');
        }

        return () => {
            if (viewerRef.current) {
                viewerRef.current.destroy();
                viewerRef.current = null;
                markersPluginRef.current = null;
            }
        };
        // Chỉ chạy khi viewer container đã sẵn sàng và có location đầu tiên — không phụ thuộc facilities
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [loading, !!currentLocation]);

    // Khi đổi location: chỉ đổi panorama trên viewer đã có sẵn, KHÔNG tạo lại viewer
    useEffect(() => {
        const viewer = viewerRef.current;
        if (!viewer || !currentLocation) return;

        // Bỏ qua lần đầu vì viewer khởi tạo đã load sẵn panorama của currentLocation rồi
        const optimizedUrl = optimizeCloudinaryUrl(currentLocation.image360);
        if (viewer.config.panorama === optimizedUrl) return;

        setIsViewerReady(false);

        viewer.setPanorama(optimizedUrl, {
            caption: `📍 ${currentLocation.name}`,
            description: currentLocation.description || 'Không có mô tả',
            transition: false, // không hiệu ứng để chuyển cảnh tức thì
            showLoader: true,
        }).then(() => {
            setIsViewerReady(true);
        }).catch((error) => {
            console.error('❌ Lỗi đổi panorama:', error);
            toast.error('Lỗi tải ảnh 360!');
            setIsViewerReady(true);
        });
    }, [currentLocation]);

    // Vẽ markers
    useEffect(() => {
        if (!markersPluginRef.current || !isViewerReady) {
            return;
        }

        markersPluginRef.current.clearMarkers();

        if (hotspots.length === 0) {
            return;
        }

        hotspots.forEach((hot) => {
            const yawRad = toRad(Number(hot.yaw));
            const pitchRad = toRad(Number(hot.pitch));
            
            if (Number.isNaN(yawRad) || Number.isNaN(pitchRad)) {
                return;
            }

            let iconClass = hot.type?.icon || 'fa-solid fa-location-dot';
            let color = '#0ea5e9';
            if (hot.type?.name === 'CANH_CUA') {
                color = '#f59e0b';
            } else if (hot.type?.name === 'MUI_TEN') {
                color = '#34d399';
            }

            const markerId = String(hot.toLocation?.id);
            if (!markerId || markerId === 'undefined') {
                return;
            }

            const markerHtml = `
                <div class="custom-hotspot-wrapper" data-direction-id="${hot.id}" data-location-id="${hot.toLocation?.id}">
                    <div class="custom-hotspot-circle" style="background: ${color};">
                        <i class="${iconClass}"></i>
                    </div>
                    <div class="custom-hotspot-label">${hot.title || hot.toLocation?.name || 'Điểm đến'}</div>
                </div>
            `;

            try {
                markersPluginRef.current.addMarker({
                    id: markerId,
                    position: { yaw: yawRad, pitch: pitchRad },
                    html: markerHtml,
                    anchor: 'bottom center',
                    tooltip: {
                        content: hot.title || hot.toLocation?.name || '',
                        position: 'top center'
                    }
                });
            } catch (error) {
                console.error(`❌ Lỗi thêm marker:`, error);
            }
        });

        // Preload trước ảnh 360 của các địa điểm lân cận (hotspot trỏ tới)
        // để khi user bấm chuyển cảnh, ảnh đã có sẵn trong cache trình duyệt
        hotspots.forEach((hot) => {
            const targetImg = hot.toLocation?.image360;
            if (targetImg) {
                preloadImage(optimizeCloudinaryUrl(targetImg));
            }
        });

    }, [hotspots, isViewerReady]);

    // Khi đổi location (kể cả location mặc định đầu tiên): dừng audio cũ, chuẩn bị audio mới, mở popup
    useEffect(() => {
    if (!currentLocation) return;

    // Dừng audio cũ
    if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current = null;
    }
    setIsAudioPlaying(false);
    setAudioCurrentTime(0);
    setAudioDuration(0);

    if (currentLocation.audio) {
        const audio = new Audio(currentLocation.audio);

        audio.addEventListener('loadedmetadata', () => {
            setAudioDuration(audio.duration || 0);
        });
        audio.addEventListener('timeupdate', () => {
            setAudioCurrentTime(audio.currentTime);
        });
        audio.addEventListener('ended', () => {
            setIsAudioPlaying(false);
            setAudioCurrentTime(0);
        });

        audioRef.current = audio;
    }

    setShowLocationPopup(true);
    }, [currentLocation]);

    useEffect(() => {
        return () => {
            if (audioRef.current) audioRef.current.pause();
        };
    }, []);



    const toggleAudio = () => {
        if (!audioRef.current) return;
        if (isAudioPlaying) {
            audioRef.current.pause();
            setIsAudioPlaying(false);
        } else {
            audioRef.current.play().catch((err) => {
                console.error('❌ Lỗi phát audio:', err);
                toast.error('Không thể phát âm thanh!');
            });
            setIsAudioPlaying(true);
        }
    };

    const handleSeekAudio = (e) => {
        const newTime = Number(e.target.value);
        if (audioRef.current) {
            audioRef.current.currentTime = newTime;
        }
        setAudioCurrentTime(newTime);
    };

    const formatTime = (sec) => {
        if (!sec || isNaN(sec)) return '0:00';
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        setCurrentUser(null);
        toast.success("Đã đăng xuất!");
    };

    const getYouTubeEmbedUrl = (url) => {
        if (!url) return '';
        
        // Regex này giúp nhận diện cả link dạng watch?v= lẫn link rút gọn youtu.be/
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?\??v=([^#&?]*)|&v=([^#&?]*))/;
        const match = url.match(regExp);
        
        if (match && (match[2] || match[3])) {
            const videoId = match[2] || match[3];
            return `https://www.youtube.com/embed/${videoId}`;
        }
        
        return url; // Trả về link gốc nếu không khớp định dạng YouTube
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#0f172a', color: 'white' }}>
                <div style={{ textAlign: 'center' }}>
                    <div className="spinner-border text-info mb-3" role="status" style={{ width: '3rem', height: '3rem' }}></div>
                    <h5>ĐANG TẢI DỮ LIỆU...</h5>
                </div>
            </div>
        );
    }

    return (
        <div className="virtual-tour-container">
            <ToastContainer position="top-right" autoClose={3000} />

            {/* SIDEBAR */}
            <div className="tour-sidebar">
                <div className="sidebar-header">
                    <img 
                        src="/image/logo.webp" 
                        alt="Logo" 
                        className="sidebar-logo"
                        onError={(e) => { e.target.src = "https://ui-avatars.com/api/?name=BK&background=0284c7&color=fff&size=64"; }}
                    />
                    <div>
                        <h6 className="sidebar-subtitle">Hệ thống ảo VR - AR</h6>
                        <h5 className="sidebar-title">Cao đẳng Kỹ thuật Cao Thắng</h5>
                    </div>
                </div>

                <div className="sidebar-user">
                    {currentUser ? (
                        <div className="user-logged">
                            <div className="user-avatar">
                                <img src={currentUser.avatar || "https://ui-avatars.com/api/?background=0284c7&color=fff&name=User"} alt="Avatar" />
                            </div>
                            <div className="user-info">
                                <span className="user-name">{currentUser.fullname}</span>
                                <small className="user-email">{currentUser.email}</small>
                            </div>
                            <button className="btn-logout" onClick={handleLogout} title="Đăng xuất">
                                <i className="fas fa-sign-out-alt"></i>
                            </button>
                        </div>
                    ) : (
                        <button className="btn-login" onClick={() => setShowLoginModal(true)}>
                            <i className="fas fa-user-circle"></i> Đăng nhập hệ thống
                        </button>
                    )}
                </div>

                {/* Ô TÌM KIẾM ĐỊA ĐIỂM */}
                <div className="sidebar-search-box" style={{ padding: '0 15px', marginBottom: '15px' }}>
                    <div className="search-input-wrapper" style={{ position: 'relative' }}>
                        <i className="fas fa-search search-icon" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}></i>
                        <input
                            type="text"
                            placeholder="Tìm địa điểm, khu vực..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '8px 12px 8px 35px',
                                background: '#1e293b',
                                border: '1px solid #334155',
                                borderRadius: '6px',
                                color: '#f8fafc',
                                fontSize: '14px',
                                outline: 'none'
                            }}
                        />
                        {searchQuery && (
                            <i 
                                className="fas fa-times-circle clear-icon" 
                                onClick={() => setSearchQuery('')}
                                style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', cursor: 'pointer' }}
                            ></i>
                        )}
                    </div>
                </div>

                {/* Menu Facilities */}
                <div className="sidebar-menu">
                    <div className="menu-title">DANH SÁCH KHU VỰC THAM QUAN</div>
                    
                    {filteredFacilities.length === 0 ? (
                        <div className="menu-empty" style={{ textAlign: 'center', padding: '20px', color: '#94a3b8' }}>
                            Không tìm thấy kết quả phù hợp
                        </div>
                    ) : (
                        filteredFacilities.map((fac) => {
                            const isExpanded = expandedFacilityId === fac.id;
                            const isActive = fac.locations.some(loc => loc.id === currentLocation?.id);
                            
                            return (
                                <div key={fac.id} className="facility-item">
                                    <button
                                        className={`facility-button ${isExpanded ? 'expanded' : ''} ${isActive ? 'active' : ''}`}
                                        onClick={() => handleSelectFacility(fac)}
                                    >
                                        <div className="facility-name">
                                            <i className={`fas ${isExpanded ? 'fa-folder-open' : 'fa-folder'}`}></i>
                                            <span>{fac.name}</span>
                                        </div>
                                        <div className="facility-actions">
                                            <span className="location-count">{fac.locations.length}</span>
                                            <i className={`fas fa-chevron-down ${isExpanded ? 'rotated' : ''}`}></i>
                                        </div>
                                    </button>

                                    {isExpanded && (
                                        <div className="location-list">
                                            {fac.locations.length === 0 ? (
                                                <div className="location-empty">Không có điểm tham quan</div>
                                            ) : (
                                                fac.locations.map((loc) => {
                                                    const isCurrent = currentLocation?.id === loc.id;
                                                    return (
                                                        <button
                                                            key={loc.id}
                                                            className={`location-item ${isCurrent ? 'active' : ''}`}
                                                            onClick={() => handleSelectLocation(loc)}
                                                        >
                                                            <i className={`fas fa-street-view ${isCurrent ? 'active-icon' : ''}`}></i>
                                                            <span>{loc.name}</span>
                                                            {loc.isInitial && (
                                                                <span className="initial-badge">Mặc định</span>
                                                            )}
                                                        </button>
                                                    );
                                                })
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>

                <div className="sidebar-footer d-flex">
                    <button className="btn-dev-team me-1" onClick={() => setShowMapModal(true)} title='bản đồ 2D'>
                        <i className="fas fa-map-marker-alt"></i>
                        <p className='btn-dev-text'>bản đồ 2D</p>
                    </button>
                    <button className="btn-dev-team me-1" onClick={() => setShowDevModal(true)} title='thành viên nhóm phát triển'>
                        <i className="fas fa-users"></i>
                        <p className='btn-dev-text'>Thành viên</p>
                    </button>
                    <button className="btn-dev-team" onClick={() => setShowFacilityModal(true)}>
                        <i className="fas fa-info"></i>
                        <p className='btn-dev-text'>Thông tin</p>
                    </button>
                    <button className="btn-dev-team" onClick={() => setShowContactModal(true)}>
                        <i className="fas fa-envelope"></i>
                        <p className='btn-dev-text'>Liên hệ</p>
                    </button>
                </div>
            </div>

            {/* VIEWER */}
            <div className="tour-viewer">
                <div ref={viewerContainerRef} className="viewer-container" />

                {!isViewerReady && (
                    <div className="viewer-loading">
                        <div className="spinner-border text-info mb-3" role="status" style={{ width: '3rem', height: '3rem' }}></div>
                        <h5 className="loading-title">ĐANG KHỞI TẠO KHÔNG GIAN 360°</h5>
                        <p className="loading-sub">Vui lòng chờ trong khi tải ảnh độ phân giải cao</p>
                    </div>
                )}
            </div>

             {/* NÚT + MODAL ĐÁNH GIÁ — đặt ở đây, luôn hiển thị khi có currentLocation */}
            {currentLocation && (
                <LocationRatingButton
                    locationId={currentLocation.id}
                    currentUser={currentUser}
                />
            )}

            {currentLocation && showLocationPopup && (
    <div
        className="location-info-popup"
        style={{
            position: 'fixed',
            bottom: '150px',
            right: '20px',
            maxWidth: '320px',
            width: '90%',
            background: 'rgba(15, 23, 42, 0.94)',
            color: '#f8fafc',
            borderRadius: '12px',
            padding: '16px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
            zIndex: 1000,
            backdropFilter: 'blur(6px)',
        }}
    >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <h6 style={{ margin: 0, fontWeight: 700 }}>{currentLocation.name}</h6>
            <button
                onClick={() => setShowLocationPopup(false)}
                style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontSize: '18px', cursor: 'pointer', lineHeight: 1 }}
            >
                ×
            </button>
        </div>

        <p style={{ fontSize: '13px', color: '#cbd5e1', marginBottom: '12px', maxHeight: '120px', overflowY: 'auto' }}>
            {currentLocation.description || 'Không có mô tả'}
        </p>

        {currentLocation.audio && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <button
                        onClick={toggleAudio}
                        style={{
                            flexShrink: 0,
                            width: '36px',
                            height: '36px',
                            borderRadius: '50%',
                            background: '#0ea5e9',
                            color: '#fff',
                            border: 'none',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '14px',
                        }}
                    >
                        <i className={`fas ${isAudioPlaying ? 'fa-pause' : 'fa-play'}`}></i>
                    </button>

                    <input
                        type="range"
                        min={0}
                        max={audioDuration || 0}
                        step={0.1}
                        value={audioCurrentTime}
                        onChange={handleSeekAudio}
                        style={{
                            flex: 1,
                            accentColor: '#0ea5e9',
                            cursor: 'pointer',
                        }}
                    />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#94a3b8' }}>
                    <span>{formatTime(audioCurrentTime)}</span>
                    <span>{formatTime(audioDuration)}</span>
                </div>
            </div>
                )}
            </div>
        )}
            {/* DEV TEAM MODAL */}
            {showDevModal && (
                <div className="modal-overlay" onClick={() => setShowDevModal(false)}>
                    <div className="modal-content dark" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h5 className="modal-title"><i className="fas fa-users"></i> Nhóm Phát Triển</h5>
                            <button className="modal-close" onClick={() => setShowDevModal(false)}>×</button>
                        </div>
                        <div className="modal-body">
                            <div className="dev-team-info">
                                <i className="fas fa-graduation-cap dev-icon"></i>
                                <h6>HỆ THỐNG VIRTUAL TOUR PANORAMA 360°</h6>
                                <small>Trường Cao đẳng Kỹ thuật Cao Thắng</small>
                            </div>
                            <hr />
                            <div className="dev-members">
                                <div className="dev-member">
                                    <div className="dev-avatar" style={{ background: '#3b82f6' }}>💻</div>
                                    <div>
                                        <h6 className="dev-name">NGUYỄN HOÀNG AN</h6>
                                        <small className="dev-role">MSV: 0306221301 - Lớp: CĐ TH 22WEBC</small>
                                    </div>
                                </div>
                                <div className="dev-member">
                                    <div className="dev-avatar" style={{ background: '#10b981' }}>🎨</div>
                                    <div>
                                        <h6 className="dev-name">PHAN KHẮC HẬU</h6>
                                        <small className="dev-role">MSV: 0306211451 - Lớp: CĐ TH 22WEBB</small>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn-modal-close" onClick={() => setShowDevModal(false)}>Đóng</button>
                        </div>
                    </div>
                </div>
            )}
            <LoginModal
                isOpen={showLoginModal}
                onClose={() => setShowLoginModal(false)}
                onLoginSuccess={(user) => setCurrentUser(user)}
            />

            <ContactModal
                isOpen={showContactModal}
                onClose={() => setShowContactModal(false)}
                currentUser={currentUser}
            />
            {showMapModal && (
                <div className="modal-overlay" onClick={() => setShowMapModal(false)}>
                    <div
                        className="modal-content"
                        onClick={(e) => e.stopPropagation()}
                        style={{ maxWidth: '900px', width: '90%' }}
                    >
                        <div className="modal-header">
                            <button className="modal-close" onClick={() => setShowMapModal(false)}>×</button>
                        </div>

                        <div className="modal-body" style={{ display: 'flex', justifyContent: 'center' }}>
                            {currentFacility && currentFacility.map ? (
                                <div
                                    className="position-relative shadow-sm rounded border overflow-hidden"
                                    style={{ maxWidth: '100%', width: 'fit-content' }}
                                >
                                    {/* Ảnh sơ đồ mặt bằng */}
                                    <img
                                        src={currentFacility.map}
                                        alt="Sơ đồ 2D mặt bằng cơ sở vật chất"
                                        className="d-block img-fluid"
                                        style={{ maxHeight: '70vh', objectFit: 'contain' }}
                                    />

                                    {/* Vẽ các marker location có viewIn2DMap = true */}
                                    {mapLocations.map((loc) => {
                                        const isCurrent = currentLocation?.id === loc.id;

                                        return (
                                            <div
                                                key={loc.id}
                                                className="position-absolute translate-middle d-flex flex-column align-items-center"
                                                style={{
                                                    left: `${loc.axisFacilityX}%`,
                                                    top: `${loc.axisFacilityY}%`,
                                                    zIndex: isCurrent ? 10 : 5,
                                                    cursor: 'pointer',
                                                    transition: 'all 0.15s ease',
                                                }}
                                                onClick={() => {
                                                    handleSelectLocation(loc);
                                                    setShowMapModal(false); // đóng modal sau khi chọn để xem ảnh 360 ngay
                                                }}
                                                title={`Đi đến: ${loc.name}`}
                                            >
                                                {/* Nhãn tên phòng */}
                                                <div
                                                    className={`px-2 py-1 rounded shadow-sm text-nowrap fw-bold mb-1 ${isCurrent ? 'bg-primary text-white' : 'bg-white text-dark border'}`}
                                                    style={{ fontSize: '11px' }}
                                                >
                                                    {loc.name}
                                                </div>

                                                {/* Ghim định vị */}
                                                <i
                                                    className={`fas fa-map-marker-alt fs-4 ${isCurrent ? 'text-primary' : 'text-danger'}`}
                                                    style={{ textShadow: '0px 2px 4px rgba(0,0,0,0.3)' }}
                                                ></i>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="text-center text-muted p-5">
                                    <i className="fas fa-map-marked d-block fs-1 mb-3"></i>
                                    Cơ sở vật chất này chưa được thiết lập ảnh sơ đồ 2D mặt bằng.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* FACILITY INFO MODAL */}
            {showFacilityModal && (
                <div className="modal-overlay" onClick={() => setShowFacilityModal(false)}>
                    <div
                        className="modal-content facility-info-modal"
                        onClick={(e) => e.stopPropagation()}
                        style={{ maxWidth: '720px', width: '92%' }}
                    >
                        <div className="modal-header">
                            <h5 className="modal-title text-black">
                                <i className="fas fa-building"></i> Thông tin cơ sở
                            </h5>
                            <button className="modal-close" onClick={() => setShowFacilityModal(false)}>×</button>
                        </div>

                        <div className="modal-body facility-info-body p-4">
                            {currentFacility ? (
                                <>
                                    <h4 className="facility-info-name">{currentFacility.name}</h4>

                                    <div className="facility-info-row">
                                        <i className="fas fa-map-marker-alt facility-info-icon"></i>
                                        <span>{currentFacility.address || 'Chưa cập nhật địa chỉ'}</span>
                                    </div>

                                    <div className="facility-info-row">
                                        <i className="fas fa-eye facility-info-icon"></i>
                                        <span>{currentFacility.numView ?? 0} lượt xem</span>
                                    </div>

                                    {currentFacility.description && (
                                        <div className="facility-info-description">
                                            <h6 className="facility-info-subtitle">
                                                <i className="fas fa-align-left me-2"></i>Giới thiệu
                                            </h6>
                                            <div dangerouslySetInnerHTML={{__html:currentFacility.description}} className='description-kv'></div>
                                        </div>
                                    )}

                                    {currentFacility.video && (
                                        <div className="facility-info-section">
                                            <h6 className="facility-info-subtitle">
                                                <i className="fas fa-video me-2"></i>Video giới thiệu
                                            </h6>
                                            <div className="facility-video-wrapper">
                                                <iframe
                                                    src={getYouTubeEmbedUrl(currentFacility.video)}
                                                    title="Facility Video"
                                                    className="facility-video"
                                                    frameBorder="0"
                                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                                    allowFullScreen
                                                ></iframe>
                                            </div>
                                        </div>
                                    )}

                                    {currentFacility.googleMap && (
                                        <div className="facility-info-section">
                                            <h6 className="facility-info-subtitle">
                                                <i className="fas fa-map me-2"></i>Vị trí trên Google Maps
                                            </h6>
                                            <div className="facility-map-wrapper" dangerouslySetInnerHTML={{__html:currentFacility.googleMap}}>
                                            </div>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <div className="text-center text-muted py-4">
                                    Không tìm thấy thông tin cơ sở.
                                </div>
                            )}
                        </div>

                        <div className="modal-footer">
                            <button className="btn-modal-close" onClick={() => setShowFacilityModal(false)}>Đóng</button>
                        </div>
                    </div>
                </div>
            )}    
        </div>
    );
};

export default UserVirtualTour;
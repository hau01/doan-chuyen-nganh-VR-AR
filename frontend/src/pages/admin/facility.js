import { useState, useEffect } from 'react';
import ReactPaginate from 'react-paginate';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { getMethod, deleteMethod } from '../../services/request';
import Swal from 'sweetalert2';
import { Link } from 'react-router-dom';

const size = 10;
let url = '';

const AdminFacility = () => {
    const [items, setItems] = useState([]);
    const [pageCount, setPageCount] = useState(0);
    const [searchParam, setSearchParam] = useState('');

    useEffect(() => {
        getFacilities();
    }, []);

    // Hàm lấy danh sách Cơ sở (Facility) kèm phân trang
    const getFacilities = async () => {
        try {
            // endpoint đồng bộ theo config Pageable của Spring Boot: /api/facility/public/list
            url = `/api/facility/public/list?search=${searchParam}&size=${size}&page=`;
            
            const response = await getMethod(url + 0);
            if (response.status < 300) {
                const result = await response.json();
                setItems(result.content || []);
                setPageCount(result.totalPages || 0);
            } else {
                toast.error("Không thể tải danh sách cơ sở vật chất");
            }
        } catch (error) {
            console.error("Lỗi lấy danh sách facility:", error);
            toast.error("Lỗi kết nối hệ thống");
        }
    };

    // Hàm xử lý xóa cơ sở (Sử dụng PathVariable theo API backend cung cấp)
    async function handleDeleteFacility(id) {
        Swal.fire({
            title: "Xác nhận xóa?",
            text: "Bạn có chắc chắn muốn xóa cơ sở này không?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#ef4444",
            cancelButtonColor: "#6c757d",
            confirmButtonText: "Đồng ý, xóa!",
            cancelButtonText: "Hủy"
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    // Gọi API dạng PathVariable công thức /api/facility/admin/delete/{id}
                    const response = await deleteMethod(`/api/facility/admin/delete/${id}`);
                    if (response.status < 300) {
                        toast.success("Xóa cơ sở vật chất thành công!");
                        getFacilities(); // Tải lại danh sách
                    } else if (response.status === 417) {
                        const resultErr = await response.json();
                        toast.warning(resultErr.defaultMessage);
                    } else {
                        toast.error("Xóa thất bại!");
                    }
                } catch (error) {
                    console.error("Lỗi khi xóa facility:", error);
                    toast.error("Lỗi hệ thống, không thể xóa.");
                }
            }
        });
    }

    // Xử lý khi chuyển trang bằng ReactPaginate
    const handlePageClick = async (data) => {
        try {
            const currentPage = data.selected;
            const response = await getMethod(url + currentPage);
            if (response.status < 300) {
                const result = await response.json();
                setItems(result.content || []);
                setPageCount(result.totalPages || 0);
            }
        } catch (error) {
            console.error("Lỗi chuyển trang:", error);
        }
    };

    return (
        <div className="p-4 fade-in-up">
            <div className="content-card">
                
                {/* TIÊU ĐỀ & NÚT THÊM MỚI */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h3 className="fw-bold" style={{ color: '#1e293b' }}>
                        <i className="fas fa-building me-2" style={{ color: '#3b82f6' }}></i>
                        Quản lý cơ sở
                    </h3>
                    
                    <Link className="btn btn-primary-custom" to="/admin/add-facility">
                        <i className="fas fa-plus me-2"></i>Thêm cơ sở mới
                    </Link>
                </div>

                {/* THANH TÌM KIẾM CƠ SỞ */}
                <div className="row mb-3">
                    <div className="col-md-4">
                        <div className="input-group">
                            <input 
                                type="text" 
                                className="form-control" 
                                placeholder="Tìm kiếm tên cơ sở..." 
                                value={searchParam}
                                onChange={(e) => setSearchParam(e.target.value)}
                                onKeyUp={(e) => e.key === 'Enter' && getFacilities()}
                            />
                            <button className="btn btn-primary" type="button" onClick={getFacilities}>
                                <i className="fas fa-search"></i>
                            </button>
                        </div>
                    </div>
                </div>

                {/* BẢNG DỮ LIỆU FACILITY */}
                <section className="facility-section-wrapper" id="tabledata">
                    {items.length === 0 ? (
                        <div className="text-center text-muted py-5 border rounded bg-white shadow-sm">
                            <i className="fas fa-box-open fa-2x mb-2 d-block text-secondary"></i>
                            Không có dữ liệu cơ sở vật chất
                        </div>
                    ) : (
                        <div className="d-flex flex-column gap-3"> {/* Tạo khoảng cách đều 1rem giữa các dòng */}
                            {items.map((item) => (
                                <div className="col-12" key={item.id} id={`data-row-${item.id}`}>
                                    <div className="card shadow-sm border-0 facility-horizontal-card">
                                        <div className="row g-0 align-items-stretch"> {/* g-0 xóa khoảng cách mặc định của col nội bộ */}
                                            
                                            {/* KHỐI 1: ẢNH CƠ SỞ (CHIẾM 3/12 CỘT HOẶC TỰ ĐỊNH DẠNG) */}
                                            <div className="col-12 col-md-3 position-relative bg-light border-end-md">
                                                <div className="facility-horizontal-media">
                                                    {item.map ? (
                                                        <img 
                                                            src={item.map} 
                                                            className="image-facility-horizontal w-100 h-100 object-fit-cover" 
                                                            alt={item.name} 
                                                        />
                                                    ) : (
                                                        <div className="d-flex flex-column align-items-center justify-content-center h-100 text-muted small bg-soft-secondary p-3">
                                                            <i className="fas fa-image fa-2x mb-2 text-black-50"></i>
                                                            Chưa có ảnh 2D
                                                        </div>
                                                    )}
                                                </div>
                                                {/* Badge ID đè lên góc ảnh */}
                                                <span className="position-absolute top-0 start-0 m-2 badge bg-dark opacity-75">
                                                    ID: {item.id}
                                                </span>
                                            </div>

                                            {/* KHỐI 2: THÔNG TIN CHI TIẾT + GOOGLE MAP (CHIẾM 6/12 CỘT) */}
                                            <div className="col-12 col-md-3 d-flex flex-column justify-content-center p-3 border-end-md">
                                                <h5 className="fw-bold text-dark mb-2">{item.name}</h5>
                                                <p className="text-muted small mb-2" title={item.address}>
                                                    <i className="fas fa-map-marker-alt text-danger me-2"></i>
                                                    {item.address}
                                                </p>
                                                
                                                {/* Nếu có Google Map thì hiển thị dạng thanh ngang nhỏ tinh tế */}
                                                {item.googleMap && (
                                                    <div className="mt-2 google-horizontal-map-wrapper">
                                                        <div 
                                                            className="google-mini-map" 
                                                            dangerouslySetInnerHTML={{ __html: item.googleMap }} 
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="col-12 col-md-4 d-flex flex-column justify-content-center p-3 border-end-md">
                                                <div 
                                                    className="facility-description-trimmed text-secondary small mb-3"
                                                    dangerouslySetInnerHTML={{ __html: item.description.replace(/<img[^>]*>/g, "") }}
                                                />
                                            </div>

                                            {/* KHỐI 3: THÔNG SỐ PHỤ + THAO TÁC (CHIẾM 3/12 CỘT) */}
                                            <div className="col-12 col-md-2 d-flex flex-column justify-content-between align-items-end-md p-3 bg-light-end text-end-md">
                                                {/* Lượt xem và Ngày tạo nằm trên */}
                                                <div className="w-100 mb-3 mb-md-0">
                                                    <div className="text-info small mb-1">
                                                        <i className="fas fa-eye me-1"></i> {item.numView || 0} lượt xem
                                                    </div>
                                                    <div className="text-secondary small">
                                                        <i className="far fa-calendar-alt me-1"></i>
                                                        {item.createdDate ? new Date(item.createdDate).toLocaleDateString('vi-VN') : 'N/A'}
                                                    </div>
                                                </div>
                                                
                                                {/* Nhóm nút thao tác nằm dưới */}
                                                <div className="btn-group border rounded shadow-sm bg-white mt-auto">
                                                    <Link 
                                                        className="btn btn-sm btn-white text-warning px-3 border-end" 
                                                        to={`/admin/add-facility?id=${item.id}`}
                                                        title="Sửa"
                                                    >
                                                        <i className="fa fa-edit me-1"></i> Sửa
                                                    </Link>
                                                    <button 
                                                        className="btn btn-sm btn-white text-danger px-3 border-end" 
                                                        onClick={() => handleDeleteFacility(item.id)}
                                                        title="Xóa cơ sở"
                                                    >
                                                        <i className="fas fa-trash-alt me-1"></i> Xóa
                                                    </button>
                                                    <Link 
                                                        className="btn btn-sm btn-white text-warning px-3 border-end" 
                                                        to={`/admin/add-marker?id=${item.id}`}
                                                    >
                                                        <i className="fa fa-map-marker-alt me-1"></i> Điểm
                                                    </Link>
                                                </div>
                                            </div>

                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* PHÂN TRANG */}
                {pageCount > 1 && (
                    <ReactPaginate 
                        marginPagesDisplayed={2} 
                        pageCount={pageCount} 
                        onPageChange={handlePageClick}
                        containerClassName={'pagination justify-content-end mt-4'} 
                        pageClassName={'page-item'} 
                        pageLinkClassName={'page-link'}
                        previousClassName='page-item'
                        previousLinkClassName='page-link'
                        nextClassName='page-item'
                        nextLinkClassName='page-link'
                        breakClassName='page-item'
                        breakLinkClassName='page-link' 
                        previousLabel='Trang trước'
                        nextLabel='Trang sau'
                        activeClassName='active'
                    />
                )}

            </div>
        </div>
    );
};

export default AdminFacility;
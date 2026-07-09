import { useState, useEffect } from 'react'
import ReactPaginate from 'react-paginate';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Swal from 'sweetalert2'
import { getMethod, postMethod, deleteMethod } from '../../services/request';

const size = 10;
let url = ''; // Biến toàn cục để lưu vết URL phân trang hiện tại
var token = localStorage.getItem("token");
const AdminUser = () => {
    const [items, setItems] = useState([]);
    const [pageCount, setPageCount] = useState(0);
    const [currentPage, setCurrentPage] = useState(0);

    // State quản lý các giá trị bộ lọc ô Search, Status, Quyền, Phòng Ban
    const [searchKey, setSearchKey] = useState('');
    const [roleKey, setRoleKey] = useState('');


    // Gọi dữ liệu lần đầu khi trang được load
    useEffect(() => {
        const getUser = async () => {
            var response = await getMethod('/api/user/admin/search?&size=' + size + '&sort=id,desc&page=' + 0)
            var result = await response.json();
            setItems(result.content || [])
            setPageCount(result.totalPages || 0)
            url = '/api/user/admin/search?&size=' + size + '&sort=id,desc&page='
        };
        getUser();

    }, []);

    // Hàm thực hiện Lọc dữ liệu kết hợp nâng cao
   // Biến toàn cục bên ngoài Component để lưu vết URL (như khung cũ của bạn)

    async function filterUser(page = 0) {
        let baseUrl = `/api/user/admin/search?size=${size}&keyword=${searchKey}`;

        if (roleKey) {
            baseUrl += '&authority=' + roleKey;
        }
        baseUrl += `&page=`
        url = baseUrl;
        baseUrl += page
        try {
            // 2. Gọi API thông qua hàm getMethod sẵn có trong dự án của bạn
            const response = await getMethod(baseUrl);
            
            if (response.status < 300) {
                const result = await response.json();
                setItems(result.content || []);
                setPageCount(result.totalPages || 0);
                setCurrentPage(page); 
            } else {
                toast.error("Không thể tải dữ liệu từ hệ thống!");
            }
        } catch (error) {
            console.error("Lỗi khi lọc dữ liệu:", error);
            toast.error("Mất kết nối tới máy chủ!");
        }
    }

    // Hàm xử lý khi nhấn chuyển trang bằng ReactPaginate
    const handlePageClick = async (data) => {
        var page = data.selected
        setCurrentPage(page);
        var response = await getMethod(url + page)
        var result = await response.json();
        setItems(result.content || [])
        setPageCount(result.totalPages || 0)
    }

    // Hàm khóa/mở khóa tài khoản nâng cấp với SweetAlert2
    async function lockOrUnlock(id, type) {
        Swal.fire({
            title: "Xác nhận?",
            text: "Bạn có chắc chắn muốn thực hiện hành động này không?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3b82f6",
            cancelButtonColor: "#6c757d",
            confirmButtonText: "Đồng ý",
            cancelButtonText: "Hủy"
        }).then(async (result) => {
            if (result.isConfirmed) {
                const response = await postMethod('/api/user/admin/lockOrUnlockUser?id=' + id)
                if (response.status < 300) {
                    let mess = type === 1 ? 'Khóa thành công' : 'Mở khóa thành công';
                    toast.success(mess);
                    
                    // CẬP NHẬT TRẠNG THÁI LOCAL: Không gọi lại API reload
                    setItems(prevItems => 
                        prevItems.map(user => {
                            if (user.id === id) {
                                // Nếu type === 1 tức là vừa bấm "Khóa" -> actived sẽ thành false
                                // Nếu type === 0 tức là vừa bấm "Mở khóa" -> actived sẽ thành true
                                return { ...user, actived: type !== 1 };
                            }
                            return user;
                        })
                    );
                } else {
                    toast.error("Thất bại");
                }
            }
        });
    }

    async function deleteUser(id) {
    // 1. Hiển thị thông báo xác nhận bằng SweetAlert2 (hứa Promise)
        Swal.fire({
            title: "Bạn có chắc chắn muốn xóa?",
            text: "Hành động này không thể hoàn tác!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#DD6B55",
            cancelButtonColor: "#6c757d",
            confirmButtonText: "Xóa ngay",
            cancelButtonText: "Hủy"
        }).then(async (result) => {
            // 2. Nếu người dùng bấm xác nhận "Xóa ngay"
            if (result.isConfirmed) {
                try {
                    const response = await deleteMethod(`/api/user/admin/delete?id=${id}`);
                    if (response.status < 300) {
                        Swal.fire("Đã xóa!", "Người dùng đã được xóa khỏi hệ thống.", "success");
                        setItems(prevItems => prevItems.filter(user => user.id !== id));
                    } else if (response.status === 417) { // Thay exceptionCode bằng code cụ thể của bạn (ví dụ: 417)
                        const resData = await response.json();
                        Swal.fire("Lỗi!", resData.defaultMessage || "Không thể xóa!", "error");
                    } else {
                        Swal.fire("Thất bại!", "Có lỗi xảy ra trong quá trình xóa.", "error");
                    }
                } catch (error) {
                    console.error("Lỗi khi xóa user:", error);
                    Swal.fire("Lỗi!", "Không thể kết nối đến máy chủ.", "error");
                }
            }
        });
    }


    return (
        <div className="p-4 fade-in-up">
            <div className="content-card">
                
                {/* Tiêu đề góc trên */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h3 className="fw-bold" style={{ color: '#1e293b' }}>
                        <i className="fas fa-users me-2" style={{ color: '#3b82f6' }}></i>
                        Quản lý tài khoản
                    </h3>
                    <a className="btn btn-primary-custom" href="/admin/add-account">
                        <i className="fas fa-plus me-2"></i>Thêm tài khoản
                    </a>
                </div>

                {/* Khu vực các ô tìm kiếm nâng cao & bộ lọc */}
                <div className="row g-3 mb-4">
                    <div className="col-md-3">
                        <input 
                            type="text" 
                            className="form-control" 
                            placeholder="Tìm theo tên/email..."
                            value={searchKey}
                            onChange={(e) => setSearchKey(e.target.value)}
                        />
                    </div>
                    <div className="col-md-2">
                        <select id="role" className="form-select" value={roleKey} onChange={(e) => setRoleKey(e.target.value)}>
                            <option value="">Tất cả quyền</option>
                            <option value="ROLE_ADMIN">Quản trị viên</option>
                            <option value="ROLE_USER">Người dùng</option>
                        </select>
                    </div>
                    <div className="col-md-2">
                        <button  onClick={() => filterUser(0)} type="submit" className="btn btn-outline-secondary w-100">
                            <i className="fas fa-filter me-1"></i> Lọc
                        </button>
                    </div>
                </div>

                {/* Bảng danh sách nhân viên */}
                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0" style={{ background: 'white' }}>
                        <thead className="bg-light">
                            <tr>
                                <th className="text-center" style={{ width: '50px' }}>STT</th>
                                <th>Nhân viên</th>
                                <th>Liên hệ</th>
                                <th className="text-center">Trạng thái</th>
                                <th className="text-end" style={{ paddingRight: '20px' }}>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="text-center text-muted py-4">Không tìm thấy tài khoản nào</td>
                                </tr>
                            ) : (
                                items.map((user, index) => (
                                    <tr key={user.id}>
                                        <td className="text-center">{index + 1 + currentPage * size}</td>
                                        <td>
                                            <div className="d-flex align-items-center gap-2">
                                                <img 
                                                    src={user.avatar || "https://ui-avatars.com/api/?background=3b82f6&color=fff&name=" + encodeURIComponent(user.fullname || 'User')} 
                                                    alt="Avatar" 
                                                    style={{ width: '35px', height: '35px', borderRadius: '50%' }}
                                                />
                                                <span className="fw-semibold">{user.fullname}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <div>{user.email}</div>
                                            <small className="text-muted">{user.phone || 'Chưa cập nhật'}</small>
                                        </td>
                                        <td className="text-center">
                                            <span className={`badge ${user.actived ? 'bg-success' : 'bg-secondary'}`}>
                                                {user.actived ? 'Đang hoạt động' : 'Đã khóa'}
                                            </span>
                                        </td>
                                        <td className="text-end" style={{ paddingRight: '20px' }}>
                                            <a href={`/admin/add-account?id=${user.id}`} className="btn btn-sm btn-outline-primary me-1">
                                                <i className="fas fa-edit"></i>
                                            </a>
                                            <button 
                                                onClick={() => lockOrUnlock(user.id, user.actived ? 1 : 0)} 
                                                className={`btn btn-sm me-1 ${user.actived ? 'btn-outline-danger' : 'btn-outline-success'}`}
                                            >
                                                <i className={user.actived ? "fas fa-lock" : "fas fa-lock-open"}></i>
                                            </button>
                                            <button onClick={() => deleteUser(user.id)} className="btn btn-sm btn-outline-danger">
                                                <i className="fa fa-trash-alt"></i>
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>

                    {/* Tích hợp cấu phần phân trang ReactPaginate vào đúng vị trí */}
                    {pageCount > 1 && (
                        <div className="d-flex justify-content-end mt-3">
                            <ReactPaginate
                                previousLabel={'Trước'}
                                nextLabel={'Sau'}
                                breakLabel={'...'}
                                pageCount={pageCount}
                                marginPagesDisplayed={2}
                                pageRangeDisplayed={3}
                                onPageChange={handlePageClick}
                                containerClassName={'pagination justify-content-end'}
                                pageClassName={'page-item'}
                                pageLinkClassName={'page-link'}
                                previousClassName={'page-item'}
                                previousLinkClassName={'page-link'}
                                nextClassName={'page-item'}
                                nextLinkClassName={'page-link'}
                                breakClassName={'page-item'}
                                breakLinkClassName={'page-link'}
                                activeClassName={'active'}
                                forcePage={currentPage}
                            />
                        </div>
                    )}
                </div>

            </div>



        </div>
    );
}

export default AdminUser;
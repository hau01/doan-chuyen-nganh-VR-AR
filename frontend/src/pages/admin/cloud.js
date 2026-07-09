import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Swal from 'sweetalert2';
import { getMethod, deleteMethod } from '../../services/request';
import { useNavigate } from 'react-router-dom';

const AdminCloudKey = () => {
    const navigate = useNavigate();
    const [items, setItems] = useState([]);
    
    // --- Các State phục vụ phân trang local nếu cần ---
    const [currentPage, setCurrentPage] = useState(0);
    const itemsPerPage = 5; 

    // Tải danh sách Cloud Key khi vào trang
    const getCloudKeys = async () => {
        try {
            // Thay đổi sang đúng Endpoint lấy danh sách Cloud
            let response = await getMethod('/api/cloudinary/public/findAll');
            if (response.status < 300) {
                let result = await response.json();
                setItems(result || []);
            } else {
                toast.error("Không thể tải danh sách cấu hình Cloud");
            }
        } catch (error) {
            console.error("Lỗi lấy danh sách Cloud:", error);
            toast.error("Không thể kết nối đến máy chủ");
        }
    };

    useEffect(() => {
        getCloudKeys();
    }, []);

    // Hàm xử lý xóa Cloud Key tích hợp Swal và tự reload state
    async function handleDeleteCloud(id) {
        Swal.fire({
            title: "Xác nhận xóa?",
            text: "Bạn có chắc chắn muốn xóa cấu hình Cloud này không?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#ef4444",
            cancelButtonColor: "#6c757d",
            confirmButtonText: "Đồng ý, xóa!",
            cancelButtonText: "Hủy"
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    // Cập nhật đúng Endpoint delete của CloudinaryApi
                    let response = await deleteMethod('/api/cloudinary/admin/delete?id=' + id);
                    if (response.status < 300) {
                        toast.success("Xóa cấu hình Cloud thành công!");
                        
                        // Gọi lại hàm lấy danh sách mới nhất sau khi xóa thành công
                        getCloudKeys();
                    } else if (response.status === 417) {
                        let resultErr = await response.json();
                        toast.warning(resultErr.defaultMessage || "Không thể xóa do ràng buộc dữ liệu.");
                    } else {
                        toast.error("Xóa thất bại!");
                    }
                } catch (error) {
                    console.error("Lỗi khi xóa Cloud:", error);
                    toast.error("Lỗi hệ thống, không thể xóa.");
                }
            }
        });
    }

    return (
        <div className="p-4 fade-in-up">
            <div className="content-card">
                
                {/* TIÊU ĐỀ & NÚT THÊM MỚI */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h3 className="fw-bold" style={{ color: '#1e293b' }}>
                        <i className="fas fa-cloud me-2" style={{ color: '#3b82f6' }}></i>
                        Quản lý cấu hình Cloud
                    </h3>
                    <button 
                        className="btn btn-primary-custom" 
                        onClick={() => navigate('/admin/add-cloud')}
                    >
                        <i className="fas fa-plus me-2"></i>Thêm cấu hình Cloud
                    </button>
                </div>

                {/* BẢNG DỮ LIỆU CLOUD KEY */}
                <div className="table-responsive">
                    <table className="table table-custom align-middle" id="tabledata">
                        <thead>
                            <tr>
                                <th style={{ width: '80px' }}>ID</th>
                                <th>Tên Cloud</th>
                                <th>API Key</th>
                                <th>API Secret</th>
                                <th>Gmail</th>
                                <th>Dung lượng</th>
                                <th style={{ width: '130px' }}>Trạng thái</th>
                                <th className="text-end" style={{ paddingRight: '20px' }}>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="text-center text-muted py-4">Không có cấu hình Cloud nào</td>
                                </tr>
                            ) : (
                                items.map((c) => (
                                    <tr key={c.id} id={`data-row-${c.id}`}>
                                        <td>{c.id}</td>
                                        <td><span className="fw-bold text-dark">{c.cloudName}</span></td>
                                        <td><span className="text-secondary">{c.apiKey}</span></td>
                                        <td><span className="text-secondary">••••••••••••</span></td>
                                        <td><span>{c.gmail || 'N/A'}</span></td>
                                        <td><div dangerouslySetInnerHTML={{__html:c.used}}></div></td>
                                        <td>
                                            {c.isPrimary ? (
                                                <span className="badge bg-success">Mặc định</span>
                                            ) : (
                                                <span className="badge bg-secondary">Phụ</span>
                                            )}
                                        </td>
                                        <td className="text-end">
                                            <div className="btn-group border rounded shadow-sm bg-white">
                                                <button 
                                                    onClick={() => navigate(`/admin/add-cloud?id=${c.id}`)} 
                                                    className="btn btn-sm btn-white text-warning" 
                                                    title="Sửa"
                                                >
                                                    <i className="fa fa-edit"></i>
                                                </button>
                                                <button 
                                                    className="btn btn-sm btn-white text-danger" 
                                                    onClick={() => handleDeleteCloud(c.id)} 
                                                    title="Xóa cấu hình"
                                                >
                                                    <i className="fas fa-trash-alt"></i>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

            </div>
        </div>
    );
};

export default AdminCloudKey;
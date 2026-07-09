import lich from '../../assest/images/lich.png'
import avatar from '../../assest/images/user.svg'
import { useState, useEffect } from 'react'
import { toast } from 'react-toastify';
import { getMethod, postMethod, urlGlobal } from '../../services/request';
import { Link, useLocation } from 'react-router-dom';

function Header({ children }){
    const location = useLocation();
    const currentPath = location.pathname;
     
    const [isCssLoaded, setCssLoaded] = useState(false);
    useEffect(()=>{
        checkAdmin();
        import('../admin/style.css').then(() => setCssLoaded(true));
        var userlc = localStorage.getItem("user")
        var email = JSON.parse(userlc).email
        var uls = urlGlobal();

        const sidebar = document.getElementById('sidebar');
        const isCollapsed = localStorage.getItem('sidebarCollapsed') === 'true';
        
        if (sidebar && isCollapsed) {
            sidebar.classList.add('collapsed');
            const topBar = document.querySelector('.top-bar');
            if (topBar) {
                topBar.classList.add('expanded');
            }
        }
    }, []);

    const menuItems = [
        { href: '/admin/account', icon: 'fas fa-users', text: 'Quản lý tài khoản' },
        { href: '/admin/cloud', icon: 'fas fa-cloud', text: 'Quản lý cloud' },
        { href: '/admin/facility', icon: 'fas fa-home', text: 'Quản lý Cơ sở' },
        { href: '/admin/location', icon: 'fa fa-map-marker-alt', text: 'Quản lý khu vực' },
    ];
    if (!isCssLoaded) {
        return <></>
    }

    const checkActive = (href) => {
        if (currentPath === href) return 'active';
        
        // Xử lý các sub-path (Ví dụ: /admin/account/add vẫn active menu /admin/account)
        if (href !== '/admin/index' && currentPath.startsWith(href)) {
            const nextChar = currentPath.charAt(href.length);
            if (nextChar === '' || nextChar === '/' || nextChar === '?') {
                return 'active';
            }
        }
        return '';
    };

    var user = window.localStorage.getItem("user")
    if(user != null){
        user = JSON.parse(user);
    }

    const toggleSidebar = () => {
        const sidebar = document.getElementById('sidebar');
        const topBar = document.querySelector('.top-bar');

        sidebar.classList.toggle('collapsed');
        if (topBar) {
            topBar.classList.toggle('expanded');
        }

        // Lưu trạng thái vào localStorage
        const isCollapsed = sidebar.classList.contains('collapsed');
        localStorage.setItem('sidebarCollapsed', isCollapsed);
    };

    return(
        <>
        <div className="sidebar" id="sidebar">
            <div className="logo align-content-center text-center">
                <i className="fas fa-building"></i>
                <span className="logo-text">Admin</span>
            </div>
            
            <div className="nav-menu" id="navmenuadmin">
                {menuItems.map((item, index) => (
                    <Link 
                        key={index}
                        to={item.href} 
                        className={`nav-item ${checkActive(item.href)}`}
                    >
                        <i className={item.icon}></i>
                        <span className="sidebar-text">{item.text}</span>
                    </Link>
                ))}
            </div>
        </div>
        <div class="main-content" id="mainContent">
            <div className="d-flex justify-content-between align-items-center p-3 bg-white shadow-sm">
                {/* Nút Toggle Sidebar */}
                <button className="toggle-btn" onClick={toggleSidebar}>
                    <i className="fas fa-bars"></i>
                </button>

                {/* Khối bên phải: Thông báo & Thông tin User */}
                <div className="d-flex align-items-center gap-3">
                    
                    {/* Icon Thông báo */}
                    <div className="position-relative">
                        <i 
                            className="fas fa-bell fs-5" 
                            style={{ color: '#64748b', cursor: 'pointer' }}
                        ></i>
                        <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                            3
                        </span>
                    </div>

                    {/* Dropdown User (Sử dụng Bootstrap Dropdown) */}
                    <div className="dropdown">
                        <div 
                            className="d-flex align-items-center gap-2" 
                            id="userDropdown" 
                            role="button" 
                            data-bs-toggle="dropdown" 
                            aria-expanded="false" 
                            style={{ cursor: 'pointer' }}
                        >
                            <img 
                                src="https://ui-avatars.com/api/?background=3b82f6&color=fff&name=Admin" 
                                style={{ width: '40px', height: '40px', borderRadius: '50%' }} 
                                alt="User Avatar"
                            />
                            <div>
                                <div className="fw-semibold" style={{ fontSize: '14px' }}>Admin Nguyễn</div>
                                <div className="text-muted" style={{ fontSize: '12px' }}>Quản trị viên</div>
                            </div>
                        </div>

                        {/* Menu Dropdown */}
                        <ul 
                            className="dropdown-menu dropdown-menu-end shadow border-0" 
                            aria-labelledby="userDropdown" 
                            style={{ fontSize: '14px' }}
                        >
                            <li>
                                <a className="dropdown-item py-2" href="/profile">
                                    <i className="fas fa-user-circle me-2"></i> Thông tin cá nhân
                                </a>
                            </li>
                            <li>
                                <a className="dropdown-item py-2" href="/settings">
                                    <i className="fas fa-cog me-2"></i> Cài đặt
                                </a>
                            </li>
                            <li>
                                <hr className="dropdown-divider" /> {/* Thẻ hr phải có dấu đóng /> */}
                            </li>
                            <li>
                                <a className="dropdown-item py-2 text-danger" href="#" onClick={logout}>
                                    <i className="fas fa-sign-out-alt me-2"></i> Đăng xuất
                                </a>
                            </li>
                        </ul>
                    </div>

                </div>
            </div>
            {children}
        </div>
        </>
    );
}

async function checkAdmin(){
    const response = await getMethod('/api/user/admin/check-role-admin')
    if (response.status > 300) {
        window.location.replace('../login')
    }
}


function logout(){
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.replace('/')
}

export default Header;
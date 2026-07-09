import layoutAdmin from "../layout/admin/Layout";
import layoutPublic from "../layout/public/Login";
import layoutDefault from "../layout/public/default";

//admin
import userAdmin from '../pages/admin/account'
import AdminAddAccount from '../pages/admin/addAccount'
import AdminCloud from '../pages/admin/cloud'
import AdminAddCloudKey from '../pages/admin/addCloud'
import AdminFacility from '../pages/admin/facility'
import AdminAddFacility from '../pages/admin/addFacility'
import LocationManagement from '../pages/admin/location'
import AdminAddLocation from '../pages/admin/addLocation'
import AdminAddMarker from '../pages/admin/addMarker'
import AdminDirectionLocation from '../pages/admin/directionLocation'



//public
import login from "../pages/public/login";
import forgotPage from '../pages/public/forgot'
import datLaiMatKhauPage from '../pages/public/datlaimatkhau'
import UserVirtualTour from '../pages/public/userVirtualTour'




const publicRoutes = [
    {path: "/", component: UserVirtualTour, layout: layoutDefault},
    {path: "/index", component: UserVirtualTour, layout: layoutDefault},
    {path: "/login", component: login, layout: layoutPublic},
    { path: "/forgot", component: forgotPage, layout: layoutPublic },
    { path: "/reset-password", component: datLaiMatKhauPage, layout: layoutPublic },
];



const adminRoutes = [
    { path: "/admin/account", component: userAdmin, layout: layoutAdmin },
    { path: "/admin/add-account", component: AdminAddAccount, layout: layoutAdmin },
    { path: "/admin/cloud", component: AdminCloud, layout: layoutAdmin },
    { path: "/admin/add-cloud", component: AdminAddCloudKey, layout: layoutAdmin },
    { path: "/admin/facility", component: AdminFacility, layout: layoutAdmin },
    { path: "/admin/add-facility", component: AdminAddFacility, layout: layoutAdmin },
    { path: "/admin/location", component: LocationManagement, layout: layoutAdmin },
    { path: "/admin/add-location", component: AdminAddLocation, layout: layoutAdmin },
    { path: "/admin/add-marker", component: AdminAddMarker, layout: layoutAdmin },
    { path: "/admin/direction-location", component: AdminDirectionLocation, layout: layoutAdmin },
];





export {publicRoutes, adminRoutes};

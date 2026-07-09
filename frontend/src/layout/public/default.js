import {toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useState, useEffect } from 'react'

function Default({children}){
    const [isCssLoaded, setCssLoaded] = useState(false);
    useEffect(()=>{
        // import('../public/style.css').then(() => setCssLoaded(true));
    }, []);
    // if (!isCssLoaded) {
    //     return <></>
    // }
    return(
        <>
            {children}
        </>
    );
}
export default Default;
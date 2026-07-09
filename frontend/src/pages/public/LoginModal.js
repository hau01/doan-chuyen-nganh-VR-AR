import { toast } from 'react-toastify';
import { useState } from 'react';
import 'react-toastify/dist/ReactToastify.css';
import { postMethodPayload } from '../../services/request';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import React from 'react';

const LoginModal = ({ isOpen, onClose, onLoginSuccess }) => {
    const [showError, setShowError] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [submitting, setSubmitting] = useState(false);

    if (!isOpen) return null;

    // Xử lý sau khi đăng nhập thành công (chung cho cả email/password và Google)
    const processLogin = async (user, token) => {
        toast.success('Đăng nhập thành công!');
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));

        if (user.authorities.name === 'ROLE_ADMIN') {
            // Admin vẫn điều hướng sang trang quản trị
            await new Promise((resolve) => setTimeout(resolve, 800));
            window.location.href = 'admin/account';
            return;
        }

        // User thường: đóng modal, cập nhật state ngay không cần reload
        if (onLoginSuccess) onLoginSuccess(user);
        onClose();
    };

    const handleLogin = async (event) => {
        event.preventDefault();
        setShowError(false);
        setSubmitting(true);

        try {
            const payload = {
                email: event.target.elements.username.value,
                password: event.target.elements.password.value,
            };
            const res = await postMethodPayload('/api/user/login/email', payload);
            const result = await res.json();

            if (res.status === 417) {
                setErrorMessage(result.defaultMessage);
                setShowError(true);
                toast.warning(result.defaultMessage);
                return;
            }

            if (res.status < 300) {
                await processLogin(result.user, result.token);
            } else {
                setErrorMessage(result.defaultMessage || 'Đăng nhập thất bại!');
                setShowError(true);
            }
        } catch (err) {
            console.error(err);
            toast.error('Có lỗi xảy ra, vui lòng thử lại!');
        } finally {
            setSubmitting(false);
        }
    };

    const handleGoogleLoginSuccess = async (accessToken) => {
        try {
            const response = await fetch('http://localhost:8080/api/user/login/google', {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain' },
                body: accessToken.credential,
            });
            const result = await response.json();

            if (response.status < 300) {
                await processLogin(result.user, result.token);
            } else if (response.status === 417) {
                toast.warning(result.defaultMessage);
            }
        } catch (err) {
            console.error(err);
            toast.error('Đăng nhập Google thất bại!');
        }
    };

    const handleGoogleLoginError = () => {
        toast.error('Đăng nhập Google thất bại!');
    };

    return (
        <div
            className="login-modal-overlay"
            onClick={onClose}
            style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(2, 6, 23, 0.75)',
                backdropFilter: 'blur(4px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 2000,
                padding: '16px',
                animation: 'loginFadeIn 0.2s ease',
            }}
        >
            <div
                className="login-modal-content"
                onClick={(e) => e.stopPropagation()}
                style={{
                    width: '100%',
                    maxWidth: '420px',
                    background: 'linear-gradient(180deg, #0f172a 0%, #111c33 100%)',
                    borderRadius: '18px',
                    border: '1px solid rgba(148, 163, 184, 0.15)',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
                    color: '#f8fafc',
                    position: 'relative',
                    overflow: 'hidden',
                    animation: 'loginSlideUp 0.25s ease',
                }}
            >
                {/* Dải màu trang trí phía trên */}
                <div
                    style={{
                        height: '6px',
                        background: 'linear-gradient(90deg, #0ea5e9, #38bdf8, #0ea5e9)',
                    }}
                />

                <button
                    onClick={onClose}
                    style={{
                        position: 'absolute',
                        top: '16px',
                        right: '16px',
                        background: 'rgba(148, 163, 184, 0.12)',
                        border: 'none',
                        color: '#cbd5e1',
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        cursor: 'pointer',
                        fontSize: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        lineHeight: 1,
                    }}
                    title="Đóng"
                >
                    ×
                </button>

                <div style={{ padding: '32px 32px 28px' }}>
                    {/* Header */}
                    <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                        <img
                            src="/image/logo.webp"
                            alt="Logo"
                            style={{ width: '56px', height: '56px', borderRadius: '12px', marginBottom: '12px', objectFit: 'cover' }}
                            onError={(e) => { e.target.src = 'https://ui-avatars.com/api/?name=BK&background=0284c7&color=fff&size=64'; }}
                        />
                        <h4 style={{ margin: 0, fontWeight: 700 }}>Đăng nhập hệ thống</h4>
                        <p style={{ margin: '6px 0 0', fontSize: '13px', color: '#94a3b8' }}>
                            Virtual Tour Panorama 360° — Cao Thắng
                        </p>
                    </div>

                    {/* Lỗi */}
                    {showError && (
                        <div
                            style={{
                                background: 'rgba(239, 68, 68, 0.12)',
                                border: '1px solid rgba(239, 68, 68, 0.4)',
                                color: '#fca5a5',
                                borderRadius: '8px',
                                padding: '10px 14px',
                                fontSize: '13px',
                                marginBottom: '16px',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                            }}
                        >
                            <span>{errorMessage || 'Lỗi xảy ra'}</span>
                            <span style={{ cursor: 'pointer', marginLeft: '10px' }} onClick={() => setShowError(false)}>×</span>
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleLogin}>
                        <div style={{ marginBottom: '14px' }}>
                            <label style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '6px', display: 'block' }}>
                                Email
                            </label>
                            <div style={{ position: 'relative' }}>
                                <i className="fas fa-envelope" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#64748b', fontSize: '14px' }}></i>
                                <input
                                    type="text"
                                    name="username"
                                    placeholder="Nhập email của bạn"
                                    style={inputStyle}
                                    required
                                />
                            </div>
                        </div>

                        <div style={{ marginBottom: '10px' }}>
                            <label style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '6px', display: 'block' }}>
                                Mật khẩu
                            </label>
                            <div style={{ position: 'relative' }}>
                                <i className="fas fa-lock" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#64748b', fontSize: '14px' }}></i>
                                <input
                                    type="password"
                                    name="password"
                                    placeholder="Mật khẩu"
                                    style={inputStyle}
                                    required
                                />
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '10px 0 18px' }}>
                            <label style={{ fontSize: '13px', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                                <input type="checkbox" name="remember-me" defaultChecked />
                                Ghi nhớ đăng nhập
                            </label>
                            {/* <a href="/forgot" style={{ fontSize: '13px', color: '#38bdf8', textDecoration: 'none' }}>
                                Quên mật khẩu?
                            </a> */}
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            style={{
                                width: '100%',
                                padding: '11px',
                                border: 'none',
                                borderRadius: '10px',
                                background: 'linear-gradient(90deg, #0ea5e9, #0284c7)',
                                color: '#fff',
                                fontWeight: 600,
                                fontSize: '14px',
                                cursor: submitting ? 'not-allowed' : 'pointer',
                                opacity: submitting ? 0.7 : 1,
                                transition: 'opacity 0.2s',
                            }}
                        >
                            {submitting ? (
                                <><i className="fas fa-spinner fa-spin me-2"></i>Đang đăng nhập...</>
                            ) : (
                                'Đăng nhập'
                            )}
                        </button>
                    </form>

                    {/* Divider */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '22px 0 16px' }}>
                        <div style={{ flex: 1, height: '1px', background: 'rgba(148, 163, 184, 0.2)' }} />
                        <span style={{ fontSize: '12px', color: '#64748b' }}>Hoặc đăng nhập với</span>
                        <div style={{ flex: 1, height: '1px', background: 'rgba(148, 163, 184, 0.2)' }} />
                    </div>

                    <GoogleOAuthProvider clientId="834953369269-lf215u19i6mud1fb6oqp1ab3o6q8osl4.apps.googleusercontent.com">
                        <div style={{ display: 'flex', justifyContent: 'center' }}>
                            <GoogleLogin
                                onSuccess={handleGoogleLoginSuccess}
                                onError={handleGoogleLoginError}
                                theme="filled_black"
                                shape="pill"
                            />
                        </div>
                    </GoogleOAuthProvider>
                </div>
            </div>

            {/* Animation keyframes */}
            <style>{`
                @keyframes loginFadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes loginSlideUp {
                    from { opacity: 0; transform: translateY(24px) scale(0.98); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
            `}</style>
        </div>
    );
};

const inputStyle = {
    width: '100%',
    padding: '10px 14px 10px 38px',
    background: '#1e293b',
    border: '1px solid #334155',
    borderRadius: '8px',
    color: '#f8fafc',
    fontSize: '14px',
    outline: 'none',
};

export default LoginModal;
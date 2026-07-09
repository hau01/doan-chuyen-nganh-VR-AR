import { toast } from 'react-toastify';
import { useState, useEffect } from 'react';
import 'react-toastify/dist/ReactToastify.css';
import { postMethodPayload } from '../../services/request';
import React from 'react';

const ContactModal = ({ isOpen, onClose, currentUser }) => {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [content, setContent] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [sent, setSent] = useState(false);

    // Tự điền sẵn thông tin nếu người dùng đã đăng nhập, mỗi khi mở modal
    useEffect(() => {
        if (isOpen) {
            setFullName(currentUser?.fullname || '');
            setEmail(currentUser?.email || '');
            setPhone(currentUser?.phone || '');
            setContent('');
            setSent(false);
        }
    }, [isOpen, currentUser]);

    if (!isOpen) return null;

    const validatePhone = (value) => {
        if (!value) return true; // phone không bắt buộc
        return /^[0-9+\s-]{8,15}$/.test(value);
    };

    const validateEmail = (value) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!fullName.trim()) {
            toast.warning('Vui lòng nhập họ tên!');
            return;
        }
        if (!validateEmail(email)) {
            toast.warning('Email không hợp lệ!');
            return;
        }
        if (!validatePhone(phone)) {
            toast.warning('Số điện thoại không hợp lệ!');
            return;
        }
        if (!content.trim()) {
            toast.warning('Vui lòng nhập nội dung liên hệ!');
            return;
        }

        setSubmitting(true);
        try {
            const payload = {
                fullName: fullName.trim(),
                email: email.trim(),
                phone: phone.trim(),
                content: content.trim(),
            };
            const res = await postMethodPayload('/api/contact/user/save', payload);

            if (!res.ok) {
                throw new Error(`Lỗi ${res.status}`);
            }

            setSent(true);
            toast.success('Đã gửi liên hệ, cảm ơn bạn!');
        } catch (error) {
            console.error(error);
            toast.error('Gửi liên hệ thất bại, vui lòng thử lại!');
        } finally {
            setSubmitting(false);
        }
    };

    const handleClose = () => {
        setSent(false);
        onClose();
    };

    return (
        <div
            className="contact-modal-overlay"
            onClick={handleClose}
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
                animation: 'contactFadeIn 0.2s ease',
            }}
        >
            <div
                className="contact-modal-content"
                onClick={(e) => e.stopPropagation()}
                style={{
                    width: '100%',
                    maxWidth: '440px',
                    background: 'linear-gradient(180deg, #0f172a 0%, #111c33 100%)',
                    borderRadius: '18px',
                    border: '1px solid rgba(148, 163, 184, 0.15)',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
                    color: '#f8fafc',
                    position: 'relative',
                    overflow: 'hidden',
                    animation: 'contactSlideUp 0.25s ease',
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
                    onClick={handleClose}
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
                    {sent ? (
                        // TRẠNG THÁI SAU KHI GỬI THÀNH CÔNG
                        <div style={{ textAlign: 'center', padding: '20px 0' }}>
                            <div
                                style={{
                                    width: '64px',
                                    height: '64px',
                                    borderRadius: '50%',
                                    background: 'rgba(34, 197, 94, 0.15)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    margin: '0 auto 16px',
                                }}
                            >
                                <i className="fas fa-check" style={{ fontSize: '26px', color: '#22c55e' }}></i>
                            </div>
                            <h5 style={{ margin: '0 0 8px', fontWeight: 700 }}>Đã gửi liên hệ thành công!</h5>
                            <p style={{ color: '#94a3b8', fontSize: '13px', margin: '0 0 24px' }}>
                                Chúng tôi sẽ phản hồi bạn qua email hoặc số điện thoại sớm nhất.
                            </p>
                            <button
                                onClick={handleClose}
                                style={{
                                    padding: '10px 28px',
                                    border: 'none',
                                    borderRadius: '10px',
                                    background: 'linear-gradient(90deg, #0ea5e9, #0284c7)',
                                    color: '#fff',
                                    fontWeight: 600,
                                    fontSize: '14px',
                                    cursor: 'pointer',
                                }}
                            >
                                Đóng
                            </button>
                        </div>
                    ) : (
                        <>
                            {/* Header */}
                            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                                <div
                                    style={{
                                        width: '56px',
                                        height: '56px',
                                        borderRadius: '14px',
                                        background: 'rgba(14, 165, 233, 0.15)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        margin: '0 auto 12px',
                                    }}
                                >
                                    <i className="fas fa-envelope" style={{ fontSize: '22px', color: '#38bdf8' }}></i>
                                </div>
                                <h4 style={{ margin: 0, fontWeight: 700 }}>Liên hệ với chúng tôi</h4>
                                <p style={{ margin: '6px 0 0', fontSize: '13px', color: '#94a3b8' }}>
                                    Có thắc mắc hoặc góp ý? Hãy để lại lời nhắn.
                                </p>
                            </div>

                            {/* Form */}
                            <form onSubmit={handleSubmit}>
                                <div style={{ marginBottom: '14px' }}>
                                    <label style={labelStyle}>Họ và tên</label>
                                    <div style={{ position: 'relative' }}>
                                        <i className="fas fa-user" style={iconStyle}></i>
                                        <input
                                            type="text"
                                            placeholder="Nhập họ tên của bạn"
                                            value={fullName}
                                            onChange={(e) => setFullName(e.target.value)}
                                            style={inputStyle}
                                            required
                                        />
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: '12px', marginBottom: '14px' }}>
                                    <div style={{ flex: 1 }}>
                                        <label style={labelStyle}>Email</label>
                                        <div style={{ position: 'relative' }}>
                                            <i className="fas fa-envelope" style={iconStyle}></i>
                                            <input
                                                type="email"
                                                placeholder="Email"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                style={inputStyle}
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <label style={labelStyle}>Số điện thoại</label>
                                        <div style={{ position: 'relative' }}>
                                            <i className="fas fa-phone" style={iconStyle}></i>
                                            <input
                                                type="text"
                                                placeholder="Không bắt buộc"
                                                value={phone}
                                                onChange={(e) => setPhone(e.target.value)}
                                                style={inputStyle}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div style={{ marginBottom: '20px' }}>
                                    <label style={labelStyle}>Nội dung</label>
                                    <textarea
                                        placeholder="Bạn muốn trao đổi điều gì với chúng tôi?"
                                        value={content}
                                        onChange={(e) => setContent(e.target.value)}
                                        rows={4}
                                        maxLength={1000}
                                        style={{
                                            width: '100%',
                                            padding: '10px 14px',
                                            background: '#1e293b',
                                            border: '1px solid #334155',
                                            borderRadius: '8px',
                                            color: '#f8fafc',
                                            fontSize: '14px',
                                            outline: 'none',
                                            resize: 'vertical',
                                            fontFamily: 'inherit',
                                        }}
                                        required
                                    />
                                    <div style={{ textAlign: 'right', fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
                                        {content.length}/1000
                                    </div>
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
                                        <><i className="fas fa-spinner fa-spin me-2"></i>Đang gửi...</>
                                    ) : (
                                        <><i className="fas fa-paper-plane me-2"></i>Gửi liên hệ</>
                                    )}
                                </button>
                            </form>
                        </>
                    )}
                </div>
            </div>

            <style>{`
                @keyframes contactFadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes contactSlideUp {
                    from { opacity: 0; transform: translateY(24px) scale(0.98); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
            `}</style>
        </div>
    );
};

const labelStyle = {
    fontSize: '12px',
    color: '#94a3b8',
    marginBottom: '6px',
    display: 'block',
};

const iconStyle = {
    position: 'absolute',
    left: '14px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#64748b',
    fontSize: '13px',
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

export default ContactModal;
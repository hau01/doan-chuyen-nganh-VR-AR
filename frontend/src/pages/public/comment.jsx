import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';
import { getMethod, postMethodPayload, deleteMethod } from '../../services/request';
import React from 'react';

const LocationRatingButton = ({ locationId, currentUser, locationName }) => {
    const [showPanel, setShowPanel] = useState(false);
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);

    const [newRating, setNewRating] = useState(5);
    const [hoverRating, setHoverRating] = useState(0);
    const [newContent, setNewContent] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const loadComments = useCallback(async (pageNumber = 0) => {
        if (!locationId) return;
        setLoading(true);
        try {
            const res = await getMethod(`/api/comment/public/location/${locationId}?page=${pageNumber}&size=8&sort=createdDate,desc`);
            const data = await res.json();
            setComments(data.content || []);
            setTotalPages(data.totalPages || 0);
            setTotalElements(data.totalElements || 0);
            setPage(pageNumber);
        } catch (error) {
            console.error('Lỗi tải đánh giá:', error);
            toast.error('Không thể tải danh sách đánh giá!');
        } finally {
            setLoading(false);
        }
    }, [locationId]);

    useEffect(() => {
        if (showPanel) {
            loadComments(0);
        }
    }, [showPanel, locationId, loadComments]);

    // Khoá scroll body khi panel mở (UX chuẩn cho side panel)
    useEffect(() => {
        document.body.style.overflow = showPanel ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [showPanel]);

    const averageRating = comments.length > 0
        ? (comments.reduce((sum, c) => sum + (c.rating || 0), 0) / comments.length).toFixed(1)
        : null;

    const handleSubmitComment = async () => {
        if (!currentUser) {
            toast.warning('Vui lòng đăng nhập để gửi đánh giá!');
            return;
        }
        if (!newContent.trim()) {
            toast.warning('Vui lòng nhập nội dung đánh giá!');
            return;
        }

        setSubmitting(true);
        try {
            const payload = {
                content: newContent.trim(),
                rating: newRating,
                locationId: Number(locationId),
            };
            const res = await postMethodPayload('/api/comment/user/save', payload);

            if (!res.ok) {
                const errorBody = await res.json().catch(() => null);
                throw new Error(errorBody?.message || `Lỗi ${res.status}`);
            }

            const saved = await res.json();
            setComments(prev => [{ ...saved, user: currentUser }, ...prev]);
            setTotalElements(prev => prev + 1);
            setNewContent('');
            setNewRating(5);
            toast.success('Đã gửi đánh giá, cảm ơn bạn!');
        } catch (error) {
            console.error(error);
            toast.error(error.message || 'Gửi đánh giá thất bại!');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteComment = async (comment) => {
        const confirm = await Swal.fire({
            title: 'Xoá đánh giá này?',
            text: comment.content,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Xoá',
            cancelButtonText: 'Huỷ',
            confirmButtonColor: '#dc3545',
            customClass: {
                container: 'swal-above-panel',
            },
        });
        if (!confirm.isConfirmed) return;

        try {
            await deleteMethod(`/api/comment/user/delete/${comment.id}`);
            setComments(prev => prev.filter(c => c.id !== comment.id));
            setTotalElements(prev => Math.max(0, prev - 1));
            toast.success('Đã xoá đánh giá!');
        } catch (error) {
            console.error(error);
            toast.error('Xoá đánh giá thất bại!');
        }
    };

    const renderStars = (value, interactive = false) => {
        return [1, 2, 3, 4, 5].map((star) => {
            const filled = interactive
                ? star <= (hoverRating || newRating)
                : star <= Math.round(value);

            return (
                <i
                    key={star}
                    className={`fas fa-star ${filled ? 'star-filled' : 'star-empty'}`}
                    style={{
                        cursor: interactive ? 'pointer' : 'default',
                        color: filled ? '#fbbf24' : '#475569',
                        fontSize: interactive ? '26px' : '13px',
                        marginRight: '3px',
                    }}
                    onClick={interactive ? () => setNewRating(star) : undefined}
                    onMouseEnter={interactive ? () => setHoverRating(star) : undefined}
                    onMouseLeave={interactive ? () => setHoverRating(0) : undefined}
                ></i>
            );
        });
    };

    return (
        <>
            {/* NÚT NỔI GÓC PHẢI DƯỚI */}
            <button
                className="rating-float-btn"
                onClick={() => setShowPanel(true)}
                title="Đánh giá địa điểm này"
            >
                <i className="fas fa-star"></i>
                <span>Đánh giá</span>
            </button>

            {/* LỚP PHỦ MỜ NỀN KHI PANEL MỞ */}
            {showPanel && (
                <div className="rating-panel-overlay" onClick={() => setShowPanel(false)} />
            )}

            {/* PANEL TRƯỢT TỪ BÊN PHẢI */}
            <div className={`rating-side-panel ${showPanel ? 'open' : ''}`}>
                <div className="rating-panel-header">
                    <div>
                        <h5 className="rating-panel-title">
                            <i className="fas fa-star text-warning me-2"></i>Đánh giá địa điểm
                        </h5>
                        {locationName && <small className="rating-panel-location">{locationName}</small>}
                    </div>
                    <button className="rating-panel-close" onClick={() => setShowPanel(false)}>
                        <i className="fas fa-times"></i>
                    </button>
                </div>

                {/* TỔNG QUAN ĐIỂM TRUNG BÌNH */}
                {averageRating && (
                    <div className="rating-summary-box">
                        <span className="rating-summary-number">{averageRating}</span>
                        <div>
                            <div className="rating-stars-display">{renderStars(Number(averageRating))}</div>
                            <small className="text-muted">{totalElements} đánh giá</small>
                        </div>
                    </div>
                )}

                {/* KHU VỰC VIẾT ĐÁNH GIÁ — chỉ hiện khi đã đăng nhập */}
                <div className="rating-form-box">
                    {currentUser ? (
                        <>
                            <label className="rating-form-label">Đánh giá của bạn</label>
                            <div className="rating-stars-input">
                                {renderStars(newRating, true)}
                                <span className="rating-number">{newRating}/5</span>
                            </div>
                            <textarea
                                className="form-control rating-textarea"
                                placeholder="Chia sẻ cảm nhận của bạn về địa điểm này..."
                                value={newContent}
                                onChange={(e) => setNewContent(e.target.value)}
                                rows={3}
                                maxLength={500}
                            />
                            <div className="rating-form-footer">
                                <small className="text-muted">{newContent.length}/500</small>
                                <button
                                    className="btn btn-warning btn-sm px-3"
                                    onClick={handleSubmitComment}
                                    disabled={submitting}
                                >
                                    {submitting ? (
                                        <><i className="fas fa-spinner fa-spin me-1"></i> Đang gửi...</>
                                    ) : (
                                        <><i className="fas fa-paper-plane me-1"></i> Gửi đánh giá</>
                                    )}
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="rating-login-prompt">
                            <i className="fas fa-lock me-2"></i>
                            Vui lòng <a href="/login">đăng nhập</a> để gửi đánh giá.
                        </div>
                    )}
                </div>

                <div className="rating-list-divider">
                    <span>Tất cả đánh giá ({totalElements})</span>
                </div>

                {/* DANH SÁCH ĐÁNH GIÁ — cuộn riêng, chiếm phần còn lại của panel */}
                <div className="rating-list">
                    {loading ? (
                        <div className="text-center py-4 text-muted">
                            <i className="fas fa-spinner fa-spin me-2"></i>Đang tải đánh giá...
                        </div>
                    ) : comments.length === 0 ? (
                        <div className="text-center py-4 text-muted">
                            Chưa có đánh giá nào cho địa điểm này. Hãy là người đầu tiên!
                        </div>
                    ) : (
                        comments.map((c) => (
                            <div key={c.id} className="rating-item">
                                <div className="rating-item-header">
                                    <div className="rating-item-user">
                                        <img
                                            src={c.user?.avatar || `https://ui-avatars.com/api/?background=0284c7&color=fff&name=${encodeURIComponent(c.user?.fullname || 'User')}`}
                                            alt="avatar"
                                            className="rating-avatar"
                                        />
                                        <div>
                                            <span className="rating-username">{c.user?.fullname || 'Người dùng'}</span>
                                            <div className="rating-stars-display">{renderStars(c.rating)}</div>
                                        </div>
                                    </div>

                                    {currentUser && c.user?.id === currentUser.id && (
                                        <button
                                            className="rating-delete-btn"
                                            onClick={() => handleDeleteComment(c)}
                                            title="Xoá đánh giá của bạn"
                                        >
                                            <i className="fas fa-trash"></i>
                                        </button>
                                    )}
                                </div>
                                <p className="rating-item-content">{c.content}</p>
                                {c.createdDate && (
                                    <small className="rating-item-date">
                                        {new Date(c.createdDate).toLocaleDateString('vi-VN')}
                                    </small>
                                )}
                            </div>
                        ))
                    )}

                    {/* PHÂN TRANG */}
                    {totalPages > 1 && (
                        <div className="rating-pagination">
                            <button
                                className="btn btn-sm btn-outline-secondary"
                                disabled={page === 0}
                                onClick={() => loadComments(page - 1)}
                            >
                                <i className="fas fa-chevron-left"></i>
                            </button>
                            <span className="mx-2">Trang {page + 1}/{totalPages}</span>
                            <button
                                className="btn btn-sm btn-outline-secondary"
                                disabled={page >= totalPages - 1}
                                onClick={() => loadComments(page + 1)}
                            >
                                <i className="fas fa-chevron-right"></i>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default LocationRatingButton;
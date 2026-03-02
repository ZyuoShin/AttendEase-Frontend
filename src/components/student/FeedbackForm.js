import React, { useState, useEffect, useCallback } from 'react';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const StarRating = ({ value, onChange, label }) => (
    <div className="form-group">
        <label>{label}</label>
        <div className="star-rating">
            {[1, 2, 3, 4, 5].map((star) => (
                <button
                    key={star}
                    type="button"
                    className={`star ${star <= value ? 'active' : ''}`}
                    onClick={() => onChange(star)}
                >
                    <i className="fas fa-star"></i>
                </button>
            ))}
            <span style={{ marginLeft: 8, color: 'var(--medium)', fontSize: '0.9rem' }}>
                {value ? `${value}/5` : 'Not rated'}
            </span>
        </div>
    </div>
);

const FeedbackForm = () => {
    const { student } = useAuth();
    const [completedEvents, setCompletedEvents] = useState([]);
    const [selectedEventId, setSelectedEventId] = useState('');
    const [hasSubmitted, setHasSubmitted] = useState(false);
    const [loadingEvents, setLoadingEvents] = useState(true);
    const [checkingSubmission, setCheckingSubmission] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    const [ratings, setRatings] = useState({
        overallRating: 0,
        speakerRating: 0,
        organizationRating: 0,
    });
    const [comments, setComments] = useState('');
    const [suggestions, setSuggestions] = useState('');
    const [isAnonymous, setIsAnonymous] = useState(false);

    const checkExistingFeedback = useCallback(async (eventId) => {
        if (!eventId) return;
        setCheckingSubmission(true);
        try {
            const res = await API.get(`/feedback/check/${eventId}`);
            setHasSubmitted(res.data.data.hasSubmitted);
        } catch {
            setHasSubmitted(false);
        } finally {
            setCheckingSubmission(false);
        }
    }, []);

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const res = await API.get('/events', { params: { status: 'completed' } });
                setCompletedEvents(res.data.data.events);
            } catch {
                setError('Failed to load events.');
            } finally {
                setLoadingEvents(false);
            }
        };
        fetchEvents();
    }, []);

    useEffect(() => {
        checkExistingFeedback(selectedEventId);
    }, [selectedEventId, checkExistingFeedback]);

    const handleRatingChange = useCallback((field, value) => {
        setRatings((prev) => ({ ...prev, [field]: value }));
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!selectedEventId) {
            setError('Please select an event.');
            return;
        }
        if (!ratings.overallRating || !ratings.speakerRating || !ratings.organizationRating) {
            setError('All ratings are required.');
            return;
        }

        setSubmitting(true);
        try {
            await API.post('/feedback', {
                eventId: selectedEventId,
                ...ratings,
                comments,
                suggestions,
                isAnonymous,
            });
            setSuccess(true);
        } catch (err) {
            setError(err.response?.data?.message || 'Feedback submission failed.');
        } finally {
            setSubmitting(false);
        }
    };

    if (success) {
        return (
            <div className="page-content">
                <div className="card" style={{ maxWidth: 480, margin: '0 auto', textAlign: 'center', padding: 40 }}>
                    <i className="fas fa-check-circle" style={{ fontSize: '4rem', color: 'var(--success)', marginBottom: 16 }}></i>
                    <h2>Feedback Submitted!</h2>
                    <p style={{ color: 'var(--medium)' }}>Thank you for your feedback.</p>
                    <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => {
                        setSuccess(false);
                        setSelectedEventId('');
                        setRatings({ overallRating: 0, speakerRating: 0, organizationRating: 0 });
                        setComments('');
                        setSuggestions('');
                        setIsAnonymous(false);
                        setHasSubmitted(false);
                    }}>
                        Submit Another
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="page-content">
            <div className="card" style={{ maxWidth: 580, margin: '0 auto' }}>
                <div className="card-header">
                    <h3><i className="fas fa-star"></i> Submit Event Feedback</h3>
                </div>
                <div className="card-body">
                    {error && <div className="alert alert-danger">{error}</div>}

                    <div className="form-group">
                        <label>Select Completed Event *</label>
                        {loadingEvents ? (
                            <p>Loading events...</p>
                        ) : (
                            <select
                                className="form-control"
                                value={selectedEventId}
                                onChange={(e) => setSelectedEventId(e.target.value)}
                            >
                                <option value="">-- Select Event --</option>
                                {completedEvents.map((ev) => (
                                    <option key={ev._id} value={ev._id}>
                                        {ev.title} ({new Date(ev.eventDate).toLocaleDateString()})
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>

                    {checkingSubmission && <p className="text-muted">Checking submission status...</p>}

                    {hasSubmitted && (
                        <div className="alert alert-warning">
                            <i className="fas fa-exclamation-triangle"></i> You have already submitted feedback for this event.
                        </div>
                    )}

                    {selectedEventId && !hasSubmitted && !checkingSubmission && (
                        <form onSubmit={handleSubmit}>
                            <StarRating
                                label="Overall Rating *"
                                value={ratings.overallRating}
                                onChange={(v) => handleRatingChange('overallRating', v)}
                            />
                            <StarRating
                                label="Speaker Rating *"
                                value={ratings.speakerRating}
                                onChange={(v) => handleRatingChange('speakerRating', v)}
                            />
                            <StarRating
                                label="Organization Rating *"
                                value={ratings.organizationRating}
                                onChange={(v) => handleRatingChange('organizationRating', v)}
                            />

                            <div className="form-group">
                                <label>Comments</label>
                                <textarea
                                    className="form-control"
                                    rows={4}
                                    value={comments}
                                    onChange={(e) => setComments(e.target.value)}
                                    placeholder="Share your thoughts about the event..."
                                    maxLength={2000}
                                />
                                <p className="form-hint">{comments.length}/2000</p>
                            </div>

                            <div className="form-group">
                                <label>Suggestions for Improvement</label>
                                <textarea
                                    className="form-control"
                                    rows={3}
                                    value={suggestions}
                                    onChange={(e) => setSuggestions(e.target.value)}
                                    placeholder="Any suggestions?"
                                    maxLength={2000}
                                />
                            </div>

                            <div className="form-group">
                                <label className="checkbox-label">
                                    <input
                                        type="checkbox"
                                        checked={isAnonymous}
                                        onChange={(e) => setIsAnonymous(e.target.checked)}
                                    />
                                    Submit anonymously
                                </label>
                            </div>

                            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={submitting}>
                                {submitting ? 'Submitting...' : <><i className="fas fa-paper-plane"></i> Submit Feedback</>}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FeedbackForm;
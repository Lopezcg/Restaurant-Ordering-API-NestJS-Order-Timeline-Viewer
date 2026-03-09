import { useState, useEffect } from 'react';

interface TimelineEvent {
  eventId: string;
  type: string;
  timestamp: string;
  source: string;
  payload: any;
}

interface TimelineResponse {
  events: TimelineEvent[];
  total: number;
  page: number;
  pageSize: number;
}

interface TimelineProps {
  apiUrl: string;
  orderId: string;
}

export default function Timeline({ apiUrl, orderId }: TimelineProps) {
  const [timeline, setTimeline] = useState<TimelineResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    fetchTimeline();
    const interval = setInterval(fetchTimeline, 3000); // Poll every 3 seconds
    return () => clearInterval(interval);
  }, [orderId, page]);

  const fetchTimeline = async () => {
    try {
      const response = await fetch(
        `${apiUrl}/orders/${orderId}/timeline?page=${page}&pageSize=${pageSize}`
      );
      if (!response.ok) throw new Error('Failed to fetch timeline');
      const data = await response.json();
      setTimeline(data);
      setLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load timeline');
      setLoading(false);
    }
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'CART_ITEM_ADDED': return '➕';
      case 'CART_ITEM_UPDATED': return '✏️';
      case 'CART_ITEM_REMOVED': return '➖';
      case 'PRICING_CALCULATED': return '💰';
      case 'ORDER_PLACED': return '📝';
      case 'ORDER_STATUS_CHANGED': return '🔄';
      case 'VALIDATION_FAILED': return '❌';
      default: return '📌';
    }
  };

  const getEventColor = (type: string) => {
    switch (type) {
      case 'CART_ITEM_ADDED': return '#4caf50';
      case 'CART_ITEM_UPDATED': return '#2196f3';
      case 'CART_ITEM_REMOVED': return '#f44336';
      case 'PRICING_CALCULATED': return '#ff9800';
      case 'ORDER_PLACED': return '#9c27b0';
      case 'ORDER_STATUS_CHANGED': return '#00bcd4';
      case 'VALIDATION_FAILED': return '#e91e63';
      default: return '#757575';
    }
  };

  const formatEventType = (type: string) => {
    return type.split('_').map(word => 
      word.charAt(0) + word.slice(1).toLowerCase()
    ).join(' ');
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString() + '.' + date.getMilliseconds();
  };

  const renderPayload = (event: TimelineEvent) => {
    switch (event.type) {
      case 'ORDER_STATUS_CHANGED':
        return (
          <span>
            {event.payload.oldStatus} → <strong>{event.payload.newStatus}</strong>
          </span>
        );
      case 'PRICING_CALCULATED':
        return (
          <span>
            Total: ${(event.payload.totalCents / 100).toFixed(2)}
          </span>
        );
      case 'CART_ITEM_ADDED':
        return (
          <span>
            Item: {event.payload.item?.name || 'Unknown'}
          </span>
        );
      default:
        return null;
    }
  };

  if (loading && !timeline) return <div className="loading">Loading timeline...</div>;
  if (error) return <div className="error">Error: {error}</div>;
  if (!timeline) return null;

  const totalPages = Math.ceil(timeline.total / pageSize);

  return (
    <div className="timeline">
      <h3>
        Order Timeline 
        <span className="event-count"> ({timeline.total} events)</span>
      </h3>

      <div className="timeline-events">
        {timeline.events.length === 0 ? (
          <p className="no-events">No events yet</p>
        ) : (
          timeline.events.map((event, index) => (
            <div 
              key={event.eventId} 
              className="timeline-event"
              style={{ borderLeftColor: getEventColor(event.type) }}
            >
              <div className="event-header">
                <span className="event-icon">{getEventIcon(event.type)}</span>
                <strong className="event-type">{formatEventType(event.type)}</strong>
                <span className="event-source">[{event.source}]</span>
              </div>
              <div className="event-details">
                <div className="event-payload">
                  {renderPayload(event)}
                </div>
                <div className="event-timestamp">
                  {formatTimestamp(event.timestamp)}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div className="timeline-pagination">
          <button 
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            ← Previous
          </button>
          <span className="page-info">
            Page {page} of {totalPages}
          </span>
          <button 
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
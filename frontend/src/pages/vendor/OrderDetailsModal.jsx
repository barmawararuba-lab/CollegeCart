import { useState } from 'react'
import { StatusBadge } from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import {
  CANCELLABLE_STATUSES,
  NEXT_ORDER_STATUS,
  ORDER_ACTION_LABELS,
  ORDER_STATUS,
} from '../../constants'
import {
  formatCurrency,
  formatDateTime,
  formatRelativeTime,
} from '../../utils/format'
import { formatOrderReference } from '../../utils/orderReference'

export default function OrderDetailsModal({
  order,
  shortReference,
  busy,
  onClose,
  onAdvance,
  onReject,
  onCancel,
  onVerifyPickup,
}) {
  const [pickupOtp, setPickupOtp] = useState('')
  const [pickupMessage, setPickupMessage] = useState('')
  const [pickupError, setPickupError] = useState(false)
  const [verifiedOrderId, setVerifiedOrderId] = useState(null)
  if (!order) return null

  const nextStatus = NEXT_ORDER_STATUS[order.status]
  const canCancel = CANCELLABLE_STATUSES.includes(order.status)

  async function verifyPickup(event) {
    event.preventDefault()
    setPickupMessage('')
    setPickupError(false)
    try {
      await onVerifyPickup(order, pickupOtp)
      setVerifiedOrderId(order.id)
      setPickupMessage('Pickup OTP verified. This vendor order is completed.')
      setPickupOtp('')
    } catch (error) {
      setPickupError(true)
      setPickupMessage(error.message || 'Pickup OTP could not be verified.')
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      closeDisabled={busy}
      size="lg"
      title={`Order ${shortReference || formatOrderReference(order.orderNumber || order.id, order.id)}`}
      subtitle={`Placed ${formatDateTime(order.placedAt)}`}
      footer={
        <>
          {order.status === ORDER_STATUS.PENDING ? (
            <Button
              variant="ghost"
              onClick={() => onReject(order)}
              disabled={busy}
            >
              Reject order
            </Button>
          ) : null}
          {canCancel && order.status !== ORDER_STATUS.PENDING ? (
            <Button
              variant="ghost"
              onClick={() => onCancel(order)}
              disabled={busy}
            >
              Cancel order
            </Button>
          ) : null}

          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Close
          </Button>

          {order.status === ORDER_STATUS.PENDING ? (
            <Button
              variant="primary"
              icon="check"
              disabled={busy}
              onClick={() => onAdvance(order, ORDER_STATUS.ACCEPTED)}
            >
              {busy ? 'Updating…' : 'Accept order'}
            </Button>
          ) : nextStatus ? (
            <Button
              variant="primary"
              icon={nextStatus === ORDER_STATUS.COMPLETED ? 'check' : 'arrowRight'}
              disabled={busy}
              onClick={() => onAdvance(order, nextStatus)}
            >
              {busy ? 'Updating…' : ORDER_ACTION_LABELS[nextStatus]}
            </Button>
          ) : null}
        </>
      }
    >
      <div className="order-detail-status">
        <StatusBadge status={order.status} />
        <time dateTime={order.placedAt}>
          Updated {formatRelativeTime(order.history[order.history.length - 1].at)}
        </time>
      </div>

      <details className="order-full-reference">
        <summary>View full order reference</summary>
        <code>{order.orderNumber || order.id}</code>
      </details>

      <div className="detail-grid">
        <div className="detail-block">
          <h3 className="detail-block-title">Customer</h3>
          <p className="customer-meta">{order.customer?.name || 'Student details are not included in this order response.'}</p>
          {order.customer?.email && <p className="detail-line">{order.customer.email}</p>}
          {order.customer?.phone && <p className="detail-line">{order.customer.phone}</p>}
        </div>
        <div className="detail-block">
          <h3 className="detail-block-title">College Campus – Main Entrance</h3>
          <p className="detail-line">{order.pickupNote}</p>
          <p className="detail-line">Payment remains due at pickup.</p>
        </div>
      </div>

      {order.status === ORDER_STATUS.READY && verifiedOrderId === order.id && (
        <p role="status" className="pickup-otp-verification is-success">Pickup OTP verified. This vendor order is completed.</p>
      )}

      {order.status === ORDER_STATUS.READY && verifiedOrderId !== order.id && (
        <form className="pickup-otp-verification" onSubmit={verifyPickup}>
          <label htmlFor="vendor-pickup-otp">Verify Student Pickup OTP</label>
          <p>Ask the student to show the 6-digit code for this order, then enter it here to complete this order.</p>
          <div className="pickup-otp-controls">
            <input id="vendor-pickup-otp" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={pickupOtp} onChange={(event) => setPickupOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} aria-describedby="pickup-otp-result" />
            <Button type="submit" variant="primary" disabled={busy || pickupOtp.length !== 6}>Verify &amp; Complete Order</Button>
          </div>
          {pickupMessage && <p id="pickup-otp-result" role={pickupError ? 'alert' : 'status'} className={pickupError ? 'is-error' : 'is-success'}>{pickupMessage}</p>}
        </form>
      )}

      <h3 className="section-label">Ordered items</h3>
      <div className="order-items">
        {order.items.map((item) => (
          <div className="order-item-row" key={item.name}>
            <span className="order-item-name">{item.name}</span>
            <span className="order-item-qty">× {item.qty}</span>
            <span className="order-item-total">
              {formatCurrency(item.price * item.qty)}
            </span>
          </div>
        ))}
      </div>
      <div className="order-total-row">
        <span>Total payable at pickup</span>
        <strong>{formatCurrency(order.total)}</strong>
      </div>

      <h3 className="section-label">Status timeline</h3>
      <div className="timeline">
        {order.history.map((entry, index) => (
          <div
            className={`timeline-item ${index === order.history.length - 1 ? 'is-current' : ''}`.trim()}
            key={`${entry.status}-${entry.at}`}
          >
            <span className="timeline-dot" aria-hidden="true" />
            <div>
              <div className="timeline-status">{entry.status}</div>
              <div className="timeline-time">{formatDateTime(entry.at)}</div>
            </div>
          </div>
        ))}
      </div>
    </Modal>
  )
}
